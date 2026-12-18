import { useEffect, useRef } from 'react'

/** Chờ một nhịp cho người dùng kịp thấy đầu trang rồi mới lướt xuống. */
const SCROLL_DELAY_MS = 350

/**
 * Lướt tới phần tử một lần, ngay khi `ready` bật lần đầu (thường là lúc dữ liệu
 * tải xong và phần tử đã có mặt). Lần sau `ready` đổi (lọc lại, tải lại) thì
 * không lướt nữa để không giật người đang xem chỗ khác. Bỏ qua khi phần tử đã
 * nằm trọn trong màn hình, hoặc người dùng đã tự cuộn đi trong lúc chờ.
 * Khoảng chừa cho navbar đặt bằng class scroll-mt-* trên chính phần tử.
 */
export function useAutoScrollIntoView<T extends HTMLElement>(ready: boolean) {
  const ref = useRef<T>(null)
  const done = useRef(false)

  useEffect(() => {
    if (!ready || done.current) return

    const startY = window.scrollY
    // Đánh dấu khi hẹn giờ chạy chứ không phải lúc đặt: StrictMode chạy effect
    // hai lần và huỷ lần đầu, đánh dấu sớm thì lần thứ hai không lướt nữa.
    const timer = window.setTimeout(() => {
      done.current = true
      const element = ref.current
      if (!element || window.scrollY !== startY) return

      const rect = element.getBoundingClientRect()
      if (rect.top >= 0 && rect.bottom <= window.innerHeight) return

      const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      element.scrollIntoView?.({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
    }, SCROLL_DELAY_MS)

    return () => window.clearTimeout(timer)
  }, [ready])

  return ref
}
