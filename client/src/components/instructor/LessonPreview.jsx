/**
 * `LessonPreview` — right pane of the curriculum builder.
 *
 * Mimics what the enrolled student sees on the lesson player so the
 * instructor can sanity-check formatting without bouncing between tabs:
 *   - Video lessons render a `react-player` instance (cloudinary, YouTube,
 *     and Vimeo URLs are all handled by the same component).
 *   - Reading lessons render the raw text in a `whitespace-pre-wrap`
 *     article — exactly the same surface the player uses, so there is
 *     no preview-vs-production drift.
 *
 * The component is purely presentational. The parent decides which lesson
 * is selected and forwards "Edit / Manage quiz" intents back through the
 * `onEdit` and `onManageQuiz` callbacks so the modal lifecycle stays in
 * one place.
 *
 * `react-player` is loaded lazily because the bundle is heavy and the
 * preview is only useful once the instructor actually clicks a lesson.
 */

import { Suspense } from 'react';

import {
  Badge,
  Button,
  EmptyState,
  Icon,
  Spinner,
} from '../ui/index.js';
import { lazyWithReload } from '../../utils/lazyWithReload.js';

const ReactPlayer = lazyWithReload(() => import('react-player'));

const formatRuntime = (seconds) => {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  if (total === 0) return '—';
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (hours > 0) {
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  }
  if (minutes > 0) {
    return secs > 0 ? `${minutes}m ${secs}s` : `${minutes}m`;
  }
  return `${secs}s`;
};

function VideoStage({ lesson, course }) {
  if (!lesson.videoUrl) {
    return (
      <div className="aspect-video w-full overflow-hidden rounded-xl border border-border bg-bg-subtle">
        <div className="flex h-full items-center justify-center p-6 text-center">
          <EmptyState
            icon="VideoOff"
            title="Chưa có video"
            description="Tải video lên hoặc dán URL YouTube / Vimeo để xem trước tại đây."
            size="sm"
          />
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black shadow-lg">
        <Suspense
          fallback={
            <div className="absolute inset-0 flex items-center justify-center">
              <Spinner label="Đang tải trình phát…" />
            </div>
          }
        >
          <ReactPlayer
            src={lesson.videoUrl}
            controls
            width="100%"
            height="100%"
            poster={course?.thumbnail?.url ?? course?.thumbnail}
            style={{ position: 'absolute', inset: 0 }}
          />
        </Suspense>
      </div>
      {lesson.videoProvider === 'youtube' && (
        <p className="mt-2 text-xs text-text-muted">
          Video không phát được do chủ sở hữu tắt nhúng?{' '}
          <a
            href={lesson.videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-primary hover:underline"
          >
            Mở trên YouTube ↗
          </a>
        </p>
      )}
    </div>
  );
}

function TextStage({ lesson }) {
  if (!lesson.content?.trim()) {
    return (
      <div className="rounded-xl border border-border bg-bg-subtle p-8">
        <EmptyState
          icon="FileText"
          title="Chưa có nội dung"
          description="Mở trình soạn thảo để viết nội dung bài học."
          size="sm"
        />
      </div>
    );
  }
  return (
    <article className="rounded-xl border border-border bg-bg-subtle p-6 sm:p-10">
      <div className="mx-auto max-w-2xl whitespace-pre-wrap wrap-break-word text-base leading-relaxed text-text">
        {lesson.content}
      </div>
    </article>
  );
}

function PreviewHeader({ lesson, sectionTitle, onEdit, onManageQuiz }) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-text-muted">
          {sectionTitle ?? 'Bài học'} · {lesson.type === 'video' ? 'Bài học video' : 'Bài đọc'} · {formatRuntime(lesson.duration)}
        </p>
        <h2 className="text-2xl font-semibold tracking-tight text-text sm:text-3xl">
          {lesson.title}
        </h2>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {lesson.videoProvider === 'youtube' && (
            <Badge variant="danger" size="sm">
              YouTube
            </Badge>
          )}
          {lesson.isFreePreview && (
            <Badge variant="info" size="sm">
              Xem trước miễn phí
            </Badge>
          )}
          {lesson.hasQuiz && (
            <Badge variant="success" size="sm">
              Có bài kiểm tra
            </Badge>
          )}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={onEdit}
          leftIcon={<Icon name="Pencil" size={14} />}
        >
          Chỉnh sửa bài học
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={onManageQuiz}
          leftIcon={<Icon name="ListChecks" size={14} />}
        >
          {lesson.hasQuiz ? 'Chỉnh sửa bài kiểm tra' : 'Thêm bài kiểm tra'}
        </Button>
      </div>
    </header>
  );
}

export function LessonPreview({
  lesson,
  course,
  sectionTitle,
  loading = false,
  onEdit,
  onManageQuiz,
}) {
  if (loading) {
    return (
      <div className="flex h-full min-h-80 items-center justify-center rounded-xl border border-border bg-bg">
        <Spinner label="Đang tải bài học…" />
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="flex h-full min-h-80 items-center justify-center rounded-xl border border-dashed border-border-strong bg-bg-subtle p-10">
        <EmptyState
          icon="MousePointerClick"
          title="Chọn một bài học để xem trước"
          description="Nhấp vào bất kỳ bài học nào trong chương trình để xem chính xác những gì học viên đã đăng ký sẽ trải nghiệm."
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PreviewHeader
        lesson={lesson}
        sectionTitle={sectionTitle}
        onEdit={() => onEdit(lesson)}
        onManageQuiz={() => onManageQuiz(lesson)}
      />
      {lesson.type === 'video' ? (
        <VideoStage lesson={lesson} course={course} />
      ) : (
        <TextStage lesson={lesson} />
      )}
    </div>
  );
}

export default LessonPreview;
