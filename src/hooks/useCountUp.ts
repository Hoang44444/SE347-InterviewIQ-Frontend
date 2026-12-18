import { useEffect, useRef, useState } from 'react'

const DURATION_MS = 900
/** Lần đầu chờ một nhịp để khối điểm kịp nổi lên rồi số mới chạy. */
const FIRST_DELAY_MS = 250

/** Không có matchMedia (jsdom, môi trường lạ) thì coi như không cần chuyển động. */
function prefersStillness(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return true
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function easeOutCubic(progress: number): number {
  return 1 - (1 - progress) ** 3
}

/**
 * Số chạy từ giá trị đang hiện tới `target`: lần đầu từ 0, các lần sau (ví dụ đổi khoảng ngày)
 * từ số cũ sang số mới. Khi người dùng bật giảm chuyển động, hoặc `target` là null, trả thẳng
 * `target` để màn hình không bao giờ hiện số nửa chừng.
 */
export function useCountUp(target: number | null): number | null {
  const isStill = prefersStillness()
  const [animated, setAnimated] = useState(0)
  const lastShown = useRef(0)
  const hasRun = useRef(false)

  useEffect(() => {
    if (target === null || isStill) return
    const from = lastShown.current
    const startAt = performance.now() + (hasRun.current ? 0 : FIRST_DELAY_MS)
    hasRun.current = true
    let frame = 0

    const tick = (now: number) => {
      const progress = Math.min(1, Math.max(0, (now - startAt) / DURATION_MS))
      const value = from + (target - from) * easeOutCubic(progress)
      lastShown.current = value
      setAnimated(value)
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target, isStill])

  if (target === null || isStill) return target
  return animated
}
