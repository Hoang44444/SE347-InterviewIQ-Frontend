---
name: InterviewIQ
description: Luyện phỏng vấn bằng câu hỏi sinh từ chính CV của bạn, trên một căn phòng xanh đêm có tờ CV dưới kính lúp.
colors:
  night-ink: "oklch(0.256 0.08 259)"
  night-deep: "oklch(0.411 0.145 259)"
  night-glow: "oklch(0.716 0.152 259)"
  sky-pale: "oklch(0.936 0.033 259)"
  signal-yellow: "oklch(0.915 0.15 96)"
  lens-handle: "oklch(0.86 0.165 90)"
  lens-handle-deep: "oklch(0.74 0.15 82)"
  lens-rim: "oklch(0.945 0.02 259)"
  lens-edge: "oklch(0.7 0.045 262)"
  paper: "oklch(1 0 0)"
  paper-lit: "oklch(0.992 0.025 100)"
  paper-ink: "oklch(0.268 0.055 265)"
  paper-muted: "oklch(0.52 0.04 262)"
  paper-heading: "oklch(0.553 0.196 259)"
typography:
  display:
    fontFamily: "Be Vietnam Pro, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.125rem, 4.25vw, 4.125rem)"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "-0.025em"
  lead:
    fontFamily: "Be Vietnam Pro, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 500
    lineHeight: 1.625
  question:
    fontFamily: "Be Vietnam Pro, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.375
  body:
    fontFamily: "Be Vietnam Pro, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "Be Vietnam Pro, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.33
rounded:
  control: "0.5rem"
  card: "0.75rem"
  panel: "1rem"
  pill: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.signal-yellow}"
    textColor: "{colors.night-ink}"
    typography: "{typography.lead}"
    rounded: "{rounded.pill}"
    height: "56px"
    padding: "0 32px"
  button-primary-hover:
    backgroundColor: "{colors.paper}"
  cv-sheet:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.paper-ink}"
    rounded: "0.6em"
    padding: "2.2em 2.4em 1.8em"
  question-panel:
    backgroundColor: "{colors.night-ink}"
    textColor: "{colors.paper}"
    typography: "{typography.question}"
    rounded: "{rounded.panel}"
    padding: "12px 24px"
  link-night:
    textColor: "{colors.paper}"
    rounded: "{rounded.control}"
    height: "44px"
    padding: "0 12px"
---

# Design System: InterviewIQ

Hệ thống này mô tả trang chủ `/` như đã dựng, tức là bản "CV dưới kính lúp", và (ở mục "Màn hình trong app") quy ước đưa mọi màn còn lại về cùng một thế giới. Mục đó là hướng đã chốt nhưng chưa được dựng: các màn app hiện vẫn là nền sáng kiểu cũ cho tới khi từng màn được chuyển. Đây là file duy nhất để tra màu, bố cục, component; không có bản thứ hai.

## Overview

**Creative North Star: "Tờ CV dưới kính lúp"**

Trang là một căn phòng xanh đêm. Giữa phòng có một tờ CV trắng, và một chiếc kính lúp trượt trên đó: kính đứng ở dòng nào thì dòng đó được phóng to, cụm từ then chốt sáng vàng, và bên dưới hiện câu hỏi phỏng vấn mà dòng ấy có thể gợi ra. Mọi thứ khác nhường chỗ cho cảnh này. Màu vàng chỉ xuất hiện ở ba nơi: cụm từ được tô, tay cầm kính và nút hành động chính.

Giọng điệu thân thiện với người đang hồi hộp: chữ lớn, đậm, ít thứ cùng tranh sự chú ý, và không có số liệu bịa. Nó từ chối hai khuôn quen thuộc của trang giới thiệu sản phẩm: tiêu đề đứng cạnh ảnh chụp giao diện, và hàng ba thẻ tính năng cùng cỡ.

**Key Characteristics:**
- Nền xanh đêm với một vùng sáng xanh nằm sau tờ CV, trải xuống tận dưới thanh điều hướng.
- Một vật thể duy nhất làm tâm: tờ CV có kính lúp thật (hai bản chồng nhau, bản phóng to cắt bằng `clip-path`).
- Màu vàng chỉ dành cho thứ người xem cần để ý hoặc bấm.
- Cả trang chủ là một màn hình; không có phần nào bên dưới.
- Mọi ví dụ đều gắn nhãn là ví dụ ("CV mẫu minh hoạ").

## Colors

Một thang xanh làm nền, giấy trắng làm vật chính, một màu vàng làm điểm nhấn.

### Primary
- **Night Ink** (oklch(0.256 0.08 259), token `--color-brand-950`): nền trang chủ, nền ô câu hỏi và chữ của nút chính.
- **Night Deep** (oklch(0.411 0.145 259), `--color-brand-800`): đầu trên của dải gradient nền.
- **Night Glow** (oklch(0.716 0.152 259), `--color-brand-400`): tâm vùng sáng sau tờ CV; kết hợp với `--color-brand-600` ở rìa.
- **Sky Pale** (oklch(0.936 0.033 259), `--color-brand-100`): chữ phụ trên nền đêm.

### Secondary
- **Signal Yellow** (oklch(0.915 0.15 96), `--color-note-yellow`): nút chính, cụm từ được tô trên bản phóng to, tiêu đề dòng thứ hai và nhãn lĩnh vực của câu hỏi.
- **Lens Handle** (oklch(0.86 0.165 90) đến oklch(0.74 0.15 82)): tay cầm kính lúp, chuyển sắc theo chiều ngang.

### Neutral
- **Paper** (oklch(1 0 0)): tờ CV.
- **Paper Lit** (oklch(0.992 0.025 100)): mặt giấy dưới kính, ngả vàng rất nhẹ như được rọi đèn.
- **Paper Ink** (oklch(0.268 0.055 265)): chữ trên tờ CV.
- **Paper Muted** (oklch(0.52 0.04 262)): dòng chức danh dưới tên ứng viên.
- **Paper Heading** (oklch(0.553 0.196 259), `--color-brand-600`): tiêu đề mục trên tờ CV (Dự án, Hoạt động, Kỹ năng).
- **Lens Rim / Lens Edge** (oklch(0.945 0.02 259) / oklch(0.7 0.045 262)): vành kính sáng và viền mảnh sẫm hơn.

### Named Rules
**The One Yellow Rule.** Vàng chỉ dành cho cụm từ được tô, tay cầm kính và hành động chính. Thêm vàng vào chỗ khác làm mất khả năng chỉ đường của nó.

**The Paper Stays Bright Rule.** Tờ CV và bản phóng to giữ màu sáng ngay cả khi thanh điều hướng đổi sang `theme-night`. Chỉ thanh điều hướng và logo được đảo màu.

## Typography

**Font:** Be Vietnam Pro, dự phòng `ui-sans-serif, system-ui, sans-serif`. Không có bản variable nên các độ đậm 400, 500, 600, 700 và 800 được nạp từng file; dùng thêm độ đậm nào thì khai báo thêm trong `src/styles/index.css`.

### Hierarchy
- **Display** (800, `clamp(2.125rem, 4.25vw, 4.125rem)`, line-height 1.15, tracking -0.025em): tiêu đề "Soi CV của bạn trước khi bị soi."; dòng thứ hai màu vàng. Trên điện thoại thấp dưới 740px xuống 1.75rem.
- **Lead** (500, 1.125rem, line-height 1.625): đoạn giới thiệu cạnh nút chính trên màn rộng; trên điện thoại là 0.875rem.
- **Question** (600, 1rem, line-height 1.375): câu hỏi trong ô tối, hiện từng chữ một khi đổi dòng.
- **Body** (400, 0.875rem): chữ trên tờ CV tính theo `em` của khung kính nên co giãn cả tờ giấy.
- **Label** (600, 0.75rem): nhãn lĩnh vực và bộ đếm dòng trong ô câu hỏi.

Tên ứng viên trên CV dùng 800 ở 1.6em; tiêu đề mục 800. Số, nếu có, dùng `tabular-nums`.

## Layout

Hai cột từ 64rem trở lên (`1fr / 1.1fr`, khoảng cách ngang 4rem, `max-w-page` = 72rem); một cột bên dưới. Hàng lưu ý (CV PDF, camera, ghi hình) là phần tử riêng để trên điện thoại nó xuống sau tờ CV. Chiều cao tối thiểu của hero là `100svh` trừ thanh điều hướng, nên cả trang vừa một màn hình ở các cỡ đã đo: 1440×900, 1366×650, 1280×720, 1024×768, 820×1180, 768×1024, 430×932, 390×844, 390×664 và 375×667. 360×640 còn dôi 7px.

Nhịp khoảng cách theo thang 4px của dự án (0, 0.5, 1, 1.5, 2, 3, 4, 6, 8, 12, 16). Cỡ chữ của cột kính lúp quyết định bề ngang tờ CV: `min(0.9375rem, 1.2svh, 2.3vw)` khi một cột và `min(0.9375rem, 1.65svh)` từ 64rem. Trên màn thấp dưới 740px (một cột), đoạn giới thiệu chỉ giữ câu đầu, câu hỏi nhỏ hơn và khoảng cách gọn hơn.

## Elevation & Depth

Phẳng theo từng lớp, đổ bóng chỉ để tách vật thể khỏi nền.

**Shadow Vocabulary**
- **Sheet** (`0 2.6em 5em -1.6em oklch(0.1 0.06 262 / 0.8)`): tờ CV nổi trên nền đêm.
- **Lens** (`0 1.6em 2.6em -0.8em oklch(0 0 0 / 0.55)` cùng vành trong `inset 0 0.6em 1.4em oklch(0.2 0.08 259 / 0.15)`): kính nổi trên tờ giấy.
- **Handle** (`0 1em 1.6em -0.6em oklch(0 0 0 / 0.8)`): tay cầm.
- **Popover** (`--shadow-popover`): nút chính.

Tay cầm kính nằm dưới ô câu hỏi (`z-10`), không bao giờ che câu vừa hiện ra.

## Shapes

Tờ CV bo 0.6em, ô câu hỏi bo `--radius-panel` (1rem) với viền trắng 20%, nút chính là viên thuốc (`rounded-full`), liên kết và nút phụ bo `--radius-control` (0.5rem). Kính là hình tròn thật, bản phóng to bị cắt bằng `clip-path: circle()` quanh tâm kính; đây là hiệu ứng thật chứ không phải hình mô phỏng.

## Components

### Buttons
Nút chính ("Thử với CV của bạn", khi đã đăng nhập là "Vào luyện tập"): viên thuốc vàng, chữ Night Ink 700 ở 1.125rem, cao 3.5rem (3rem trên điện thoại thấp), đệm ngang 2rem, mũi tên dịch sang phải khi rê chuột. Hover đổi nền sang trắng, nhấn xuống thu về 97%. Focus là viền trắng 2px cách 2px. Nút phụ "Dòng tiếp theo" là chữ trắng gạch chân, cao tối thiểu 44px, hover nền trắng 10%.

### CV sheet
Tờ CV mẫu gồm đầu thư (ảnh tròn, tên, chức danh, đường kẻ dày), các mục xanh đậm và dòng gạch đầu dòng. Mỗi dòng có một cụm từ trong thẻ `mark` (không tô ở bản thường, tô vàng ở bản phóng to). Bản phóng to là bản sao của tờ, `aria-hidden`, phóng 1.4 lần quanh tâm kính.

### Lens
Vành tròn sáng viền 0.65em, bán kính 6.4em, tay cầm vàng xoay -45°. Trượt theo con trỏ hoặc ngón tay với thời hằng khoảng 90ms. Ở trạng thái nghỉ nó đứng chính giữa cụm từ được tô của dòng đang xem. Mới vào trang nó tự đi qua 3 dòng đầu rồi dừng.

### Question panel
Ô tối Night Ink, viền trắng 20%, chứa câu hỏi hiện từng chữ, nhãn lĩnh vực màu vàng, bộ đếm và nút "Dòng tiếp theo". Rộng bằng tờ CV, trên điện thoại rộng thêm đến 21rem. `aria-live` tắt trong lúc kính tự đi, bật sau khi người xem chạm vào.

### Navigation
Thanh điều hướng trong suốt ở đầu trang, để gradient nền lộ qua. Logo là kính lúp trên ô vuông bo tròn, đảo màu theo `theme-night`. Liên kết "Đăng nhập" là chữ trắng, hover nền trắng 10%, cao tối thiểu 44px.

## Do's and Don'ts

### Do:
- **Do** để mọi ví dụ mang nhãn là ví dụ (hiện tại: "CV mẫu minh hoạ" trong ô câu hỏi).
- **Do** đặt màu mới trong `src/styles/tokens.css` rồi gọi bằng tên; component không viết hex hay oklch trực tiếp.
- **Do** giữ khoảng cách trên thang 4px của dự án.
- **Do** để cụm từ then chốt nằm trọn trong vòng kính: kính căn theo tâm của thẻ `mark`.
- **Do** cho người dùng bàn phím và màn cảm ứng một lối đi không cần rê chuột (nút "Dòng tiếp theo").

### Don't:
- **Don't** thêm vàng ngoài cụm từ được tô, tay cầm kính và nút chính.
- **Don't** để chuyển động lặp quá 5 giây; kính chỉ tự đi một lượt ngắn rồi dừng, và giảm chuyển động thì không tự đi.
- **Don't** hứa điều sản phẩm chưa có: không "miễn phí", không điểm tức thì, không số liệu bịa.
- **Don't** đặt thêm phần bên dưới hero cho trang chủ mà không bỏ bớt: yêu cầu hiện tại là một màn hình.
- **Don't** đặt robot mascot lên trang chủ; nó thuộc về phòng phỏng vấn.

## Màn hình trong app: "Phòng đêm, giấy trắng"

Áp dụng cho mọi route trừ `/`: auth, 404, tổng quan, hồ sơ, CV, ngân hàng câu hỏi, danh sách phỏng vấn, sảnh chờ, phòng phỏng vấn, lịch sử, chi tiết kết quả. Chỉ đổi lớp da (màu, bố cục, component dùng chung, trạng thái). Không đổi hành vi, luồng, API, nội dung chữ.

Một căn phòng xanh đêm. Mọi nội dung nằm trên giấy trắng đặt giữa phòng, giống tờ CV ở trang chủ. Chữ không bao giờ nằm trực tiếp trên nền đêm, trừ tiêu đề trang. Chọn hướng này thay vì "cả app tối" vì biểu đồ, form dài, bảng điểm và bản parse CV cần nền sáng để đọc lâu, còn nền đêm giữ cảm giác một căn phòng liền mạch từ trang chủ và làm phòng phỏng vấn bớt chói.

### Hai bề mặt

| Bề mặt | Dùng cho | Token |
| --- | --- | --- |
| Đêm (nền trang) | nền, thanh điều hướng, tiêu đề trang, footer | `bg-brand-950` với dải gradient `brand-800` đến `brand-950`; bọc `theme-night` để token ngữ nghĩa tự đảo màu |
| Giấy | mọi khối nội dung: `Card`, panel, bảng, form, biểu đồ, modal, empty state, skeleton | `bg-surface`, `shadow-card`, chữ `text-content` |

- Không đặt input, biểu đồ, danh sách hay đoạn văn trực tiếp lên nền đêm. Cần gì thì bọc trong `Card`.
- Bên trong giấy dùng token ngữ nghĩa (`text-content`, `border-border`). Không dùng `text-white` hay `bg-brand-950` trong giấy, trừ ô tối cố ý.
- Không đặt `theme-night` lên vùng chứa `Card`. Chỉ khung, tiêu đề và footer được đảo màu.
- Ô tối cố ý trong giấy (câu hỏi đang hỏi, khung camera): `brand-950`, chữ trắng, viền trắng 20%, như ô câu hỏi ở trang chủ.

### Màu trong app

- Xanh: thang `brand-*` sẵn có. Hành động chính trên giấy là `Button variant="primary"` (`brand-600`).
- Vàng (`note-yellow`) chỉ có ba việc: (1) hành động chính của màn khi nó nằm trên nền đêm, là `Button variant="accent"`, tối đa một mỗi màn; (2) cụm từ được tô như bút dạ, là component `Highlight`, dùng cho từ khoá CV, điểm mạnh, câu trích; (3) tay cầm kính lúp trong logo và hình minh hoạ.
- Vàng không bao giờ là màu trạng thái. Cảnh báo là `warning-*`, thành công `success-*`, lỗi `danger-*`, thông tin `info-*`.
- Không hex, không `oklch()` trong component, không bảng màu mặc định của Tailwind (ESLint chặn). Màu mới vào `src/styles/tokens.css` trước, hai người không tự đặt hai tên cho cùng một màu.
- Chữ phụ trên nền đêm tô từ xanh (`brand-100`, `brand-200`), không dùng xám; `theme-night` đã có sẵn. Tương phản: chữ thường ≥ 4.5:1, chữ lớn ≥ 3:1, kể cả trên nền đêm.

### Chữ trong app

Một họ chữ Be Vietnam Pro (400, 500, 600, 700, 800). Giao diện làm việc dùng thang cố định, không `clamp()`.

| Vai trò | Class |
| --- | --- |
| Tiêu đề trang (trên nền đêm) | `text-2xl font-extrabold tracking-tight`, qua `PageHeader` |
| Tiêu đề khối trong giấy | `text-lg font-bold` |
| Tiêu đề nhỏ, nhãn nhóm | `text-sm font-semibold` |
| Thân | `text-sm`; đoạn dài được `text-base`, rộng tối đa `max-w-text` |
| Nhãn, chú thích | `text-xs font-semibold` |
| Số liệu | thêm `tabular-nums` |

Không chữ nhỏ hơn `text-xs`. Không thêm độ đậm chưa nạp.

### Bố cục trang

```tsx
<Stack gap="lg">
  <PageHeader title="..." description="..." actions={<Button variant="accent">...</Button>} />
  <Card>...</Card> {/* mỗi khối nội dung là một tờ giấy */}
</Stack>
```

- Chiều rộng: `Container` (`max-w-page`) cho danh sách và tổng quan; `max-w-text` cho trang đọc; `max-w-form` cho form đơn.
- Hai cột từ `lg` (64rem) khi có danh sách kèm chi tiết: `grid lg:grid-cols-[1fr_20rem]`. Dưới `lg` thành một cột, phần phụ xuống sau.
- Khoảng cách theo thang 4px qua `Stack gap` và `Card padding`: khe giữa các tờ giấy là `lg`, đệm trong là `md` (thẻ nhỏ) hoặc `lg` (khối chính).
- Bo góc: `card` cho thẻ, `panel` cho khối lớn và modal, `rounded-control` cho nút và ô nhập.
- Bộ lọc là một tờ giấy dạng thanh ngang ngay dưới `PageHeader`, không để lơ lửng trên nền đêm.
- Dùng được ở 390 px: không cuộn ngang, vùng bấm ≥ 44 px.

### Hình ảnh

- Tờ CV là nhân vật chính. `/cvs` hiển thị bản parse như một tờ CV thật (đầu thư, mục `paper-heading`, dòng gạch đầu dòng, từ khoá tô `Highlight`) bằng token `paper-*` của trang chủ.
- Kính lúp chỉ là logo, hoặc biểu tượng của trạng thái rỗng, tìm kiếm. Không có kính lúp trượt ở màn khác.
- Robot mascot chỉ ở `InterviewRoomPage` và `QuestionPanel`.
- Không ảnh stock, không gradient hay kính mờ làm đồ trang trí, không emoji thay icon.

### Chuyển động

Hover và nhấn 150 ms, mở modal khoảng 200 ms. Vào trang: `animate-rise-in` cho tối đa 4 khối với `stagger-1` đến `stagger-4`. Không có chuyển động lặp: luồng sáng, bụi sáng và đèn chập chờn của `StudioBackdrop` bị xoá cùng nó. Chỉ animate `transform` và `opacity`, giữ `prefers-reduced-motion`, không thêm thư viện animation.

### Trạng thái

Mỗi màn có đủ và đều là giấy: đang tải (`Skeleton` trong `Card`), rỗng (`EmptyState` kèm một hành động tiếp theo), lỗi (nói lỗi gì, làm gì tiếp, có nút thử lại), nội dung quá dài, và focus bàn phím nhìn thấy trên cả hai bề mặt (viền trắng trên đêm, `brand-600` trên giấy).

### Sảnh chờ và phòng phỏng vấn

Giữ nguyên bố cục và hành vi, chỉ đổi lớp da: nền đêm giúp mắt tập trung vào khung camera. Khung camera, câu hỏi đang hỏi và thanh tiến độ là các ô tối cố ý. `--room-chrome` và quy tắc vừa một màn hình, không cuộn, giữ nguyên.

## Ghi chú không đưa vào hệ thống

Chữ trên tờ CV chỉ khoảng 9px trên điện thoại 390px và trông cậy vào kính để đọc; đây là đánh đổi để vừa một màn hình, không phải quy tắc cho các màn khác. Điện thoại cao dưới khoảng 640px vẫn cuộn nhẹ.
