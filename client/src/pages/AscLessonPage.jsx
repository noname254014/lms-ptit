/**
 * AscLessonPage — ASC learner lesson player + telemetry
 * (docs/Math.md §5.3, §11). Starts a LearningSession on mount, emits
 * lesson_opened / player_state_changed / video_progress_sample /
 * scroll_milestone / lesson_left through the bounded tracker, and
 * closes the session on unmount.
 */

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';

import { Seo } from '../components/seo/index.js';
import {
  Alert,
  Button,
  Card,
  EmptyState,
  Icon,
  Skeleton,
} from '../components/ui/index.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { getAscLesson } from '../services/learning.service.js';
import { learningTracker } from '../utils/learningTelemetry.js';
import { getAscSession } from '../utils/ascSession.js';
import { ROUTES } from '../utils/constants.js';
import { lazyWithReload } from '../utils/lazyWithReload.js';

const ReactPlayer = lazyWithReload(() => import('react-player'));

const PROGRESS_SAMPLE_MS = 15_000; // coarse sampling per Math.md §5.5
const SCROLL_MILESTONES = [25, 50, 75, 100];

function playerUrl(lesson) {
  if (lesson.videoProvider === 'youtube' && lesson.youtubeVideoId) {
    return `https://www.youtube.com/watch?v=${lesson.youtubeVideoId}`;
  }
  return lesson.videoUrl;
}

export default function AscLessonPage() {
  const { lessonId } = useParams();
  const session = getAscSession();
  useDocumentTitle(lesson?.title ?? 'Bài học');

  const [lesson, setLesson] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);
  const [playing, setPlaying] = useState(false);

  const playerRef = useRef(null);
  const scrollMilestonesHit = useRef(new Set());
  const lastPositionRef = useRef(0);
  const sampleTimerRef = useRef(null);

  /* ------------------------- data + session ------------------------- */

  useEffect(() => {
    if (!session?.token) return;
    let cancelled = false;
    getAscLesson(lessonId)
      .then((data) => {
        if (cancelled) return;
        setLesson(data?.lesson ?? null);
        setStatus('ready');
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err?.message ?? 'Không thể tải bài học.');
        setStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, [lessonId, session?.token]);

  useEffect(() => {
    if (!lesson || !session?.token) return undefined;
    let cancelled = false;
    (async () => {
      const sid = await learningTracker.start({ lessonId: lesson._id });
      if (cancelled || !sid) return;
      learningTracker.track('lesson_opened', {
        lessonId: lesson._id,
        sectionId: lesson.sectionId,
        sourceType: lesson.type,
      }, { lessonId: lesson._id });
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson?._id, session?.token]);

  // End session + lesson_left on unmount.
  useEffect(() => {
    return () => {
      if (lesson) {
        learningTracker.track('lesson_left', {
          lessonId: lesson._id,
          lastMediaPosition: Math.round(lastPositionRef.current),
          visibilityState: document.visibilityState,
        }, { lessonId: lesson._id });
        learningTracker.end('explicit');
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson?._id]);

  /* --------------------------- telemetry ---------------------------- */

  const handleProgress = useCallback(
    (state) => {
      if (!state?.playedSeconds) return;
      const pos = state.playedSeconds;
      // Detect backward jump ≥5s as a coarse replay signal.
      if (pos < lastPositionRef.current - 5) {
        learningTracker.track('video_replayed', {
          fromPosition: Math.round(lastPositionRef.current),
          toPosition: Math.round(pos),
        }, { lessonId: lesson?._id });
      }
      lastPositionRef.current = pos;
    },
    [lesson?._id],
  );

  // Coarse progress sampling — one event per interval, not per frame.
  useEffect(() => {
    if (!lesson || lesson.type !== 'video') return undefined;
    sampleTimerRef.current = setInterval(() => {
      const player = playerRef.current;
      const pos = player?.getCurrentTime?.() ?? lastPositionRef.current;
      const dur = player?.getDuration?.() ?? lesson.duration ?? 0;
      if (!dur) return;
      learningTracker.track('video_progress_sample', {
        currentTime: Math.round(pos),
        duration: Math.round(dur),
        percent: Math.round((pos / dur) * 100),
        playing,
      }, { lessonId: lesson._id });
      lastPositionRef.current = pos;
    }, PROGRESS_SAMPLE_MS);
    return () => clearInterval(sampleTimerRef.current);
  }, [lesson, playing]);

  // Coarse scroll milestones for text lessons.
  useEffect(() => {
    if (!lesson || lesson.type !== 'text') return undefined;
    const onScroll = () => {
      const doc = document.documentElement;
      const scrolled = doc.scrollTop + window.innerHeight;
      const total = doc.scrollHeight || 1;
      const pct = Math.round((scrolled / total) * 100);
      for (const m of SCROLL_MILESTONES) {
        if (pct >= m && !scrollMilestonesHit.current.has(m)) {
          scrollMilestonesHit.current.add(m);
          learningTracker.track('scroll_milestone', { bucket: m }, { lessonId: lesson._id });
        }
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [lesson]);

  /* ----------------------------- render ----------------------------- */

  if (!session?.token) {
    return <Navigate to={ROUTES.classroomActivate} replace />;
  }

  if (status === 'loading') {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-8 space-y-4">
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="aspect-video w-full rounded-xl" />
      </div>
    );
  }

  if (status === 'error' || !lesson) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16 space-y-4">
        <Alert variant="danger" title="Không tải được bài học">
          {error}
        </Alert>
        <Link to={ROUTES.classroom}>
          <Button variant="ghost" leftIcon={<Icon name="ArrowLeft" size={14} />}>
            Quay lại lớp học
          </Button>
        </Link>
      </div>
    );
  }

  const url = playerUrl(lesson);

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-8">
      <Seo title={lesson.title} noIndex />

      <Link
        to={ROUTES.classroom}
        className="mb-4 inline-flex items-center gap-1 text-sm text-text-muted hover:text-text"
      >
        <Icon name="ArrowLeft" size={14} />
        {lesson.sectionTitle || 'Tất cả bài học'}
      </Link>

      <header className="mb-4">
        <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-text">
          {lesson.title}
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          {lesson.type === 'video' ? 'Bài học video' : 'Bài đọc'}
          {lesson.duration ? ` · ${Math.round(lesson.duration / 60)} phút` : ''}
        </p>
        {lesson.quiz && (
          <Link to={ROUTES.classroomQuiz(lesson.quiz._id)} className="mt-3 inline-block">
            <Button size="sm" leftIcon={<Icon name="ClipboardList" size={14} />}>
              Làm bài kiểm tra{lesson.quiz.title ? `: ${lesson.quiz.title}` : ''}
            </Button>
          </Link>
        )}
      </header>

      {lesson.type === 'video' && url && (
        <Card className="overflow-hidden p-0">
          <div className="aspect-video bg-black">
            <Suspense fallback={<Skeleton className="h-full w-full" />}>
              <ReactPlayer
                ref={playerRef}
                url={url}
                width="100%"
                height="100%"
                controls
                onPlay={() => {
                  setPlaying(true);
                  learningTracker.setState({ playing: true });
                  learningTracker.track('player_state_changed', {
                    state: 'playing',
                    position: Math.round(playerRef.current?.getCurrentTime?.() ?? 0),
                  }, { lessonId: lesson._id });
                }}
                onPause={() => {
                  setPlaying(false);
                  learningTracker.setState({ playing: false });
                  learningTracker.track('player_state_changed', {
                    state: 'paused',
                    position: Math.round(playerRef.current?.getCurrentTime?.() ?? 0),
                  }, { lessonId: lesson._id });
                }}
                onEnded={() => {
                  learningTracker.track('player_state_changed', {
                    state: 'ended',
                    position: Math.round(lastPositionRef.current),
                  }, { lessonId: lesson._id });
                }}
                onProgress={handleProgress}
                onSeek={(seconds) => {
                  learningTracker.track('video_seeked', {
                    toPosition: Math.round(seconds),
                  }, { lessonId: lesson._id });
                }}
                config={{
                  youtube: { playerVars: { rel: 0, modestbranding: 1 } },
                }}
              />
            </Suspense>
          </div>
          {lesson.videoProvider === 'youtube' && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-3 py-2 text-xs text-text-muted">
              <span>Video không phát được do chủ sở hữu tắt nhúng?</span>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-primary hover:underline"
              >
                Mở trên YouTube ↗
              </a>
            </div>
          )}
        </Card>
      )}

      {lesson.type === 'video' && !url && (
        <Alert variant="warning" title="Video chưa sẵn sàng">
          Giảng viên chưa gắn video cho bài này.
        </Alert>
      )}

      {lesson.type === 'text' && (
        <Card className="p-6 sm:p-10">
          {lesson.content ? (
            <article className="mx-auto max-w-2xl whitespace-pre-wrap wrap-break-word text-base leading-relaxed text-text">
              {lesson.content}
            </article>
          ) : (
            <EmptyState
              icon="FileText"
              title="Chưa có nội dung"
              description="Giảng viên chưa soạn nội dung cho bài học này."
              size="sm"
            />
          )}
        </Card>
      )}
    </div>
  );
}
