/**
 * `PrivacyPage` — `/privacy`.
 *
 * Static, plain-language Privacy Policy. Mirrors the structure of the
 * Terms page so users can navigate both with the same muscle memory.
 * Copy is intentionally specific about the categories of data we collect
 * and the third-party processors involved (none beyond hosting today).
 */

import { Seo } from '../../components/seo/index.js';
import LegalPage from './_LegalPage.jsx';

const PRIVACY_SECTIONS = [
  {
    id: 'who-we-are',
    title: 'Chúng tôi là ai',
    body: 'Lumen LMS là đơn vị kiểm soát dữ liệu cá nhân được xử lý thông qua nền tảng tại lumen.lms (gọi chung là “Dịch vụ”). Trong suốt chính sách này, “chúng tôi” ám chỉ đội ngũ Lumen LMS. Bạn có thể liên hệ với chúng tôi tại hello@lumen.lms cho mọi câu hỏi liên quan đến quyền riêng tư hoặc để thực hiện các quyền của chủ thể dữ liệu.',
  },
  {
    id: 'data-we-collect',
    title: 'Dữ liệu cá nhân chúng tôi thu thập',
    body: [
      'Dữ liệu tài khoản — tên, địa chỉ email, mật khẩu đã được băm, URL ảnh đại diện tùy chọn và vai trò được gán cho tài khoản (học viên, giảng viên, quản trị viên).',
      'Hoạt động học tập — các khóa học bạn đăng ký, bài học bạn đánh dấu đã hoàn thành, lượt làm bài kiểm tra, mã chứng chỉ và dấu thời gian của những sự kiện này. Chúng tôi sử dụng dữ liệu này để hiển thị bảng điều khiển, tính tiến độ và cấp chứng chỉ.',
      'Dữ liệu kỹ thuật — địa chỉ IP, thông tin trình duyệt (user-agent) và loại thiết bị, được ghi nhận trong nhật ký máy chủ tiêu chuẩn và sử dụng để xử lý lỗi, ngăn chặn hành vi lạm dụng và tạo số liệu phân tích sử dụng ở dạng tổng hợp.',
      'Dữ liệu liên lạc — tin nhắn bạn gửi cho bộ phận hỗ trợ và nội dung đánh giá hoặc bài đăng thảo luận mà bạn xuất bản.',
    ],
  },
  {
    id: 'how-we-use',
    title: 'Cách chúng tôi sử dụng dữ liệu của bạn',
    body: [
      'Vận hành Dịch vụ — xác thực bạn, cung cấp nội dung khóa học, lưu tiến độ học tập và cấp chứng chỉ hoàn thành.',
      'Liên lạc với bạn — gửi email giao dịch (xác minh, đặt lại mật khẩu, thông báo chứng chỉ sẵn sàng, biên nhận thanh toán) và, khi bạn đồng ý nhận, gửi một số cập nhật sản phẩm. Bạn có thể từ chối email tiếp thị bất cứ lúc nào trong Cài đặt → Thông báo.',
      'Bảo vệ nền tảng — phát hiện đăng ký gian lận, thực thi giới hạn tần suất và ứng phó với sự cố bảo mật.',
      'Cải thiện sản phẩm — phân tích các mẫu sử dụng đã được tổng hợp và ẩn danh để ưu tiên tính năng và khắc phục những bất tiện trong trải nghiệm người dùng.',
    ],
  },
  {
    id: 'legal-bases',
    title: 'Cơ sở pháp lý cho việc xử lý dữ liệu',
    body: 'Chúng tôi xử lý dữ liệu cá nhân dựa trên các cơ sở pháp lý được quy định trong GDPR và các quy định tương đương: thực hiện hợp đồng mà bạn tham gia khi tạo tài khoản; lợi ích hợp pháp của chúng tôi trong việc vận hành, bảo mật và cải thiện Dịch vụ; sự đồng ý rõ ràng của bạn đối với các tính năng tùy chọn (ví dụ: email tiếp thị); và việc tuân thủ nghĩa vụ pháp lý (ví dụ: lưu hồ sơ thuế đối với các khóa học trả phí).',
  },
  {
    id: 'cookies',
    title: 'Cookie và các công nghệ tương tự',
    body: [
      'Chúng tôi sử dụng một số lượng nhỏ cookie thực sự cần thiết và mục `localStorage` để duy trì trạng thái đăng nhập và ghi nhớ tùy chọn của bạn (chủ đề giao diện, cỡ chữ, tùy chọn trợ năng). Những công nghệ này không cần sự đồng ý vì Dịch vụ không thể hoạt động nếu thiếu chúng.',
      'Chúng tôi không sử dụng trình theo dõi quảng cáo của bên thứ ba, tập lệnh phân tích hoặc thư viện nhận dạng dấu vân tay trình duyệt. Nếu trong tương lai chúng tôi bổ sung nhà cung cấp phân tích, bạn sẽ nhìn thấy biểu ngữ xin chấp thuận trước khi bất kỳ cookie tùy chọn nào được thiết lập.',
    ],
  },
  {
    id: 'sharing',
    title: 'Chúng tôi chia sẻ dữ liệu với ai',
    body: [
      'Lưu trữ và hạ tầng — mã ứng dụng chạy trên Render và cơ sở dữ liệu được lưu trên MongoDB Atlas. Tài nguyên tĩnh được phân phối qua mạng biên của Netlify. Các nhà cung cấp này chỉ xử lý dữ liệu để cung cấp dịch vụ hạ tầng mà chúng tôi đã ký hợp đồng.',
      'Gửi email — email giao dịch được gửi thông qua một nhà cung cấp email bên thứ ba. Nhà cung cấp chỉ xử lý địa chỉ người nhận nhằm gửi thông điệp.',
      'Cung cấp thông tin theo yêu cầu pháp luật — chúng tôi có thể tiết lộ dữ liệu khi nhận được yêu cầu pháp lý hợp lệ hoặc để bảo vệ quyền và sự an toàn của người dùng.',
      'Chúng tôi không bán dữ liệu cá nhân và không chia sẻ dữ liệu với bên thứ ba để họ sử dụng cho mục đích tiếp thị riêng.',
    ],
  },
  {
    id: 'retention',
    title: 'Chúng tôi lưu giữ dữ liệu trong bao lâu',
    body: 'Dữ liệu tài khoản được lưu trong thời gian tài khoản còn hoạt động và tối đa 30 ngày sau khi xóa để có thể khôi phục trong trường hợp đóng tài khoản nhầm. Lịch sử học tập gắn với chứng chỉ đã cấp được lưu trong 5 năm để chứng chỉ tiếp tục có thể xác minh. Nhật ký máy chủ được lưu trong 90 ngày. Bản sao lưu tuân theo chu kỳ luân phiên 30 ngày.',
  },
  {
    id: 'security',
    title: 'Cách chúng tôi bảo vệ dữ liệu',
    body: 'Mật khẩu được lưu bằng thuật toán băm hiện đại, mạnh (bcrypt với salt riêng cho từng mật khẩu). Toàn bộ lưu lượng được mã hóa khi truyền bằng TLS. Refresh token được lưu trong cookie HTTP-only, Secure, SameSite. Quyền truy cập vào hệ thống production được giới hạn, kiểm toán và bảo vệ bằng xác thực đa yếu tố. Chúng tôi tuân theo quy trình ứng phó sự cố đã được lập thành tài liệu và sẽ thông báo cho người dùng bị ảnh hưởng cũng như cơ quan có thẩm quyền trong thời hạn pháp luật quy định.',
  },
  {
    id: 'rights',
    title: 'Các quyền của bạn',
    body: [
      'Bạn có quyền truy cập dữ liệu cá nhân mà chúng tôi lưu giữ, yêu cầu chỉnh sửa, yêu cầu xóa, hạn chế hoặc phản đối một số hoạt động xử lý và nhận bản sao dữ liệu ở định dạng có thể chuyển giao. Bạn cũng có thể rút lại bất kỳ sự đồng ý nào đã đưa ra trước đó vào bất cứ lúc nào mà không ảnh hưởng đến tính hợp pháp của hoạt động xử lý trước thời điểm rút lại.',
      'Phần lớn các quyền có thể được thực hiện trực tiếp trong Cài đặt — Hồ sơ (chỉnh sửa), Tài khoản (xóa) và Thông báo (sự đồng ý). Đối với yêu cầu không thể tự thực hiện, hãy gửi email đến hello@lumen.lms; chúng tôi sẽ phản hồi trong vòng 30 ngày.',
      'Nếu bạn cho rằng dữ liệu của mình đang bị xử lý không phù hợp, bạn có quyền gửi khiếu nại đến cơ quan bảo vệ dữ liệu quốc gia.',
    ],
  },
  {
    id: 'transfers',
    title: 'Chuyển dữ liệu ra nước ngoài',
    body: 'Một số nhà cung cấp dịch vụ của chúng tôi đặt tại quốc gia khác với nơi bạn cư trú. Khi dữ liệu cá nhân được chuyển đến quốc gia không có mức bảo vệ dữ liệu tương đương, chúng tôi dựa vào các Điều khoản hợp đồng tiêu chuẩn của Ủy ban châu Âu (hoặc cơ chế tương đương tại khu vực tài phán của bạn) để bảo vệ việc chuyển dữ liệu.',
  },
  {
    id: 'children',
    title: 'Dữ liệu của trẻ em',
    body: 'Lumen LMS không hướng đến trẻ em dưới 13 tuổi (hoặc độ tuổi tối thiểu cao hơn để tự đưa ra sự đồng ý trong môi trường số theo quy định tại nơi bạn sinh sống). Chúng tôi không cố ý thu thập dữ liệu cá nhân của trẻ em. Nếu bạn biết một trẻ đã đăng ký mà không có sự đồng ý có thể xác minh của cha mẹ/người giám hộ, vui lòng liên hệ với chúng tôi để chúng tôi có thể xóa tài khoản.',
  },
  {
    id: 'changes',
    title: 'Thay đổi chính sách',
    body: 'Chúng tôi sẽ cập nhật Chính sách quyền riêng tư khi nền tảng phát triển. Những thay đổi quan trọng sẽ được thông báo qua thông báo trong ứng dụng và, khi pháp luật yêu cầu, qua email ít nhất 14 ngày trước khi có hiệu lực. Ngày “Cập nhật lần cuối” ở đầu trang luôn thể hiện phiên bản hiện hành.',
  },
];

export default function PrivacyPage() {
  return (
    <>
      <Seo
        title="Chính sách quyền riêng tư"
        description="Cách Lumen LMS thu thập, sử dụng và bảo vệ dữ liệu cá nhân của bạn — được trình bày bằng ngôn ngữ dễ hiểu."
        url="/privacy"
      />
      <LegalPage
        title="Chính sách quyền riêng tư"
        subtitle="Chúng tôi thu thập những gì, vì sao thu thập và bạn có những quyền kiểm soát nào đối với dữ liệu của mình trên Lumen LMS."
        effectiveDate="2026-04-01"
        intro={
          'Chúng tôi đối xử với dữ liệu của bạn như cách chúng tôi muốn dữ liệu của chính mình được đối xử: chỉ thu thập khi có lý do rõ ràng, chỉ giữ trong thời gian cần thiết và không bao giờ bán cho bất kỳ ai. Trang này giải thích chi tiết.'
        }
        sections={PRIVACY_SECTIONS}
      />
    </>
  );
}
