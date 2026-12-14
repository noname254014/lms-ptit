# BẢN DỊCH TIẾNG VIỆT FRONTEND — LUMEN LMS

> **Mục đích:** Tài liệu tham chiếu để Việt hóa toàn bộ nội dung tĩnh mà người dùng nhìn thấy trên giao diện frontend của dự án `lms-mern`.
>
> **Phạm vi:** Chỉ `client/src` — giao diện công khai, xác thực, học viên, giảng viên, quản trị, cài đặt, thông báo, trợ năng và nội dung pháp lý hiển thị trên website. Không dịch backend, API, tên biến, tên collection MongoDB, log nội bộ, comment lập trình hoặc thuật ngữ kỹ thuật chỉ dành cho nhà phát triển.
>
> **Nguyên tắc:** Giữ nguyên ý nghĩa, trạng thái, điều kiện, con số, đơn vị và placeholder. Không tự ý thay đổi chính sách sản phẩm. Tên thương hiệu **Lumen LMS**, tên công nghệ, tên sản phẩm bên thứ ba, URL, email và phím tắt được giữ nguyên khi cần.

---

## 1. Quy ước dịch và xử lý dữ liệu động

### 1.1. Quy ước ngôn ngữ

- Dùng tiếng Việt tự nhiên, rõ ràng, nhất quán; ưu tiên câu ngắn cho nút và nhãn.
- Xưng hô trung tính: dùng “bạn”, “người học”, “giảng viên”, “quản trị viên”. Không dùng “mày/tao” hoặc lối xưng hô quá thân mật.
- `Course` dịch là **khóa học**; `Lesson` là **bài học**; `Section` là **chương** hoặc **phần học** tùy ngữ cảnh. Trong cây chương trình học, dùng “Chương” để phân biệt với bài học.
- `Quiz` dịch là **bài kiểm tra** trong giao diện tổng quát; ở các màn hình thao tác có thể dùng “Câu hỏi”, “Bài làm”, “Lượt làm bài”. Giữ nguyên chữ “Quiz” trong tên route, code hoặc tên tính năng nội bộ.
- `Instructor` dịch là **giảng viên**; `Student/Learner` là **học viên**; `Admin` là **quản trị viên**.
- `Enroll/Enrollment` dịch là **đăng ký khóa học/ghi danh** tùy câu. Nút hành động nên dùng “Đăng ký học”.
- `Progress` là **tiến độ**; `Completion rate` là **tỷ lệ hoàn thành**; `Certificate` là **chứng chỉ hoàn thành**.
- `Draft` là **bản nháp**; `Pending review` là **chờ duyệt**; `Published` là **đã xuất bản**; `Rejected` là **bị từ chối**; `Archived` là **đã lưu trữ**.
- `Preview` dịch là **xem trước**; `Free preview` là **xem trước miễn phí**.
- Giữ `YouTube`, `Vimeo`, `Cloudinary`, `Lumen LMS`, `GitHub`, `Twitter`, `LinkedIn`, `React`, `TypeScript`, `JavaScript`, `REST API`, `PDF`, `JPG`, `PNG`, `WebP`, `MP4`, `WebM`, `MOV`, `USD`.

### 1.2. Placeholder và nội dung động

Giữ nguyên tên placeholder trong chuỗi khi chuyển sang i18n; chỉ dịch văn bản xung quanh:

| Chuỗi/placeholder | Ý nghĩa |
|---|---|
| `{{count}}` | Số lượng được truyền vào từ code |
| `{{minutes}}` | Số phút |
| `{updatedAt}` | Thời điểm cập nhật |
| `{formatCurrency(...)}` | Giá trị tiền tệ đã định dạng |
| `{course.title}` | Tên khóa học lấy từ dữ liệu |
| `{user.name}` | Tên người dùng |
| `{percent}` | Phần trăm tiến độ |
| `{total}` | Tổng số câu hỏi hoặc mục |
| `{date}` / `{formatDate(...)}` | Ngày được định dạng |

**Không dịch tự động các trường do người dùng/giảng viên nhập**, gồm tên khóa học, mô tả, tên chương, tên bài học, nội dung bài học, câu hỏi/đáp án do giảng viên soạn, tiểu sử, nhận xét và đánh giá. Những nội dung này phải được giữ nguyên theo ngôn ngữ mà người tạo nội dung sử dụng, trừ khi dự án bổ sung tính năng dịch riêng.

### 1.3. Những nội dung không phải bản dịch giao diện

Không đổi các route `/courses`, `/dashboard`, `/instructor`, `/admin`, `/settings`, API endpoint, tên biến, enum, key lưu trữ, tên collection, CSS class, aria attribute kỹ thuật, tên hàm, log debug hoặc mã lỗi nội bộ. Chỉ đổi phần text mà người dùng thực sự nhìn thấy hoặc trình đọc màn hình đọc ra.

---

## 2. Thành phần dùng chung trên toàn website

### 2.1. Nút, thao tác và trạng thái chung

| English source | Tiếng Việt |
|---|---|
| Loading… | Đang tải… |
| Something went wrong | Đã xảy ra lỗi |
| Something went wrong. Please try again. | Đã xảy ra lỗi. Vui lòng thử lại. |
| Try again | Thử lại |
| Retry | Thử lại |
| Cancel | Hủy |
| Save | Lưu |
| Save changes | Lưu thay đổi |
| Save as draft | Lưu bản nháp |
| Saved | Đã lưu |
| Saved! | Đã lưu thành công! |
| Saving… | Đang lưu… |
| Delete | Xóa |
| Confirm | Xác nhận |
| Close | Đóng |
| Back | Quay lại |
| Next | Tiếp theo |
| Previous | Trước đó |
| Search | Tìm kiếm |
| Clear | Xóa |
| Reset | Đặt lại |
| Clear filters | Xóa bộ lọc |
| Reset all filters | Xóa tất cả bộ lọc |
| Apply | Áp dụng |
| Edit | Chỉnh sửa |
| Remove | Gỡ bỏ |
| Upload | Tải lên |
| Download | Tải xuống |
| Continue | Tiếp tục |
| Continue learning | Tiếp tục học |
| View | Xem |
| View all | Xem tất cả |
| View course | Xem khóa học |
| View course page | Xem trang khóa học |
| Preview | Xem trước |
| Refresh | Làm mới |
| Refresh page | Tải lại trang |
| Back to dashboard | Quay lại bảng điều khiển |
| Back to course | Quay lại khóa học |
| Actions | Thao tác |
| More actions | Thao tác khác |
| No results | Không có kết quả |
| No matches | Không có mục phù hợp |
| All | Tất cả |
| OR | HOẶC |
| Dismiss | Bỏ qua |
| Dismiss banner | Đóng thông báo |
| Close dialog | Đóng hộp thoại |
| Close drawer | Đóng ngăn bên |
| Breadcrumb | Điều hướng phân cấp |
| Pagination | Phân trang |
| Previous page | Trang trước |
| Next page | Trang sau |
| Open navigation menu | Mở menu điều hướng |
| Open user menu | Mở menu người dùng |
| Open admin navigation | Mở menu quản trị |
| Open settings | Mở cài đặt |
| Profile | Hồ sơ cá nhân |
| Dashboard | Bảng điều khiển |
| Settings | Cài đặt |
| Admin | Quản trị viên |
| Admin Console | Trang quản trị |
| Log out | Đăng xuất |
| Sign out | Đăng xuất |
| Sign in | Đăng nhập |
| Sign up | Đăng ký |
| Create account | Tạo tài khoản |
| Go to home | Về trang chủ |
| Menu | Menu |
| Primary | Chính |
| Mobile | Di động |
| Notifications (coming soon) | Thông báo (sắp ra mắt) |
| Breadcrumbs / Pagination | Điều hướng phân cấp / Phân trang |
| Tabs / Accordion | Thẻ / Nội dung thu gọn |

### 2.2. Vai trò, trạng thái và mức độ

| English source | Tiếng Việt |
|---|---|
| Student | Học viên |
| Learner | Người học |
| Instructor | Giảng viên |
| Admin | Quản trị viên |
| Beginner | Cơ bản |
| Intermediate | Trung cấp |
| Advanced | Nâng cao |
| Draft | Bản nháp |
| Pending | Chờ duyệt |
| Pending review | Chờ xét duyệt |
| Published | Đã xuất bản |
| Rejected | Bị từ chối |
| Archived | Đã lưu trữ |
| Active | Đang hoạt động |
| Inactive | Không hoạt động |
| In progress | Đang học |
| Not started | Chưa bắt đầu |
| Completed | Đã hoàn thành |
| Passed | Đạt |
| Failed | Không đạt |
| Free | Miễn phí |
| Paid | Có phí |
| Success | Thành công |
| Error | Lỗi |
| Warning | Cảnh báo |
| Info | Thông tin |
| Normal | Bình thường |
| Required | Bắt buộc |
| Optional | Không bắt buộc |

### 2.3. Thông báo kết nối và lỗi dùng chung

| English source | Tiếng Việt |
|---|---|
| Network error — please check your connection. | Lỗi mạng — vui lòng kiểm tra kết nối Internet. |
| Server error — please try again in a moment. | Lỗi máy chủ — vui lòng thử lại sau ít phút. |
| Request cancelled. | Yêu cầu đã bị hủy. |
| Please try again in a moment. | Vui lòng thử lại sau ít phút. |
| You are offline. Reconnect to continue. | Bạn đang ngoại tuyến. Hãy kết nối lại để tiếp tục. |
| Loading page | Đang tải trang |
| Loading… | Đang tải… |
| Checking access… | Đang kiểm tra quyền truy cập… |
| Please sign in to continue. | Vui lòng đăng nhập để tiếp tục. |
| That page isn't available. | Trang này hiện không khả dụng. |
| This area is for instructors only. | Khu vực này chỉ dành cho giảng viên. |
| Enroll to access this lesson. | Đăng ký khóa học để truy cập bài học này. |
| Enroll to access this lesson | Đăng ký khóa học để truy cập bài học này |
| Course not found | Không tìm thấy khóa học |
| Lesson not found | Không tìm thấy bài học |
| Page not found | Không tìm thấy trang |
| Profile not found | Không tìm thấy hồ sơ |
| The person you're looking for may have closed their account or the link is broken. | Người bạn đang tìm có thể đã đóng tài khoản hoặc liên kết không còn hợp lệ. |
| It looks like something is broken. | Có vẻ đã xảy ra sự cố. |

### 2.4. Các nhãn trợ năng (aria-label, tooltip và trình đọc màn hình)

| English source | Tiếng Việt |
|---|---|
| Clear search | Xóa nội dung tìm kiếm |
| Search courses | Tìm kiếm khóa học |
| Search enrollments | Tìm kiếm khóa học đã đăng ký |
| Course filters | Bộ lọc khóa học |
| Maximum price | Mức giá tối đa |
| Price mode | Loại giá |
| Filter by status | Lọc theo trạng thái |
| Filter by role | Lọc theo vai trò |
| Filter by account status | Lọc theo trạng thái tài khoản |
| Sort courses | Sắp xếp khóa học |
| Filter courses by status | Lọc khóa học theo trạng thái |
| Show keyboard shortcuts | Hiển thị phím tắt |
| Expand curriculum | Mở rộng chương trình học |
| Collapse curriculum | Thu gọn chương trình học |
| Course curriculum | Chương trình học |
| Lesson navigation | Điều hướng bài học |
| Play / pause video | Phát / tạm dừng video |
| Previous lesson | Bài học trước |
| Next lesson | Bài học tiếp theo |
| Open user menu | Mở menu người dùng |
| Open navigation menu | Mở menu điều hướng |
| Open admin navigation | Mở menu quản trị |
| Close drawer | Đóng ngăn bên |
| Close dialog | Đóng hộp thoại |

---

## 3. Thanh điều hướng, menu, footer và bảng lệnh

### 3.1. Navbar và menu người dùng

| English source | Tiếng Việt |
|---|---|
| Courses | Khóa học |
| Browse courses | Khám phá khóa học |
| Search courses… | Tìm kiếm khóa học… |
| My Learning | Việc học của tôi |
| My learning | Việc học của tôi |
| Teach | Giảng dạy |
| For Teaching | Dành cho giảng viên |
| Become an instructor | Trở thành giảng viên |
| Profile | Hồ sơ cá nhân |
| Dashboard | Bảng điều khiển |
| Settings | Cài đặt |
| Admin Console | Trang quản trị |
| Log out | Đăng xuất |
| Lumen LMS — home | Lumen LMS — trang chủ |
| Primary | Điều hướng chính |
| Notifications (coming soon) | Thông báo (sắp ra mắt) |
| Open navigation menu | Mở menu điều hướng |
| Open user menu | Mở menu người dùng |

### 3.2. Command Palette (bảng lệnh)

| English source | Tiếng Việt |
|---|---|
| Type a command or search… | Nhập lệnh hoặc từ khóa tìm kiếm… |
| Go to home | Về trang chủ |
| Browse courses | Khám phá khóa học |
| For instructors | Dành cho giảng viên |
| My learning | Việc học của tôi |
| My profile | Hồ sơ của tôi |
| Instructor console | Khu vực giảng viên |
| Admin console | Khu vực quản trị |
| Toggle theme | Chuyển đổi giao diện sáng/tối |
| Open settings | Mở cài đặt |
| Log out | Đăng xuất |
| Log in | Đăng nhập |
| Create account | Tạo tài khoản |
| Esc | Esc (thoát) |

### 3.3. Footer

| English source | Tiếng Việt |
|---|---|
| Learn anything. Teach anyone. A modern home for online courses. | Học mọi điều bạn muốn. Chia sẻ kiến thức với mọi người. Nền tảng khóa học trực tuyến hiện đại. |
| Product | Sản phẩm |
| Browse courses | Khám phá khóa học |
| Become an instructor | Trở thành giảng viên |
| My learning | Việc học của tôi |
| Company | Công ty |
| About | Giới thiệu |
| For teaching | Dành cho giảng viên |
| Contact | Liên hệ |
| Legal | Pháp lý |
| Terms of Service | Điều khoản dịch vụ |
| Privacy Policy | Chính sách quyền riêng tư |
| All rights reserved. | Bảo lưu mọi quyền. |
| Created by | Được tạo bởi |

---

## 4. Trang chủ (Landing Page)

### 4.1. Hero — phần đầu trang

| English source | Tiếng Việt |
|---|---|
| New cohort starts every Monday | Lớp học mới bắt đầu vào mỗi thứ Hai |
| Master new skills, on your schedule. | Làm chủ kỹ năng mới theo lịch trình của bạn. |
| Project-based courses taught by working professionals — learn by building, not by memorising. | Các khóa học theo dự án được giảng dạy bởi những người đang làm việc trong ngành — học bằng cách thực hành và xây dựng sản phẩm, không chỉ học thuộc lòng. |
| Browse courses | Khám phá khóa học |
| Become an instructor | Trở thành giảng viên |
| course live | khóa học đang mở |
| courses live | khóa học đang mở |
| topic | chủ đề |
| topics covered | chủ đề được giảng dạy |
| project-based | học theo dự án |
| 12 lessons · 3h 40m | 12 bài học · 3 giờ 40 phút |
| + 3 today | + 3 trong hôm nay |
| Course progress | Tiến độ khóa học |

> Các con số như số khóa học, số chủ đề và tỷ lệ phần trăm là dữ liệu động; không được dịch hoặc thay đổi giá trị.

### 4.2. Cách thức hoạt động

| English source | Tiếng Việt |
|---|---|
| Pick a course | Chọn một khóa học |
| Browse the catalog across programming, design, data and more — filter by level, length and price. | Khám phá danh mục lập trình, thiết kế, dữ liệu và nhiều lĩnh vực khác — lọc theo trình độ, thời lượng và giá. |
| Learn at your pace | Học theo tốc độ của bạn |
| Watch on-demand lessons, complete hands-on quizzes and track your progress across every device. | Xem bài học theo nhu cầu, hoàn thành các bài kiểm tra thực hành và theo dõi tiến độ trên mọi thiết bị. |
| Earn a certificate | Nhận chứng chỉ |
| Finish the course, pass the final quiz, and download a verifiable certificate to share with employers. | Hoàn thành khóa học, vượt qua bài kiểm tra cuối khóa và tải chứng chỉ có thể xác minh để chia sẻ với nhà tuyển dụng. |

### 4.3. Danh mục và khóa học nổi bật

| English source | Tiếng Việt |
|---|---|
| Browse by category | Khám phá theo danh mục |
| Find the right path — every topic is taught by working professionals. | Tìm lộ trình phù hợp — mỗi chủ đề đều được giảng dạy bởi những người có kinh nghiệm thực tế. |
| All categories | Tất cả danh mục |
| Explore | Khám phá |
| Programming | Lập trình |
| Design | Thiết kế |
| Business | Kinh doanh |
| Marketing | Tiếp thị |
| Data Science | Khoa học dữ liệu |
| Language | Ngôn ngữ |
| Languages | Các ngôn ngữ |
| Other | Khác |
| 1 course | 1 khóa học |
| — courses | — khóa học |
| courses | khóa học |
| Trending this week | Xu hướng tuần này |
| Popular picks chosen by your fellow learners. | Những khóa học nổi bật được cộng đồng học viên lựa chọn. |
| View all | Xem tất cả |
| Couldn't load trending courses | Không thể tải các khóa học thịnh hành |
| Couldn't load courses | Không thể tải danh sách khóa học |
| Please check your connection and try again. | Vui lòng kiểm tra kết nối và thử lại. |
| No courses match your filters | Không có khóa học phù hợp với bộ lọc của bạn |
| Try removing a filter or two — there's a lot waiting to be discovered. | Hãy thử bỏ bớt một vài bộ lọc — còn rất nhiều khóa học đang chờ bạn khám phá. |
| Reset all filters | Xóa tất cả bộ lọc |
| Active filters | Bộ lọc đang áp dụng |
| Free only | Chỉ khóa học miễn phí |
| Paid only | Chỉ khóa học trả phí |
| View course | Xem khóa học |

### 4.4. Tính năng nền tảng

| English source | Tiếng Việt |
|---|---|
| HD video lessons | Bài học video HD |
| Crisp, professionally produced lessons that play smoothly on every device. | Bài học được sản xuất chuyên nghiệp, hình ảnh sắc nét và phát mượt mà trên mọi thiết bị. |
| Auto-graded quizzes | Bài kiểm tra chấm điểm tự động |
| Reinforce what you learn with instant feedback after every section. | Củng cố kiến thức với phản hồi tức thì sau mỗi phần học. |
| Progress tracking | Theo dõi tiến độ |
| See exactly where you left off and how far you have come on every course. | Xem chính xác bạn đã học đến đâu và đã tiến bộ như thế nào trong từng khóa học. |
| Verifiable certificates | Chứng chỉ có thể xác minh |
| Download a shareable certificate when you finish — perfect for LinkedIn. | Tải chứng chỉ có thể chia sẻ sau khi hoàn thành — phù hợp để bổ sung vào hồ sơ LinkedIn. |

### 4.5. Khu vực dành cho giảng viên trên trang chủ

| English source | Tiếng Việt |
|---|---|
| For instructors | Dành cho giảng viên |
| Teach what you love. Earn while you do it. | Giảng dạy điều bạn yêu thích. Tạo thu nhập từ chính kiến thức của bạn. |
| Whether you teach React, watercolor or accounting — we give you the stage and the toolkit. You bring the craft. | Dù bạn giảng dạy React, hội họa màu nước hay kế toán — chúng tôi cung cấp nền tảng và công cụ, còn bạn mang đến kiến thức chuyên môn. |
| Reach a global audience of motivated learners. | Tiếp cận cộng đồng người học có động lực trên toàn thế giới. |
| Built-in tools for curriculum, video and quizzes. | Công cụ tích hợp để xây dựng chương trình học, video và bài kiểm tra. |
| Transparent revenue share with monthly payouts. | Chia sẻ doanh thu minh bạch với khoản thanh toán hằng tháng. |
| Dedicated support from our instructor success team. | Được hỗ trợ bởi đội ngũ đồng hành cùng giảng viên. |
| Start teaching | Bắt đầu giảng dạy |
| Lifetime earnings | Tổng thu nhập tích lũy |
| 32 new students | 32 học viên mới |
| 21 new students | 21 học viên mới |
| 14 new students | 14 học viên mới |

### 4.6. Câu hỏi thường gặp trên trang chủ

| English source | Tiếng Việt |
|---|---|
| Questions, answered | Giải đáp thắc mắc |
| Frequently asked questions | Câu hỏi thường gặp |
| Are there free courses? | Có khóa học miễn phí không? |
| Yes — every category has a curated set of free courses, and many paid courses include a free preview lesson so you can try the instructor before you commit. | Có. Mỗi danh mục đều có các khóa học miễn phí được tuyển chọn. Nhiều khóa học trả phí cũng cung cấp bài học xem trước miễn phí để bạn trải nghiệm cách giảng dạy trước khi đăng ký. |
| How long do I have access after enrolling? | Tôi có quyền truy cập trong bao lâu sau khi đăng ký? |
| Once you enroll in a course, you get lifetime access. You can revisit any lesson, download your certificate again, or pick up where you left off — at any time, on any device. | Sau khi đăng ký khóa học, bạn được quyền truy cập trọn đời. Bạn có thể xem lại bất kỳ bài học nào, tải lại chứng chỉ hoặc tiếp tục từ vị trí đã dừng — bất cứ lúc nào, trên mọi thiết bị. |
| Do certificates actually mean something? | Chứng chỉ có giá trị thực tế không? |
| Each certificate includes a unique verification ID and links to your public profile, so anyone can confirm it. Many of our learners use them as portfolio pieces or in performance reviews. | Mỗi chứng chỉ có mã xác minh duy nhất và liên kết đến hồ sơ công khai của bạn để mọi người có thể kiểm tra. Nhiều học viên sử dụng chứng chỉ trong hồ sơ năng lực hoặc các kỳ đánh giá công việc. |
| Can I learn on my phone? | Tôi có thể học trên điện thoại không? |
| Lumen is a fully responsive web app — lessons, quizzes and progress all sync across desktop, tablet and mobile. A dedicated mobile app is on the roadmap. | Lumen là ứng dụng web tương thích với mọi kích thước màn hình — bài học, bài kiểm tra và tiến độ được đồng bộ trên máy tính, máy tính bảng và điện thoại. Ứng dụng di động riêng đang nằm trong lộ trình phát triển. |
| Who teaches the courses? | Ai là người giảng dạy các khóa học? |
| Instructors are vetted working professionals — engineers, designers, marketers, data scientists. We approve every course manually before it goes live to keep quality consistent. | Giảng viên là những người đang làm việc trong ngành như kỹ sư, nhà thiết kế, chuyên viên tiếp thị và nhà khoa học dữ liệu. Mỗi khóa học đều được xét duyệt thủ công trước khi xuất bản nhằm duy trì chất lượng. |
| What if a course is not for me? | Nếu khóa học không phù hợp với tôi thì sao? |
| Every paid course is covered by a 30-day no-questions-asked refund window. If it does not click, contact support and we will refund you in full. | Mỗi khóa học trả phí đều có thời hạn yêu cầu hoàn tiền 30 ngày mà không cần nêu lý do. Nếu khóa học không phù hợp, hãy liên hệ bộ phận hỗ trợ để được hoàn tiền đầy đủ. |

### 4.7. Kêu gọi hành động cuối trang

| English source | Tiếng Việt |
|---|---|
| Start learning today. | Bắt đầu học ngay hôm nay. |
| Create a free account in under a minute. Browse the full catalog, save courses for later, and pick up exactly where you left off — on any device. | Tạo tài khoản miễn phí chưa đến một phút. Khám phá toàn bộ danh mục, lưu khóa học để học sau và tiếp tục chính xác từ nơi bạn đã dừng — trên mọi thiết bị. |
| Create free account | Tạo tài khoản miễn phí |
| Browse catalog | Khám phá danh mục khóa học |

---

## 5. Trang danh mục và chi tiết khóa học

### 5.1. Bộ lọc danh mục

| English source | Tiếng Việt |
|---|---|
| Browse courses | Khám phá khóa học |
| Browse by category | Khám phá theo danh mục |
| Filters | Bộ lọc |
| Course filters | Bộ lọc khóa học |
| Search | Tìm kiếm |
| Search courses… | Tìm kiếm khóa học… |
| Clear search | Xóa nội dung tìm kiếm |
| Category | Danh mục |
| Level | Trình độ |
| Price | Giá |
| Price mode | Loại giá |
| All | Tất cả |
| Free | Miễn phí |
| Paid | Trả phí |
| Maximum price | Giá tối đa |
| up to {price} | tối đa {price} |
| Duration | Thời lượng |
| < 2h | Dưới 2 giờ |
| 2 – 6h | 2–6 giờ |
| 6h+ | Trên 6 giờ |
| Most popular | Phổ biến nhất |
| Newest | Mới nhất |
| Price: Low to High | Giá: thấp đến cao |
| Price: High to Low | Giá: cao đến thấp |
| Programming | Lập trình |
| Design | Thiết kế |
| Business | Kinh doanh |
| Marketing | Tiếp thị |
| Data Science | Khoa học dữ liệu |
| Language | Ngôn ngữ |
| Other | Khác |
| Beginner | Cơ bản |
| Intermediate | Trung cấp |
| Advanced | Nâng cao |
| Active filters | Bộ lọc đang áp dụng |
| Reset all filters | Xóa tất cả bộ lọc |
| Loading courses… | Đang tải khóa học… |

### 5.2. Thẻ khóa học

| English source | Tiếng Việt |
|---|---|
| View course | Xem khóa học |
| Preview this course | Xem trước khóa học này |
| Free | Miễn phí |
| Enrolled | Đã đăng ký |
| Sign up to enroll | Đăng ký tài khoản để tham gia khóa học |
| Enroll | Đăng ký học |
| Enroll for free | Đăng ký học miễn phí |
| Enroll · {price} | Đăng ký học · {price} |
| Enroll – $X | Đăng ký học – $X |
| Continue learning | Tiếp tục học |
| Edit course | Chỉnh sửa khóa học |
| Reading material & resources | Tài liệu đọc và tài nguyên học tập |
| Certificate of completion | Chứng chỉ hoàn thành |
| Watch on mobile, tablet & desktop | Học trên điện thoại, máy tính bảng và máy tính |
| Your progress | Tiến độ của bạn |
| What's included | Nội dung bao gồm |
| Lessons | Bài học |
| lesson | bài học |
| lessons | bài học |
| section | chương |
| sections | chương |
| total length | Tổng thời lượng |
| Enroll to unlock all lessons | Đăng ký khóa học để mở khóa tất cả bài học |

### 5.3. Trang chi tiết khóa học

| English source | Tiếng Việt |
|---|---|
| Updated {updatedAt} | Cập nhật {updatedAt} |
| Instructor | Giảng viên |
| Languages | Ngôn ngữ |
| Language | Ngôn ngữ |
| Overview | Tổng quan |
| Curriculum | Chương trình học |
| Instructor | Giảng viên |
| Reviews | Đánh giá |
| Course not found | Không tìm thấy khóa học |
| This course may have been unpublished or the link is broken. Try browsing the catalog instead. | Khóa học này có thể đã bị gỡ xuất bản hoặc liên kết không còn hợp lệ. Hãy thử tìm trong danh mục khóa học. |
| We couldn't load this course | Không thể tải khóa học này |
| Please check your connection and try again. | Vui lòng kiểm tra kết nối và thử lại. |
| Lessons | Bài học |
| Duration | Thời lượng |
| Students | Học viên |
| Reviews are coming soon | Đánh giá sẽ sớm có mặt |
| Once learners start finishing this course you'll see their feedback here. | Khi học viên bắt đầu hoàn thành khóa học, phản hồi của họ sẽ hiển thị tại đây. |
| Loading player… | Đang tải trình phát… |
| You're enrolled — happy learning! | Bạn đã đăng ký khóa học — chúc bạn học tập hiệu quả! |
| The curriculum for this course hasn't been published yet. | Chương trình học của khóa học này chưa được xuất bản. |
| No lessons in this section yet. | Chương này hiện chưa có bài học. |
| Quiz | Bài kiểm tra |
| Preview | Xem trước |
| Enroll to unlock all lessons | Đăng ký khóa học để mở khóa toàn bộ bài học |

---

## 6. Đăng nhập, đăng ký và xác minh email

### 6.1. Đăng nhập

| English source | Tiếng Việt |
|---|---|
| Welcome back | Chào mừng bạn quay trở lại |
| Sign in to continue learning where you left off. | Đăng nhập để tiếp tục học từ nơi bạn đã dừng. |
| Sign in failed | Đăng nhập không thành công |
| Email | Email |
| Password | Mật khẩu |
| Caps Lock is on | Caps Lock đang bật |
| Remember me | Ghi nhớ đăng nhập |
| Welcome back! | Chào mừng bạn quay trở lại! |
| Log in | Đăng nhập |
| Forgot password? | Quên mật khẩu? |
| Create an account | Tạo tài khoản |

### 6.2. Đăng ký

| English source | Tiếng Việt |
|---|---|
| Create your account | Tạo tài khoản của bạn |
| Free forever for learners. No credit card required. | Miễn phí trọn đời đối với học viên. Không cần thẻ tín dụng. |
| Could not create account | Không thể tạo tài khoản |
| Full name | Họ và tên |
| Ada Lovelace | Ada Lovelace (ví dụ tên) |
| Email | Email |
| Password | Mật khẩu |
| Confirm password | Xác nhận mật khẩu |
| Caps Lock is on | Caps Lock đang bật |
| Welcome to Lumen LMS! | Chào mừng bạn đến với Lumen LMS! |
| Sign up | Đăng ký |

### 6.3. Quên và đặt lại mật khẩu

| English source | Tiếng Việt |
|---|---|
| Forgot password | Quên mật khẩu |
| Reset link sent | Liên kết đặt lại mật khẩu đã được gửi |
| If an account exists, a reset link is on its way. | Nếu email này có tài khoản, liên kết đặt lại mật khẩu sẽ được gửi đến hộp thư của bạn. |
| Reset password | Đặt lại mật khẩu |
| Choose a new password | Chọn mật khẩu mới |
| Make it something memorable but hard to guess. Once reset, every other device will be signed out. | Hãy chọn mật khẩu dễ nhớ với bạn nhưng khó đoán đối với người khác. Sau khi đặt lại, tất cả thiết bị khác sẽ bị đăng xuất. |
| Couldn't reset password | Không thể đặt lại mật khẩu |
| New password | Mật khẩu mới |
| Confirm new password | Xác nhận mật khẩu mới |
| Password reset. Please sign in with your new password. | Mật khẩu đã được đặt lại. Vui lòng đăng nhập bằng mật khẩu mới. |

### 6.4. Xác minh email

| English source | Tiếng Việt |
|---|---|
| Verifying your email… | Đang xác minh email… |
| Verify email | Xác minh email |
| Verify your email | Xác minh địa chỉ email của bạn |
| Email verification | Xác minh email |
| Confirming your account so we can keep it secure. | Đang xác nhận tài khoản để chúng tôi có thể bảo vệ tài khoản của bạn. |
| Your email is verified. You can dive into your courses now. | Email của bạn đã được xác minh. Bạn có thể bắt đầu học ngay. |
| Check your inbox | Kiểm tra hộp thư đến |
| Didn't get the email? | Bạn chưa nhận được email? |
| Email verified | Email đã được xác minh |
| You're all set | Bạn đã hoàn tất |
| Your email is already verified. Jump back into your dashboard whenever you're ready. | Email của bạn đã được xác minh. Hãy quay lại bảng điều khiển bất cứ khi nào bạn sẵn sàng. |
| If your account is unverified, a new link is on the way. | Nếu tài khoản của bạn chưa được xác minh, một liên kết mới sẽ được gửi đến email. |
| A new verification link is on the way. | Một liên kết xác minh mới đang được gửi đến bạn. |
| Join a community that learns by building. | Tham gia cộng đồng học tập thông qua thực hành và xây dựng sản phẩm. |

---

## 7. Khu vực học viên

### 7.1. Bảng điều khiển học viên / My Learning

| English source | Tiếng Việt |
|---|---|
| My Learning | Việc học của tôi |
| Enrolled courses | Khóa học đã đăng ký |
| No active courses | Chưa có khóa học đang học |
| Finish your first course | Hoàn thành khóa học đầu tiên |
| Completed | Đã hoàn thành |
| Completion rate | Tỷ lệ hoàn thành |
| Enroll to start tracking | Đăng ký khóa học để bắt đầu theo dõi tiến độ |
| Across all enrollments | Tính trên tất cả khóa học đã đăng ký |
| In progress | Đang học |
| Not started | Chưa bắt đầu |
| Continue from where you left off | Tiếp tục từ nơi bạn đã dừng |
| Completed on {date} | Hoàn thành vào {date} |
| Review course | Xem lại khóa học |
| Continue learning | Tiếp tục học |
| View course page | Xem trang khóa học |
| Download certificate | Tải chứng chỉ |
| Download certificate | Tải chứng chỉ |
| Search enrollments… | Tìm khóa học đã đăng ký… |
| Search enrollments | Tìm khóa học đã đăng ký |
| No matches | Không có kết quả phù hợp |
| Try a different search term to find a course in your library. | Hãy thử từ khóa khác để tìm khóa học trong thư viện của bạn. |
| We couldn't load your library. | Không thể tải thư viện khóa học của bạn. |
| Could not load your enrollments. | Không thể tải danh sách khóa học đã đăng ký. |
| You haven't enrolled in any courses yet | Bạn chưa đăng ký khóa học nào |
| Browse the catalog to find your first course and start learning today. | Khám phá danh mục để tìm khóa học đầu tiên và bắt đầu học ngay hôm nay. |
| All caught up | Bạn đã cập nhật đầy đủ |
| You don't have any courses in progress. Explore the catalog or revisit a completed course. | Bạn hiện không có khóa học nào đang học. Hãy khám phá danh mục hoặc xem lại một khóa học đã hoàn thành. |
| 0% completion | Hoàn thành 0% |
| Preparing your certificate… | Đang chuẩn bị chứng chỉ… |
| Certificate ready — opening download. | Chứng chỉ đã sẵn sàng — đang mở tệp tải xuống. |
| Could not generate certificate. | Không thể tạo chứng chỉ. |
| Could not unenroll. Please try again. | Không thể hủy đăng ký khóa học. Vui lòng thử lại. |
| Could not load your enrollments. | Không thể tải danh sách khóa học đã đăng ký. |

### 7.2. Trình phát bài học

| English source | Tiếng Việt |
|---|---|
| Back to course | Quay lại khóa học |
| Loading lesson… | Đang tải bài học… |
| We couldn't load this lesson | Không thể tải bài học này |
| Please try again in a moment. | Vui lòng thử lại sau ít phút. |
| This course has no lessons yet | Khóa học này chưa có bài học |
| The instructor hasn't published any lessons for this course. | Giảng viên chưa xuất bản bài học nào cho khóa học này. |
| Course progress | Tiến độ khóa học |
| Video unavailable | Video không khả dụng |
| The instructor hasn't uploaded this lesson's video yet. | Giảng viên chưa tải video cho bài học này lên. |
| Loading player… | Đang tải trình phát… |
| No content yet | Chưa có nội dung |
| The instructor hasn't written this lesson yet. | Giảng viên chưa soạn nội dung cho bài học này. |
| Video lesson | Bài học video |
| Show keyboard shortcuts | Hiển thị phím tắt |
| Lesson navigation | Điều hướng bài học |
| Keyboard shortcuts | Phím tắt bàn phím |
| Stay in the flow without reaching for the mouse. | Tiếp tục học mà không cần thao tác bằng chuột. |
| Lesson marked complete | Đã đánh dấu hoàn thành bài học |
| Previous lesson | Bài học trước |
| Next lesson | Bài học tiếp theo |
| You're at the start | Bạn đang ở bài học đầu tiên |
| You've reached the end | Bạn đã đến bài học cuối cùng |
| Play / pause video | Phát / tạm dừng video |
| Could not load this course. | Không thể tải khóa học này. |
| Could not update progress. | Không thể cập nhật tiến độ. |

### 7.3. Bài kiểm tra / Quiz của học viên

| English source | Tiếng Việt |
|---|---|
| Choose one answer | Chọn một đáp án |
| Explanation: | Giải thích: |
| You didn't answer this question. | Bạn chưa trả lời câu hỏi này. |
| Loading quiz… | Đang tải bài kiểm tra… |
| We couldn't load this quiz | Không thể tải bài kiểm tra này |
| Please try again in a moment. | Vui lòng thử lại sau ít phút. |
| Leave this quiz? | Rời khỏi bài kiểm tra? |
| Your current answers will be discarded. You'll need to start over from the beginning. | Các câu trả lời hiện tại sẽ bị hủy. Bạn sẽ phải bắt đầu lại từ đầu. |
| Keep going | Tiếp tục làm bài |
| Leave quiz | Rời bài kiểm tra |
| Quiz progress | Tiến độ bài kiểm tra |
| No time limit | Không giới hạn thời gian |
| Time left | Thời gian còn lại |
| Time's up — your answers were submitted. | Đã hết thời gian — câu trả lời của bạn đã được gửi. |
| Could not submit your quiz. | Không thể nộp bài kiểm tra. |
| Tab change detected — focus may be required to keep your attempt valid. | Phát hiện bạn chuyển tab — bạn có thể cần quay lại bài kiểm tra để lượt làm bài tiếp tục hợp lệ. |
| Passed! | Đạt yêu cầu! |
| Not yet | Chưa đạt |
| Time spent | Thời gian đã sử dụng |
| Correct answer | Đáp án đúng |
| Your answer | Câu trả lời của bạn |
| Question | Câu hỏi |
| Explanation | Giải thích |

> Cảnh báo chuyển tab chỉ là thông báo kỹ thuật của giao diện hiện tại. Không dịch thành “phát hiện gian lận” hoặc diễn đạt như một kết luận vi phạm.

---

## 8. Khu vực giảng viên

### 8.1. Bảng điều khiển giảng viên

| English source | Tiếng Việt |
|---|---|
| Instructor Dashboard | Bảng điều khiển giảng viên |
| We couldn't load your courses. | Không thể tải các khóa học của bạn. |
| Status legend: | Chú giải trạng thái: |
| Filter courses by status | Lọc khóa học theo trạng thái |
| Total courses | Tổng số khóa học |
| Total students | Tổng số học viên |
| Total revenue | Tổng doanh thu |
| Avg rating | Điểm đánh giá trung bình |
| Create your first course to start teaching | Tạo khóa học đầu tiên để bắt đầu giảng dạy |
| Outline your curriculum, upload lessons, and publish to the Lumen catalog when you're ready. | Xây dựng chương trình học, thêm bài học và xuất bản lên danh mục Lumen khi bạn đã sẵn sàng. |
| No courses match this filter | Không có khóa học phù hợp với bộ lọc này |
| Try a different status filter or create a new course. | Hãy thử bộ lọc trạng thái khác hoặc tạo khóa học mới. |
| Create course | Tạo khóa học |
| Total courses | Tổng số khóa học |
| Total students | Tổng số học viên |
| Total revenue | Tổng doanh thu |
| Avg rating | Điểm đánh giá trung bình |

### 8.2. Tạo/chỉnh sửa khóa học — thông tin cơ bản

| English source | Tiếng Việt |
|---|---|
| Some fields need your attention | Một số trường thông tin cần được kiểm tra |
| Basics | Thông tin cơ bản |
| The headline learners see first. | Tiêu đề đầu tiên mà học viên nhìn thấy. |
| Course title | Tên khóa học |
| 5 to 120 characters. Make it memorable. | Từ 5 đến 120 ký tự. Hãy đặt tên ngắn gọn, dễ nhớ. |
| e.g. Modern React from scratch | Ví dụ: Học React hiện đại từ đầu |
| Short description | Mô tả ngắn |
| Hook a learner in one line. | Thu hút người học chỉ bằng một câu. |
| Used in catalog cards and previews. | Được hiển thị trên thẻ khóa học và phần xem trước. |
| Full description | Mô tả chi tiết |
| 20 to 5000 characters. Markdown is welcome. | Từ 20 đến 5.000 ký tự. Có thể sử dụng định dạng Markdown. |
| Walk learners through what this course covers, who it is for, and the outcomes they can expect. | Giới thiệu những nội dung khóa học sẽ đề cập, đối tượng phù hợp và kết quả học viên có thể đạt được. |
| Classification | Phân loại |
| Helps learners discover your course. | Giúp học viên tìm thấy khóa học của bạn. |
| Category | Danh mục |
| Choose category | Chọn danh mục |
| Level | Trình độ |
| Language | Ngôn ngữ |
| Pricing | Giá khóa học |
| Free or paid — switch at any time before publishing. | Miễn phí hoặc trả phí — bạn có thể thay đổi bất cứ lúc nào trước khi xuất bản. |
| Price (USD) | Giá (USD) |
| Tags | Thẻ từ khóa |
| Searchable keywords. Up to 10. | Các từ khóa hỗ trợ tìm kiếm. Tối đa 10 thẻ. |
| Type a tag and press Enter… | Nhập thẻ từ khóa rồi nhấn Enter… |
| What you'll teach | Bạn sẽ giảng dạy những gì |
| Bullet points learners will see at the top of the course page. | Các gạch đầu dòng mà học viên sẽ nhìn thấy ở đầu trang khóa học. |
| Learning outcomes | Kết quả học tập |
| Start each line with an action verb (build, design, deploy…) | Bắt đầu mỗi dòng bằng một động từ chỉ hành động (xây dựng, thiết kế, triển khai…). |
| e.g. Build a production-ready REST API with Express | Ví dụ: Xây dựng REST API sẵn sàng cho môi trường thực tế bằng Express |
| Requirements | Yêu cầu đầu vào |
| What learners need before starting. | Những gì học viên cần chuẩn bị trước khi bắt đầu. |
| Skills, tooling, or prior knowledge you assume. | Các kỹ năng, công cụ hoặc kiến thức nền mà bạn yêu cầu học viên có trước. |
| e.g. Familiarity with JavaScript fundamentals | Ví dụ: Có kiến thức cơ bản về JavaScript |
| Cover image | Ảnh bìa |
| The first thing learners see on the catalog. | Nội dung đầu tiên học viên nhìn thấy trong danh mục khóa học. |
| Please fix the highlighted fields before saving. | Vui lòng sửa các trường được đánh dấu trước khi lưu. |
| Pick a category so learners can find your course. | Hãy chọn danh mục để học viên có thể tìm thấy khóa học. |
| Pick a difficulty level. | Hãy chọn trình độ phù hợp. |
| No changes saved yet. | Chưa có thay đổi nào được lưu. |
| Save your draft to claim a spot in the catalog. You can keep editing afterwards. | Lưu bản nháp để tạo khóa học trong hệ thống. Bạn vẫn có thể tiếp tục chỉnh sửa sau đó. |
| Published course | Khóa học đã xuất bản |
| Save as draft | Lưu bản nháp |
| Draft saved | Đã lưu bản nháp |
| Course created — let's add lessons. | Đã tạo khóa học — hãy thêm bài học. |
| Course id missing. | Thiếu mã định danh khóa học. |
| Course saved. | Đã lưu khóa học. |
| Save your changes before submitting for review. | Hãy lưu các thay đổi trước khi gửi xét duyệt. |
| Submitted for review. | Đã gửi để xét duyệt. |
| Course archived. | Đã lưu trữ khóa học. |
| Course deleted. | Đã xóa khóa học. |
| Course not found | Không tìm thấy khóa học |
| Back to dashboard | Quay lại bảng điều khiển |
| We couldn't load this course | Không thể tải khóa học này |

### 8.3. Chương trình học — chương và bài học

| English source | Tiếng Việt |
|---|---|
| No sections yet | Chưa có chương nào |
| Drag to reorder | Kéo để thay đổi thứ tự |
| Move lesson up | Chuyển bài học lên trên |
| Move lesson down | Chuyển bài học xuống dưới |
| Lesson actions | Thao tác với bài học |
| Drag to reorder section | Kéo để thay đổi thứ tự chương |
| Move section up | Chuyển chương lên trên |
| Move section down | Chuyển chương xuống dưới |
| Section actions | Thao tác với chương |
| Section title | Tên chương |
| e.g. Getting started | Ví dụ: Bắt đầu làm quen |
| Section renamed. | Đã đổi tên chương. |
| Section added. | Đã thêm chương. |
| Section deleted. | Đã xóa chương. |
| Lesson saved. | Đã lưu bài học. |
| Lesson added. | Đã thêm bài học. |
| Lesson deleted. | Đã xóa bài học. |
| Pick a lesson to preview | Chọn một bài học để xem trước |
| Click any lesson in the curriculum to see exactly what enrolled learners will experience. | Chọn bất kỳ bài học nào trong chương trình để xem chính xác trải nghiệm của học viên đã đăng ký. |
| No video yet | Chưa có video |
| Upload a video or paste a YouTube / Vimeo URL to preview it here. | Tải video lên hoặc dán URL YouTube / Vimeo để xem trước tại đây. |
| Loading player… | Đang tải trình phát… |
| No content yet | Chưa có nội dung |
| Open the editor to write the lesson body. | Mở trình chỉnh sửa để soạn nội dung bài học. |
| Loading lesson… | Đang tải bài học… |
| Nothing to preview yet. | Chưa có nội dung để xem trước. |
| Video provider | Nhà cung cấp video |
| YouTube thumbnail preview | Ảnh xem trước YouTube |
| Video | Video |
| Lesson title | Tên bài học |
| e.g. Setting up your dev environment | Ví dụ: Thiết lập môi trường phát triển |
| Lesson type | Loại bài học |
| Free preview | Xem trước miễn phí |
| Lets non-enrolled visitors play this lesson on the marketing page. | Cho phép khách chưa đăng ký khóa học xem bài học này trên trang giới thiệu. |
| Source | Nguồn |
| Duration (seconds) | Thời lượng (giây) |
| Preview | Xem trước |
| Lesson content | Nội dung bài học |
| Write the lesson body here… | Soạn nội dung bài học tại đây… |
| Estimated reading time (seconds) | Thời gian đọc ước tính (giây) |
| Up to {max} characters. | Tối đa {max} ký tự. |
| Nothing to preview yet. | Chưa có nội dung để xem trước. |
| Fix the highlighted fields before saving. | Vui lòng sửa các trường được đánh dấu trước khi lưu. |
| No changes saved yet. | Chưa có thay đổi nào được lưu. |

### 8.4. Tải ảnh bìa và video

| English source | Tiếng Việt |
|---|---|
| Uploading… | Đang tải lên… |
| Recommended 1280×720 · JPG / PNG / WebP up to 5 MB | Khuyến nghị 1280×720 · JPG / PNG / WebP, tối đa 5 MB |
| Course cover preview | Xem trước ảnh bìa khóa học |
| Remove cover image | Xóa ảnh bìa |
| Cover image updated. | Đã cập nhật ảnh bìa. |
| MP4 / WebM / MOV up to 500 MB | MP4 / WebM / MOV, tối đa 500 MB |
| Upload | Tải lên |
| Remove video | Xóa video |
| Video uploaded. | Đã tải video lên. |

### 8.5. Trình tạo bài kiểm tra dành cho giảng viên

| English source | Tiếng Việt |
|---|---|
| Quiz details | Thông tin bài kiểm tra |
| No questions yet | Chưa có câu hỏi nào |
| Untitled question | Câu hỏi chưa có tiêu đề |
| Choose one answer | Chọn một đáp án |
| Preview | Xem trước |
| Delete this quiz? | Xóa bài kiểm tra này? |
| The quiz will vanish from the lesson and learners will no longer see it. Existing student attempts stay in their history. This cannot be undone. | Bài kiểm tra sẽ bị xóa khỏi bài học và học viên sẽ không còn nhìn thấy. Các lượt làm bài hiện có vẫn được giữ trong lịch sử. Thao tác này không thể hoàn tác. |
| Title | Tiêu đề |
| e.g. Module 1 — JavaScript fundamentals | Ví dụ: Chương 1 — Kiến thức nền tảng JavaScript |
| Description | Mô tả |
| A short summary, learning objectives, or expectations. | Tóm tắt ngắn, mục tiêu học tập hoặc những yêu cầu cần đạt. |
| Passing score | Điểm đạt |
| Set a time limit | Đặt giới hạn thời gian |
| Time limit in minutes | Giới hạn thời gian (phút) |
| Drag to reorder question | Kéo để thay đổi thứ tự câu hỏi |
| Move question up | Chuyển câu hỏi lên trên |
| Move question down | Chuyển câu hỏi xuống dưới |
| Question actions | Thao tác với câu hỏi |
| Question | Câu hỏi |
| What do you want to ask? | Bạn muốn đặt câu hỏi gì? |
| Mark as correct answer | Đánh dấu là đáp án đúng |
| Explanation (optional) | Giải thích (không bắt buộc) |
| Explain why the correct answer is right. | Giải thích vì sao đáp án này là chính xác. |
| Preview mode | Chế độ xem trước |
| Draft has unresolved issues | Bản nháp còn vấn đề chưa được xử lý |
| Fix the highlighted issues before saving. | Hãy sửa các vấn đề được đánh dấu trước khi lưu. |
| Quiz saved. | Đã lưu bài kiểm tra. |
| Quiz created. | Đã tạo bài kiểm tra. |
| Quiz deleted. | Đã xóa bài kiểm tra. |
| Lesson not found | Không tìm thấy bài học |
| Back to dashboard | Quay lại bảng điều khiển |
| We couldn't load the quiz | Không thể tải bài kiểm tra |

---

## 9. Khu vực quản trị viên

### 9.1. Dashboard quản trị

| English source | Tiếng Việt |
|---|---|
| Users | Người dùng |
| Courses | Khóa học |
| Enrollments | Lượt đăng ký |
| Quiz attempts | Lượt làm bài kiểm tra |
| Enrollments over the last 30 days | Lượt đăng ký trong 30 ngày qua |
| Course status distribution | Phân bố trạng thái khóa học |
| Nothing here yet | Chưa có dữ liệu |
| Enrollments — last 30 days | Lượt đăng ký — 30 ngày gần đây |
| Recent activity, with the past week emphasised | Hoạt động gần đây, tập trung vào tuần vừa qua |
| New registrations | Đăng ký tài khoản mới |
| Latest 10 accounts created | 10 tài khoản được tạo gần đây nhất |
| New accounts will appear here as people sign up. | Tài khoản mới sẽ xuất hiện tại đây khi người dùng đăng ký. |
| Course submissions | Khóa học gửi xét duyệt |
| Latest 10 courses awaiting review | 10 khóa học gần nhất đang chờ xét duyệt |
| When instructors submit courses for review they'll show up here. | Khi giảng viên gửi khóa học để xét duyệt, chúng sẽ xuất hiện tại đây. |

### 9.2. Quản lý khóa học và xét duyệt

| English source | Tiếng Việt |
|---|---|
| We couldn't load the catalog. | Không thể tải danh mục khóa học. |
| Filter by status | Lọc theo trạng thái |
| Search by title… | Tìm theo tiêu đề… |
| Clear search | Xóa nội dung tìm kiếm |
| Sort courses | Sắp xếp khóa học |
| No courses match these filters | Không có khóa học phù hợp với các bộ lọc này |
| Try clearing the search or switching the status filter. | Hãy xóa nội dung tìm kiếm hoặc đổi bộ lọc trạng thái. |
| Archived courses leave the public catalog. Students keep access to lessons they were enrolled in. | Khóa học đã lưu trữ sẽ không còn xuất hiện trong danh mục công khai. Học viên đã đăng ký vẫn được truy cập các bài học của mình. |
| Share what needs to change so the instructor can address the feedback before resubmitting. | Hãy nêu rõ những nội dung cần thay đổi để giảng viên có thể xử lý góp ý trước khi gửi lại. |
| The instructor sees this exact text in their dashboard. Be specific so they can address it before resubmitting. | Giảng viên sẽ nhìn thấy nguyên văn nội dung này trên bảng điều khiển. Hãy nêu cụ thể để họ có thể chỉnh sửa trước khi gửi lại. |
| This cascade is irreversible. Make sure you've reviewed what will be wiped. | Thao tác xóa hàng loạt này không thể hoàn tác. Hãy kiểm tra kỹ dữ liệu sẽ bị xóa trước khi tiếp tục. |
| I understand this cannot be undone | Tôi hiểu rằng thao tác này không thể hoàn tác |
| All clear — no courses awaiting review. | Không có khóa học nào đang chờ xét duyệt. |
| When instructors submit new submissions they'll line up here in the order they were received. | Khi giảng viên gửi khóa học mới, chúng sẽ được xếp tại đây theo thứ tự tiếp nhận. |
| We couldn't load the queue. | Không thể tải danh sách chờ xét duyệt. |
| Refresh | Làm mới |
| Free | Miễn phí |

### 9.3. Quản lý người dùng

| English source | Tiếng Việt |
|---|---|
| We couldn't load the directory. | Không thể tải danh sách người dùng. |
| Filter by role | Lọc theo vai trò |
| Search by name or email… | Tìm theo tên hoặc email… |
| Filter by account status | Lọc theo trạng thái tài khoản |
| No users match these filters | Không có người dùng phù hợp với các bộ lọc này |
| Try clearing the search or switching the role filter. | Hãy xóa nội dung tìm kiếm hoặc thay đổi bộ lọc vai trò. |
| Roles control which areas of the app this user can access. | Vai trò quyết định những khu vực mà người dùng này có thể truy cập. |
| Choose new role | Chọn vai trò mới |
| Download | Tải xuống |
| Actions | Thao tác |

---

## 10. Cài đặt tài khoản và tùy chọn cá nhân

### 10.1. Hồ sơ cá nhân

| English source | Tiếng Việt |
|---|---|
| Profile | Hồ sơ cá nhân |
| Name is required. | Vui lòng nhập tên. |
| Name must be at least 2 characters. | Tên phải có ít nhất 2 ký tự. |
| Remove avatar | Xóa ảnh đại diện |
| Display name | Tên hiển thị |
| How should we call you? | Bạn muốn được gọi là gì? |
| Headline | Dòng giới thiệu ngắn |
| A one-line tagline shown under your name. | Một câu giới thiệu ngắn hiển thị bên dưới tên của bạn. |
| e.g. Senior frontend engineer · React enthusiast | Ví dụ: Kỹ sư frontend cấp cao · Người yêu thích React |
| Bio | Tiểu sử |
| Tell other learners and instructors a little about yourself. | Giới thiệu đôi chút về bản thân với học viên và giảng viên khác. |
| What do you teach? What are you learning right now? | Bạn giảng dạy điều gì? Hiện tại bạn đang học gì? |
| Unsupported format. Use JPG, PNG, or WebP. | Định dạng không được hỗ trợ. Hãy sử dụng JPG, PNG hoặc WebP. |
| Avatar must be 2 MB or smaller. | Ảnh đại diện phải có dung lượng tối đa 2 MB. |
| Avatar uploaded — save to apply. | Đã tải ảnh đại diện lên — hãy lưu để áp dụng. |
| Profile updated. | Đã cập nhật hồ sơ. |
| Could not save profile. | Không thể lưu hồ sơ. |

### 10.2. Tài khoản và mật khẩu

| English source | Tiếng Việt |
|---|---|
| Account | Tài khoản |
| Email | Email |
| Current password | Mật khẩu hiện tại |
| New password | Mật khẩu mới |
| Confirm new password | Xác nhận mật khẩu mới |
| Sign out from all devices? | Đăng xuất khỏi tất cả thiết bị? |
| Every other session — browsers, mobile, anywhere you're signed in — will be revoked. You'll stay signed in here until you sign out manually. | Tất cả phiên đăng nhập khác — trên trình duyệt, điện thoại và mọi thiết bị khác — sẽ bị thu hồi. Bạn vẫn đăng nhập trên thiết bị hiện tại cho đến khi tự đăng xuất. |
| Delete account? | Xóa tài khoản? |
| This action is permanent. We cannot recover your data after deletion. | Đây là thao tác vĩnh viễn. Chúng tôi không thể khôi phục dữ liệu của bạn sau khi xóa. |
| Your password | Mật khẩu của bạn |
| Couldn't delete account | Không thể xóa tài khoản |
| Signed out from every other device. | Đã đăng xuất khỏi tất cả thiết bị khác. |
| Password updated. | Đã cập nhật mật khẩu. |
| Enter your password. | Vui lòng nhập mật khẩu. |
| Your account has been deleted. | Tài khoản của bạn đã được xóa. |
| This protects against accidental deletion. | Điều này giúp tránh việc xóa tài khoản ngoài ý muốn. |

### 10.3. Giao diện và khả năng hiển thị

| English source | Tiếng Việt |
|---|---|
| Appearance | Giao diện |
| Theme | Chủ đề giao diện |
| Match your operating system or pick a fixed look. | Đồng bộ với hệ điều hành hoặc chọn giao diện cố định. |
| Light | Sáng |
| Dark | Tối |
| System | Theo hệ thống |
| Font size | Cỡ chữ |
| Scales body text across the app. | Điều chỉnh cỡ chữ nội dung trên toàn ứng dụng. |
| Small | Nhỏ |
| Medium | Trung bình |
| Large | Lớn |
| Content density | Mật độ nội dung |
| Tighten or relax spacing in lists and cards. | Điều chỉnh khoảng cách trong danh sách và thẻ nội dung. |
| Compact | Gọn |
| Comfortable | Vừa phải |
| Spacious | Rộng rãi |
| Animations | Hiệu ứng chuyển động |
| Disable to honour reduced-motion preferences platform-wide. | Tắt để tuân thủ tùy chọn giảm chuyển động trên toàn hệ thống. |

### 10.4. Thông báo

| English source | Tiếng Việt |
|---|---|
| Notifications | Thông báo |
| Enrollment confirmations | Xác nhận đăng ký khóa học |
| Email me a receipt every time I enroll in a new course. | Gửi email xác nhận mỗi khi tôi đăng ký khóa học mới. |
| Quiz results | Kết quả bài kiểm tra |
| Email me when a quiz attempt finishes grading (pass or fail). | Gửi email khi lượt làm bài kiểm tra đã được chấm điểm (đạt hoặc không đạt). |

### 10.5. Phát video

| English source | Tiếng Việt |
|---|---|
| Playback | Phát video |
| Autoplay next lesson | Tự động phát bài học tiếp theo |
| When a lesson finishes, automatically queue the next one. | Khi một bài học kết thúc, tự động chuyển sang bài tiếp theo. |
| Default playback speed | Tốc độ phát mặc định |
| Applied each time the player mounts. | Được áp dụng mỗi khi trình phát được mở. |
| 0.5× | 0,5× |
| 0.75× | 0,75× |
| 1× | 1× |
| 1.25× | 1,25× |
| 1.5× | 1,5× |
| 2× | 2× |

### 10.6. Quyền riêng tư trong cài đặt

| English source | Tiếng Việt |
|---|---|
| Privacy | Quyền riêng tư |
| Show email on my public profile | Hiển thị email trên hồ sơ công khai của tôi |
| When off, your email is hidden from `/u/your-id` even when someone is signed in. | Khi tắt, email của bạn sẽ bị ẩn khỏi trang `/u/your-id`, kể cả khi người xem đã đăng nhập. |
| Show enrolled course count | Hiển thị số khóa học đã đăng ký |
| Display how many courses you're learning. Individual course names are never shared. | Hiển thị số lượng khóa học bạn đang học. Tên từng khóa học sẽ không được chia sẻ. |

---

## 11. Trang công khai khác

### 11.1. Giới thiệu

| English source | Tiếng Việt |
|---|---|
| About | Giới thiệu |
| Learn what Lumen LMS is, who builds it, and the mission behind the platform — practical, project-based learning for everyone. | Tìm hiểu Lumen LMS là gì, ai xây dựng nền tảng và sứ mệnh phía sau — mang đến cơ hội học tập thực tiễn, dựa trên dự án cho tất cả mọi người. |

### 11.2. Trang dành cho giảng viên

| English source | Tiếng Việt |
|---|---|
| Teach on Lumen LMS | Giảng dạy trên Lumen LMS |
| Share your expertise, reach motivated learners worldwide and earn from your courses. Join the Lumen LMS instructor program. | Chia sẻ chuyên môn, tiếp cận người học có động lực trên toàn thế giới và tạo thu nhập từ khóa học của bạn. Tham gia chương trình giảng viên Lumen LMS. |
| Turn what you ship into a course thousands of learners actually finish. | Biến những sản phẩm và kiến thức bạn tạo ra thành khóa học mà hàng nghìn học viên có thể theo học đến cùng. |
| Lumen instructors keep up to 85% of revenue, get editorial support, and ship to a curated audience that's actively looking for what they're teaching. | Giảng viên Lumen nhận tối đa 85% doanh thu, được hỗ trợ biên tập và tiếp cận cộng đồng học viên đã được tuyển chọn, đang chủ động tìm kiếm đúng nội dung bạn giảng dạy. |
| Open instructor dashboard | Mở bảng điều khiển giảng viên |
| Apply from your dashboard | Gửi đăng ký từ bảng điều khiển |
| Apply to teach | Đăng ký làm giảng viên |
| See how it works | Xem cách thức hoạt động |
| Why teach with us | Vì sao nên giảng dạy cùng chúng tôi |
| Built for instructors who want to ship — not wrangle a CMS. | Được xây dựng cho giảng viên muốn tập trung tạo khóa học, thay vì phải vật lộn với hệ thống quản lý nội dung. |
| Keep most of what you earn | Giữ lại phần lớn thu nhập của bạn |
| Instructors take home up to 85% of net revenue from their courses. Payouts go out twice a month with itemised statements. | Giảng viên nhận tối đa 85% doanh thu ròng từ khóa học. Khoản thanh toán được thực hiện hai lần mỗi tháng kèm bảng kê chi tiết. |
| Reach motivated learners | Tiếp cận người học có động lực |
| A curated catalog means your course is discovered by people actively looking for it — not buried under 30,000 lookalikes. | Danh mục được tuyển chọn giúp khóa học của bạn tiếp cận những người thực sự đang tìm kiếm nội dung đó, thay vì bị chìm giữa hàng chục nghìn khóa học tương tự. |
| Production tooling, not paperwork | Công cụ sản xuất nội dung, không phải giấy tờ rườm rà |
| Drag-and-drop curriculum builder, video uploads with adaptive streaming, quiz authoring, certificates, and analytics — all in the box. | Công cụ xây dựng chương trình học kéo-thả, tải video với phát trực tuyến thích ứng, tạo bài kiểm tra, chứng chỉ và phân tích dữ liệu — tất cả trong cùng một nền tảng. |
| Editor support before launch | Hỗ trợ biên tập trước khi xuất bản |
| Every course goes through a friendly review with our learning team — outline feedback, lesson length suggestions, and a final QA pass before it ships. | Mỗi khóa học đều được đội ngũ học tập xem xét và góp ý — từ đề cương, thời lượng bài học đến bước kiểm tra chất lượng cuối cùng trước khi xuất bản. |
| Pitch your course idea | Đề xuất ý tưởng khóa học |
| Tell us what you want to teach, who it’s for and what learners will build by the end. We respond within five business days with feedback or an invitation to apply. | Hãy cho chúng tôi biết bạn muốn giảng dạy điều gì, dành cho ai và học viên sẽ tạo ra sản phẩm gì sau khóa học. Chúng tôi phản hồi trong vòng năm ngày làm việc bằng góp ý hoặc lời mời đăng ký. |
| Build with our toolkit | Xây dựng khóa học bằng bộ công cụ của chúng tôi |
| Use the curriculum builder to outline modules, upload your videos and attach resources. Draft as long as you need — nothing goes live until you publish. | Sử dụng công cụ xây dựng chương trình học để lập các mô-đun, tải video và đính kèm tài nguyên. Bạn có thể chỉnh sửa bản nháp tùy ý — nội dung sẽ không xuất hiện công khai cho đến khi bạn xuất bản. |
| Review & launch | Xét duyệt và ra mắt |
| Submit for editorial review. We give you actionable notes within seven days, and once you’re ready, we coordinate the launch announcement to relevant cohorts. | Gửi khóa học để xét duyệt biên tập. Chúng tôi cung cấp góp ý có thể thực hiện trong vòng bảy ngày; khi khóa học sẵn sàng, chúng tôi phối hợp thông báo ra mắt đến các nhóm học viên phù hợp. |
| Earn, iterate, grow | Tạo thu nhập, cải tiến và phát triển |
| Track enrollments, completion and earnings in your dashboard. Update lessons as the field evolves — learners keep up to date automatically. | Theo dõi lượt đăng ký, mức độ hoàn thành và thu nhập trên bảng điều khiển. Cập nhật bài học khi lĩnh vực thay đổi để học viên luôn tiếp cận nội dung mới. |
| From pitch to first payout in four steps. | Từ ý tưởng đến khoản thanh toán đầu tiên trong bốn bước. |
| Do I need to be a professional educator? | Tôi có cần là nhà giáo dục chuyên nghiệp không? |
| No. Most of our top instructors are practitioners — engineers, designers, founders — teaching the things they ship at work. Our editorial team helps with pacing and structure so you can focus on substance. | Không. Phần lớn giảng viên hàng đầu của chúng tôi là những người làm nghề thực tế — kỹ sư, nhà thiết kế, nhà sáng lập — chia sẻ chính những gì họ triển khai trong công việc. Đội ngũ biên tập hỗ trợ về nhịp độ và cấu trúc để bạn tập trung vào nội dung chuyên môn. |
| What kind of courses perform best? | Loại khóa học nào có hiệu quả tốt nhất? |
| Project-based courses that end with a tangible deliverable (a deployed app, a portfolio piece, a working API) consistently outperform open-ended content libraries. Aim for 2 to 6 hours of focused video — most of our top sellers sit in that range. | Các khóa học theo dự án kết thúc bằng sản phẩm cụ thể (ứng dụng đã triển khai, sản phẩm đưa vào hồ sơ năng lực hoặc API hoạt động được) thường có hiệu quả tốt hơn thư viện nội dung không có mục tiêu rõ ràng. Nên hướng tới 2–6 giờ video tập trung; phần lớn khóa học bán chạy của chúng tôi nằm trong khoảng này. |
| How do payouts work? | Việc thanh toán được thực hiện như thế nào? |
| You configure a payout method in instructor settings (Stripe Connect today, with PayPal coming soon). We pay out the 1st and 16th of each month, with a transparent statement covering enrollments, refunds and platform fees. | Bạn cấu hình phương thức nhận tiền trong phần cài đặt giảng viên (hiện tại là Stripe Connect, PayPal sẽ được hỗ trợ sau). Chúng tôi thanh toán vào ngày 1 và ngày 16 hằng tháng, kèm bảng kê minh bạch về lượt đăng ký, hoàn tiền và phí nền tảng. |
| What about exclusivity? | Có yêu cầu độc quyền nội dung không? |
| Lumen LMS does not require exclusivity. You can publish the same content elsewhere; we just ask that you keep the Lumen edition feature-complete (no deliberately watered-down versions). | Lumen LMS không yêu cầu độc quyền. Bạn có thể xuất bản cùng nội dung ở nơi khác; chúng tôi chỉ đề nghị phiên bản trên Lumen phải đầy đủ tính năng và nội dung, không cố ý làm giảm chất lượng. |

### 11.3. Hồ sơ công khai

| English source | Tiếng Việt |
|---|---|
| Back to home | Quay lại trang chủ |
| Profile not found | Không tìm thấy hồ sơ |
| The person you're looking for may have closed their account or the link is broken. | Người bạn đang tìm có thể đã đóng tài khoản hoặc liên kết không còn hợp lệ. |
| We couldn't load this profile | Không thể tải hồ sơ này |
| This user keeps their learning private | Người dùng này giữ riêng tư thông tin học tập |
| There's nothing else to show on their public profile. | Không có thông tin nào khác được hiển thị trên hồ sơ công khai. |
| Couldn't load courses | Không thể tải khóa học |
| Check back soon — every great instructor starts with that first lesson. | Hãy quay lại sau — mọi giảng viên giỏi đều bắt đầu từ bài học đầu tiên. |
| Enrolled courses | Khóa học đã đăng ký |
| Member since | Thành viên từ |

### 11.4. Trang không tìm thấy

| English source | Tiếng Việt |
|---|---|
| Page not found | Không tìm thấy trang |
| Home | Trang chủ |

---

## 12. Điều khoản dịch vụ — bản dịch nội dung hiển thị

> **Lưu ý:** Đây là bản dịch ngôn ngữ của nội dung hiện được viết trong frontend. Đây không phải ý kiến tư vấn pháp lý. Trước khi dùng làm điều khoản có hiệu lực tại Việt Nam hoặc quốc gia khác, cần người có chuyên môn pháp lý rà soát và đối chiếu quy định áp dụng.

**Terms of Service** → **Điều khoản dịch vụ**  
**The rules that govern your use of Lumen LMS — accounts, content, payments and platform policies.** → Các quy định điều chỉnh việc bạn sử dụng Lumen LMS — tài khoản, nội dung, thanh toán và chính sách nền tảng.  
**The agreement between you and Lumen LMS when you create an account, enrol in a course or publish content on the platform.** → Thỏa thuận giữa bạn và Lumen LMS khi bạn tạo tài khoản, đăng ký khóa học hoặc xuất bản nội dung trên nền tảng.  
**Last updated {date}** → Cập nhật lần cuối vào {date}.  
**On this page** → Trong trang này.  
**Questions about this policy?** → Bạn có câu hỏi về chính sách này?  
**Reach the team at** → Hãy liên hệ với đội ngũ qua địa chỉ.  
**About page** → Trang giới thiệu.

### 12.1. Chấp nhận điều khoản

**Acceptance of these terms** → Chấp nhận các điều khoản này.

Khi tạo tài khoản, đăng ký khóa học hoặc sử dụng Lumen LMS theo bất kỳ cách nào khác (gọi chung là “Dịch vụ”), bạn đồng ý chịu sự điều chỉnh của Điều khoản dịch vụ này và Chính sách quyền riêng tư của chúng tôi. Nếu không đồng ý, vui lòng không sử dụng Dịch vụ.

Các điều khoản này áp dụng cho học viên, giảng viên và mọi khách truy cập các trang công khai. Bạn xác nhận rằng mình từ đủ 13 tuổi trở lên, hoặc đạt độ tuổi tối thiểu để tự đưa ra sự đồng ý trong môi trường số theo quy định tại nơi bạn sinh sống — lấy mức tuổi nào cao hơn.

### 12.2. Tài khoản của bạn

**Your account** → Tài khoản của bạn.

Bạn chịu trách nhiệm bảo mật thông tin đăng nhập và mọi hoạt động được thực hiện thông qua tài khoản của mình. Hãy thông báo ngay cho chúng tôi tại `hello@lumen.lms` nếu bạn nghi ngờ tài khoản bị truy cập trái phép.

Chúng tôi có thể tạm ngưng hoặc chấm dứt tài khoản vi phạm các điều khoản này, xâm phạm quyền của người dùng khác hoặc khiến Dịch vụ đối mặt với rủi ro pháp lý hay bảo mật.

### 12.3. Nội dung khóa học và cấp phép

**Course content & licensing** → Nội dung khóa học và quyền sử dụng.

Giảng viên tiếp tục sở hữu các tài liệu khóa học gốc do họ tải lên. Khi xuất bản trên Lumen LMS, giảng viên cấp cho chúng tôi giấy phép không độc quyền trên toàn thế giới để lưu trữ, phát trực tuyến và hiển thị nội dung đó nhằm vận hành Dịch vụ.

Học viên được cấp quyền cá nhân, không thể chuyển nhượng và không nhằm mục đích thương mại để xem nội dung của các khóa học mình đã đăng ký. Nghiêm cấm tải xuống, phân phối lại hoặc bán lại tài liệu khóa học khi chưa có sự cho phép bằng văn bản của giảng viên.

Bạn vẫn sở hữu mọi phản hồi, đánh giá và bài đăng thảo luận do mình gửi, đồng thời cấp cho chúng tôi quyền hiển thị những nội dung đó trong Dịch vụ cùng với khóa học có liên quan.

### 12.4. Sử dụng được chấp nhận

**Acceptable use** → Quy tắc sử dụng hợp lệ.

Không tải lên hoặc chia sẻ nội dung bất hợp pháp, phỉ báng, quấy rối, thù ghét, bóc lột tình dục, đạo văn hoặc xâm phạm quyền sở hữu trí tuệ. Không tìm cách phá hoại Dịch vụ, dò tìm lỗ hổng ngoài phạm vi chính sách bảo mật đã công bố hoặc thu thập dữ liệu trên quy mô lớn.

Chúng tôi dựa vào báo cáo của cộng đồng kết hợp với các bước kiểm tra tự động để thực thi những quy tắc này. Vi phạm nhiều lần sẽ dẫn đến việc chấm dứt tài khoản mà không được hoàn tiền.

### 12.5. Thanh toán, hoàn tiền và thuế

**Payments, refunds & taxes** → Thanh toán, hoàn tiền và thuế.

Đối với các khóa học trả phí, mức giá hiển thị tại bước thanh toán là số tiền bạn phải trả. Các khoản thuế địa phương, nếu áp dụng, sẽ được cộng vào ở bước cuối cùng.

Học viên có thể yêu cầu hoàn tiền trong vòng 14 ngày kể từ khi đăng ký, với điều kiện đã hoàn thành dưới 30% khóa học. Tiền hoàn sẽ được trả về phương thức thanh toán ban đầu.

Giảng viên được thanh toán thông qua phương thức nhận tiền đã cấu hình trong phần cài đặt tài khoản. Chúng tôi khấu trừ phí nền tảng đã được công bố trong thỏa thuận với giảng viên trước khi chuyển thu nhập.

### 12.6. Chứng chỉ hoàn thành

**Certificates of completion** → Chứng chỉ hoàn thành.

Chứng chỉ do Lumen LMS cấp xác nhận rằng học viên đã hoàn thành một khóa học cụ thể vào một ngày cụ thể. Đây không phải văn bằng học thuật chính quy và không được bất kỳ chính phủ hay trường đại học nào công nhận, trừ khi điều đó được nêu rõ trên chính chứng chỉ.

### 12.7. Khả năng cung cấp và thay đổi Dịch vụ

**Availability & changes to the Service** → Tính khả dụng và những thay đổi đối với Dịch vụ.

Chúng tôi nỗ lực duy trì Lumen LMS hoạt động 24/7 nhưng không bảo đảm khả năng truy cập liên tục, không gián đoạn. Khi có thể, các đợt bảo trì theo kế hoạch sẽ được thông báo trước.

Chúng tôi có thể bổ sung, chỉnh sửa hoặc loại bỏ tính năng vào bất kỳ thời điểm nào. Chúng tôi sẽ không hồi tố việc thu hồi quyền truy cập vào khóa học mà bạn đã thanh toán; nếu giảng viên gỡ một khóa học, những học viên đã đăng ký trước đó vẫn được truy cập trong ít nhất 12 tháng.

### 12.8. Tuyên bố miễn trừ và giới hạn trách nhiệm

**Disclaimers & limitation of liability** → Tuyên bố miễn trừ và giới hạn trách nhiệm.

Dịch vụ và nội dung khóa học được cung cấp theo hiện trạng (“as is”), không kèm bất kỳ bảo đảm nào, dù rõ ràng hay ngụ ý. Chúng tôi không bảo đảm nội dung chính xác, đầy đủ hoặc phù hợp với một mục đích cụ thể.

Trong phạm vi tối đa mà pháp luật cho phép, tổng trách nhiệm của chúng tôi phát sinh từ việc bạn sử dụng Dịch vụ được giới hạn ở mức cao hơn giữa (a) số tiền bạn đã thanh toán cho chúng tôi trong 12 tháng trước đó hoặc (b) 100 USD. Chúng tôi không chịu trách nhiệm đối với thiệt hại gián tiếp, ngẫu nhiên hoặc hậu quả.

### 12.9. Chấm dứt

**Termination** → Chấm dứt tài khoản và dịch vụ.

Bạn có thể đóng tài khoản bất cứ lúc nào trong mục **Cài đặt → Tài khoản**. Chúng tôi có thể tạm ngưng hoặc chấm dứt quyền truy cập nếu bạn vi phạm các điều khoản này, nếu việc tiếp tục cung cấp quyền truy cập khiến nền tảng đối mặt với rủi ro pháp lý hoặc khi pháp luật yêu cầu. Những điều khoản mà theo bản chất vẫn cần có hiệu lực sau khi chấm dứt — chẳng hạn giấy phép nội dung đã xuất bản trước đó, nghĩa vụ thanh toán và giới hạn trách nhiệm — sẽ tiếp tục được áp dụng.

### 12.10. Luật điều chỉnh và tranh chấp

**Governing law & disputes** → Luật điều chỉnh và giải quyết tranh chấp.

Các điều khoản này được điều chỉnh bởi pháp luật của khu vực tài phán nơi Lumen LMS được đăng ký, không xét đến các quy tắc xung đột pháp luật của khu vực đó. Mọi tranh chấp trước hết sẽ được giải quyết thông qua thương lượng thiện chí; nếu không giải quyết được, tranh chấp sẽ được đưa ra tòa án có thẩm quyền tại khu vực tài phán đó.

### 12.11. Thay đổi điều khoản

**Changes to these terms** → Thay đổi điều khoản.

Chúng tôi có thể cập nhật Điều khoản dịch vụ theo từng thời điểm. Những thay đổi quan trọng sẽ được thông báo qua thông báo trong ứng dụng và email ít nhất 14 ngày trước khi có hiệu lực. Việc tiếp tục sử dụng Dịch vụ sau ngày có hiệu lực đồng nghĩa với việc bạn chấp nhận các điều khoản đã sửa đổi.

---

## 13. Chính sách quyền riêng tư — bản dịch nội dung hiển thị

> **Lưu ý:** Phần dưới đây dịch đúng nội dung tĩnh hiện có trong frontend. Các nội dung nói về nhà cung cấp, thời hạn lưu trữ, cookie, xử lý dữ liệu và quyền của chủ thể dữ liệu cần được chủ dự án xác minh lại với cấu hình production thực tế trước khi công bố.

**Privacy Policy** → **Chính sách quyền riêng tư**  
**How Lumen LMS collects, uses and protects your personal data — written in plain language.** → Cách Lumen LMS thu thập, sử dụng và bảo vệ dữ liệu cá nhân của bạn — được trình bày bằng ngôn ngữ dễ hiểu.  
**What we collect, why we collect it and the controls you have over your data on Lumen LMS.** → Chúng tôi thu thập những gì, vì sao thu thập và bạn có những quyền kiểm soát nào đối với dữ liệu của mình trên Lumen LMS.  
**Last updated {date}** → Cập nhật lần cuối vào {date}.  
**On this page** → Trong trang này.

### 13.1. Chúng tôi là ai

**Who we are** → Chúng tôi là ai.

Lumen LMS là đơn vị kiểm soát dữ liệu cá nhân được xử lý thông qua nền tảng tại `lumen.lms` (“Dịch vụ”). Trong chính sách này, “chúng tôi”, “của chúng tôi” đề cập đến đội ngũ Lumen LMS. Bạn có thể liên hệ `hello@lumen.lms` nếu có câu hỏi liên quan đến quyền riêng tư hoặc muốn thực hiện các quyền của chủ thể dữ liệu.

### 13.2. Dữ liệu cá nhân chúng tôi thu thập

**Personal data we collect** → Dữ liệu cá nhân chúng tôi thu thập.

- **Dữ liệu tài khoản:** tên, địa chỉ email, mật khẩu đã được băm, URL ảnh đại diện tùy chọn và vai trò được gán cho tài khoản (học viên, giảng viên, quản trị viên).
- **Hoạt động học tập:** các khóa học bạn đăng ký, bài học bạn đánh dấu đã hoàn thành, lượt làm bài kiểm tra, mã chứng chỉ và dấu thời gian của những sự kiện này. Chúng tôi sử dụng dữ liệu này để hiển thị bảng điều khiển, tính tiến độ và cấp chứng chỉ.
- **Dữ liệu kỹ thuật:** địa chỉ IP, thông tin trình duyệt (user-agent) và loại thiết bị, được ghi nhận trong nhật ký máy chủ tiêu chuẩn và sử dụng để xử lý lỗi, ngăn chặn hành vi lạm dụng và tạo số liệu phân tích sử dụng ở dạng tổng hợp.
- **Dữ liệu liên lạc:** tin nhắn bạn gửi cho bộ phận hỗ trợ và nội dung đánh giá hoặc bài đăng thảo luận mà bạn xuất bản.

### 13.3. Cách chúng tôi sử dụng dữ liệu

**How we use your data** → Cách chúng tôi sử dụng dữ liệu của bạn.

- **Vận hành Dịch vụ:** xác thực bạn, cung cấp nội dung khóa học, lưu tiến độ học tập và cấp chứng chỉ hoàn thành.
- **Liên lạc với bạn:** gửi email giao dịch (xác minh, đặt lại mật khẩu, thông báo chứng chỉ sẵn sàng, biên nhận thanh toán) và, khi bạn đồng ý nhận, gửi một số cập nhật sản phẩm. Bạn có thể từ chối email tiếp thị bất cứ lúc nào trong **Cài đặt → Thông báo**.
- **Bảo vệ nền tảng:** phát hiện đăng ký gian lận, thực thi giới hạn tần suất và ứng phó với sự cố bảo mật.
- **Cải thiện sản phẩm:** phân tích các mẫu sử dụng đã được tổng hợp và ẩn danh để ưu tiên tính năng và khắc phục những bất tiện trong trải nghiệm người dùng.

### 13.4. Cơ sở pháp lý cho việc xử lý

**Legal bases for processing** → Cơ sở pháp lý cho việc xử lý dữ liệu.

Chúng tôi xử lý dữ liệu cá nhân dựa trên các cơ sở pháp lý được quy định trong GDPR và các quy định tương đương: thực hiện hợp đồng mà bạn tham gia khi tạo tài khoản; lợi ích hợp pháp của chúng tôi trong việc vận hành, bảo mật và cải thiện Dịch vụ; sự đồng ý rõ ràng của bạn đối với các tính năng tùy chọn (ví dụ: email tiếp thị); và việc tuân thủ nghĩa vụ pháp lý (ví dụ: lưu hồ sơ thuế đối với các khóa học trả phí).

### 13.5. Cookie và công nghệ tương tự

**Cookies and similar technologies** → Cookie và các công nghệ tương tự.

Chúng tôi sử dụng một số lượng nhỏ cookie thực sự cần thiết và mục `localStorage` để duy trì trạng thái đăng nhập và ghi nhớ tùy chọn của bạn (chủ đề giao diện, cỡ chữ, tùy chọn trợ năng). Những công nghệ này không cần sự đồng ý vì Dịch vụ không thể hoạt động nếu thiếu chúng.

Chúng tôi không sử dụng trình theo dõi quảng cáo của bên thứ ba, tập lệnh phân tích hoặc thư viện nhận dạng dấu vân tay trình duyệt. Nếu trong tương lai chúng tôi bổ sung nhà cung cấp phân tích, bạn sẽ nhìn thấy biểu ngữ xin chấp thuận trước khi bất kỳ cookie tùy chọn nào được thiết lập.

### 13.6. Chúng tôi chia sẻ dữ liệu với ai

**Who we share data with** → Chúng tôi chia sẻ dữ liệu với ai.

- **Lưu trữ và hạ tầng:** mã ứng dụng chạy trên Render và cơ sở dữ liệu được lưu trên MongoDB Atlas. Tài nguyên tĩnh được phân phối qua mạng biên của Netlify. Các nhà cung cấp này chỉ xử lý dữ liệu để cung cấp dịch vụ hạ tầng mà chúng tôi đã ký hợp đồng.
- **Gửi email:** email giao dịch được gửi thông qua một nhà cung cấp email bên thứ ba. Nhà cung cấp chỉ xử lý địa chỉ người nhận nhằm gửi thông điệp.
- **Cung cấp thông tin theo yêu cầu pháp luật:** chúng tôi có thể tiết lộ dữ liệu khi nhận được yêu cầu pháp lý hợp lệ hoặc để bảo vệ quyền và sự an toàn của người dùng.
- Chúng tôi không bán dữ liệu cá nhân và không chia sẻ dữ liệu với bên thứ ba để họ sử dụng cho mục đích tiếp thị riêng.

### 13.7. Thời gian lưu trữ dữ liệu

**How long we keep your data** → Chúng tôi lưu giữ dữ liệu trong bao lâu.

Dữ liệu tài khoản được lưu trong thời gian tài khoản còn hoạt động và tối đa 30 ngày sau khi xóa để có thể khôi phục trong trường hợp đóng tài khoản nhầm. Lịch sử học tập gắn với chứng chỉ đã cấp được lưu trong 5 năm để chứng chỉ tiếp tục có thể xác minh. Nhật ký máy chủ được lưu trong 90 ngày. Bản sao lưu tuân theo chu kỳ luân phiên 30 ngày.

### 13.8. Cách chúng tôi bảo vệ dữ liệu

**How we protect your data** → Cách chúng tôi bảo vệ dữ liệu.

Mật khẩu được lưu bằng thuật toán băm hiện đại, mạnh (bcrypt với salt riêng cho từng mật khẩu). Toàn bộ lưu lượng được mã hóa khi truyền bằng TLS. Refresh token được lưu trong cookie HTTP-only, Secure, SameSite. Quyền truy cập vào hệ thống production được giới hạn, kiểm toán và bảo vệ bằng xác thực đa yếu tố. Chúng tôi tuân theo quy trình ứng phó sự cố đã được lập thành tài liệu và sẽ thông báo cho người dùng bị ảnh hưởng cũng như cơ quan có thẩm quyền trong thời hạn pháp luật quy định.

### 13.9. Quyền của bạn

**Your rights** → Các quyền của bạn.

Bạn có quyền truy cập dữ liệu cá nhân mà chúng tôi lưu giữ, yêu cầu chỉnh sửa, yêu cầu xóa, hạn chế hoặc phản đối một số hoạt động xử lý và nhận bản sao dữ liệu ở định dạng có thể chuyển giao. Bạn cũng có thể rút lại bất kỳ sự đồng ý nào đã đưa ra trước đó vào bất cứ lúc nào mà không ảnh hưởng đến tính hợp pháp của hoạt động xử lý trước thời điểm rút lại.

Phần lớn các quyền có thể được thực hiện trực tiếp trong **Cài đặt** — **Hồ sơ** (chỉnh sửa), **Tài khoản** (xóa) và **Thông báo** (sự đồng ý). Đối với yêu cầu không thể tự thực hiện, hãy gửi email đến `hello@lumen.lms`; chúng tôi sẽ phản hồi trong vòng 30 ngày.

Nếu bạn cho rằng dữ liệu của mình đang bị xử lý không phù hợp, bạn có quyền gửi khiếu nại đến cơ quan bảo vệ dữ liệu quốc gia.

### 13.10. Chuyển dữ liệu quốc tế

**International data transfers** → Chuyển dữ liệu ra nước ngoài.

Một số nhà cung cấp dịch vụ của chúng tôi đặt tại quốc gia khác với nơi bạn cư trú. Khi dữ liệu cá nhân được chuyển đến quốc gia không có mức bảo vệ dữ liệu tương đương, chúng tôi dựa vào các Điều khoản hợp đồng tiêu chuẩn của Ủy ban châu Âu (hoặc cơ chế tương đương tại khu vực tài phán của bạn) để bảo vệ việc chuyển dữ liệu.

### 13.11. Dữ liệu của trẻ em

**Children’s data** → Dữ liệu của trẻ em.

Lumen LMS không hướng đến trẻ em dưới 13 tuổi (hoặc độ tuổi tối thiểu cao hơn để tự đưa ra sự đồng ý trong môi trường số theo quy định tại nơi bạn sinh sống). Chúng tôi không cố ý thu thập dữ liệu cá nhân của trẻ em. Nếu bạn biết một trẻ đã đăng ký mà không có sự đồng ý có thể xác minh của cha mẹ/người giám hộ, vui lòng liên hệ với chúng tôi để chúng tôi có thể xóa tài khoản.

### 13.12. Thay đổi chính sách

**Changes to this policy** → Thay đổi chính sách.

Chúng tôi sẽ cập nhật Chính sách quyền riêng tư khi nền tảng phát triển. Những thay đổi quan trọng sẽ được thông báo qua thông báo trong ứng dụng và, khi pháp luật yêu cầu, qua email ít nhất 14 ngày trước khi có hiệu lực. Ngày “Cập nhật lần cuối” ở đầu trang luôn thể hiện phiên bản hiện hành.

---

## 14. Thành phần giao diện nhỏ và các trường hợp ít gặp

| English source | Tiếng Việt |
|---|---|
| Type and press Enter… | Nhập nội dung rồi nhấn Enter… |
| Type a tag and press Enter… | Nhập thẻ từ khóa rồi nhấn Enter… |
| Hello from a popover. | Xin chào từ cửa sổ bật lên. |
| Open Modal | Mở hộp thoại |
| Open Popover | Mở cửa sổ bật lên |
| Drawer body… | Nội dung ngăn bên… |
| Bottom sheet body… | Nội dung bảng trượt phía dưới… |
| Default card | Thẻ mặc định |
| Interactive | Có thể tương tác |
| Hover lifts the card. | Di chuột sẽ làm thẻ nổi lên. |
| Default | Mặc định |
| neutral | Trung tính |
| primary | Chính |
| success | Thành công |
| warning | Cảnh báo |
| danger | Nguy hiểm |
| info | Thông tin |
| Loading | Đang tải |
| With icon | Có biểu tượng |
| Small | Nhỏ |
| Large | Lớn |
| Error | Lỗi |
| Saved | Đã lưu |
| Heads up | Lưu ý |
| Action required | Cần thực hiện thao tác |
| Browsing | Đang xem |
| Syncing | Đang đồng bộ |
| Alerts & Banners | Cảnh báo và biểu ngữ |
| Badges & Avatars | Nhãn trạng thái và ảnh đại diện |
| Cards & Stats | Thẻ và số liệu thống kê |
| Tooltip / KBD / Divider | Chú giải / Phím tắt / Đường phân cách |
| Overlays | Lớp phủ |
| Toasts | Thông báo nhanh |
| Empty state | Trạng thái trống |
| Try a different search term or clear filters. | Hãy thử từ khóa tìm kiếm khác hoặc xóa bộ lọc. |
| Modal title | Tiêu đề hộp thoại |
| A short description goes here. | Phần mô tả ngắn sẽ hiển thị tại đây. |
| Delete this course? | Xóa khóa học này? |
| This action can't be undone. All enrolments will be removed. | Thao tác này không thể hoàn tác. Tất cả lượt đăng ký khóa học sẽ bị xóa. |
| Filters | Bộ lọc |
| Saved! | Đã lưu! |
| Something failed. | Đã xảy ra lỗi. |
| Password is too short | Mật khẩu quá ngắn |
| Tell us about you… | Hãy giới thiệu về bạn… |
| Remember me | Ghi nhớ đăng nhập |
| Indeterminate | Không xác định |
| Option A | Lựa chọn A |
| Option B | Lựa chọn B |
| Notifications | Thông báo |
| Enrollments | Lượt đăng ký |
| Revenue | Doanh thu |
| Feedback | Phản hồi |
| In progress | Đang thực hiện |
| Completed | Đã hoàn thành |
| OR | HOẶC |
| Success | Thành công |
| FYI | Thông tin |
| No results | Không có kết quả |

> Trang `/styleguide` là trang hướng dẫn thiết kế dành cho phát triển, không phải luồng sản phẩm thông thường. Các nhãn ở trên chỉ cần Việt hóa nếu trang này được mở cho người dùng hoặc giáo viên.

---

## 15. Chuỗi tạo chứng chỉ PDF

Các chuỗi dưới đây được hiển thị trong chứng chỉ do frontend tạo, vì vậy cần Việt hóa riêng trong `client/src/utils/certificate.js`:

| English source | Tiếng Việt |
|---|---|
| CERTIFICATE OF COMPLETION | CHỨNG CHỈ HOÀN THÀNH |
| This is to certify that | Chứng nhận rằng |
| has successfully completed the course | đã hoàn thành xuất sắc khóa học |
| Download {courseTitle} certificate | Tải chứng chỉ {courseTitle} |
| studentName, courseTitle and certificateId are required. | Cần có tên học viên, tên khóa học và mã chứng chỉ. |

Tên học viên, tên khóa học, tên giảng viên, mã chứng chỉ và ngày cấp là dữ liệu động, không dịch.

---

## 16. Từ điển thuật ngữ nhất quán

| Thuật ngữ tiếng Anh | Cách dùng tiếng Việt đề xuất | Ghi chú |
|---|---|---|
| Course | Khóa học | Tránh dịch thành “môn học” nếu đây là khóa học độc lập. |
| Lesson | Bài học | Một đơn vị học trong chương trình. |
| Section | Chương | Nhóm nhiều bài học trong một khóa học. |
| Curriculum | Chương trình học | Cấu trúc chương và bài học của khóa học. |
| Quiz | Bài kiểm tra | Dùng nhất quán trong UI học viên. |
| Question | Câu hỏi | Đơn vị trong bài kiểm tra. |
| Answer | Câu trả lời / đáp án | “Đáp án” dùng khi chỉ lựa chọn của câu hỏi. |
| Correct answer | Đáp án đúng |  |
| Attempt | Lượt làm bài | Không dịch là “lần thử” trong dashboard. |
| Score | Điểm |  |
| Passing score | Điểm đạt | Ngưỡng điểm cần đạt. |
| Enrollment | Lượt đăng ký / ghi danh | Tùy ngữ cảnh. |
| Enroll | Đăng ký học | Nhãn nút. |
| Progress | Tiến độ |  |
| Completion rate | Tỷ lệ hoàn thành |  |
| Certificate | Chứng chỉ | Khi cụ thể: chứng chỉ hoàn thành. |
| Instructor | Giảng viên |  |
| Learner / Student | Học viên |  |
| Admin | Quản trị viên |  |
| Draft | Bản nháp |  |
| Submit for review | Gửi xét duyệt |  |
| Pending review | Chờ xét duyệt |  |
| Published | Đã xuất bản |  |
| Rejected | Bị từ chối |  |
| Archived | Đã lưu trữ |  |
| Preview | Xem trước |  |
| Free preview | Xem trước miễn phí |  |
| Playback | Phát video | Khu vực cài đặt trình phát. |
| Autoplay | Tự động phát |  |
| Search | Tìm kiếm |  |
| Filter | Bộ lọc |  |
| Sort | Sắp xếp |  |
| Revenue | Doanh thu |  |
| Refund | Hoàn tiền |  |
| Rating | Điểm đánh giá |  |
| Review | Đánh giá | Nội dung phản hồi của học viên. |
| Verification | Xác minh |  |
| Verification link | Liên kết xác minh |  |
| Privacy | Quyền riêng tư |  |
| Appearance | Giao diện |  |
| Accessibility | Trợ năng |  |
| Keyboard shortcuts | Phím tắt bàn phím |  |
| Offline | Ngoại tuyến |  |
| Loading | Đang tải |  |

---

## 17. Danh sách kiểm tra khi áp dụng bản dịch

### 17.1. Phạm vi cần Việt hóa

- [ ] Navbar, menu người dùng, command palette và footer.
- [ ] Trang chủ: Hero, cách thức hoạt động, tính năng, danh mục, khóa học nổi bật, FAQ và CTA cuối trang.
- [ ] Danh mục khóa học: bộ lọc, sắp xếp, trạng thái trống, lỗi tải và phân trang.
- [ ] Trang chi tiết khóa học: tab, mô tả, chương trình học, đăng ký, xem trước và trạng thái khóa học.
- [ ] Đăng nhập, đăng ký, quên mật khẩu, đặt lại mật khẩu và xác minh email.
- [ ] Dashboard học viên, thư viện khóa học, trình phát bài học và bài kiểm tra.
- [ ] Dashboard giảng viên, biểu mẫu khóa học, trình xây dựng chương trình học, tải tài nguyên và trình tạo bài kiểm tra.
- [ ] Dashboard quản trị, duyệt khóa học, quản lý khóa học và quản lý người dùng.
- [ ] Cài đặt hồ sơ, tài khoản, giao diện, quyền riêng tư, thông báo và phát video.
- [ ] Trang giới thiệu, trang dành cho giảng viên, hồ sơ công khai, điều khoản dịch vụ và chính sách quyền riêng tư.
- [ ] Thông báo nhanh (toast), modal, tooltip, trạng thái tải, thông báo lỗi, trạng thái trống và nhãn trợ năng.
- [ ] Văn bản trên chứng chỉ PDF.

### 17.2. Kiểm tra chất lượng bản dịch

- [ ] Không còn chuỗi tiếng Anh tĩnh trong các màn hình người dùng, ngoại trừ tên thương hiệu, tên công nghệ và tên riêng được giữ nguyên có chủ đích.
- [ ] Không dịch nội dung do giảng viên hoặc học viên tự nhập.
- [ ] Các placeholder như `{{count}}`, `{{minutes}}` và dữ liệu động vẫn hoạt động đúng.
- [ ] Kiểm tra số ít/số nhiều tiếng Việt; không ghép chuỗi bằng cách nối các mảnh dịch rời rạc.
- [ ] Kiểm tra dấu tiếng Việt trong placeholder, thông báo lỗi, email và chứng chỉ PDF.
- [ ] Kiểm tra bố cục trên màn hình nhỏ vì câu tiếng Việt có thể dài hơn tiếng Anh.
- [ ] Kiểm tra trạng thái tải, rỗng, lỗi, thành công và trạng thái không có quyền truy cập.
- [ ] Kiểm tra cả nội dung được đọc bởi trình đọc màn hình (`aria-label`, `title`, nội dung ẩn trợ năng).
- [ ] Kiểm tra format ngày, giờ, số và tiền tệ phù hợp `vi-VN`; không đổi đơn vị hoặc giá trị nghiệp vụ.
- [ ] Nhờ người có chuyên môn rà soát lại bản dịch điều khoản và chính sách quyền riêng tư trước khi dùng chính thức.

---

## 18. Ghi chú về hiện trạng mã nguồn

Trong dự án hiện tại, `client/src/i18n/en.json` có một bộ từ điển tiếng Anh cơ bản và `client/src/i18n/index.js` đã khởi tạo `i18next` với ngôn ngữ mặc định là `en`. Tuy nhiên, nhiều trang và component vẫn viết trực tiếp chuỗi tiếng Anh trong JSX, constant hoặc cấu hình component.

Vì vậy, tài liệu Markdown này là **bản dịch tham chiếu nội dung frontend**, không tự thay đổi ngôn ngữ website khi đưa vào repository. Để giao diện thực sự chuyển sang tiếng Việt, cần:

1. Tạo tài nguyên locale tiếng Việt theo cấu trúc i18next (ví dụ `client/src/i18n/vi.json`).
2. Chuyển các chuỗi tĩnh trong component/page sang `t('...')`; tránh để chuỗi hiển thị nằm rải rác trong JSX.
3. Bổ sung `vi` vào `resources`, cấu hình `fallbackLng` và cơ chế chọn ngôn ngữ.
4. Đưa các danh sách hằng như danh mục, trình độ, chế độ giá, tùy chọn giao diện, loại nội dung và trạng thái vào lớp dịch thay vì hard-code label trong constants.
5. Dùng `Intl.DateTimeFormat('vi-VN')`, `Intl.NumberFormat('vi-VN')` ở nơi phù hợp, nhưng giữ chính xác đơn vị và giá trị nghiệp vụ.
6. Dịch cả thông báo lỗi do frontend tự tạo; với lỗi từ server, nên có lớp ánh xạ mã lỗi sang thông báo tiếng Việt, không dịch mù chuỗi kỹ thuật.
7. Thêm kiểm thử phát hiện key dịch bị thiếu và rà soát trực quan các màn hình chính.

**Nguồn rà soát:** mã nguồn frontend trong `lms-mern/client/src`, đặc biệt `pages/`, `components/`, `layouts/`, `utils/constants.js`, `components/course/filterConstants.js`, `i18n/en.json` và `i18n/index.js`.

---

## 19. Nội dung bổ sung đã rà soát trực tiếp trong component

Phần này bổ sung một số chuỗi nằm trong hằng số, object cấu hình hoặc nội dung JSX, không xuất hiện trong bộ chuỗi i18n cơ bản.

### 19.1. SEO và thông điệp trang chủ

| English source | Tiếng Việt |
|---|---|
| Learn anything online | Học mọi điều bạn muốn trực tuyến |
| Project-based courses in programming, design, business and more. Learn at your pace with HD video, quizzes, progress tracking and verifiable certificates. | Các khóa học theo dự án về lập trình, thiết kế, kinh doanh và nhiều lĩnh vực khác. Học theo tốc độ của bạn với video HD, bài kiểm tra, theo dõi tiến độ và chứng chỉ có thể xác minh. |
| Created by | Được tạo bởi |
| New cohort starts every Monday | Lớp học mới bắt đầu vào mỗi thứ Hai |
| Start learning today. | Bắt đầu học ngay hôm nay. |

### 19.2. Onboarding sau khi đăng ký

| English source | Tiếng Việt |
|---|---|
| Welcome aboard | Chào mừng bạn tham gia |
| Tell us what you love | Hãy cho chúng tôi biết lĩnh vực bạn yêu thích |
| Your first course | Khóa học đầu tiên của bạn |
| Pick the topics you care about | Chọn những chủ đề bạn quan tâm |
| Get a tailored first-course suggestion | Nhận gợi ý khóa học đầu tiên phù hợp với bạn |
| Tweak preferences any time in Settings | Bạn có thể thay đổi tùy chọn bất cứ lúc nào trong phần Cài đặt |
| You can always change these later in Settings. | Bạn luôn có thể thay đổi những lựa chọn này sau trong phần Cài đặt. |
| {count} topics selected | Đã chọn {count} chủ đề |
| A great place to start | Một khởi đầu phù hợp |
| A great place to start in {topic} | Một khóa học phù hợp để bắt đầu với chủ đề {topic} |
| Here's the most loved course in that topic. Open it now or browse the full catalog. | Đây là khóa học được yêu thích trong chủ đề đó. Hãy mở khóa học hoặc khám phá toàn bộ danh mục. |
| Here's one of the most loved courses on Lumen. Open it now or browse the full catalog. | Đây là một trong những khóa học được yêu thích trên Lumen. Hãy mở khóa học hoặc khám phá toàn bộ danh mục. |
| Couldn't load a recommendation | Không thể tải gợi ý khóa học |
| Couldn't load a recommendation right now. | Hiện không thể tải gợi ý khóa học. |
| No worries — head straight to the catalog instead. | Không sao — bạn có thể chuyển thẳng đến danh mục khóa học. |
| Recommended for you | Được đề xuất cho bạn |
| You're all set — happy learning! | Bạn đã sẵn sàng — chúc bạn học tập hiệu quả! |
| Let's go | Bắt đầu thôi |
| Continue | Tiếp tục |
| {count} topic selected | Đã chọn {count} chủ đề |
| {count} topics selected | Đã chọn {count} chủ đề |

### 19.3. Bổ sung cho trang dành cho giảng viên — doanh thu và quy trình

| English source | Tiếng Việt |
|---|---|
| How it works | Cách thức hoạt động |
| From pitch to first payout in four steps. | Từ ý tưởng đến khoản thanh toán đầu tiên qua bốn bước. |
| Earnings, plain and simple | Thu nhập minh bạch, dễ hiểu |
| You keep up to 85% of net revenue. | Bạn nhận tối đa 85% doanh thu ròng. |
| Net revenue is what reaches your account after payment-processor fees and applicable taxes. Lumen takes a flat 15% platform share — no opaque promotional discounts that quietly eat into your cut. | Doanh thu ròng là khoản tiền được chuyển vào tài khoản của bạn sau khi trừ phí xử lý thanh toán và các khoản thuế áp dụng. Lumen thu phí nền tảng cố định 15% — không có các khoản giảm giá quảng bá thiếu minh bạch làm âm thầm giảm phần thu nhập của bạn. |
| Twice-monthly payouts via Stripe Connect | Thanh toán hai lần mỗi tháng qua Stripe Connect |
| Itemised statements with refunds & chargebacks broken out | Bảng kê chi tiết, tách riêng các khoản hoàn tiền và giao dịch bị yêu cầu hoàn trả |
| No cross-promotion clauses or forced discounts | Không có điều khoản quảng bá chéo hoặc giảm giá bắt buộc |
| Sample monthly payout | Ví dụ khoản thanh toán hằng tháng |
| Enrollments (120 × $29) | Lượt đăng ký (120 × 29 USD) |
| Refunds (3) | Hoàn tiền (3 lượt) |
| Processor fees | Phí xử lý thanh toán |
| Platform fee (15%) | Phí nền tảng (15%) |
| You receive | Bạn nhận được |
| Illustrative only — your numbers depend on price, volume and applicable taxes. | Chỉ mang tính minh họa — số liệu thực tế phụ thuộc vào giá bán, số lượng giao dịch và các khoản thuế áp dụng. |
| Enrollments (120 × $29) | Lượt đăng ký (120 × 29 USD) |
| Refunds (3) | Hoàn tiền (3 lượt) |
| Platform fee (15%) | Phí nền tảng (15%) |
| Teach on Lumen LMS | Giảng dạy trên Lumen LMS |
| Apply to teach | Đăng ký làm giảng viên |
| Open instructor dashboard | Mở bảng điều khiển giảng viên |
| Apply from your dashboard | Gửi đăng ký từ bảng điều khiển |

### 19.4. Bổ sung cho trang 404 và hỗ trợ

| English source | Tiếng Việt |
|---|---|
| The page you were looking for doesn't exist, was moved, or the link is broken. Let's get you back on track. | Trang bạn đang tìm không tồn tại, đã được di chuyển hoặc liên kết không còn hợp lệ. Hãy quay lại khu vực phù hợp nhé. |
| Back to home | Quay lại trang chủ |
| Browse courses | Khám phá khóa học |
| Think this is a mistake? | Bạn nghĩ đây là nhầm lẫn? |
| Let us know | Hãy cho chúng tôi biết |

### 19.5. Bổ sung cho trang học viên và thông báo hệ thống

| English source | Tiếng Việt |
|---|---|
| Could not load your library. | Không thể tải thư viện khóa học của bạn. |
| Could not load your enrollments. | Không thể tải danh sách khóa học đã đăng ký. |
| Could not generate certificate. | Không thể tạo chứng chỉ. |
| Certificate ready — opening download. | Chứng chỉ đã sẵn sàng — đang mở tệp tải xuống. |
| Could not unenroll. Please try again. | Không thể hủy đăng ký khóa học. Vui lòng thử lại. |
| Could not load this course. | Không thể tải khóa học này. |
| Could not update progress. | Không thể cập nhật tiến độ. |
| Could not load this quiz. | Không thể tải bài kiểm tra này. |
| Could not submit your quiz. | Không thể nộp bài kiểm tra. |
| Time's up — your answers were submitted. | Đã hết thời gian — câu trả lời của bạn đã được gửi. |
| Enroll to start tracking | Đăng ký khóa học để bắt đầu theo dõi tiến độ |
| Across all enrollments | Tính trên tất cả khóa học đã đăng ký |
| No active courses | Chưa có khóa học đang học |
| Finish your first course | Hoàn thành khóa học đầu tiên |

### 19.6. Bổ sung cho khu vực cài đặt và component dùng chung

| English source | Tiếng Việt |
|---|---|
| Settings section | Mục cài đặt |
| Email | Email |
| Password | Mật khẩu |
| Bio | Tiểu sử |
| Role | Vai trò |
| Volume | Âm lượng |
| Feedback | Phản hồi |
| Search | Tìm kiếm |
| Type and press Enter… | Nhập nội dung rồi nhấn Enter… |
| Type a command or search… | Nhập lệnh hoặc từ khóa tìm kiếm… |
| Close drawer | Đóng ngăn bên |
| Close dialog | Đóng hộp thoại |
| Previous page | Trang trước |
| Next page | Trang sau |

---

## 20. Quyết định cuối cùng về những gì được dịch và không được dịch

| Loại nội dung | Cách xử lý |
|---|---|
| Nhãn, nút, tiêu đề, mô tả tĩnh của frontend | Dịch sang tiếng Việt. |
| Placeholder, thông báo lỗi/thành công, trạng thái tải/rỗng | Dịch sang tiếng Việt. |
| `aria-label`, tooltip, tên menu và nội dung dành cho screen reader | Dịch sang tiếng Việt để đảm bảo trợ năng. |
| Nội dung tĩnh trong landing page, onboarding, trang giới thiệu và trang giảng viên | Dịch đầy đủ theo bảng ở trên. |
| Điều khoản dịch vụ và chính sách quyền riêng tư | Dịch đầy đủ, giữ nguyên điều kiện, con số và nội dung gốc; cần rà soát pháp lý trước khi công bố. |
| Nội dung trên chứng chỉ PDF | Dịch tiêu đề và câu mẫu; giữ dữ liệu cá nhân/mã chứng chỉ ở dạng động. |
| Tên khóa học, chương, bài học, câu hỏi, câu trả lời do giảng viên nhập | Giữ nguyên theo ngôn ngữ người tạo nội dung. |
| Tên, email, tiểu sử, ảnh đại diện và nội dung hồ sơ người dùng | Giữ nguyên dữ liệu do người dùng nhập. |
| Tên thương hiệu và tên riêng như Lumen LMS, YouTube, Vimeo, Stripe Connect | Giữ nguyên. |
| Tên công nghệ, định dạng tệp, code, URL, route và API | Giữ nguyên; không phải nội dung giao diện cần dịch. |
| Tên component, key i18n, enum, biến và collection | Giữ nguyên trong mã nguồn; chỉ label hiển thị tương ứng mới được dịch. |

**Tài liệu này là bản dịch tham chiếu cho frontend hiện tại trong ZIP.** Nếu frontend được bổ sung thêm trang hoặc thay đổi câu chữ sau này, cần cập nhật đồng thời bảng dịch này và tài nguyên locale thực tế để tránh thiếu bản dịch.
