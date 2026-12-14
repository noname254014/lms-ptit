/**
 * `AboutPage` — `/about`.
 *
 * Brand / mission page linked from the footer. Stays purely static (no
 * data fetching) so it can render instantly and double as a high-trust
 * landing target from press, partnerships and email signatures.
 *
 * Layout: hero strip → mission → product pillars → team principles →
 * CTA back into the catalog. Composed from the same UI primitives used
 * by the marketing landing page so the visual language stays consistent.
 */

import { Link } from 'react-router-dom';

import { Seo } from '../../components/seo/index.js';
import { Button, Icon } from '../../components/ui/index.js';
import { ROUTES } from '../../utils/constants.js';

const PILLARS = [
  {
    icon: 'Sparkles',
    title: 'Dự án là trọng tâm',
    body: 'Mỗi khóa học kết thúc bằng một sản phẩm bạn có thể giới thiệu: ứng dụng đã triển khai, API hoạt động được hay sản phẩm đưa vào hồ sơ năng lực. Bài học tồn tại để gỡ vướng cho dự án, chứ không phải ngược lại.',
  },
  {
    icon: 'ShieldCheck',
    title: 'Giá cả trung thực và quyền truy cập lâu dài',
    body: 'Không chiêu trò bán hàng, không những dòng chữ nhỏ về “truy cập trọn đời”. Nếu giảng viên gỡ khóa học, học viên đã trả phí vẫn giữ quyền truy cập ít nhất 12 tháng.',
  },
  {
    icon: 'Users',
    title: 'Cộng đồng hơn là kho nội dung khổng lồ',
    body: 'Một diễn đàn thảo luận nhỏ gọn, sôi động cùng các buổi gặp gỡ hàng tuần còn tốt hơn thư viện 30.000 khóa học bỏ hoang. Chúng tôi tuyển chọn kỹ lưỡng và giữ danh mục tập trung.',
  },
  {
    icon: 'Award',
    title: 'Chứng chỉ có thể xác minh',
    body: 'Mỗi chứng chỉ đều có mã ID có chữ ký có thể kiểm tra trên sổ đăng ký công khai — những gì bạn đã hoàn thành không thể làm giả, và những gì bạn chưa học cũng không thể tự nhận.',
  },
];

const PRINCIPLES = [
  {
    title: 'Khả năng tiếp cận không phải thứ bổ sung.',
    body: 'Chuẩn WCAG 2.1 AA là mức tối thiểu chúng tôi phát hành, không phải mục tiêu xa vời hứa cho quý sau. Điều hướng bằng bàn phím, nhãn cho trình đọc màn hình và hỗ trợ giảm chuyển động nằm trong mọi thay đổi code.',
  },
  {
    title: 'Hiệu năng là một tính năng.',
    body: 'Trang tải dưới hai giây trên điện thoại tầm trung qua mạng 4G. Chúng tôi đo lường, theo dõi và từ chối hợp nhất những thay đổi làm hỏng chỉ số này.',
  },
  {
    title: 'Quyền riêng tư là mặc định.',
    body: 'Không trình theo dõi quảng cáo, không lấy dấu thiết bị, không bán dữ liệu. Những cookie duy nhất chúng tôi đặt là những cookie nền tảng thực sự không thể vận hành thiếu.',
  },
  {
    title: 'Mở theo thiết kế.',
    body: 'Lộ trình công khai, nhật ký thay đổi công khai, trang trạng thái công khai. Bất ngờ chỉ nên có trong tác phẩm hư cấu, không nên có trong phần mềm sự nghiệp của bạn dựa vào.',
  },
];

const STATS = [
  { value: '12.400+', label: 'Học viên đang hoạt động' },
  { value: '180+', label: 'Khóa học đã xuất bản' },
  { value: '94%', label: 'Hài lòng khi hoàn thành khóa học' },
  { value: '24/7', label: 'Học tập tự do' },
];

export default function AboutPage() {
  return (
    <>
      <Seo
        title="Giới thiệu"
        description="Tìm hiểu Lumen LMS là gì, ai xây dựng nền tảng và sứ mệnh phía sau — mang đến cơ hội học tập thực tiễn, dựa trên dự án cho tất cả mọi người."
        url="/about"
      />

      <div className="bg-bg">
        {/* Hero ------------------------------------------------------ */}
        <section className="relative isolate overflow-hidden border-b border-border">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-br from-primary/10 via-transparent to-info/10"
          />
          <div className="mx-auto max-w-5xl px-6 py-20 sm:py-24">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              Giới thiệu Lumen LMS
            </p>
            <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-tight text-text sm:text-5xl">
              Học tập thực tiễn theo dự án — được xây dựng cho những sự nghiệp
              mọi người thực sự khao khát.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-text-muted">
              Chúng tôi xây dựng Lumen LMS vì khoảng cách giữa &ldquo;đã xem
              một hướng dẫn&rdquo; và &ldquo;đã tạo ra sản phẩm thực tế&rdquo; đang
              ngày càng rộng, chứ không thu hẹp. Khóa học của chúng tôi ngắn gọn,
              rõ ràng và kết thúc bằng việc bạn đã tự tay xây dựng được sản phẩm.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to={ROUTES.catalog}>
                <Button size="lg" rightIcon={<Icon name="ArrowRight" size={18} />}>
                  Khám phá khóa học
                </Button>
              </Link>
              <Link to={ROUTES.teach}>
                <Button
                  size="lg"
                  variant="outline"
                  leftIcon={<Icon name="GraduationCap" size={18} />}
                >
                  Giảng dạy trên Lumen
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Stats ----------------------------------------------------- */}
        <section className="border-b border-border bg-bg-muted/40">
          <div className="mx-auto grid max-w-5xl grid-cols-2 gap-8 px-6 py-12 sm:grid-cols-4">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <p className="text-3xl font-semibold tracking-tight text-text sm:text-4xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-sm text-text-muted">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Mission --------------------------------------------------- */}
        <section className="mx-auto max-w-3xl px-6 py-20">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-text-subtle">
            Sứ mệnh của chúng tôi
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-text sm:text-3xl">
            Mang đến cơ hội nâng cao kỹ năng chất lượng cao cho bất kỳ ai có
            kết nối internet và một buổi chiều rảnh.
          </h2>
          <p className="mt-5 leading-relaxed text-text-muted">
            Chúng tôi không tin vào mô hình &ldquo;thư viện khóa học không bao giờ
            học hết&rdquo;. Mỗi khóa học trên Lumen đủ nhỏ để hoàn thành trong vài
            ngày, đủ chặt chẽ để tạo ra sản phẩm thực tế, và được hậu thuẫn bởi
            cộng đồng cố vấn đã tự tay triển khai công việc đó.
          </p>
          <p className="mt-4 leading-relaxed text-text-muted">
            Chúng tôi là một đội ngũ nhỏ, làm việc từ xa gồm kỹ sư, nhà thiết
            kế và nhà giáo dục — những người tự sử dụng nền tảng mình xây dựng,
            để học tập, cho đội nhóm của mình và cho các lớp học cùng bạn bè.
          </p>
        </section>

        {/* Pillars --------------------------------------------------- */}
        <section className="border-y border-border bg-bg-muted/40">
          <div className="mx-auto max-w-5xl px-6 py-20">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-text-subtle">
              Điểm khác biệt của Lumen
            </p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-text sm:text-3xl">
              Bốn trụ cột sản phẩm chúng tôi không thỏa hiệp.
            </h2>

            <ul className="mt-10 grid gap-6 sm:grid-cols-2">
              {PILLARS.map((pillar) => (
                <li
                  key={pillar.title}
                  className="rounded-xl border border-border bg-bg p-6"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon name={pillar.icon} size={20} />
                  </span>
                  <h3 className="mt-4 text-lg font-semibold text-text">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-text-muted">
                    {pillar.body}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Principles ------------------------------------------------ */}
        <section className="mx-auto max-w-3xl px-6 py-20">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-text-subtle">
            Cách chúng tôi xây dựng
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-text sm:text-3xl">
            Bốn nguyên tắc bạn có thể yêu cầu chúng tôi tuân thủ.
          </h2>
          <ol className="mt-8 space-y-6">
            {PRINCIPLES.map((principle, index) => (
              <li key={principle.title} className="flex gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-sm font-semibold text-primary">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 className="text-base font-semibold text-text">
                    {principle.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-text-muted">
                    {principle.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* CTA ------------------------------------------------------- */}
        <section className="border-t border-border bg-linear-to-br from-primary via-primary-hover to-info text-white">
          <div className="mx-auto max-w-3xl px-6 py-16 text-center">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Sẵn sàng xây dựng sản phẩm vào cuối tuần này chưa?
            </h2>
            <p className="mt-3 leading-relaxed text-white/85">
              Duyệt danh mục, chọn một khóa học hoàn thành chỉ trong một
              buổi chiều và bắt đầu từ vị trí hiện tại của bạn.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link to={ROUTES.catalog}>
                <Button
                  size="lg"
                  variant="secondary"
                  rightIcon={<Icon name="ArrowRight" size={18} />}
                >
                  Khám phá khóa học
                </Button>
              </Link>
              <Link to={ROUTES.register}>
                <Button
                  size="lg"
                  variant="ghost"
                  className="text-white hover:bg-white/10"
                >
                  Tạo tài khoản miễn phí
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
