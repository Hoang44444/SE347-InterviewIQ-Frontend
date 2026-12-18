// Toast xếp chồng dựa trên Lucian UX/UI Prompt #435 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#435
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react'

import { cn } from '@/utils/cn'
import type { ToastItem, ToastTone } from '@/contexts/toast-context'

/** Nền tròn của icon theo tone; nét vẽ luôn là màu nền thẻ để nổi lên. */
const TONE_BADGE: Record<ToastTone, string> = {
  success: 'bg-success-600',
  error: 'bg-danger-600',
  warning: 'bg-warning-600',
  info: 'bg-info-600',
}

/** Đường vẽ icon cho từng tone, dùng chung khung svg 24x24. */
const TONE_ICON: Record<ToastTone, string> = {
  success: 'm6 12.5 4 4 8-9',
  error: 'M8 8l8 8M16 8l-8 8',
  warning: 'M12 7v6M12 17h.01',
  info: 'M12 11v6M12 7h.01',
}

/** Khi gập lại, mỗi thẻ phía sau lộ ra thêm từng này (px) và nhỏ đi từng này. */
const PEEK = 11
const SHRINK = 0.055
/** Khoảng cách giữa các thẻ khi bung ra. */
const FAN_GAP = 8
/** Vuốt quá ngưỡng này (px) hoặc đủ nhanh (px/ms) thì đóng. */
const SWIPE_DISTANCE = 80
const SWIPE_VELOCITY = 0.6
const FLY_DISTANCE = 380

/** Thời lượng thoát phải khớp EXIT_DURATION trong ToastProvider. */
const SPRING = 'transform 0.62s cubic-bezier(0.3, 1.42, 0.52, 1), opacity 0.3s var(--ease-out-soft)'
const LEAVE = 'transform 0.26s cubic-bezier(0.2, 0.7, 0.3, 1), opacity 0.26s var(--ease-in-quick)'
const FOLLOW = 'opacity 0.3s var(--ease-out-soft)'

interface ToastCardProps {
  toast: ToastItem
  /** 0 là thẻ mới nhất, nằm trên cùng. */
  depth: number
  expanded: boolean
  frontHeight: number
  /** Tổng chiều cao + khoảng cách của các thẻ mới hơn, dùng khi bung. */
  fanOffset: number
  paused: boolean
  onHeight: (id: string, height: number) => void
  onDismiss: (id: string, direction?: 1 | -1) => void
}

function ToastCard({
  toast,
  depth,
  expanded,
  frontHeight,
  fanOffset,
  paused,
  onHeight,
  onDismiss,
}: ToastCardProps) {
  const contentRef = useRef<HTMLDivElement>(null)
  const [entered, setEntered] = useState(false)
  const [dragX, setDragX] = useState<number | null>(null)
  const dragRef = useRef<{ startX: number; samples: Array<[number, number]> } | null>(null)

  // Hiện từ dưới lên: mount ở trạng thái thấp, mờ rồi mới chuyển sang vị trí thật.
  useEffect(() => {
    const frame = requestAnimationFrame(() => setEntered(true))
    return () => cancelAnimationFrame(frame)
  }, [])

  // Báo chiều cao tự nhiên của nội dung để xếp chồng và bung ra đúng khoảng cách.
  useLayoutEffect(() => {
    const element = contentRef.current
    if (!element) return
    onHeight(toast.id, element.offsetHeight)
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => onHeight(toast.id, element.offsetHeight))
    observer.observe(element)
    return () => observer.disconnect()
  }, [toast.id, onHeight])

  const isBack = !expanded && depth > 0
  const offset = expanded ? fanOffset : depth * PEEK
  const scale = expanded ? 1 : 1 - depth * SHRINK
  const dragging = dragX !== null

  let transform: string
  let opacity: number
  let transition = SPRING
  if (toast.leaving) {
    const x = toast.direction ? toast.direction * FLY_DISTANCE : 0
    const rotate = toast.direction ? ` rotate(${toast.direction * 6}deg)` : ''
    // Đóng bằng nút thì trôi xuống và nhỏ lại, vuốt thì bay theo hướng vuốt.
    const y = toast.direction ? -offset : -offset + 14
    transform = `translate3d(${x}px, ${y}px, 0) scale(${toast.direction ? scale : scale * 0.94})${rotate}`
    opacity = 0
    transition = LEAVE
  } else if (!entered) {
    transform = 'translate3d(0, 84px, 0) scale(0.9)'
    opacity = 0
  } else {
    transform = `translate3d(${dragX ?? 0}px, ${-offset}px, 0) scale(${scale})`
    opacity = dragging ? Math.max(0.35, 1 - Math.abs(dragX) / 320) : 1
    if (dragging) transition = FOLLOW
  }

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || toast.leaving) return
    if ((event.target as HTMLElement).closest('button')) return
    dragRef.current = { startX: event.clientX, samples: [[event.clientX, event.timeStamp]] }
    setDragX(0)
    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      // Môi trường không hỗ trợ pointer capture: vẫn vuốt được trong khung thẻ.
    }
  }

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (!drag) return
    drag.samples.push([event.clientX, event.timeStamp])
    if (drag.samples.length > 5) drag.samples.shift()
    setDragX(event.clientX - drag.startX)
  }

  const endDrag = () => {
    const drag = dragRef.current
    if (!drag) return
    dragRef.current = null
    const distance = dragX ?? 0
    const first = drag.samples[0]
    const last = drag.samples[drag.samples.length - 1]
    const velocity = last[1] > first[1] ? (last[0] - first[0]) / (last[1] - first[1]) : 0
    setDragX(null)
    if (Math.abs(distance) > SWIPE_DISTANCE || Math.abs(velocity) > SWIPE_VELOCITY) {
      const sign = Math.abs(velocity) > SWIPE_VELOCITY ? velocity : distance
      onDismiss(toast.id, sign > 0 ? 1 : -1)
    }
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Escape') return
    event.preventDefault()
    event.stopPropagation()
    onDismiss(toast.id)
  }

  return (
    <div
      // alert đọc ngay lập tức, status đọc khi rảnh — lỗi thì cần đọc ngay.
      role={toast.tone === 'error' ? 'alert' : 'status'}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={handleKeyDown}
      className={cn(
        'absolute inset-x-0 bottom-0 origin-bottom touch-pan-y cursor-grab overflow-hidden rounded-card bg-surface shadow-popover ring-1 ring-border-strong select-none',
        dragging && 'cursor-grabbing',
        toast.leaving && 'pointer-events-none',
      )}
      style={{
        transform,
        opacity,
        transition,
        // Thẻ phía sau khi gập cao bằng thẻ trên cùng để chồng thành một xấp gọn.
        height: isBack && frontHeight > 0 ? frontHeight : undefined,
        zIndex: 20 - depth,
      }}
    >
      <div
        ref={contentRef}
        className={cn(
          'flex items-start gap-3 py-3 pr-2 pl-4 transition-opacity duration-200',
          isBack && 'opacity-0',
        )}
      >
        <span
          aria-hidden
          className={cn(
            'mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full text-surface animate-toast-pop',
            TONE_BADGE[toast.tone],
          )}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="size-4 stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:2.8]"
          >
            <path d={TONE_ICON[toast.tone]} pathLength={1} className="animate-toast-draw" />
          </svg>
        </span>

        <div className="min-w-0 flex-1 py-0.5">
          <p className="text-sm font-semibold text-content">{toast.title}</p>
          {toast.description && (
            <p className="mt-0.5 text-sm text-content-muted">{toast.description}</p>
          )}
        </div>

        <button
          type="button"
          onClick={() => onDismiss(toast.id)}
          aria-label="Đóng thông báo"
          className="flex size-7 shrink-0 items-center justify-center rounded-control text-content-subtle transition hover:bg-surface-sunken hover:text-content focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-600"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="size-3 stroke-current [stroke-linecap:round] [stroke-width:2.4]"
            aria-hidden
          >
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>

      {toast.duration > 0 && !toast.leaving && (
        <span
          aria-hidden
          className="absolute inset-x-4 bottom-0 h-0.5 overflow-hidden rounded-full motion-reduce:hidden"
        >
          <i
            className={cn(
              'block h-full origin-left rounded-full opacity-75 animate-toast-progress',
              TONE_BADGE[toast.tone],
            )}
            style={{
              animationDuration: `${toast.duration}ms`,
              animationPlayState: paused ? 'paused' : 'running',
            }}
          />
        </span>
      )}
    </div>
  )
}

export interface ToastViewportProps {
  toasts: ToastItem[]
  /** `direction` có khi người dùng vuốt: 1 là sang phải, -1 là sang trái. */
  onDismiss: (id: string, direction?: 1 | -1) => void
  /** Tạm dừng / chạy tiếp đồng hồ tự ẩn khi người dùng rê chuột hoặc focus vào toast. */
  onPause?: () => void
  onResume?: () => void
}

/**
 * Vùng hiện toast ở góc dưới bên phải. Các toast xếp chồng như một xấp;
 * rê chuột hoặc focus vào thì bung ra, đồng hồ tự ẩn dừng lại.
 *
 * Dùng thuộc tính popover để vùng này được đẩy lên top layer giống như
 * <dialog>. Nếu không, toast phát ra từ trong một modal sẽ bị nền mờ của
 * modal che mất — z-index thường không thể thắng được top layer.
 * Trình duyệt cũ không hỗ trợ popover thì thẻ div vẫn hiện bình thường
 * nhờ position fixed, chỉ mất ưu thế xếp lớp.
 */
export function ToastViewport({ toasts, onDismiss, onPause, onResume }: ToastViewportProps) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const regionRef = useRef<HTMLDivElement>(null)
  const leaveTimerRef = useRef<number | undefined>(undefined)
  const [expanded, setExpanded] = useState(false)
  const [heights, setHeights] = useState<Record<string, number>>({})

  useEffect(() => {
    const element = viewportRef.current
    if (!element || typeof element.showPopover !== 'function') return

    const isOpen = element.matches(':popover-open')
    if (toasts.length > 0 && !isOpen) element.showPopover()
    else if (toasts.length === 0 && isOpen) element.hidePopover()
  }, [toasts.length])

  useEffect(() => () => window.clearTimeout(leaveTimerRef.current), [])

  const handleHeight = useCallback((id: string, height: number) => {
    setHeights((previous) => (previous[id] === height ? previous : { ...previous, [id]: height }))
  }, [])

  const open = useCallback(() => {
    window.clearTimeout(leaveTimerRef.current)
    setExpanded(true)
    onPause?.()
  }, [onPause])

  const close = useCallback(() => {
    setExpanded(false)
    onResume?.()
  }, [onResume])

  const count = toasts.length
  // Hết toast thì bỏ trạng thái bung: vùng biến mất nên sẽ không có sự kiện rời chuột nào bắn ra.
  if (count === 0 && expanded) setExpanded(false)
  const heightOf = (toast: ToastItem) => heights[toast.id] ?? 0
  const newest = toasts[count - 1]
  const frontHeight = newest ? heightOf(newest) : 0
  const fannedHeight =
    toasts.reduce((sum, toast) => sum + heightOf(toast), 0) + (count - 1) * FAN_GAP
  const regionHeight = expanded && count > 1 ? fannedHeight : frontHeight

  return (
    <div
      ref={viewportRef}
      popover="manual"
      aria-live="polite"
      className="pointer-events-none fixed right-0 bottom-0 z-[var(--z-toast)] p-4"
    >
      <div
        ref={regionRef}
        className="pointer-events-auto relative w-80"
        style={{ height: regionHeight }}
        onPointerEnter={open}
        onPointerLeave={() => {
          window.clearTimeout(leaveTimerRef.current)
          leaveTimerRef.current = window.setTimeout(() => {
            if (!regionRef.current?.contains(document.activeElement)) close()
          }, 120)
        }}
        onFocus={open}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) close()
        }}
      >
        {toasts.map((toast, index) => {
          const depth = count - 1 - index
          // Các thẻ mới hơn (nằm trên) cộng dồn chiều cao để thẻ này đẩy xuống đúng chỗ.
          const newer = toasts.slice(index + 1)
          const fanOffset = newer.reduce((sum, item) => sum + heightOf(item) + FAN_GAP, 0)
          return (
            <ToastCard
              key={toast.id}
              toast={toast}
              depth={depth}
              expanded={expanded}
              frontHeight={frontHeight}
              fanOffset={fanOffset}
              paused={expanded}
              onHeight={handleHeight}
              onDismiss={onDismiss}
            />
          )
        })}
      </div>
    </div>
  )
}
