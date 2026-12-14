/**
 * `FaqAccordion` — six common questions wrapped in the shared `Accordion`
 * primitive. Doubles as SEO surface (each answer is plain text in the
 * DOM even when the panel is collapsed, since `Accordion` mounts the
 * panel content lazily — but the section is structured so a future
 * static-render pass can swap in a JSON-LD FAQPage block effortlessly).
 */

import { Accordion } from '../ui/index.js';
import { Reveal } from '../layout/index.js';

const FAQS = [
  {
    id: 'free',
    title: 'Có khóa học miễn phí không?',
    content:
      'Có. Mỗi danh mục đều có các khóa học miễn phí được tuyển chọn. Nhiều khóa học trả phí cũng cung cấp bài học xem trước miễn phí để bạn trải nghiệm cách giảng dạy trước khi đăng ký.',
  },
  {
    id: 'access',
    title: 'Tôi có quyền truy cập trong bao lâu sau khi đăng ký?',
    content:
      'Sau khi đăng ký khóa học, bạn được quyền truy cập trọn đời. Bạn có thể xem lại bất kỳ bài học nào, tải lại chứng chỉ hoặc tiếp tục từ vị trí đã dừng — bất cứ lúc nào, trên mọi thiết bị.',
  },
  {
    id: 'certificates',
    title: 'Chứng chỉ có giá trị thực tế không?',
    content:
      'Mỗi chứng chỉ có mã xác minh duy nhất và liên kết đến hồ sơ công khai của bạn để mọi người có thể kiểm tra. Nhiều học viên sử dụng chứng chỉ trong hồ sơ năng lực hoặc các kỳ đánh giá công việc.',
  },
  {
    id: 'devices',
    title: 'Tôi có thể học trên điện thoại không?',
    content:
      'Lumen là ứng dụng web tương thích với mọi kích thước màn hình — bài học, bài kiểm tra và tiến độ được đồng bộ trên máy tính, máy tính bảng và điện thoại. Ứng dụng di động riêng đang nằm trong lộ trình phát triển.',
  },
  {
    id: 'instructors',
    title: 'Ai là người giảng dạy các khóa học?',
    content:
      'Giảng viên là những người đang làm việc trong ngành như kỹ sư, nhà thiết kế, chuyên viên tiếp thị và nhà khoa học dữ liệu. Mỗi khóa học đều được xét duyệt thủ công trước khi xuất bản nhằm duy trì chất lượng.',
  },
  {
    id: 'refunds',
    title: 'Nếu khóa học không phù hợp với tôi thì sao?',
    content:
      'Mỗi khóa học trả phí đều có thời hạn yêu cầu hoàn tiền 30 ngày mà không cần nêu lý do. Nếu khóa học không phù hợp, hãy liên hệ bộ phận hỗ trợ để được hoàn tiền đầy đủ.',
  },
];

export function FaqAccordion() {
  return (
    <section
      aria-labelledby="faq-heading"
      className="mx-auto max-w-3xl px-6 py-16 lg:py-20"
    >
      <Reveal className="text-center mb-10">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
          Giải đáp thắc mắc
        </p>
        <h2
          id="faq-heading"
          className="mt-3 text-2xl sm:text-3xl font-semibold tracking-tight text-text"
        >
          Câu hỏi thường gặp
        </h2>
      </Reveal>

      <Reveal>
        <Accordion items={FAQS} type="single" />
      </Reveal>
    </section>
  );
}

export default FaqAccordion;
