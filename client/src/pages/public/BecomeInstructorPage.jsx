/**
 * `BecomeInstructorPage` — `/teach`.
 *
 * Marketing pitch for prospective instructors. Surfaces the value
 * proposition (revenue share, audience, support), explains the
 * application flow, and CTAs into either the application form (when
 * one ships) or the existing register flow as a sensible fallback.
 *
 * Static, no data fetching — designed to be SEO-indexable and link-
 * shareable on social. Visual language mirrors the landing page so a
 * visitor arriving from the navbar feels at home.
 */

import { Link } from 'react-router-dom';

import { Seo } from '../../components/seo/index.js';
import { Button, Icon } from '../../components/ui/index.js';
import { useAuth } from '../../context/useAuth.js';
import { ROUTES } from '../../utils/constants.js';

const VALUE_PROPS = [
  {
    icon: 'CircleDollarSign',
    title: 'Giữ lại phần lớn thu nhập của bạn',
    body: 'Giảng viên nhận tối đa 85% doanh thu ròng từ khóa học. Khoản thanh toán được thực hiện hai lần mỗi tháng kèm bảng kê chi tiết.',
  },
  {
    icon: 'Users',
    title: 'Tiếp cận người học có động lực',
    body: 'Danh mục được tuyển chọn giúp khóa học của bạn tiếp cận những người thực sự đang tìm kiếm nội dung đó — thay vì bị chìm giữa hàng chục nghìn khóa học tương tự.',
  },
  {
    icon: 'Sparkles',
    title: 'Công cụ sản xuất nội dung, không phải giấy tờ rườm rà',
    body: 'Công cụ xây dựng chương trình học kéo-thả, tải video với phát trực tuyến thích ứng, tạo bài kiểm tra, chứng chỉ và phân tích dữ liệu — tất cả trong cùng một nền tảng.',
  },
  {
    icon: 'LifeBuoy',
    title: 'Hỗ trợ biên tập trước khi xuất bản',
    body: 'Mỗi khóa học đều được đội ngũ học tập xem xét và góp ý — từ đề cương, thời lượng bài học đến bước kiểm tra chất lượng cuối cùng trước khi xuất bản.',
  },
];

const STEPS = [
  {
    title: 'Đề xuất ý tưởng khóa học',
    body: 'Hãy cho chúng tôi biết bạn muốn giảng dạy điều gì, dành cho ai và học viên sẽ tạo ra sản phẩm gì sau khóa học. Chúng tôi phản hồi trong vòng năm ngày làm việc bằng góp ý hoặc lời mời đăng ký.',
  },
  {
    title: 'Xây dựng khóa học bằng bộ công cụ của chúng tôi',
    body: 'Sử dụng công cụ xây dựng chương trình học để lập các mô-đun, tải video và đính kèm tài nguyên. Bạn có thể chỉnh sửa bản nháp tùy ý — nội dung sẽ không xuất hiện công khai cho đến khi bạn xuất bản.',
  },
  {
    title: 'Xét duyệt và ra mắt',
    body: 'Gửi khóa học để xét duyệt biên tập. Chúng tôi cung cấp góp ý có thể thực hiện trong vòng bảy ngày; khi khóa học sẵn sàng, chúng tôi phối hợp thông báo ra mắt đến các nhóm học viên phù hợp.',
  },
  {
    title: 'Tạo thu nhập, cải tiến và phát triển',
    body: 'Theo dõi lượt đăng ký, mức độ hoàn thành và thu nhập trên bảng điều khiển. Cập nhật bài học khi lĩnh vực thay đổi để học viên luôn tiếp cận nội dung mới.',
  },
];

const FAQ = [
  {
    q: 'Tôi có cần là nhà giáo dục chuyên nghiệp không?',
    a: 'Không. Phần lớn giảng viên hàng đầu của chúng tôi là những người làm nghề thực tế — kỹ sư, nhà thiết kế, nhà sáng lập — chia sẻ chính những gì họ triển khai trong công việc. Đội ngũ biên tập hỗ trợ về nhịp độ và cấu trúc để bạn tập trung vào nội dung chuyên môn.',
  },
  {
    q: 'Loại khóa học nào có hiệu quả tốt nhất?',
    a: 'Các khóa học theo dự án kết thúc bằng sản phẩm cụ thể (ứng dụng đã triển khai, sản phẩm đưa vào hồ sơ năng lực hoặc API hoạt động được) thường có hiệu quả tốt hơn thư viện nội dung không có mục tiêu rõ ràng. Nên hướng tới 2–6 giờ video tập trung; phần lớn khóa học bán chạy của chúng tôi nằm trong khoảng này.',
  },
  {
    q: 'Việc thanh toán được thực hiện như thế nào?',
    a: 'Bạn cấu hình phương thức nhận tiền trong phần cài đặt giảng viên (hiện tại là Stripe Connect, PayPal sẽ được hỗ trợ sau). Chúng tôi thanh toán vào ngày 1 và ngày 16 hằng tháng, kèm bảng kê minh bạch về lượt đăng ký, hoàn tiền và phí nền tảng.',
  },
  {
    q: 'Có yêu cầu độc quyền nội dung không?',
    a: 'Lumen LMS không yêu cầu độc quyền. Bạn có thể xuất bản cùng nội dung ở nơi khác; chúng tôi chỉ đề nghị phiên bản trên Lumen phải đầy đủ tính năng và nội dung, không cố ý làm giảm chất lượng.',
  },
];

export default function BecomeInstructorPage() {
  const { isAuthenticated, isInstructor, isAdmin } = useAuth();
  const ctaTarget = isAuthenticated
    ? isInstructor || isAdmin
      ? ROUTES.instructor
      : ROUTES.dashboard
    : `${ROUTES.register}?next=${encodeURIComponent(ROUTES.teach)}`;
  const ctaLabel = isAuthenticated
    ? isInstructor || isAdmin
      ? 'Mở bảng điều khiển giảng viên'
      : 'Gửi đăng ký từ bảng điều khiển'
    : 'Đăng ký làm giảng viên';

  return (
    <>
      <Seo
        title="Giảng dạy trên Lumen LMS"
        description="Chia sẻ chuyên môn, tiếp cận người học có động lực trên toàn thế giới và tạo thu nhập từ khóa học của bạn. Tham gia chương trình giảng viên Lumen LMS."
        url="/teach"
      />

      <div className="bg-bg">
        {/* Hero ------------------------------------------------------ */}
        <section className="relative isolate overflow-hidden border-b border-border">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-br from-primary/15 via-transparent to-info/10"
          />
          <div className="mx-auto max-w-5xl px-6 py-20 sm:py-28">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              Giảng dạy trên Lumen LMS
            </p>
            <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-tight text-text sm:text-5xl">
              Biến những sản phẩm và kiến thức bạn tạo ra thành khóa học mà hàng nghìn
              học viên có thể theo học đến cùng.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-text-muted">
              Giảng viên Lumen nhận tối đa 85% doanh thu, được hỗ trợ biên tập
              và tiếp cận cộng đồng học viên đã được tuyển chọn, đang chủ động
              tìm kiếm đúng nội dung bạn giảng dạy.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to={ctaTarget}>
                <Button size="lg" rightIcon={<Icon name="ArrowRight" size={18} />}>
                  {ctaLabel}
                </Button>
              </Link>
              <a href="#how-it-works">
                <Button
                  size="lg"
                  variant="outline"
                  leftIcon={<Icon name="Workflow" size={18} />}
                >
                  Xem cách thức hoạt động
                </Button>
              </a>
            </div>
          </div>
        </section>

        {/* Value props ----------------------------------------------- */}
        <section className="border-b border-border">
          <div className="mx-auto max-w-5xl px-6 py-20">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-text-subtle">
              Vì sao nên giảng dạy cùng chúng tôi
            </p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-text sm:text-3xl">
              Được xây dựng cho giảng viên muốn tập trung tạo khóa học, thay vì phải vật lộn với hệ thống quản lý nội dung.
            </h2>

            <ul className="mt-10 grid gap-6 sm:grid-cols-2">
              {VALUE_PROPS.map((item) => (
                <li
                  key={item.title}
                  className="rounded-xl border border-border bg-bg p-6"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon name={item.icon} size={20} />
                  </span>
                  <h3 className="mt-4 text-lg font-semibold text-text">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-text-muted">
                    {item.body}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Steps ----------------------------------------------------- */}
        <section
          id="how-it-works"
          className="scroll-mt-24 border-b border-border bg-bg-muted/40"
        >
          <div className="mx-auto max-w-3xl px-6 py-20">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-text-subtle">
              Cách thức hoạt động
            </p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-text sm:text-3xl">
              Từ ý tưởng đến khoản thanh toán đầu tiên trong bốn bước.
            </h2>

            <ol className="mt-10 space-y-6">
              {STEPS.map((step, index) => (
                <li
                  key={step.title}
                  className="relative rounded-xl border border-border bg-bg p-6"
                >
                  <span className="absolute -top-3 left-6 inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-fg shadow">
                    {index + 1}
                  </span>
                  <h3 className="text-lg font-semibold text-text">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-text-muted">
                    {step.body}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Earnings hint --------------------------------------------- */}
        <section className="border-b border-border">
          <div className="mx-auto grid max-w-5xl items-center gap-10 px-6 py-20 lg:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-text-subtle">
                Thu nhập, rõ ràng và minh bạch
              </p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-text sm:text-3xl">
                Bạn giữ lại tối đa 85% doanh thu ròng.
              </h2>
              <p className="mt-4 leading-relaxed text-text-muted">
                Doanh thu ròng là số tiền về tài khoản của bạn sau khi trừ phí
                đơn vị xử lý thanh toán và thuế áp dụng. Lumen thu 15% phí nền tảng
                cố định — không có những khoản giảm giá khuyến mãi mờ ám ngầm
                bào mòn phần thu nhập của bạn.
              </p>
              <ul className="mt-6 space-y-3 text-sm text-text-muted">
                <li className="flex items-start gap-2.5">
                  <Icon name="Check" size={16} className="mt-0.5 text-success" />
                  Thanh toán hai lần mỗi tháng qua Stripe Connect
                </li>
                <li className="flex items-start gap-2.5">
                  <Icon name="Check" size={16} className="mt-0.5 text-success" />
                  Bảng kê chi tiết tách rõ hoàn tiền và bút toán đảo
                </li>
                <li className="flex items-start gap-2.5">
                  <Icon name="Check" size={16} className="mt-0.5 text-success" />
                  Không điều khoản quảng bá chéo hay ép giảm giá
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-border bg-bg-muted/40 p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-text-subtle">
                Mẫu bảng thanh toán hằng tháng
              </p>
              <dl className="mt-6 space-y-3 text-sm">
                <div className="flex justify-between border-b border-border pb-3">
                  <dt className="text-text-muted">Lượt đăng ký (120 × $29)</dt>
                  <dd className="font-medium text-text">$3,480</dd>
                </div>
                <div className="flex justify-between border-b border-border pb-3">
                  <dt className="text-text-muted">Hoàn tiền (3)</dt>
                  <dd className="font-medium text-text">- $87</dd>
                </div>
                <div className="flex justify-between border-b border-border pb-3">
                  <dt className="text-text-muted">Phí xử lý thanh toán</dt>
                  <dd className="font-medium text-text">- $108</dd>
                </div>
                <div className="flex justify-between border-b border-border pb-3">
                  <dt className="text-text-muted">Phí nền tảng (15%)</dt>
                  <dd className="font-medium text-text">- $493</dd>
                </div>
                <div className="flex justify-between pt-2 text-base">
                  <dt className="font-semibold text-text">Bạn nhận được</dt>
                  <dd className="font-semibold text-success">$2,792</dd>
                </div>
              </dl>
              <p className="mt-4 text-xs text-text-subtle">
                Chỉ mang tính minh họa — con số thực tế tùy thuộc vào giá,
                số lượng và thuế áp dụng.
              </p>
            </div>
          </div>
        </section>

        {/* FAQ ------------------------------------------------------- */}
        <section className="border-b border-border bg-bg-muted/40">
          <div className="mx-auto max-w-3xl px-6 py-20">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-text-subtle">
              Câu hỏi thường gặp
            </p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-text sm:text-3xl">
              Những câu hỏi giảng viên đặt ra trước khi đăng ký.
            </h2>

            <dl className="mt-10 space-y-6">
              {FAQ.map((item) => (
                <div
                  key={item.q}
                  className="rounded-xl border border-border bg-bg p-6"
                >
                  <dt className="text-base font-semibold text-text">
                    {item.q}
                  </dt>
                  <dd className="mt-2 text-sm leading-relaxed text-text-muted">
                    {item.a}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* CTA ------------------------------------------------------- */}
        <section className="bg-linear-to-br from-primary via-primary-hover to-info text-white">
          <div className="mx-auto max-w-3xl px-6 py-16 text-center">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Sẵn sàng giảng dạy những gì bạn tạo ra chưa?
            </h2>
            <p className="mt-3 leading-relaxed text-white/85">
              Đơn đăng ký chỉ mất khoảng mười phút. Chúng tôi phản hồi trong
              vòng năm ngày làm việc.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link to={ctaTarget}>
                <Button
                  size="lg"
                  variant="secondary"
                  rightIcon={<Icon name="ArrowRight" size={18} />}
                >
                  {ctaLabel}
                </Button>
              </Link>
              <a href="mailto:hello@lumen.lms?subject=Instructor%20application">
                <Button
                  size="lg"
                  variant="ghost"
                  className="text-white hover:bg-white/10"
                  leftIcon={<Icon name="Mail" size={18} />}
                >
                  Gửi email cho đội ngũ
                </Button>
              </a>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
