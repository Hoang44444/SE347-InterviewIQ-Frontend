---
name: InterviewIQ
description: Luyện phỏng vấn từ chính CV của bạn, trên nền trắng với một màu nhấn duy nhất là xanh đêm.
colors:
  night-ink: 'oklch(0.256 0.08 259)'
  night-deep: 'oklch(0.411 0.145 259)'
  link-blue: 'oklch(0.481 0.176 259)'
  focus-blue: 'oklch(0.553 0.196 259)'
  paper: 'oklch(1 0 0)'
  ink-text: 'oklch(0.208 0.042 266)'
  slate-muted: 'oklch(0.446 0.043 257)'
  slate-subtle: 'oklch(0.554 0.046 257)'
  hairline: 'oklch(0.929 0.013 256)'
  hairline-strong: 'oklch(0.869 0.022 253)'
  mist: 'oklch(0.968 0.007 248)'
typography:
  display:
    fontFamily: 'Be Vietnam Pro, ui-sans-serif, system-ui, sans-serif'
    fontSize: '3.75rem'
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: '-0.05em'
  headline:
    fontFamily: 'Be Vietnam Pro, ui-sans-serif, system-ui, sans-serif'
    fontSize: '2.25rem'
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: '-0.05em'
  score:
    fontFamily: 'Be Vietnam Pro, ui-sans-serif, system-ui, sans-serif'
    fontSize: '6rem'
    fontWeight: 800
    lineHeight: 1
    letterSpacing: '-0.05em'
  lead:
    fontFamily: 'Be Vietnam Pro, ui-sans-serif, system-ui, sans-serif'
    fontSize: '1.125rem'
    fontWeight: 400
    lineHeight: 1.625
  body:
    fontFamily: 'Be Vietnam Pro, ui-sans-serif, system-ui, sans-serif'
    fontSize: '0.875rem'
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: 'Be Vietnam Pro, ui-sans-serif, system-ui, sans-serif'
    fontSize: '0.875rem'
    fontWeight: 500
    lineHeight: 1.43
rounded:
  control: '0.5rem'
  card: '0.75rem'
  panel: '1rem'
  pill: '9999px'
spacing:
  xs: '4px'
  sm: '8px'
  md: '16px'
  lg: '24px'
  xl: '32px'
components:
  button-primary:
    backgroundColor: '{colors.night-ink}'
    textColor: '{colors.paper}'
    typography: '{typography.label}'
    rounded: '{rounded.control}'
    height: '48px'
    padding: '0 32px'
  button-primary-hover:
    backgroundColor: '{colors.night-deep}'
  button-secondary:
    backgroundColor: '{colors.paper}'
    textColor: '{colors.ink-text}'
    rounded: '{rounded.control}'
    height: '40px'
    padding: '0 16px'
  panel-ink:
    backgroundColor: '{colors.night-ink}'
    textColor: '{colors.paper}'
    rounded: '{rounded.panel}'
    padding: '32px'
  card:
    backgroundColor: '{colors.paper}'
    textColor: '{colors.ink-text}'
    rounded: '{rounded.card}'
    padding: '16px'
  nav-link-active:
    backgroundColor: '{colors.mist}'
    textColor: '{colors.ink-text}'
    rounded: '{rounded.control}'
    padding: '8px 12px'
---

# Design System: InterviewIQ

Hệ thống này mô tả giao diện như đã dựng: trang chủ `/` (hero kèm dải ảnh accordion năm bước), Tổng quan và Phòng phỏng vấn. Cả ba dùng chung một bảng màu, một font và cùng bộ nút, thẻ, khối tối. Các màn khác (Lịch sử, CV, Ngân hàng câu hỏi, Hồ sơ) dùng cùng token nhưng chưa được thiết kế lại.

## Overview

**Creative North Star: "Mực xanh đêm trên giấy trắng"**

Nền luôn là giấy trắng. Chữ là mực gần đen ngả xanh. Màu nhấn duy nhất là xanh đêm, đặc và đậm, chỉ xuất hiện ở hai chỗ: hành động chính và một khối lớn bo tròn mang thứ quan trọng nhất của màn hình (dải ảnh trên trang chủ, khối điểm trên Tổng quan, khung camera trong phòng phỏng vấn). Mọi thứ còn lại là chữ, đường kẻ xám mảnh và khoảng trắng.

Giọng điệu thân thiện với người đang hồi hộp: tiêu đề lớn, đậm, chặt chữ; ít thứ tranh sự chú ý; không số liệu bịa. Hệ thống từ chối hai khuôn quen thuộc: hàng thẻ trắng viền mảnh giống hệt nhau làm cấu trúc trang, và màu nhấn thứ hai (xanh nhạt, vàng, kem) chen vào để "cho đỡ nhợt". Độ đậm đến từ cỡ chữ và một khối xanh đêm, không đến từ thêm màu.

**Key Characteristics:**

- Nền `paper` toàn app, kể cả khi cuộn; không đường đồng mức, không đèn studio.
- Một màu nhấn: `night-ink`. Không xanh nhạt làm nền khối, không vàng, không kem.
- Tiêu đề 700 đến 800, tracking -0.05em, cân bằng dòng.
- Khối xanh đêm bo `panel` (1rem), chữ trên đó là trắng với độ mờ 80% và 60%.
- Thẻ phẳng: viền `hairline`, không đổ bóng.
- Mọi ví dụ, số liệu mẫu đều gắn nhãn là ví dụ.

## Colors

Giấy trắng, mực xanh đêm, và một thang xám lạnh đủ dùng cho chữ phụ và đường kẻ.

### Primary

- **Night Ink** (oklch(0.256 0.08 259), token `--color-brand-950`): nút chính, khung camera và các khối tối, tiến độ câu hỏi, thanh so sánh điểm.
- **Score Indigo** (oklch(0.28 0.12 282), `--color-score-panel`): nền khối điểm ở Tổng quan và khối "chưa có buổi nào" thay chỗ nó. Cùng độ đậm với Night Ink, lệch tông sang tím nên đứng cạnh nút và thanh xanh đêm vẫn liền màu; chữ trắng trên nền này đạt khoảng 15:1. Chỉ dùng ở hai chỗ này.
- **Night Deep** (oklch(0.411 0.145 259), `--color-brand-800`): nền nút chính khi rê chuột.
- **Link Blue** (oklch(0.481 0.176 259), `--color-brand-700`): liên kết chữ như "Đăng nhập".
- **Focus Blue** (oklch(0.553 0.196 259), `--color-brand-600`): viền focus bàn phím và robot mascot; không dùng làm nền hay nút.

### Neutral

- **Paper** (oklch(1 0 0), `--color-surface`): nền trang, nền thẻ, chữ trên khối xanh đêm.
- **Ink Text** (oklch(0.208 0.042 266), `--color-content`): tiêu đề và chữ chính.
- **Slate Muted** (oklch(0.446 0.043 257), `--color-content-muted`): đoạn dẫn, mô tả.
- **Slate Subtle** (oklch(0.554 0.046 257), `--color-content-subtle`): chú thích nhỏ, chân trang.
- **Hairline** (oklch(0.929 0.013 256), `--color-border`) và **Hairline Strong** (oklch(0.869 0.022 253), `--color-border-strong`): viền thẻ, ô nhập, đường kẻ.
- **Mist** (oklch(0.968 0.007 248), `--color-surface-sunken`): nền mục điều hướng đang chọn, chip phụ, ô giữ chỗ khi tải.

Màu trạng thái (`success`, `warning`, `danger`, `info`) chỉ dùng cho tình trạng thật: đã lưu, sắp hết giờ, lỗi, độ chênh điểm.

### Named Rules

**The One Accent Rule.** Xanh đêm là màu nhấn của app. Ngoại lệ duy nhất là Score Indigo, dành riêng cho khối điểm ở Tổng quan. Muốn một khối khác nổi lên thì làm nó xanh đêm và to hơn, không thêm màu thứ ba.

**The Paper Stays White Rule.** Nền trang là `paper`, không phải kem hay xám nhạt. Chỗ cần tách lớp dùng `hairline`, không dùng nền màu.

## Typography

**Font:** Be Vietnam Pro, dự phòng `ui-sans-serif, system-ui, sans-serif`. Không có bản variable nên các độ đậm 400, 500, 600, 700 và 800 được nạp từng file trong `src/styles/index.css`.

### Hierarchy

- **Display** (700, 2.25rem lên 3.75rem từ `md`, line-height 1.25, tracking -0.05em, `text-balance`): tiêu đề trang chủ.
- **Headline** (700, 1.875rem cố định, tracking -0.05em, một dòng): tiêu đề trang trong app (`PageHeader`, lời chào ở Tổng quan). Phòng phỏng vấn dùng 1.5rem. Tiêu đề khối trong thẻ là 1.25rem.
- **Score** (800, 3.75rem lên 4.5rem từ `md`, tabular-nums, tracking -0.05em): điểm trung bình trong khối xanh đêm. Là chữ lớn nhất của màn hình và chỉ dùng một lần; lời chào và mọi tiêu đề khác phải nhỏ hơn nó.
- **Lead** (400, 1.125rem trên trang chủ, 1rem trong app, line-height 1.625): đoạn dẫn dưới tiêu đề, giới hạn khoảng 36rem.
- **Body** (400, 0.875rem): chữ trong thẻ và danh sách.
- **Label** (500 đến 600, 0.875rem): nút, nhãn ô nhập, liên kết điều hướng.

Số có độ rộng cố định (`tabular-nums`) ở điểm, đồng hồ và bộ đếm.

### Chuyển động ở Tổng quan

Một lần khi vào trang, không lặp: các khối nổi lên nối tiếp (`animate-rise-in`), số điểm đếm từ 0 lên (`useCountUp`, 0,9 giây), đường biểu đồ vẽ dần từ trái sang phải rồi các chấm bật ra, thanh so sánh dài ra từ mép trái. Đổi khoảng ngày thì số đếm từ số cũ sang số mới. Bật giảm chuyển động thì hiện thẳng trạng thái cuối.

## Layout

Khung nội dung `max-w-page` (72rem) canh giữa. Trang chủ chia hai cột từ 64rem (chữ bên trái, dải ảnh bên phải). Tổng quan mở bằng một hàng đầu gọn (lời chào bên trái; lọc ngày và nút bắt đầu bên phải), rồi khối xanh đêm chiếm cả hàng (điểm và ba số phụ bên trái, biểu đồ bên phải), rồi hai thẻ so sánh tiêu chí và nhận xét AI cao bằng nhau. Phòng phỏng vấn: câu hỏi nằm trên cùng, bên dưới là camera và một thẻ ghi chú cao bằng camera; phòng chờ là camera bên trái, thẻ phòng chờ bên phải, nút bắt đầu nằm ở đáy thẻ. Tạo phòng (`/interviews/new`) là trang riêng, không còn hộp thoại: bên trái ba bước đánh số nối nhau bằng một sợi dọc (CV, tên buổi, JD tuỳ chọn), bên phải một khối xanh đêm dính khi cuộn (`RoomTicket`, "phiếu phòng") dựng lại phòng ngay khi gõ, có đường cắt đứt nét hai khuyết tròn, ba vạch tiến độ và nút Tạo phòng đảo màu nằm ở đáy khối; dưới 64rem phiếu xuống dưới form. Danh sách buổi (`/interviews`) mở bằng một khối xanh đêm `PracticeBoard` (buổi nên làm tiếp ở trên, đường đục lỗ, rồi "đường đi" năm chặng tạo, làm bài, nộp, chấm, kết quả kèm số buổi ở từng chặng và bấm để lọc), bên dưới mỗi buổi là một tấm vé: cuống bên trái mang ngày tạo, thân có tên, số câu hỏi, chip giai đoạn và nút chính, chip nằm cùng một cột ở mọi vé. Lịch sử (`/history`) không có khối đặc nào: nền trắng, hai đường kẻ ngang. Trên cùng là "bản đồ tiến bộ" (`ProgressMap`): bên trái điểm trung bình chữ rất lớn cùng ba số phụ, bên phải biểu đồ chấm (ngang là ngày thật, dọc là điểm 0 đến 10, một màu xanh đêm, chấm bấm được); bấm chấm thì dòng thông tin dưới biểu đồ đổi theo và bảng cuộn tới dòng của buổi đó. Dưới là bộ lọc phẳng rồi một bảng dày kẻ mảnh gom theo tháng (ngày, buổi, điểm số lớn kèm thanh, trạng thái là chấm nhỏ và chữ, hành động); dưới md bảng xếp thành khối. Điểm chỉ dùng xanh đêm và chữ, không tô cam, xanh, đỏ; chỉ trạng thái Thất bại có chấm đỏ. Số liệu tóm tắt chỉ tính trên trang đang xem. Chip giai đoạn (`StageChip`) là năm vạch (đã qua đặc, hiện tại dài hơn, sắp tới mờ) cùng một màu với chữ trạng thái. Mọi hàng cùng chiều cao thì canh đáy bằng nhau, không canh giữa theo chiều dọc. Dưới 64rem mọi thứ xếp dọc.

Khoảng cách theo thang 4px của dự án (`--space-xs` 4px đến `--space-xl` 32px). Phòng phỏng vấn phải vừa một màn hình khi đang ghi hình (biến `--room-chrome`).

## Elevation & Depth

Phẳng. Thẻ và khung camera chỉ có viền `hairline`, không đổ bóng. Bóng chỉ dành cho thứ nổi hẳn lên trên nền: nút chính trên trang chủ và popover.

**Shadow Vocabulary**

- **Popover** (`--shadow-popover`: `0 10px 25px -5px oklch(0 0 0 / 0.12), 0 8px 10px -6px oklch(0 0 0 / 0.08)`): nút chính trang chủ, menu, toast.
- **Modal** (`--shadow-modal`: `0 25px 50px -12px oklch(0 0 0 / 0.25)`): hộp thoại.

## Shapes

Nút và ô nhập bo `--radius-control` (0.5rem). Thẻ bo `--radius-card` (0.75rem). Khối lớn (dải ảnh, khối điểm, khung camera, modal) bo `--radius-panel` (1rem). Chip và nhãn là viên thuốc (`rounded-full`). Ảnh nằm trong khối bo, phủ gradient đen từ dưới lên để chữ trắng đọc được.

## Components

### Buttons

Nút chính: nền Night Ink, chữ trắng 600, bo `control`, cao tối thiểu 48px, đệm ngang 32px; trên trang chủ có bóng Popover và mũi tên dịch sang phải khi rê chuột. Hover đổi nền sang Night Deep, nhấn xuống thu về 97%. Focus là viền Focus Blue 2px cách 2px. Mỗi màn chỉ một nút chính. Nút phụ: nền trắng, viền `hairline-strong`, chữ Ink Text. Nút ghost: không nền, chữ Slate Muted, hover nền Mist. Nút hủy hoại: nền `danger`.

Trên khối xanh đêm nút chính đảo màu: nền trắng, chữ Night Ink, hover trắng 90%.

### Ink panel

Khối bo `panel`, nền Night Ink (riêng khối điểm ở Tổng quan dùng Score Indigo), chữ trắng; chữ phụ trắng 80%, đơn vị và nhãn nhỏ trắng 60%, đường kẻ trắng 15%. Là nơi duy nhất trên màn hình có nền đặc màu. Trang chủ dùng nó làm khung ảnh; Tổng quan dùng làm khối điểm; trạng thái chưa có buổi nào dùng nó làm lời mời.

### Cards

Nền trắng, viền `hairline`, bo `card` hoặc `panel`, đệm `--space-md` đến `--space-xl`, không bóng. Không lồng thẻ trong thẻ.

### Navigation

Thanh điều hướng nền trắng, đường kẻ dưới `hairline`; trên trang chủ trong suốt ở đầu trang. Logo là kính lúp trên ô bo xanh đêm. Mục đang chọn nền Mist, chữ Ink Text đậm 600; mục khác chữ Slate Muted. Liên kết "Đăng nhập" chữ Link Blue.

### Question and recorder

Câu hỏi là chữ Headline đứng thẳng trên nền trang (điện thoại: dải dính có viền). Thanh thời gian và chấm tiến độ dùng Night Ink; sắp hết giờ chuyển sang `warning`. Khung camera là khối bo `panel`; đang ghi thì có viền và chip REC `danger`.

## Do's and Don'ts

### Do:

- **Do** để nền trang là `paper` và tách lớp bằng `hairline`.
- **Do** làm điểm nhấn bằng một khối Night Ink lớn, bo `panel`, thay vì thêm màu.
- **Do** dùng chữ trắng với độ mờ 80% và 60% trên khối xanh đêm, không tô màu xanh nhạt.
- **Do** đặt màu mới trong `src/styles/tokens.css` rồi gọi bằng tên; component không viết hex hay oklch trực tiếp.
- **Do** giữ khoảng cách trên thang 4px của dự án và dùng `Stack`, `Card`, `PageHeader` của `@/components/ui`.
- **Do** gắn nhãn "ví dụ" cho mọi nội dung minh hoạ.

### Don't:

- **Don't** dùng nền xanh nhạt (`brand-50`, `brand-100`) cho khối, chip hay thông báo; dùng viền `hairline` hoặc Mist.
- **Don't** thêm màu nhấn nào ngoài Night Ink và Score Indigo (vàng, kem...) và không đổi nền trang sang kem. Score Indigo không dùng cho nút, thẻ hay chip.
- **Don't** đổ bóng cho thẻ; bóng chỉ dành cho nút chính trang chủ và lớp nổi.
- **Don't** hứa điều sản phẩm chưa có: không "miễn phí", không điểm tức thì, không số liệu bịa.
- **Don't** để chuyển động lặp quá 5 giây; giảm chuyển động thì dừng hẳn.
- **Don't** đặt robot mascot lên trang chủ; nó thuộc về phòng phỏng vấn.
- **Don't** lồng thẻ trong thẻ hay dùng hàng ba thẻ cùng cỡ làm cấu trúc trang.
