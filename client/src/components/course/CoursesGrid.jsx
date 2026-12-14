/**
 * `CoursesGrid` — render-state machine for the catalog grid.
 *
 * Owns the four UI states the catalog cycles through:
 *   - `loading` → 8 skeleton cards (no layout shift when data lands)
 *   - `error`   → inline `Alert` with a retry CTA; layout stays intact
 *   - `empty`   → `EmptyState` with reset CTA
 *   - `ready`   → animated grid of `CourseCard`s
 *
 * The component is presentational; the page above owns fetching,
 * pagination and URL state. Items appear with a staggered reveal so
 * the grid feels alive without distracting from the content (motion
 * gated globally via `MotionProvider`).
 */

import { useRef } from 'react';
import { animate, stagger } from 'animejs';

import { Alert, Button, EmptyState, Icon } from '../ui/index.js';
import { useAnimeScope, useMotionEnabled } from '../../motion/index.js';
import { durations } from '../../motion/motionTokens.js';
import { CourseCard } from './CourseCard.jsx';
import { CourseCardSkeleton } from './CourseCardSkeleton.jsx';
import { cn } from '../../utils/cn.js';

const SKELETON_COUNT = 8;

const GRID_CLASSES =
  'grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';

export function CoursesGrid({
  status,
  items,
  error,
  onRetry,
  onResetFilters,
  className,
}) {
  const gridRef = useRef(null);
  const motionEnabled = useMotionEnabled();
  useAnimeScope(() => {
    animate('[data-reveal]', {
      opacity: [0, 1],
      y: [12, 0],
      duration: durations.base,
      delay: stagger(40, { from: 'first' }),
      ease: 'out(3)',
    });
  }, [items, motionEnabled]);

  if (status === 'loading') {
    return (
      <ul className={cn(GRID_CLASSES, className)} aria-busy="true">
        {Array.from({ length: SKELETON_COUNT }).map((_, index) => (
          <li key={index}>
            <CourseCardSkeleton />
          </li>
        ))}
      </ul>
    );
  }

  if (status === 'error') {
    return (
      <div className={cn('space-y-4', className)}>
        <Alert variant="danger" title="Không thể tải danh sách khóa học">
          {error ?? 'Vui lòng kiểm tra kết nối và thử lại.'}
        </Alert>
        {onRetry && (
          <Button
            size="sm"
            variant="outline"
            onClick={onRetry}
            leftIcon={<Icon name="RotateCcw" size={14} />}
          >
            Thử lại
          </Button>
        )}
      </div>
    );
  }

  if (status === 'ready' && items.length === 0) {
    return (
      <EmptyState
        icon="SearchX"
        title="Không có khóa học phù hợp với bộ lọc của bạn"
        description="Hãy thử bỏ bớt một vài bộ lọc — còn rất nhiều khóa học đang chờ bạn khám phá."
        action={
          onResetFilters ? (
            <Button onClick={onResetFilters} leftIcon={<Icon name="RotateCcw" size={14} />}>
              Xóa bộ lọc
            </Button>
          ) : null
        }
        className={className}
      />
    );
  }

  return (
    <ul ref={gridRef} className={cn(GRID_CLASSES, className)}>
      {items.map((course) => (
        <li key={course._id ?? course.slug} data-reveal>
          <CourseCard course={course} />
        </li>
      ))}
    </ul>
  );
}

export default CoursesGrid;
