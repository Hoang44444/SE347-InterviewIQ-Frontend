import type { ReactNode } from 'react'

/** Một lưu ý có dấu tích, dùng cho danh sách không có thứ tự trước sau. */
export function CheckNote({ children }: { children: ReactNode }) {
  return (
    <li className="flex gap-2">
      <svg
        aria-hidden
        viewBox="0 0 20 20"
        className="mt-0.5 size-4 shrink-0 fill-none stroke-brand-600 [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:2]"
      >
        <path d="M4 10.5l4 4 8-9" />
      </svg>
      <span>{children}</span>
    </li>
  )
}
