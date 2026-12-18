import { cn } from '@/utils/cn'

/**
 * Quy ước chọn variant:
 *  - primary   : hành động chính của màn hình, mỗi màn chỉ nên có một cái
 *  - secondary : hành động phụ, đặt cạnh primary
 *  - ghost     : hành động nhẹ trong thanh công cụ, không cần viền
 *  - danger    : hành động phá huỷ (xoá, huỷ buổi phỏng vấn)
 *  - link      : trông như một đường dẫn, không có nền
 *  - accent    : hành động chính màu vàng của các màn phòng đêm (DESIGN.md, mục "Màu trong
 *                app"). Vàng chỉ dành cho hành động chính, nên mỗi màn tối đa một nút này.
 */
const VARIANT_CLASS = {
  primary: 'bg-brand-600 text-white hover:bg-brand-500 focus-visible:outline-brand-600',
  // Rê chuột thì đậm thêm sang màu tay cầm kính để vẫn thấy được trên tờ giấy trắng.
  accent:
    'bg-note-yellow font-bold text-brand-950 shadow-popover hover:bg-lens-handle focus-visible:outline-brand-950',
  secondary:
    'bg-surface text-content ring-1 ring-border-strong hover:bg-surface-muted focus-visible:outline-brand-600',
  ghost: 'text-content-muted hover:bg-surface-sunken focus-visible:outline-brand-600',
  danger: 'bg-danger-600 text-white hover:bg-danger-700 focus-visible:outline-danger-600',
  link: 'text-brand-600 underline-offset-4 hover:underline focus-visible:outline-brand-600',
} as const

const SIZE_CLASS = {
  sm: 'h-8 gap-1.5 px-3 text-sm',
  md: 'h-10 gap-2 px-4 text-sm',
  lg: 'h-12 gap-2 px-6 text-base',
} as const

export type ButtonVariant = keyof typeof VARIANT_CLASS
export type ButtonSize = keyof typeof SIZE_CLASS

/**
 * Class của Button, dùng thẳng cho <Link> trông như nút. Đừng lồng <Button> trong <Link>:
 * thành hai phần tử bấm được chồng nhau, bàn phím phải Tab qua hai lần.
 */
export function buttonClass({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className,
}: {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
  className?: string
} = {}) {
  return cn(
    'inline-flex items-center justify-center rounded-control font-medium transition',
    // Nhấn xuống thì nút lún nhẹ, nhả ra bật lại: phản hồi tức thì trước cả khi có kết quả.
    'enabled:active:scale-[0.97]',
    'focus-visible:outline-2 focus-visible:outline-offset-2',
    'disabled:cursor-not-allowed disabled:opacity-60',
    VARIANT_CLASS[variant],
    SIZE_CLASS[size],
    fullWidth && 'w-full',
    className,
  )
}
