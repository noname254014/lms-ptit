/**
 * `TestimonialGrid` — three social-proof quotes from placeholder learners.
 *
 * Static for v1. When real reviews ship later, swap the `TESTIMONIALS`
 * array for an API-backed list — the card markup is already shaped to
 * receive it.
 */

import { useRef } from 'react';

import { Avatar, Icon } from '../ui/index.js';
import { Reveal } from '../layout/index.js';
import { useStaggerInView } from '../../motion/index.js';

const TESTIMONIALS = [
  {
    name: 'Maya Patel',
    role: 'Lập trình viên frontend · Berlin',
    quote:
      'Tôi đã thử bốn nền tảng khác trước khi đến Lumen. Các bài kiểm tra thực hành chính là thứ giúp kiến thức thấm nhuần — tôi hoàn thành trang portfolio đầu tiên chỉ trong ba tuần.',
  },
  {
    name: 'Jordan Reyes',
    role: 'Người chuyển ngành · Toronto',
    quote:
      'Tính năng theo dõi tiến độ giúp tôi tiếp tục vào những ngày suýt bỏ cuộc. Nhận được chứng chỉ thực sự giống như vượt qua vạch đích.',
  },
  {
    name: 'Aiko Tanaka',
    role: 'Nhà thiết kế sản phẩm · Tokyo',
    quote:
      'Chất lượng khóa học vượt trội hơn bất kỳ nền tảng nào tôi từng dùng. Giảng viên thực sự trả lời câu hỏi và chương trình học được sắp xếp rất chu đáo.',
  },
];

export function TestimonialGrid() {
  const gridRef = useRef(null);
  useStaggerInView(gridRef, { margin: '-80px', distance: 65 });
  return (
    <section
      aria-labelledby="testimonials-heading"
      className="bg-bg-subtle border-y border-border"
    >
      <div className="mx-auto max-w-7xl px-6 py-16 lg:py-20">
        <Reveal className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Được người học yêu thích
          </p>
          <h2
            id="testimonials-heading"
            className="mt-3 text-2xl sm:text-3xl font-semibold tracking-tight text-text"
          >
            Những người đã hoàn thành, chia sẻ bằng lời của họ
          </h2>
        </Reveal>

        <ul
          ref={gridRef}
          className="grid gap-5 md:grid-cols-3"
        >
          {TESTIMONIALS.map((testimonial) => (
            <li
              key={testimonial.name}
              data-reveal
              className="relative rounded-2xl border border-border bg-bg p-6 shadow-xs"
            >
              <Icon
                name="Quote"
                size={28}
                className="absolute top-5 right-5 text-primary/20"
              />

              <blockquote className="text-sm text-text leading-relaxed">
                &ldquo;{testimonial.quote}&rdquo;
              </blockquote>

              <div className="mt-5 flex items-center gap-3">
                <Avatar name={testimonial.name} size="md" />
                <div>
                  <p className="text-sm font-semibold text-text">
                    {testimonial.name}
                  </p>
                  <p className="text-xs text-text-subtle">{testimonial.role}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default TestimonialGrid;
