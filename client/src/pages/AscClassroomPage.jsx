/**
 * AscClassroomPage — ASC learner's course outline (docs/Math.md §3, §11).
 * Reachable only with an active ASC session (post /activate); the API
 * resolves identity server-side from the ASC token.
 */

import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';

import { Seo } from '../components/seo/index.js';
import {
  Alert,
  Card,
  EmptyState,
  Icon,
  Skeleton,
} from '../components/ui/index.js';
import { getLearningContext } from '../services/learning.service.js';
import { getAscSession } from '../utils/ascSession.js';
import { ROUTES } from '../utils/constants.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export default function AscClassroomPage() {
  const session = getAscSession();
  useDocumentTitle(session?.classroomTitle ?? 'Lớp học');
  const [context, setContext] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!session?.token) return;
    let cancelled = false;
    getLearningContext()
      .then((data) => {
        if (cancelled) return;
        setContext(data?.context ?? null);
        setStatus('ready');
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err?.message ?? 'Không thể tải nội dung lớp.');
        setStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, [session?.token]);

  if (!session?.token) {
    return <Navigate to={ROUTES.classroomActivate} replace />;
  }

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-8 lg:py-10">
      <Seo title={session.classroomTitle ?? 'Lớp học'} noIndex />

      <header className="mb-6 space-y-1">
        <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">
          {session.pseudonym}
        </p>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-text">
          {context?.classroom?.title ?? session.classroomTitle ?? 'Lớp học'}
        </h1>
        {context?.course && (
          <p className="text-sm text-text-muted">{context.course.title}</p>
        )}
      </header>

      {status === 'loading' && (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-xl" />
          ))}
        </div>
      )}

      {status === 'error' && (
        <Alert variant="danger" title="Không tải được lớp học">
          {error}
        </Alert>
      )}

      {status === 'ready' && context && (
        <div className="space-y-6">
          {(context.sections ?? []).length === 0 && (
            <EmptyState
              icon="BookOpen"
              title="Chưa có bài học"
              description="Giáo viên chưa xuất bản nội dung cho lớp này."
            />
          )}
          {(context.sections ?? []).map((section) => (
            <section key={section._id}>
              <h2 className="mb-2 text-sm font-semibold uppercase tracking-wider text-text-muted">
                {section.title}
              </h2>
              <Card className="divide-y divide-border p-0">
                {(section.lessons ?? []).map((lesson) => (
                  <Link
                    key={lesson._id}
                    to={ROUTES.classroomLesson(lesson._id)}
                    className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-bg-subtle"
                  >
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon
                        name={lesson.type === 'video' ? 'PlayCircle' : 'FileText'}
                        size={18}
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-text">
                        {lesson.title}
                      </span>
                      <span className="block text-xs text-text-muted">
                        {lesson.type === 'video' ? 'Video' : 'Bài đọc'}
                        {lesson.duration ? ` · ${Math.round(lesson.duration / 60)} phút` : ''}
                      </span>
                    </span>
                    <Icon name="ChevronRight" size={16} className="text-text-muted" />
                  </Link>
                ))}
              </Card>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
