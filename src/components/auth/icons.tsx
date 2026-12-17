import { cn } from '@/utils/cn'

/** Phong thư ở đầu các bước nhập mã gửi qua email. */
export function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="size-6" aria-hidden>
      <rect x="3" y="5" width="18" height="14" rx="2.5" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M3.5 7l8.5 6 8.5-6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Mũi tên của nút chính, giống nút ở trang chủ: dịch sang phải khi rê chuột.
 * Nút chứa nó phải có class `group`.
 */
export function ArrowRightIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 20 20"
      className={cn(
        'size-5 fill-none stroke-current transition-transform duration-200 ease-out-soft group-hover:translate-x-1 [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:2.5]',
        className,
      )}
    >
      <path d="M4 10h12M11 5l5 5-5 5" />
    </svg>
  )
}
