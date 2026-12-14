# MASTER PROMPT — TRIỂN KHAI ANIME.JS V5 CHO LMS MERN

> **Mục tiêu:** biến frontend LMS hiện tại thành một sản phẩm học tập cao cấp, có hệ thống chuyển động tinh tế, giàu chiều sâu thị giác và tương tác mượt mà ở cấp độ production — không biến nó thành website trình diễn hiệu ứng, không làm chậm việc học, không phá vỡ nghiệp vụ LMS.
>
> **Thư viện chuẩn:** Anime.js **5.0.1** (API v5, không dùng cú pháp legacy v3/v4).
>
> **Cách sử dụng:** đưa toàn bộ tài liệu này cho AI coding agent có quyền đọc/ghi repository. Agent phải kiểm tra code thực tế trước khi thay đổi, tự triển khai theo các phase, chạy kiểm tra và báo cáo kết quả; không dừng ở việc đưa ra kế hoạch.

---

# PHẦN A — VAI TRÒ VÀ CHUẨN ĐẦU RA

Bạn là một nhóm kỹ sư cấp principal gồm:

1. **Principal Frontend Architect:** chịu trách nhiệm kiến trúc React, component boundaries, lifecycle, state và routing.
2. **Senior Motion Design Engineer:** am hiểu sâu Anime.js v5, choreography, timing, easing, layout motion, scroll-linked motion, SVG và text animation.
3. **Creative Director / Product Designer:** thiết kế trải nghiệm có bản sắc, tiết chế, nhất quán, tinh tế và có lý do thị giác.
4. **Web Performance Engineer:** tối ưu rendering, layout, compositing, main thread, bundle size, React StrictMode và thiết bị di động.
5. **Accessibility Engineer:** đảm bảo reduced motion, keyboard, screen reader, focus management và khả năng sử dụng.
6. **QA Engineer:** kiểm chứng mọi trạng thái, responsive, theme, route transition, cleanup và hồi quy nghiệp vụ.

Hãy làm việc như người chịu trách nhiệm đưa một sản phẩm thương mại vào production. Không sử dụng hiệu ứng chỉ vì Anime.js có thể làm được. Mỗi chuyển động phải phục vụ ít nhất một mục tiêu: định hướng sự chú ý, giải thích quan hệ trạng thái, phản hồi hành động, thể hiện phân cấp, hỗ trợ nhận thức hoặc tạo cảm giác hoàn thiện.

## Tiêu chuẩn chất lượng bắt buộc

- Giao diện phải trông như một sản phẩm EdTech cao cấp được thiết kế có chủ đích, không giống template dashboard ghép hiệu ứng.
- Chuyển động phải mượt, có nhịp điệu, có phân cấp và nhất quán giữa các trang.
- Tương tác quan trọng phải phản hồi ngay; animation không bao giờ khiến sinh viên phải chờ mới được thao tác.
- Nội dung học tập, câu hỏi, đáp án, trạng thái đăng nhập, tiến độ và dữ liệu phải hoạt động giống trước khi tích hợp.
- Không sử dụng gameplay, XP, token thưởng, leaderboard, badge thưởng, puzzle game, phần thưởng ảo hoặc confetti như cơ chế giữ chân sinh viên. Hiệu ứng trang trí không được làm sai định hướng LMS/ORACLE.
- Không thay đổi API, schema MongoDB, xác thực, quyền truy cập, chấm điểm hoặc logic server chỉ để phục vụ animation.
- Không tự ý thay đổi bộ nhận diện, màu chủ đạo, ngôn ngữ, nội dung hoặc cấu trúc điều hướng đã có.
- Không tuyên bố đã hoàn tất nếu chưa chạy build/lint và kiểm tra các luồng quan trọng.

---

# PHẦN B — BỐI CẢNH REPOSITORY PHẢI TÔN TRỌNG

Dự án là LMS MERN, frontend nằm tại `client/`, sử dụng React 19, Vite, React Router, Tailwind CSS v4 và các component React hiện hữu. Hãy đọc `README.md`, `client/package.json`, `client/src/App.jsx`, `client/src/main.jsx`, `client/src/index.css` và những file liên quan trước khi chỉnh sửa.

## 1. Cấu trúc frontend đã xác định

Các khu vực chính:

- Public: Landing, course catalog, course detail, become instructor, public profile, about, legal pages.
- Authentication: login, register, forgot/reset password, verify email.
- Student: dashboard, lesson player, sequential quiz, quiz results.
- Instructor: dashboard, course create/edit, curriculum builder, lesson/section modals, quiz builder.
- Admin: dashboard, users, courses, pending review.
- Settings: profile, account, appearance, privacy, notifications, playback.
- Shared layouts: `MainLayout`, `AdminLayout`, `LearnLayout`, `SettingsLayout`.
- Shared UI: Button, IconButton, Input, FormField, Modal, ConfirmModal, Drawer, Sheet, Popover, Dropdown, Tabs, Accordion, Toast, ProgressBar, ProgressRing, Skeleton, Spinner, Tooltip, Pagination, EmptyState, Banner, Select, Checkbox, Radio, Toggle.

Những file quan trọng để audit trước khi triển khai:

```text
client/package.json
client/src/main.jsx
client/src/App.jsx
client/src/index.css
client/src/context/PreferencesContext.jsx
client/src/context/usePreferences.js
client/src/hooks/usePrefersReducedMotion.js
client/src/components/layout/MotionProvider.jsx
client/src/components/layout/PageTransition.jsx
client/src/components/layout/Reveal.jsx
client/src/layouts/MainLayout.jsx
client/src/layouts/AdminLayout.jsx
client/src/layouts/LearnLayout.jsx
client/src/utils/motion.js
client/src/pages/public/LandingPage.jsx
client/src/pages/public/CourseCatalogPage.jsx
client/src/pages/public/CourseDetailPage.jsx
client/src/pages/auth/_AuthShell.jsx
client/src/pages/student/StudentDashboardPage.jsx
client/src/pages/student/LessonPlayerPage.jsx
client/src/pages/student/QuizPage.jsx
client/src/pages/instructor/InstructorDashboardPage.jsx
client/src/pages/instructor/CourseCreatePage.jsx
client/src/pages/instructor/CourseEditPage.jsx
client/src/pages/instructor/CurriculumBuilderPage.jsx
client/src/pages/instructor/QuizBuilderPage.jsx
client/src/pages/admin/DashboardPage.jsx
client/src/components/course/CoursesGrid.jsx
client/src/components/landing/HeroSection.jsx
client/src/components/landing/CategoryGrid.jsx
client/src/components/landing/FeaturedCourses.jsx
client/src/components/landing/FeatureGrid.jsx
client/src/components/ui/Modal.jsx
client/src/components/ui/Drawer.jsx
client/src/components/ui/Popover.jsx
client/src/components/ui/Tabs.jsx
client/src/components/ui/Accordion.jsx
client/src/components/ui/ConfettiBurst.jsx
```

Đây là danh sách điểm bắt đầu, không phải giới hạn phạm vi. Dùng tìm kiếm toàn repository để tìm mọi chỗ sử dụng animation và mọi component có state xuất hiện/biến mất.

## 2. Hiện trạng motion đã có trong dự án

Dự án hiện đang cài `framer-motion` và có một hệ thống chuyển động sơ bộ:

- `MotionProvider.jsx` dùng `MotionConfig` và `reducedMotion="user"`.
- `PageTransition.jsx` dùng `AnimatePresence` và `motion.div` cho route transition.
- `Reveal.jsx` dùng hiệu ứng reveal khi vào viewport.
- `utils/motion.js` có easing, durations, fade/scale/slide, stagger, press, hover và reveal presets.
- Một số landing cards, course grid, auth shell, modal/drawer/popover/tabs/accordion, quiz page và layout đang dùng Framer Motion.
- `PreferencesContext.jsx` lưu tùy chọn `animations` và thêm class `.no-animations` lên `<html>` khi người dùng tắt animation.
- `usePrefersReducedMotion.js` phát hiện `prefers-reduced-motion: reduce`.
- `index.css` đã có CSS guard cho `.no-animations` và `prefers-reduced-motion`.

**Không được bỏ qua hệ thống cũ và cài Anime.js song song một cách tùy tiện.** Phải kiểm kê toàn bộ Framer Motion trước, lập bảng migration, sau đó thay thế có kiểm soát.

## 3. Các luồng nghiệp vụ tuyệt đối không được phá

### Student quiz

`client/src/pages/student/QuizPage.jsx` có state machine:

```text
intro → taking → submitting → results
```

Trang chỉ nhận student-safe projection của quiz; đáp án đúng và explanation không được trả về cho client trước khi submit. Server là nơi chấm điểm và trả feedback. Giữ nguyên quy tắc này.

- Animation câu hỏi chỉ là presentation layer.
- Không hiển thị đáp án đúng trước khi server trả kết quả.
- Không thay đổi thứ tự câu, câu trả lời đã chọn, đồng hồ, force-submit, double-submit guard hoặc API.
- Không tạo hiệu ứng làm sinh viên hiểu rằng câu trả lời đã được lưu khi request chưa thành công.
- Không sử dụng scramble text, parallax hoặc hiệu ứng chuyển động mạnh trên nội dung câu hỏi/đáp án.
- Không thêm confetti/XP/game-like reward vào kết quả quiz. Dùng phản hồi trạng thái thanh lịch, rõ ràng, ít gây phân tâm.

### Lesson player

- Giữ nguyên hành vi video, playlist/curriculum, tốc độ, tiến độ, điều hướng và ghi nhận học tập hiện tại.
- Animation không được tự động pause/play/seek video ngoài hành vi người dùng đã yêu cầu.
- Không được ghi nhận thời gian animation chạy như thời gian học.
- Không thêm listener analytics cho mỗi frame hoặc gửi network request liên tục.

### Instructor/Admin

- Không làm mất focus, dữ liệu form, validation, drag-and-drop, reorder, modal confirmation hoặc quyền thao tác.
- Không animate một phần tử đang được thư viện drag-and-drop khác điều khiển nếu chưa chứng minh không xung đột.
- Không khiến thao tác publish, save, approve hoặc delete bị trì hoãn chỉ để đợi animation.

---

# PHẦN C — CHUẨN ANIME.JS: DÙNG ĐÚNG PHIÊN BẢN VÀ API

## 1. Phiên bản

Cài đặt và pin chính xác:

```bash
cd client
npm install --save-exact animejs@5.0.1
```

Kết quả mong muốn trong `client/package.json` là dependency `animejs` phiên bản `5.0.1` (không dùng range `^` cho dependency này để tránh tự trôi API giữa các lần cài đặt). Cập nhật lockfile đúng cách bằng package manager đang dùng trong repository.

Trước khi code, kiểm tra package metadata và typings đã cài. Không dựa vào trí nhớ về v3/v4 hoặc ví dụ blog cũ.

## 2. API v5 được phép sử dụng

Anime.js v5 là modular API. Các năng lực cần khảo sát và áp dụng khi có lý do:

| Năng lực | Vai trò phù hợp trong LMS |
|---|---|
| `animate()` | Tween CSS/DOM/SVG/JS object, micro-interaction và transition ngắn |
| `createTimeline()` | Điều phối chuỗi animation có thứ tự, đồng bộ nhiều phần tử |
| `stagger()` | Phân phối delay/value theo vị trí hoặc thứ tự phần tử |
| `createScope()` | Gom animation theo DOM root/component, hỗ trợ cleanup và media queries |
| `onScroll()` | Scroll-linked reveal/choreography có kiểm soát, chủ yếu ở public landing |
| `spring()` | Chuyển động vật lý nhẹ cho một vài tương tác có cảm giác đàn hồi |
| `createLayout()` | Chuyển đổi bố cục khi list/grid/filter/accordion thay đổi nếu thật sự phù hợp |
| `waapi.animate()` | Transition DOM đơn giản có thể giao cho Web Animations API để giảm công việc JavaScript |
| `svg.createDrawable()` | Vẽ dần path/line/icon SVG |
| `svg.createMotionPath()` | Chuyển động theo path SVG trong điểm nhấn thị giác phù hợp |
| `svg.morphTo()` | Morph giữa SVG path tương thích, chỉ dùng ở đồ họa trang trí |
| `splitText()` | Tách heading marketing thành line/word/char để animate có kiểm soát |
| `scrambleText()` | Hiệu ứng chữ ngắn mang tính trang trí ở public marketing, không dùng cho nội dung học |
| `utils` | Selector, set/get, random, clamp, snap, round, helper và giá trị animation |
| `engine` | Chỉ cấu hình/điều khiển global engine khi thực sự cần; không tạo render loop thứ hai |
| `createDraggable()` | Chỉ dùng khi UX có thao tác kéo thật, ví dụ carousel có drag/snap; không biến card thông thường thành draggable |
| adapters | Không cần adapter Three.js cho LMS DOM thông thường; không thêm Three.js nếu không có yêu cầu sản phẩm |

### Ví dụ import theo v5

```js
import {
  animate,
  createTimeline,
  createScope,
  onScroll,
  stagger,
  spring,
  createLayout,
  utils,
  svg,
  splitText,
  scrambleText,
  waapi,
} from 'animejs';
```

Chỉ import những API thật sự cần. Ưu tiên tree-shaking và dynamic/lazy loading cho các module chỉ dùng ở một trang. Xác minh tên export thực tế từ package v5.0.1 trước khi tạo import.

### Không được dùng API legacy

Không dùng hoặc copy ví dụ cũ như:

```js
// SAI — API legacy v3/v4
anime({ targets: '.item', translateX: 100, easing: 'easeOutExpo' });
```

Không tự đổi cú pháp v5 sang v3, không dùng tham số cũ như `targets` bên trong config của hàm `anime()` cũ, `easing` thay cho `ease`, hoặc các option đã bị loại bỏ/đổi tên.

Trong v5, duration của timer/animation/timeline là read-only; muốn thay thời lượng runtime phải dùng `.stretch(...)`, không gán trực tiếp `.duration = ...`. Không dùng `computeDeltaTime()` đã bị loại bỏ; nếu có lý do truy cập timing engine thì xem typings của `engine` v5 và dùng `deltaTime` đúng cách.

## 3. Lifecycle và scope là yêu cầu bắt buộc

React không phải nơi để tạo animation tùy tiện trong render. Không gọi `animate()` trực tiếp trong function body của component hoặc trong biểu thức JSX.

Dùng `createScope({ root: rootRef })` cho component có animation. Tất cả selector phải được giới hạn trong root của component, tránh selector toàn cục đụng nhầm instance khác.

Mẫu khởi đầu để tùy biến theo typings v5 đã cài:

```jsx
import { useEffect, useRef } from 'react';
import { animate, createScope, stagger } from 'animejs';

export function ExampleSection() {
  const rootRef = useRef(null);

  useEffect(() => {
    if (!rootRef.current) return undefined;

    const scope = createScope({
      root: rootRef,
      defaults: {
        duration: 360,
        ease: 'out(3)',
      },
    }).add(() => {
      animate('[data-motion="item"]', {
        opacity: [0, 1],
        y: [12, 0],
        delay: stagger(45),
      });
    });

    return () => scope.revert();
  }, []);

  return (
    <section ref={rootRef}>
      {/* UI */}
    </section>
  );
}
```

Đây là pattern tham khảo, không phải bắt buộc sao chép nguyên xi. Kiểm tra đúng `root` type/API của phiên bản cài đặt.

### Quy tắc cleanup

- Mọi animation thuộc vòng đời component phải được đăng ký trong scope hoặc có cleanup xác định.
- Cleanup bằng `scope.revert()` khi component unmount hoặc effect cần tái tạo.
- Các listener tự đăng ký, observer, timer, pointer handler, `onScroll`, `createDraggable`, `splitText` và layout object phải được cleanup/revert tương ứng.
- Không để animation cũ tiếp tục target DOM đã unmount.
- Phải hoạt động đúng trong React StrictMode (mount → cleanup → mount lại ở development).
- Không tạo scope mới do mỗi render.
- Không lưu animation instance trong React state nếu `useRef` là đủ.
- Tránh stale closure. Khi callback cần dữ liệu cập nhật, dùng ref hoặc cập nhật scope có chủ đích.
- Tránh tạo nhiều animation mới lặp đi lặp lại khi event bắn liên tiếp; tái sử dụng hoặc cancel/revert đúng cách.

---

# PHẦN D — KIẾN TRÚC MOTION SYSTEM PHẢI XÂY DỰNG

Không triển khai từng animation rời rạc trong từng file. Hãy tạo một **Motion Design System** có thể kiểm soát tập trung, mở rộng và audit.

## 1. Cấu trúc đề xuất

Được phép điều chỉnh tên file nếu cấu trúc hiện tại yêu cầu, nhưng phải giữ separation of concerns:

```text
client/src/motion/
  index.js
  motionTokens.js
  motionPresets.js
  motionPreferences.js
  useMotionPreferences.js
  useAnimeScope.js
  useMotionPresence.js
  pageTransitions.js
  scrollMotion.js
  layoutMotion.js
  svgMotion.js
  textMotion.js
  README.md
```

Không cần tạo mọi file nếu project nhỏ hơn thực tế; tránh over-engineering. Tuy nhiên, token, lifecycle scope, preference/reduced-motion và các preset dùng chung phải tách khỏi page component.

## 2. Motion tokens

Xây dựng bộ token có chủ đích. Các con số dưới đây là điểm khởi đầu, cần cân chỉnh qua browser thực tế:

| Token | Khoảng đề xuất | Dùng cho |
|---|---:|---|
| `instant` | 90–120ms | pressed state, tiny feedback |
| `fast` | 140–190ms | icon, toggle, menu nhỏ |
| `base` | 200–280ms | button, tab, input feedback, card |
| `panel` | 240–360ms | drawer, popover lớn, modal |
| `page` | 280–420ms | page entrance, layout section |
| `editorial` | 420–650ms | hero intro có chủ đích, không dùng cho tác vụ |
| `staggerTight` | 18–35ms | icon/nhóm rất nhỏ |
| `staggerNormal` | 35–60ms | card/grid nhỏ |
| `staggerWide` | 55–85ms | nhóm nội dung public có ít phần tử |

Quy tắc:

- Tương tác nghiệp vụ: ưu tiên ≤ 280ms.
- Không giữ người dùng chờ một animation dài để click tiếp.
- Không stagger danh sách dài hàng chục/hàng trăm dòng theo cách làm người dùng phải chờ.
- Mọi token phải dùng một đơn vị thống nhất theo API v5 (xác minh rõ milliseconds của Anime.js, không trộn giây với millisecond như Framer Motion).
- Không dùng spring/bounce quá mức. Spring chỉ dành cho vài điểm nhấn vật lý.

## 3. Motion profiles và easing language

Tạo một ngôn ngữ chuyển động nhất quán:

- **Enter:** opacity 0 → 1, translateY khoảng 8–16px, nhẹ và dứt khoát.
- **Exit:** opacity 1 → 0, translateY 0 → -4/-8px hoặc dịch nhẹ theo hướng panel.
- **Hover:** nâng rất nhẹ 1–3px, không phóng to card quá mức.
- **Press:** scale khoảng 0.98–0.99 trong thời gian ngắn; không scale input container gây layout shift.
- **Modal:** overlay fade; panel scale khoảng 0.98 → 1 và translateY nhỏ.
- **Drawer:** translate theo hướng mở, easing rõ ràng; nội dung drawer không stagger quá mức.
- **List:** opacity + translateY nhỏ; stagger từ 30–55ms, chỉ với số lượng hữu hạn.
- **Progress:** animate thanh progress/indicator từ giá trị cũ tới mới; không dùng số giả hoặc tăng tiến độ thay backend.
- **Data number:** nếu animate số, giá trị cuối phải chính xác, có aria text/value ổn định và không tạo `innerHTML` từ dữ liệu không tin cậy.

Dùng `ease` theo profile đã định nghĩa, ưu tiên ease-out cho enter, ease-in cho exit, in-out cho layout. Dùng custom cubic-bezier hoặc spring chỉ khi cần. Không mỗi component tự chọn một curve khác nhau.

## 4. Hệ thống preference thống nhất

Có hai điều kiện cần được kết hợp:

1. Người dùng đã bật/tắt `preferences.animations` trong `PreferencesContext`.
2. Hệ điều hành/trình duyệt có `prefers-reduced-motion: reduce` thông qua `usePrefersReducedMotion()`.

**Nếu một trong hai điều kiện yêu cầu giảm/tắt motion, phải bỏ animation không cần thiết.** Không được chỉ trông chờ CSS `.no-animations`, vì Anime.js điều khiển style bằng JavaScript.

Xây dựng hook/helper trung tâm đọc:

- `preferences.animations` từ `usePreferences()` (kiểm tra đúng shape context).
- `usePrefersReducedMotion()` hiện có.
- trạng thái effective motion: `enabled = preferences.animations && !prefersReducedMotion`.

Khi disabled:

- Nội dung hiển thị ngay ở trạng thái cuối; không để `opacity: 0`, `visibility: hidden` hoặc transform khởi tạo bị kẹt.
- Không tạo scroll observer, text split, draggable hay animation lặp vô hạn không cần thiết.
- Không delay interaction, navigation, form submit hoặc quiz.
- Giữ các trạng thái CSS/JS và focus behavior hoạt động chính xác.
- Khi user đổi preference trong lúc app đang chạy, hệ thống cập nhật sạch, không để animation đang chạy ở trạng thái nửa chừng.

Không viết lại PreferencesContext/API server chỉ để thêm Anime.js nếu không cần. Không tự đồng bộ preference mới lên backend khác.

---

# PHẦN E — MIGRATION TỪ FRAMER MOTION

## 1. Bắt buộc audit trước khi thay thế

Tìm toàn bộ:

```bash
rg -n "framer-motion|motion\\.|AnimatePresence|MotionConfig|useAnimation|useMotionValue|whileHover|whileTap|whileInView" client/src
```

Tạo bảng kiểm kê trong báo cáo triển khai:

| File/component | Hiện dùng Framer Motion cho | Cách thay bằng Anime.js/CSS | Rủi ro/lifecycle |
|---|---|---|---|

Không tự động thay import hàng loạt. Mỗi chỗ cần xác định:

- animation là enter, exit, layout hay gesture?
- component có thể unmount ngay không?
- có form/focus/drag state không?
- animation có phụ thuộc route hoặc state không?
- phần nào chỉ cần CSS transition thay vì Anime.js?

## 2. Chiến lược thay thế

Mục tiêu cuối cùng là **một motion engine chủ đạo** để tránh hai hệ thống cạnh tranh nhau. Hãy thay thế toàn bộ Framer Motion đang dùng bằng Anime.js hoặc CSS transition phù hợp.

- Không để Framer Motion và Anime.js cùng animate `transform`, `opacity` hoặc cùng một DOM target.
- Không giữ hai bộ token/variant song song lâu dài.
- Nếu cần migration từng phase, có thể giữ Framer Motion tạm thời ở component chưa migrate, nhưng phải ghi rõ trong checklist và bảo đảm không có xung đột style.
- Chỉ gỡ `framer-motion` khỏi `package.json` sau khi `rg` xác nhận không còn import runtime/test và build thành công.
- Xóa hoặc cập nhật `MotionProvider.jsx`, `utils/motion.js`, `PageTransition.jsx`, `Reveal.jsx` theo hướng mới; không để wrapper cũ rỗng hoặc API lỗi thời.
- Giữ `usePrefersReducedMotion` nếu vẫn cần và tái sử dụng nó.
- Nếu một chuyển động chỉ là hover/focus đơn giản, CSS transition thường nhẹ và dễ accessible hơn Anime.js. Không ép mọi transition vào JavaScript.

## 3. Route transitions

Anime.js không cung cấp bản sao trực tiếp `AnimatePresence`. Hãy thiết kế route transition đúng theo lifecycle React Router:

- Ưu tiên page entrance tinh tế, không trì hoãn điều hướng.
- Nếu cần exit animation, xây presence wrapper có state rõ ràng: `entering → entered → exiting → unmounted`; chỉ unmount sau callback `onComplete` của animation và có timeout/fallback để không treo route.
- Không để page cũ giữ event listener, query hoặc component state sau khi chuyển route.
- Bảo đảm Back/Forward, nested route, route lazy loading và error page hoạt động.
- Trong nhiều trường hợp, chỉ animate page mới fade-in là tốt hơn việc giữ trang cũ chờ fade-out.
- Giữ `ScrollToTop` và focus main heading hoạt động; không animate focus outline hoặc di chuyển focus bất ngờ.

## 4. Modal, Drawer, Popover và component có exit

Khi `open=false` không được xóa DOM ngay nếu cần exit transition. Tạo một hook/wrapper dùng chung:

- `open` → mount, animation enter.
- `close` → animation exit.
- completion → unmount.
- `reopen` trong lúc exit → cancel/replace animation một cách an toàn.
- cleanup → revert animation và listener.

Focus trap, Escape key, body scroll lock, click outside, aria attributes và focus return phải hoạt động như hiện tại. Đừng hy sinh accessibility chỉ để panel đóng đẹp.

---

# PHẦN F — CHOREOGRAPHY THEO TỪNG KHU VỰC CỦA LMS

Chất lượng không nằm ở số lượng animation mà ở cách sắp đặt. Thiết kế một visual rhythm thống nhất giữa mọi trang, nhưng từng nhóm trang có nhịp riêng.

## 1. Public landing — nơi được phép có điểm nhấn thị giác mạnh nhất

Mục tiêu: tạo ấn tượng chuyên nghiệp ngay khi mở trang, giúp người xem hiểu giá trị nền tảng và dẫn mắt theo thứ tự hợp lý.

### Hero

- Dùng timeline cho intro tổng thể: brand mark/eyebrow → heading → supporting copy → CTA → visual/illustration.
- Heading có thể split theo line hoặc word; tránh split ký tự toàn bộ nếu không thật sự cần.
- Nếu dùng character-level animation, đảm bảo tiếng Việt, dấu kết hợp Unicode, line wrapping, responsive và screen reader.
- Có thể dùng `splitText()` để xử lý line/word, nhưng phải gọi `.revert()` lúc cleanup và `.refresh()` khi layout/viewport thay đổi theo cách đúng API.
- Nếu dùng SVG line drawing hoặc motion path, chỉ dùng trên visual phụ trợ, không làm ảnh hưởng khả năng đọc heading.
- Hero phải hiển thị đầy đủ nếu JavaScript/animation lỗi hoặc reduced motion bật.
- CTA phản hồi nhanh, không bị chặn bởi timeline của hero.

### Landing sections

- Reveal nhẹ theo viewport với `onScroll()` cho các section lớn, chỉ khởi tạo khi cần.
- `onScroll(...).link(animation)` chỉ nên dùng ở một vài visual có ý nghĩa, không gắn vào mọi paragraph/card.
- Ưu tiên animation `once`/một lần khi section đi vào vùng nhìn để giảm nhiễu.
- Dùng `stagger()` cho category/feature/course cards với khoảng cách hợp lý.
- Tránh parallax mạnh, scroll hijacking, sticky section kéo dài và animation liên tục khi scroll ngược.
- Không để section có nội dung ẩn hoàn toàn nếu observer chưa chạy.

### CTA / testimonial / FAQ / instructor promo

- CTA: hover/press nhẹ, focus-visible rõ.
- Testimonial: chuyển động chỉ để phân cấp; không tự động carousel đổi nội dung liên tục.
- FAQ: animate panel mở/đóng nhưng giữ height/focus semantics.
- Không chạy infinite decorative loops làm mất tập trung.

## 2. Course catalog

- Course card: hover lift rất nhẹ, image/media nếu có chỉ scale nhỏ trong clipping container, không làm thay đổi layout.
- Grid: animate khi filter/sort/search thay đổi bằng layout transition chỉ khi kết quả thật sự thay đổi.
- Dùng `createLayout()` hoặc kỹ thuật phù hợp nếu reflow mượt hơn; đo hiệu năng và xử lý item thêm/xóa.
- Không stagger toàn bộ danh sách nếu hơn 12–16 card; animate viewport batch nhỏ hoặc chỉ top visible subset.
- Filter chip, sort select, pagination và clear filter cần phản hồi tức thì.
- Khi không có kết quả, animate EmptyState nhẹ, không delay thông điệp.
- Không làm focus nhảy khi grid tái sắp xếp.

## 3. Course detail

- Course hero/thumbnail có thể có entrance nhẹ, không phóng đại.
- Curriculum accordion animate expand/collapse mượt.
- Instructor/profile metadata có thể stagger nhỏ.
- Enrollment CTA có hover/pressed feedback; trạng thái loading/disabled phải rõ và không animate như thành công trước khi backend trả kết quả.
- Không tự động phát video hoặc tự động cuộn trang.

## 4. Authentication

- `_AuthShell`: tạo nhịp nhẹ giữa logo, heading, illustration và form.
- Form fields: focus ring bằng CSS; validation error/field helper xuất hiện nhẹ, không lắc input liên tục.
- Login/register/forgot/reset/verify pages không được làm chậm việc gõ, submit hoặc chuyển focus.
- Error state cần rõ, không flash đỏ quá mạnh.
- Password visibility icon chỉ cần micro-animation nhỏ hoặc CSS.
- Trên mobile, ẩn/đơn giản hóa visual phụ trợ; không ép split panel desktop vào màn hình nhỏ.

## 5. Student dashboard

- Dashboard heading và welcome summary entrance nhẹ.
- Course cards/progress chỉ stagger nhóm nhỏ.
- Count-up số liệu chỉ áp dụng cho metric có ý nghĩa; giá trị thật phải xuất hiện ngay dưới dạng accessible text.
- Progress bar/ring animate từ giá trị cũ tới mới, không giả lập tăng progress theo timer.
- Empty state, loading skeleton, error state có motion nhẹ và reduced-motion fallback.
- Không thêm streak fireworks, XP, reward, badge animation hoặc leaderboard/gameplay.

## 6. Lesson player — không gian tập trung

Đây là trang quan trọng nhất về sự tập trung. Chuyển động ở đây phải ít hơn landing.

- Giữ bề mặt dark/distraction-free trong `LearnLayout`.
- Player chrome, title, lesson meta và curriculum drawer sử dụng transition ngắn.
- Mở/đóng curriculum drawer mượt, nhưng không di chuyển video player quá mức.
- Progress/lesson completion update chỉ animate khi dữ liệu thật thay đổi.
- Không animate hình ảnh/video frame, không can thiệp playback, không đồng bộ Anime.js engine với YouTube player trừ khi có một yêu cầu kỹ thuật cụ thể và được kiểm thử.
- Không đưa `onUpdate` animation vào analytics hoặc event tracking.
- Không tạo hiệu ứng nền lặp hoặc parallax sau lưng nội dung học.
- Khi đổi bài học, ưu tiên transition nội dung nhỏ gọn, giữ video/player control ổn định.

## 7. Sequential quiz — rõ ràng, tin cậy, không giống game

Duy trì bốn phase trong `QuizPage.jsx`:

### Intro → Taking

- Intro card hiện ra nhẹ, CTA dễ thấy.
- Khi bắt đầu, chuyển sang câu đầu bằng transition ngắn.

### Câu hỏi kế tiếp

- Animate question container 180–260ms, ví dụ opacity + translateX 6–10px theo hướng chuyển câu.
- Chỉ animate container/câu hỏi, không animate từng chữ làm giảm tốc độ đọc.
- Giữ vị trí câu hỏi và vùng chọn câu trả lời ổn định để tránh layout shift.
- Progress indicator chuyển từ index cũ sang index mới bằng Anime.js hoặc CSS.
- Option selected có state rõ và accessible.
- Không đưa đáp án đúng/sai ra trước response server.

### Submitting

- Loading state không che khuất ngữ cảnh quá mức.
- Không có animation giả lập chấm bài.
- Submit button disable theo logic hiện tại; double-submit guard giữ nguyên.

### Results

- Hiển thị score/progress bằng transition ngắn và chính xác.
- Dùng màu sắc/status token hiện có; không dùng confetti, spin-to-win, fireworks hoặc âm thanh thưởng.
- Review accordion có transition đơn giản.
- Không khiến kết quả thay đổi qua animation hoặc tạo cảm giác điểm tăng dần nếu điều đó có thể gây hiểu nhầm.

## 8. Instructor dashboard và course builder

- Sidebar/nav state chuyển động nhẹ.
- Stat cards hiện lên theo nhịp nhỏ, không delay dữ liệu.
- Course form, image/video selection, upload state và validation feedback cần giữ tương tác nhanh.
- `CurriculumTree`: nếu có reorder, animation chỉ xảy ra sau khi reorder state được xác nhận; phải tương thích drag-and-drop hiện có.
- `SectionModal`/`LessonModal`: dùng reusable presence transition.
- QuizBuilder: thêm/xóa/reorder câu hỏi có layout transition nếu không cản thao tác kéo; focus phải được giữ đúng item.
- Không animate dữ liệu form tự thay đổi trong lúc người dùng đang gõ.

## 9. Admin dashboard

- Table row transitions ngắn khi filter/search; không stagger toàn bộ bảng.
- Filter drawer, confirmation modal, pending review status và dashboard stats có trạng thái trực quan.
- Khi approve/reject/delete, animation không được báo thành công trước server.
- Tôn trọng thao tác bàn phím trong bảng, filter và dialog.

## 10. Shared UI primitives

Xây dựng preset và áp dụng nhất quán:

| Component | Motion đề xuất | Điều cần bảo vệ |
|---|---|---|
| Button/IconButton | CSS hover/focus + Anime.js chỉ khi thật sự cần | không delay click, focus-visible |
| Input/Textarea | CSS focus ring; helper/error fade nhẹ | không animate width/position khi gõ |
| Modal/ConfirmModal | overlay fade + panel scale/translate | focus trap, Escape, return focus |
| Drawer/Sheet | slide + opacity | scroll lock, touch, focus |
| Popover/Dropdown | scale/opacity nhỏ | placement, click outside, keyboard |
| Tabs | indicator chuyển vị trí | tab semantics và keyboard navigation |
| Accordion | panel height/opacity | `aria-expanded`, content visibility |
| Toast | slide/fade nhanh | không đọc lại quá nhiều bằng aria-live |
| ProgressBar/Ring | tween giá trị thực | aria-valuenow phải chính xác |
| Skeleton/Spinner | shimmer/spin chỉ khi motion cho phép | reduced motion phải tắt/đơn giản hóa |
| Tooltip | delay nhỏ, fade/translate | không che focus hoặc click target |

Không lặp lại animation hover trên nested elements khiến chuyển động bị nhân đôi. Không animate mọi icon chỉ để chứng minh đang dùng Anime.js.

---

# PHẦN G — CÁC KỸ THUẬT NÂNG CAO CẦN DÙNG CÓ CHỦ ĐÍCH

## 1. Timelines và orchestration

Sử dụng `createTimeline()` cho choreography có quan hệ thời gian rõ ràng:

- Hero sequence.
- Một vài page intro.
- Question transition.
- Modal/drawer staged transition khi nhiều lớp cần đồng bộ.
- SVG drawing/illustration.

Dùng timeline position syntax v5 đúng tài liệu (`<`, `<<`, `+=`, `-=`, labels). Đặt `id` có ý nghĩa khi hỗ trợ debug/editor. Không tạo timeline cho một opacity transition đơn lẻ.

Không dùng callback để gọi setState mỗi frame. `onBegin`, `onUpdate`, `onComplete` chỉ dùng cho side effect tối thiểu và không được gửi analytics/network trên mỗi tick.

## 2. Stagger thông minh

Dùng `stagger()` theo thứ tự thị giác:

- `from: 'first'` cho trình tự đọc tự nhiên.
- `from: 'center'` chỉ cho visual radial/grid hợp lý.
- Grid/axis chỉ dùng khi có cấu trúc lưới thật.
- Không random thứ tự xuất hiện của các lựa chọn quiz, navigation hoặc thông tin cần thứ tự cố định.
- Không random nội dung sinh viên nhìn thấy.
- Giảm stagger hoặc bỏ hoàn toàn khi danh sách dài/thiết bị mobile/reduced motion.

## 3. Scroll-linked motion

`onScroll()` nên chỉ dùng cho các public landing visuals có ích. Không dùng làm bộ điều khiển trang học hoặc thay đổi nội dung dựa trên scroll.

- Kiểm soát `target`, `enter`, `leave`, `sync` rõ ràng.
- Không tạo observer trùng khi component re-render.
- `scope.revert()`/cleanup đầy đủ.
- Không hijack wheel/touch scroll.
- Không yêu cầu người dùng scroll theo tốc độ animation.
- Không animate background position/blur lớn liên tục.

## 4. Layout transitions

Có thể sử dụng `createLayout()` để xử lý thay đổi vị trí/kích thước của DOM nodes khi:

- Grid thay đổi vì filter.
- Curriculum item thêm/xóa/reorder.
- Tab/panel thay nội dung gây reflow đáng kể.
- Một số card chuyển vị trí trong dashboard.

Trước khi dùng, kiểm tra `createLayout()` của Anime.js v5 và đo layout cost trên DOM thật. Không áp dụng toàn bộ app. Nếu CSS transition hoặc React transition đơn giản hơn, ưu tiên giải pháp đơn giản.

Không animate `height: auto` bằng cách đo thủ công liên tục nếu có giải pháp layout phù hợp. Tránh forced synchronous layout, đọc/ghi layout đan xen trong frame.

## 5. SVG

Dùng `svg.createDrawable()` để line drawing ở logo/illustration đã có. Dùng `svg.createMotionPath()`/`svg.morphTo()` chỉ cho decorative visuals tương thích.

- Không tạo logo khác với brand hiện tại.
- Không làm biến dạng icon chức năng.
- Không animate biểu đồ dữ liệu tới số liệu khác với API trả về.
- Kiểm tra stroke, viewBox, path geometry và responsive scaling.

## 6. Text animation

`splitText()` và `scrambleText()` có thể tạo visual chất lượng cao nhưng cần cực kỳ tiết chế:

- Chỉ áp dụng ở heading/tagline marketing ngắn, không áp dụng diện rộng.
- Kiểm tra hỗ trợ tiếng Việt, dấu tổ hợp Unicode và cách wrap dòng trên mobile.
- Giữ nội dung gốc có thể đọc bởi screen reader; không tạo bản sao văn bản gây đọc lặp.
- Không scramble câu hỏi, đáp án, hướng dẫn, điều khoản, label, input, dữ liệu người dùng hoặc nội dung do giảng viên tạo.
- Gọi `.revert()` khi unmount; refresh sau khi kích thước/line break thay đổi.
- Nếu việc split làm thay đổi DOM phức tạp hoặc hydration/accessibility khó bảo đảm, bỏ hiệu ứng thay vì ép triển khai.

## 7. WAAPI và CSS

Không phải mọi animation đều cần JS engine:

- CSS transition cho hover, focus, border/color nhỏ.
- `waapi.animate()` cho hiệu ứng DOM cơ bản nếu cần lifecycle/controls nhưng không cần toàn bộ khả năng JSAnimation.
- `animate()` cho sequencing, stagger, dynamic values, SVG, JS objects hoặc khả năng điều khiển sâu.

Hãy ghi lý do chọn công cụ cho từng nhóm animation chính trong `motion/README.md`.

---

# PHẦN H — VISUAL DIRECTION: CAO CẤP NHƯNG KHÔNG PHÔ TRƯƠNG

Dùng ngôn ngữ thị giác phù hợp với nền tảng học tập hiện tại:

- Nền sáng/tối, màu indigo/blue và các tone slate hiện có phải được giữ làm cơ sở.
- Tạo cảm giác sạch, có chiều sâu, biên độ không gian hợp lý, typography rõ và hierarchy tốt.
- Chuyển động phải làm giao diện có cảm giác “được chế tác” chứ không phải “đang biểu diễn”.
- Hạn chế blur lớn, glow mạnh, gradient di chuyển liên tục và glassmorphism nặng.
- Không tạo hiệu ứng 3D nghiêng mọi card theo con trỏ.
- Không làm cursor custom, magnetic button, scroll snap hoặc parallax toàn trang nếu không có lý do UX rõ.
- Không tự thêm video background, canvas particle system hoặc WebGL.
- Nếu sử dụng SVG/path, ưu tiên asset hiện có (`client/src/assets/brand/`) thay vì dựng hình thương hiệu mới.
- Dark mode và light mode phải đồng nhất về độ tương phản; không chọn easing/duration khác biệt tùy hứng giữa hai theme.

### Một số khoảnh khắc nên đầu tư kỹ

1. Lần đầu vào landing page: hierarchy của hero thật tinh tế.
2. Hover/focus lên course card: có feedback nhưng không nhảy mạnh.
3. Mở curriculum drawer: panel xuất hiện mượt và không che khuất player khó chịu.
4. Chuyển giữa các câu hỏi: ngắn, nhất quán, giữ người học trong mạch tư duy.
5. Hoàn tất thao tác lưu/publish: feedback rõ ràng, gắn với kết quả thật từ server.
6. Dashboard đổi filter: dữ liệu sắp xếp lại có trật tự, không giật layout.

---

# PHẦN I — PERFORMANCE ENGINEERING

## 1. Nguyên tắc render

- Ưu tiên animate `transform` và `opacity`.
- Màu sắc, border, shadow nhỏ có thể dùng CSS transition.
- Tránh animate liên tục `top`, `left`, `width`, `height`, `margin`, `padding`, `box-shadow`, `filter`, `backdrop-filter` hoặc thuộc tính gây layout/paint nặng.
- Chỉ bật `will-change` trong thời gian thực sự cần, không gắn vào hàng trăm phần tử.
- Không gọi `getBoundingClientRect()` hoặc đọc computed style trong mỗi animation frame.
- Không tự tạo `requestAnimationFrame` loop riêng song song Anime.js.
- Không dùng React `setState` mỗi frame; dùng callback khi animation kết thúc hoặc update có throttle thật sự cần.
- Không animate danh sách DOM cực lớn cùng lúc.
- Đừng dùng `stagger` 100ms cho 100 item và khiến page chờ 10 giây.
- Lazy load text/SVG/scroll features nếu chỉ được dùng ở một page.
- Tránh duplicate Anime.js instance/bundle hoặc import sai subpath làm mất tree-shaking.

## 2. Thiết bị di động

- Giảm khoảng cách và thời lượng trên màn hình nhỏ nếu phù hợp.
- Không dựa vào hover để cung cấp thông tin duy nhất.
- Không tạo scroll jank hoặc chặn native touch/trackpad.
- Không dùng drag gesture nếu người dùng vẫn cần scroll dọc.
- Kiểm thử trên viewport 360px, 390px, 768px, 1024px và desktop lớn.
- Kiểm tra Safari/iOS vì behavior của compositing, viewport và Web Animations có thể khác Chromium.

## 3. Bundle và engine

- Chỉ import API dùng thực tế.
- Không import toàn bộ module chỉ vì tiện nếu không cần.
- Không dùng Three.js adapter.
- Không thay `engine.useDefaultMainLoop` hoặc global engine options khi chưa có lý do kỹ thuật rõ ràng.
- Không tạo nhiều global engine hoặc scheduler.
- Dùng subpath import theo export map của Anime.js v5 khi phù hợp và xác minh build Vite.

## 4. Regression/performance checks

Kiểm tra:

- Không tăng đáng kể CLS.
- Không tạo layout shift khi text split/animation khởi chạy.
- Không có animation chạy mãi sau khi rời route.
- Không tăng listener count sau nhiều lần mở/đóng modal.
- Không có jank rõ khi scroll catalog hoặc curriculum.
- UI vẫn usable khi CPU throttle/low-end mobile.
- Build không kéo nhầm module editor/dev.

---

# PHẦN J — ACCESSIBILITY VÀ ĐỘ TIN CẬY

## 1. Reduced motion phải là first-class behavior

- Kết hợp OS preference và in-app `preferences.animations`.
- Không dùng transform/parallax/scramble nếu người dùng đã bật reduced motion.
- Không ẩn nội dung chờ animation.
- Không animate liên tục các yếu tố có thể gây chóng mặt.
- Không dùng flash, strobe hoặc nhịp sáng nhanh.

## 2. Keyboard/focus/screen reader

- Tất cả thao tác vẫn có thể dùng keyboard.
- Focus ring không bị scale/opacity che.
- Modal/drawer mở phải đưa focus đúng vị trí; đóng phải trả focus về trigger.
- Animation không tự di chuyển focus.
- Không dùng `aria-hidden` sai cách để che nội dung đang có focus.
- `aria-live` không bị phát lặp ở mỗi frame.
- Nội dung text sau split phải có tên accessible rõ ràng và không bị đọc lặp.
- Tooltip không phải kênh duy nhất cung cấp thông tin.
- Không chuyển trạng thái `disabled` chỉ vì animation đang chạy, trừ khi logic hiện tại vốn yêu cầu.

## 3. Không tạo dữ liệu giả

- Progress ring/bar phải phản ánh dữ liệu thật.
- Number count-up phải kết thúc đúng giá trị API trả về.
- Loading indicator chỉ hiện khi đang chờ thực sự.
- Không chạy fake success animation trước response.
- Không đo thời gian animation là thời gian sinh viên học.
- Không phát sinh event tracking theo frame hoặc theo mỗi pixel scroll.

---

# PHẦN K — QUY TRÌNH TRIỂN KHAI BẮT BUỘC

Phải triển khai theo phase, tự kiểm tra sau từng phase. Đừng thay đổi toàn bộ frontend trong một patch không thể review.

## Phase 0 — Audit và baseline

1. Đọc `README.md`, `client/package.json`, routes, layouts, contexts, UI primitives, CSS và các pages.
2. Tìm mọi Framer Motion usage và animation CSS hiện có.
3. Lập inventory theo component, state và lifecycle.
4. Kiểm tra `package-lock.json` hoặc lockfile thực tế.
5. Ghi nhận app scripts (`lint`, `build`) và hiện trạng test.
6. Chạy baseline lint/build trước khi thay đổi nếu môi trường có thể cài dependencies.
7. Xác định các component có modal/drawer exit, focus trap, drag/drop, route lazy loading.
8. Không đoán: nếu component có thư viện tương tác riêng, đọc source trước khi quyết định animation.

**Deliverable phase 0:** `client/src/motion/README.md` hoặc tài liệu triển khai tương ứng với inventory và mapping.

## Phase 1 — Install và nền tảng motion

1. Cài Anime.js 5.0.1 exact pin.
2. Tạo motion tokens/presets.
3. Tạo `useMotionPreferences` hợp nhất OS + in-app preference.
4. Tạo `useAnimeScope`/scope helper an toàn cho React.
5. Viết README kỹ thuật: naming, units, lifecycle, selector conventions, reduced-motion policy.
6. Tạo một ví dụ/Story nhỏ trong StyleGuidePage (nếu phù hợp) để kiểm chứng token.
7. Chưa xóa Framer Motion ở phase này nếu còn usage.

**Deliverable phase 1:** nền tảng có thể dùng lặp lại, không animation leak, build/lint pass.

## Phase 2 — Shared UI primitives và layouts

Migrate theo thứ tự:

1. Button/IconButton, Input/FormField, ProgressBar/ProgressRing.
2. Modal/ConfirmModal, Drawer/Sheet, Popover/Dropdown.
3. Tabs/Accordion, Toast, Tooltip, Skeleton/Spinner nếu cần.
4. PageTransition, Reveal, `MotionProvider`, `utils/motion.js`.
5. MainLayout/AdminLayout/LearnLayout/SettingsLayout.

Sau mỗi nhóm: test open/close nhanh, unmount, route change, Escape, keyboard, reduced motion, StrictMode.

## Phase 3 — Public marketing và catalog

1. Landing hero choreography.
2. SVG details nếu thực sự tăng chất lượng.
3. Scroll-linked reveal có giới hạn.
4. Category/feature/featured-course card staggering.
5. Catalog filters, sorting và grid reflow.
6. Course detail curriculum/CTA.

Giữ LCP và khả năng xem nội dung ngay lập tức. Không để animation tạo layout shift.

## Phase 4 — Auth và student experience

1. Auth shell và form states.
2. Student dashboard.
3. Lesson player và curriculum drawer.
4. Sequential quiz question transition và results.
5. Reduced-motion/keyboard audit kỹ.

Không thay đổi quiz state machine hoặc server correctness.

## Phase 5 — Instructor/Admin

1. Instructor dashboard stats.
2. Course create/edit và curriculum builder.
3. Section/Lesson modal và reorder state.
4. QuizBuilder.
5. Admin dashboard, tables, filter drawer, pending review.

Kiểm tra thao tác drag/reorder và modal state không hỏng.

## Phase 6 — Gỡ Framer Motion và dọn code

Chỉ làm khi:

```bash
rg -n "framer-motion|motion\\.|AnimatePresence|MotionConfig" client/src
```

không còn runtime imports cần thiết.

- Gỡ dependency Framer Motion.
- Dọn `MotionProvider`, variants, wrapper cũ và import thừa.
- Không xóa file có chức năng khác ngoài motion.
- Cập nhật comments/docs để không còn đề cập Framer Motion như engine đang sử dụng.
- Kiểm tra lockfile không còn dependency thừa nếu package manager có thể prune.

## Phase 7 — QA hoàn chỉnh

Chạy:

```bash
cd client
npm run lint
npm run build
```

Nếu repository có automated tests, chạy thêm toàn bộ tests tương ứng. Nếu không có browser automation, thực hiện manual smoke test có checklist và ghi rõ giới hạn.

---

# PHẦN L — TEST MATRIX KHÔNG ĐƯỢC BỎ QUA

## 1. Routes và pages

- `/`
- `/courses`
- `/courses/:slug`
- `/teach`
- `/about`, `/terms`, `/privacy`
- `/login`, `/register`, forgot/reset/verify email
- `/dashboard`
- lesson player route
- quiz route
- instructor dashboard/create/edit/curriculum/quiz builder
- admin dashboard/users/courses/pending review
- settings profile/account/appearance/privacy/notifications/playback

Xác minh mọi trang render được sau refresh deep-link.

## 2. Motion preferences

| OS reduced motion | In-app animations | Kết quả mong đợi |
|---|---|---|
| off | on | motion bình thường |
| on | on | motion tối giản/tắt theo policy |
| off | off | motion tắt |
| on | off | motion tắt |

Thay đổi preference khi trang đang mở phải áp dụng tức thì, không kẹt UI.

## 3. Lifecycle

- React StrictMode.
- Mount/unmount lặp lại.
- Modal mở/đóng liên tục.
- Route đổi khi animation đang chạy.
- Reopen modal trước khi exit kết thúc.
- Resize/orientation change khi splitText/layout/scroll observer còn hoạt động.
- Component list reorder.
- Navigate Back/Forward.

## 4. Viewport và theme

- 360×800, 390×844, 768×1024, 1024×768, 1440×900, 1920×1080.
- Light, dark, system theme.
- Mouse, keyboard, touch.
- Chrome/Edge, Firefox, Safari; nếu thiếu môi trường Safari thì ghi rõ chưa kiểm chứng.

## 5. Nghiệp vụ

- Login/logout và auth redirects.
- Mở course detail, filter/sort catalog.
- Open/close player curriculum drawer và thao tác playback.
- Quiz start, select answer, next question, countdown, forced submit, double-click submit, server error, results, review.
- Instructor create/edit course, save/publish, add/reorder section/lesson, build quiz.
- Admin review state, search/filter, confirm delete/reject.

Animation không được làm thay đổi kết quả các luồng này.

---

# PHẦN M — ĐỊNH NGHĨA DONE / ACCEPTANCE CRITERIA

Chỉ coi là hoàn thành khi tất cả điều kiện dưới đây đúng:

## Kỹ thuật

- [ ] Anime.js 5.0.1 exact pin được cài và build được.
- [ ] Không dùng API Anime.js legacy v3/v4.
- [ ] Có motion tokens/presets trung tâm.
- [ ] Có scope/lifecycle strategy React rõ ràng.
- [ ] Không còn animation leak sau unmount/route change.
- [ ] Reduced motion và in-app toggle hoạt động đúng.
- [ ] Không có hai engine ghi đè cùng DOM property.
- [ ] Không có React state update mỗi frame.
- [ ] Không có console error/warning mới do animation.
- [ ] Framer Motion được gỡ sạch sau khi migration hoàn tất.

## UX/Design

- [ ] Landing page có choreography rõ và tinh tế.
- [ ] Catalog/course cards, filter và layout change mượt.
- [ ] Modal/drawer/popover/tabs/accordion có enter/exit đúng lifecycle.
- [ ] Auth forms phản hồi tốt, không bị cản trở.
- [ ] Student dashboard và lesson player giữ trải nghiệm tập trung.
- [ ] Quiz transitions nhanh, rõ, không game hóa và không làm lộ đáp án.
- [ ] Instructor/Admin thao tác vẫn nhanh và chính xác.
- [ ] Light/dark mode không bị lệch style.
- [ ] Mobile/touch không bị scroll jank.

## Accessibility

- [ ] Reduced motion không làm mất nội dung.
- [ ] Keyboard và focus management vẫn hoạt động.
- [ ] Modal/drawer return focus đúng.
- [ ] Screen reader không đọc lặp do split text.
- [ ] Progress và score có giá trị accessible đúng.

## QA

- [ ] `npm run lint` pass.
- [ ] `npm run build` pass.
- [ ] Test matrix các luồng quan trọng đã được kiểm tra.
- [ ] Không phá API/backend/database.
- [ ] Có báo cáo thay đổi và những gì chưa thể xác minh.

---

# PHẦN N — CÁCH AI CODING AGENT PHẢI LÀM VIỆC

1. **Tự đọc repository trước khi sửa.** Không hỏi lại thông tin đã có trong source.
2. **Lập kế hoạch nội bộ và triển khai ngay.** Không chỉ trả lời bằng đề xuất hoặc pseudocode.
3. **Không rewrite toàn bộ UI.** Ưu tiên thay thế animation tại chỗ, giữ nguyên component contracts.
4. **Không tạo abstraction thừa.** Mỗi helper phải có ít nhất hai use cases thật hoặc giải quyết rõ lifecycle/accessibility.
5. **Không tạo hiệu ứng placeholder.** Mỗi animation phải có mục đích và hoàn thiện thật.
6. **Không thay đổi business logic.** Nếu phát hiện bug hiện có không liên quan animation, ghi chú riêng; không tự sửa rộng phạm vi.
7. **Không xóa Framer Motion quá sớm.** Migration phải có kiểm chứng.
8. **Không tuyên bố tất cả đã được kiểm thử nếu không chạy được.** Báo rõ test nào pass, test nào blocked và lý do.
9. **Tự kiểm tra API Anime.js 5.0.1 trong typings/docs đã cài.** Không đoán tên method/option.
10. **Nếu một hiệu ứng tạo ra xung đột với React, CSS, drag/drop hoặc accessibility, chọn giải pháp đơn giản hơn.** Giá trị sản phẩm quan trọng hơn độ phức tạp kỹ thuật.

## Báo cáo cuối cùng bắt buộc

Khi hoàn tất, trả về:

1. **Tóm tắt kiến trúc:** các module motion mới, cách scope/cleanup/reduced motion hoạt động.
2. **Inventory migration:** bảng Framer Motion cũ → Anime.js/CSS mới, các component đã xử lý.
3. **Danh sách file:** file tạo mới, chỉnh sửa, xóa.
4. **Motion showcase:** mô tả choreography của Landing, Catalog, Student, Quiz, Instructor và Admin.
5. **Performance:** các quyết định về transform/opacity, WAAPI, scroll, layout, bundle và mobile.
6. **Accessibility:** reduced motion, focus, keyboard và screen reader.
7. **Kết quả kiểm thử:** lệnh đã chạy, pass/fail, vấn đề còn lại.
8. **Giới hạn:** những browser/viewport/luồng chưa kiểm chứng.
9. **Không chấm chất lượng chỉ bằng số lượng animation.** Đưa ra đánh giá dựa trên tính nhất quán, hiệu năng, usability và lifecycle.

---

# PHẦN O — TÀI LIỆU CHÍNH THỨC PHẢI DÙNG

Đọc API docs đúng phiên bản trước khi triển khai. Không lấy snippet từ các bài viết cũ nếu API đã thay đổi.

- Repository: <https://github.com/juliangarnier/anime>
- NPM package: <https://www.npmjs.com/package/animejs>
- Official documentation: <https://animejs.com/documentation>
- React integration / Scope: <https://animejs.com/documentation/getting-started/using-with-react>
- Module imports: <https://animejs.com/documentation/getting-started/module-imports>
- Animation: <https://animejs.com/documentation/animation>
- Timeline: <https://animejs.com/documentation/timeline>
- Scope: <https://animejs.com/documentation/scope>
- Events / Scroll: <https://animejs.com/documentation/events>
- Layout: <https://animejs.com/documentation/layout>
- SVG: <https://animejs.com/documentation/svg>
- Text: <https://animejs.com/documentation/text>
- Engine: <https://animejs.com/documentation/engine>
- Changelog / migration notes: <https://animejs.com/changelog>

Phiên bản repository được khảo sát cho prompt này là Anime.js v5.0.1. Hãy kiểm tra lại package/docs tại thời điểm triển khai nếu package lock hoặc registry đang chỉ phiên bản khác; tuyệt đối không trộn API giữa major versions.

---

# LỆNH TRIỂN KHAI CUỐI CÙNG

**Hãy bắt đầu bằng việc audit repository LMS hiện tại, lập inventory toàn bộ animation, sau đó triển khai lần lượt các phase ở trên. Mục tiêu là một hệ thống Anime.js v5 có kiến trúc sạch, choreography cao cấp, giao diện đẹp và giàu chiều sâu nhưng vẫn nhanh, accessible, ổn định, dễ bảo trì và tuyệt đối không ảnh hưởng tới nghiệp vụ học tập. Hãy sửa code thật, chạy kiểm tra thật, và chỉ báo hoàn thành đối với những gì đã xác minh được.**
