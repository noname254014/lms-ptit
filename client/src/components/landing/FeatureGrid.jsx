/**
 * `FeatureGrid` — "Why learners choose us" section.
 *
 * Four equal tiles that reinforce the marketing pillars derived from the
 * product feature set: video lessons, auto-graded quizzes, progress
 * tracking, downloadable certificates. Each tile is intentionally short
 * (one icon + one headline + one line) so it scans during a quick scroll.
 */

import { useRef } from 'react';

import { Icon } from '../ui/index.js';
import { Reveal } from '../layout/index.js';
import { useStaggerInView } from '../../motion/index.js';

const FEATURES = [
  {
    icon: 'Video',
    title: 'Bài học video HD',
    description: 'Bài học được sản xuất chuyên nghiệp, hình ảnh sắc nét và phát mượt mà trên mọi thiết bị.',
    accent: 'text-primary bg-primary/10',
  },
  {
    icon: 'ClipboardCheck',
    title: 'Bài kiểm tra chấm điểm tự động',
    description: 'Củng cố kiến thức với phản hồi tức thì sau mỗi phần học.',
    accent: 'text-info bg-info/10',
  },
  {
    icon: 'TrendingUp',
    title: 'Theo dõi tiến độ',
    description: 'Xem chính xác bạn đã học đến đâu và đã tiến bộ như thế nào trong từng khóa học.',
    accent: 'text-success bg-success/10',
  },
  {
    icon: 'Award',
    title: 'Chứng chỉ có thể xác minh',
    description: 'Tải chứng chỉ có thể chia sẻ sau khi hoàn thành — phù hợp để bổ sung vào hồ sơ LinkedIn.',
    accent: 'text-warning bg-warning/10',
  },
];

export function FeatureGrid() {
  const gridRef = useRef(null);
  useStaggerInView(gridRef, { margin: '-80px' });
  return (
    <section
      aria-labelledby="features-heading"
      className="bg-bg-subtle border-y border-border"
    >
      <div className="mx-auto max-w-7xl px-6 py-16 lg:py-20">
        <Reveal className="max-w-2xl mb-12">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Vì sao chọn Lumen
          </p>
          <h2
            id="features-heading"
            className="mt-3 text-2xl sm:text-3xl font-semibold tracking-tight text-text"
          >
            Được xây dựng cho người học muốn thực sự hoàn thành
          </h2>
          <p className="mt-3 text-text-muted">
            Mỗi tính năng được thiết kế xoay quanh những khoảnh khắc khiến nhiều khóa học trực tuyến
            khiến người học bỏ cuộc — khoảng cách giữa xem và làm.
          </p>
        </Reveal>

        <ul
          ref={gridRef}
          className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {FEATURES.map((feature) => (
            <li
              key={feature.title}
              data-reveal
              className="rounded-2xl border border-border bg-bg p-6 transition-all
                duration-200 hover:-translate-y-0.5 hover:shadow-md
                hover:border-border-strong"
            >
              <span
                className={`inline-flex h-11 w-11 items-center justify-center
                  rounded-xl ${feature.accent}`}
              >
                <Icon name={feature.icon} size={22} />
              </span>
              <h3 className="mt-4 text-base font-semibold text-text">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm text-text-muted leading-relaxed">
                {feature.description}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default FeatureGrid;
