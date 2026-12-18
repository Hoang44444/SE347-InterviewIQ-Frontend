import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'

import {
  ToastContext,
  type ToastContextValue,
  type ToastItem,
  type ToastOptions,
} from './toast-context'

import { ToastViewport } from '@/components/ui/Toast'

/** Toast tự ẩn sau 4 giây nếu không nói gì khác. */
const DEFAULT_DURATION = 4000

/** Khớp với thời gian bay đi trong components/ui/Toast.tsx: chạy xong hiệu ứng ra mới gỡ toast. */
const EXIT_DURATION = 260

/** Xếp chồng tối đa ngần này toast, thêm cái mới thì cái cũ nhất bị gỡ. */
const MAX_VISIBLE = 3

/** Sau khi tạm dừng, toast luôn còn ít nhất chừng này để kịp đọc. */
const MIN_REMAINING = 500

/** Đồng hồ tự ẩn của một toast; timer rỗng nghĩa là đang tạm dừng. */
interface Countdown {
  timer?: number
  remaining: number
  startedAt: number
}

let fallbackId = 0

function createId(): string {
  // randomUUID chỉ có trong secure context; localhost và https đều có.
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  fallbackId += 1
  return `toast-${fallbackId}`
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])

  // Giữ tham chiếu bộ đếm để còn huỷ/tạm dừng khi toast bị đóng tay hoặc component tháo ra.
  const countdownsRef = useRef(new Map<string, Countdown>())
  const leaveTimersRef = useRef(new Map<string, number>())
  const pausedRef = useRef(false)

  const dismiss = useCallback((id: string, direction?: 1 | -1) => {
    const leaveTimers = leaveTimersRef.current
    // Đã đang rời đi thì thôi, tránh bấm đóng hai lần làm hẹn giờ chồng nhau.
    if (leaveTimers.has(id)) return
    const countdown = countdownsRef.current.get(id)
    if (countdown) {
      clearTimeout(countdown.timer)
      countdownsRef.current.delete(id)
    }
    // Đánh dấu rời đi để chạy hiệu ứng ra, sau đó mới thật sự gỡ khỏi danh sách.
    setToasts((previous) =>
      previous.map((toast) => (toast.id === id ? { ...toast, leaving: true, direction } : toast)),
    )
    leaveTimers.set(
      id,
      window.setTimeout(() => {
        leaveTimers.delete(id)
        setToasts((previous) => previous.filter((toast) => toast.id !== id))
      }, EXIT_DURATION),
    )
  }, [])

  const startCountdown = useCallback(
    (id: string, remaining: number) => {
      countdownsRef.current.set(id, {
        remaining,
        startedAt: Date.now(),
        timer: window.setTimeout(() => dismiss(id), remaining),
      })
    },
    [dismiss],
  )

  /** Rê chuột / focus vào toast: dừng mọi đồng hồ, nhớ lại thời gian còn lại. */
  const pause = useCallback(() => {
    pausedRef.current = true
    countdownsRef.current.forEach((countdown) => {
      if (countdown.timer === undefined) return
      clearTimeout(countdown.timer)
      countdown.timer = undefined
      countdown.remaining = Math.max(
        MIN_REMAINING,
        countdown.remaining - (Date.now() - countdown.startedAt),
      )
    })
  }, [])

  const resume = useCallback(() => {
    pausedRef.current = false
    countdownsRef.current.forEach((countdown, id) => {
      if (countdown.timer === undefined) startCountdown(id, countdown.remaining)
    })
  }, [startCountdown])

  const show = useCallback(
    (options: ToastOptions) => {
      const id = createId()
      const duration = options.duration ?? DEFAULT_DURATION

      setToasts((previous) => {
        const next = [
          ...previous,
          {
            id,
            title: options.title,
            description: options.description,
            tone: options.tone ?? 'info',
            duration,
          },
        ]
        return next.slice(-MAX_VISIBLE)
      })

      // Không còn toast nào thì xấp toast đã biến mất, không có sự kiện rời chuột để chạy tiếp đồng hồ.
      if (countdownsRef.current.size === 0) pausedRef.current = false

      if (duration > 0) {
        // Đang rê chuột vào xấp toast thì cái mới cũng chờ, chạy tiếp cùng lúc với các cái khác.
        if (pausedRef.current) {
          countdownsRef.current.set(id, { remaining: duration, startedAt: Date.now() })
        } else {
          startCountdown(id, duration)
        }
      }

      return id
    },
    [startCountdown],
  )

  // Dọn sạch bộ đếm còn treo khi provider bị tháo ra.
  useEffect(() => {
    const countdowns = countdownsRef.current
    const leaveTimers = leaveTimersRef.current
    return () => {
      countdowns.forEach((countdown) => clearTimeout(countdown.timer))
      countdowns.clear()
      leaveTimers.forEach((timer) => clearTimeout(timer))
      leaveTimers.clear()
    }
  }, [])

  const value = useMemo<ToastContextValue>(
    () => ({
      toasts,
      show,
      dismiss,
      success: (title, description) => show({ title, description, tone: 'success' }),
      error: (title, description) => show({ title, description, tone: 'error' }),
      warning: (title, description) => show({ title, description, tone: 'warning' }),
      info: (title, description) => show({ title, description, tone: 'info' }),
    }),
    [toasts, show, dismiss],
  )

  return (
    <ToastContext value={value}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismiss} onPause={pause} onResume={resume} />
    </ToastContext>
  )
}
