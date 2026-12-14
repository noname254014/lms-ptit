/**
 * `TermsPage` — `/terms`.
 *
 * Static, plain-language Terms of Service. Copy is maintained directly in
 * this file (no CMS) so policy changes go through code review and ship
 * with the rest of the app. The shared `LegalPage` shell handles the
 * surrounding chrome (table of contents, last-updated stamp, contact
 * footer) — keep new sections in the order they should appear.
 */

import { Seo } from '../../components/seo/index.js';
import LegalPage from './_LegalPage.jsx';

const TERMS_SECTIONS = [
  {
    id: 'acceptance',
    title: 'Chấp nhận các điều khoản này',
    body: [
      'Khi tạo tài khoản, đăng ký khóa học hoặc sử dụng Lumen LMS theo bất kỳ cách nào khác (gọi chung là “Dịch vụ”), bạn đồng ý chịu sự điều chỉnh của Điều khoản dịch vụ này và Chính sách quyền riêng tư của chúng tôi. Nếu không đồng ý, vui lòng không sử dụng Dịch vụ.',
      'Các điều khoản này áp dụng cho học viên, giảng viên và mọi khách truy cập các trang công khai. Bạn xác nhận rằng mình từ đủ 13 tuổi trở lên, hoặc đạt độ tuổi tối thiểu để tự đưa ra sự đồng ý trong môi trường số theo quy định tại nơi bạn sinh sống — lấy mức tuổi nào cao hơn.',
    ],
  },
  {
    id: 'accounts',
    title: 'Tài khoản của bạn',
    body: [
      'Bạn chịu trách nhiệm bảo mật thông tin đăng nhập và mọi hoạt động được thực hiện thông qua tài khoản của mình. Hãy thông báo ngay cho chúng tôi tại hello@lumen.lms nếu bạn nghi ngờ tài khoản bị truy cập trái phép.',
      'Chúng tôi có thể tạm ngưng hoặc chấm dứt tài khoản vi phạm các điều khoản này, xâm phạm quyền của người dùng khác hoặc khiến Dịch vụ đối mặt với rủi ro pháp lý hay bảo mật.',
    ],
  },
  {
    id: 'content',
    title: 'Nội dung khóa học và quyền sử dụng',
    body: [
      'Giảng viên tiếp tục sở hữu các tài liệu khóa học gốc do họ tải lên. Khi xuất bản trên Lumen LMS, giảng viên cấp cho chúng tôi giấy phép không độc quyền trên toàn thế giới để lưu trữ, phát trực tuyến và hiển thị nội dung đó nhằm vận hành Dịch vụ.',
      'Học viên được cấp quyền cá nhân, không thể chuyển nhượng và không nhằm mục đích thương mại để xem nội dung của các khóa học mình đã đăng ký. Nghiêm cấm tải xuống, phân phối lại hoặc bán lại tài liệu khóa học khi chưa có sự cho phép bằng văn bản của giảng viên.',
      'Bạn vẫn sở hữu mọi phản hồi, đánh giá và bài đăng thảo luận do mình gửi, đồng thời cấp cho chúng tôi quyền hiển thị những nội dung đó trong Dịch vụ cùng với khóa học có liên quan.',
    ],
  },
  {
    id: 'acceptable-use',
    title: 'Quy tắc sử dụng hợp lệ',
    body: [
      'Không tải lên hoặc chia sẻ nội dung bất hợp pháp, phỉ báng, quấy rối, thù ghét, bóc lột tình dục, đạo văn hoặc xâm phạm quyền sở hữu trí tuệ. Không tìm cách phá hoại Dịch vụ, dò tìm lỗ hổng ngoài phạm vi chính sách bảo mật đã công bố hoặc thu thập dữ liệu trên quy mô lớn.',
      'Chúng tôi dựa vào báo cáo của cộng đồng kết hợp với các bước kiểm tra tự động để thực thi những quy tắc này. Vi phạm nhiều lần sẽ dẫn đến việc chấm dứt tài khoản mà không được hoàn tiền.',
    ],
  },
  {
    id: 'payments',
    title: 'Thanh toán, hoàn tiền và thuế',
    body: [
      'Đối với các khóa học trả phí, mức giá hiển thị tại bước thanh toán là số tiền bạn phải trả. Các khoản thuế địa phương, nếu áp dụng, sẽ được cộng vào ở bước cuối cùng.',
      'Học viên có thể yêu cầu hoàn tiền trong vòng 14 ngày kể từ khi đăng ký, với điều kiện đã hoàn thành dưới 30% khóa học. Tiền hoàn sẽ được trả về phương thức thanh toán ban đầu.',
      'Giảng viên được thanh toán thông qua phương thức nhận tiền đã cấu hình trong phần cài đặt tài khoản. Chúng tôi khấu trừ phí nền tảng đã được công bố trong thỏa thuận với giảng viên trước khi chuyển thu nhập.',
    ],
  },
  {
    id: 'certificates',
    title: 'Chứng chỉ hoàn thành',
    body: 'Chứng chỉ do Lumen LMS cấp xác nhận rằng học viên đã hoàn thành một khóa học cụ thể vào một ngày cụ thể. Đây không phải văn bằng học thuật chính quy và không được bất kỳ chính phủ hay trường đại học nào công nhận, trừ khi điều đó được nêu rõ trên chính chứng chỉ.',
  },
  {
    id: 'availability',
    title: 'Tính khả dụng và những thay đổi đối với Dịch vụ',
    body: [
      'Chúng tôi nỗ lực duy trì Lumen LMS hoạt động 24/7 nhưng không bảo đảm khả năng truy cập liên tục, không gián đoạn. Khi có thể, các đợt bảo trì theo kế hoạch sẽ được thông báo trước.',
      'Chúng tôi có thể bổ sung, chỉnh sửa hoặc loại bỏ tính năng vào bất kỳ thời điểm nào. Chúng tôi sẽ không hồi tố việc thu hồi quyền truy cập vào khóa học mà bạn đã thanh toán; nếu giảng viên gỡ một khóa học, những học viên đã đăng ký trước đó vẫn được truy cập trong ít nhất 12 tháng.',
    ],
  },
  {
    id: 'liability',
    title: 'Tuyên bố miễn trừ và giới hạn trách nhiệm',
    body: [
      'Dịch vụ và nội dung khóa học được cung cấp theo hiện trạng (“as is”), không kèm bất kỳ bảo đảm nào, dù rõ ràng hay ngụ ý. Chúng tôi không bảo đảm nội dung chính xác, đầy đủ hoặc phù hợp với một mục đích cụ thể.',
      'Trong phạm vi tối đa mà pháp luật cho phép, tổng trách nhiệm của chúng tôi phát sinh từ việc bạn sử dụng Dịch vụ được giới hạn ở mức cao hơn giữa (a) số tiền bạn đã thanh toán cho chúng tôi trong 12 tháng trước đó hoặc (b) 100 USD. Chúng tôi không chịu trách nhiệm đối với thiệt hại gián tiếp, ngẫu nhiên hoặc hậu quả.',
    ],
  },
  {
    id: 'termination',
    title: 'Chấm dứt tài khoản và dịch vụ',
    body: 'Bạn có thể đóng tài khoản bất cứ lúc nào trong mục Cài đặt → Tài khoản. Chúng tôi có thể tạm ngưng hoặc chấm dứt quyền truy cập nếu bạn vi phạm các điều khoản này, nếu việc tiếp tục cung cấp quyền truy cập khiến nền tảng đối mặt với rủi ro pháp lý hoặc khi pháp luật yêu cầu. Những điều khoản mà theo bản chất vẫn cần có hiệu lực sau khi chấm dứt — chẳng hạn giấy phép nội dung đã xuất bản trước đó, nghĩa vụ thanh toán và giới hạn trách nhiệm — sẽ tiếp tục được áp dụng.',
  },
  {
    id: 'governing-law',
    title: 'Luật điều chỉnh và giải quyết tranh chấp',
    body: 'Các điều khoản này được điều chỉnh bởi pháp luật của khu vực tài phán nơi Lumen LMS được đăng ký, không xét đến các quy tắc xung đột pháp luật của khu vực đó. Mọi tranh chấp trước hết sẽ được giải quyết thông qua thương lượng thiện chí; nếu không giải quyết được, tranh chấp sẽ được đưa ra tòa án có thẩm quyền tại khu vực tài phán đó.',
  },
  {
    id: 'changes',
    title: 'Thay đổi điều khoản',
    body: 'Chúng tôi có thể cập nhật Điều khoản dịch vụ theo từng thời điểm. Những thay đổi quan trọng sẽ được thông báo qua thông báo trong ứng dụng và email ít nhất 14 ngày trước khi có hiệu lực. Việc tiếp tục sử dụng Dịch vụ sau ngày có hiệu lực đồng nghĩa với việc bạn chấp nhận các điều khoản đã sửa đổi.',
  },
];

export default function TermsPage() {
  return (
    <>
      <Seo
        title="Điều khoản dịch vụ"
        description="Các quy định điều chỉnh việc bạn sử dụng Lumen LMS — tài khoản, nội dung, thanh toán và chính sách nền tảng."
        url="/terms"
      />
      <LegalPage
        title="Điều khoản dịch vụ"
        subtitle="Thỏa thuận giữa bạn và Lumen LMS khi bạn tạo tài khoản, đăng ký khóa học hoặc xuất bản nội dung trên nền tảng."
        effectiveDate="2026-04-01"
        intro={
          'Đây là phiên bản ngôn ngữ dễ hiểu của các điều khoản. Chúng tôi cố gắng giữ nội dung ngắn gọn, cụ thể và không dùng thuật ngữ pháp lý rườm rà — nhưng khi một mục dùng thuật ngữ có định nghĩa như “Dịch vụ”, ý nghĩa đó được áp dụng xuyên suốt toàn văn.'
        }
        sections={TERMS_SECTIONS}
      />
    </>
  );
}
