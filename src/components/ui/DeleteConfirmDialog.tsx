// Lucian UX/UI Prompt #436 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#436
import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from 'react'

import { cn } from '@/utils/cn'

import './DeleteConfirmDialog.css'

/** Nắp mở, tờ giấy rơi vào, nắp đóng (keyframes 1.25s) rồi nghỉ một nhịp trước khi hộp rời đi. */
const DELETE_MS = 1350
/** Hộp lặn xuống và mờ đi, khớp transition của `.u436.is-gone`. */
const LEAVE_MS = 320
/** Giảm chuyển động: không diễn thùng rác, chỉ dừng đủ lâu để thấy nút đã bấm. */
const REDUCED_DELETE_MS = 200

/** `leaving` là huỷ; `deleted-leaving` là rời đi sau khi đã xoá, thùng rác giữ nguyên tư thế cuối. */
type Phase = 'idle' | 'pending' | 'deleting' | 'deleted-leaving' | 'leaving'

export interface DeleteConfirmDialogProps {
  open: boolean
  title: string
  /** Lời giải thích dưới tiêu đề: thứ gì sẽ mất, có hoàn tác được không. */
  description: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  /** Lỗi của lần xoá trước; hộp vẫn mở để thử lại. */
  error?: string
  /**
   * Gửi yêu cầu xoá. Trả true khi đã xoá xong: hộp diễn cảnh thùng rác, rời đi rồi gọi
   * `onDeleted`. Trả false khi chưa xoá được (lỗi để thử lại, hoặc nơi gọi đã tự đóng hộp).
   */
  onConfirm: () => Promise<boolean>
  /** Gọi sau khi hộp đã rời đi hẳn, lúc này mới báo toast và đóng hộp ở nơi gọi. */
  onDeleted: () => void
  /** Huỷ, Escape hoặc bấm ra ngoài; gọi sau khi hộp đã rời đi. */
  onClose: () => void
}

function prefersReducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

/** Thùng rác có nắp, thân và một tờ giấy (ẩn) chờ rơi vào; clipPath giấu tờ giấy khi đã vào thùng. */
function TrashArt({ clipId }: { clipId: string }) {
  return (
    <svg viewBox="0 0 32 32">
      <defs>
        <clipPath id={clipId}>
          <rect x="-10" y="-30" width="52" height="40.5" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <g className="doc">
          <path d="M12.5 -1.5h5l3 3v8h-8z" />
          <path d="M14.5 3.5h3.5M14.5 6h3.5" strokeWidth="1.2" />
        </g>
      </g>
      <g className="lid">
        <path d="M5.5 9.5h21" />
        <path d="M12.5 9V7a1.5 1.5 0 0 1 1.5-1.5h4A1.5 1.5 0 0 1 19.5 7v2" />
      </g>
      <g className="bd">
        <path d="M8 10.5l1.3 14.6a2.4 2.4 0 0 0 2.4 2.2h8.6a2.4 2.4 0 0 0 2.4-2.2L24 10.5" />
        <path d="M13.5 15v7.5M18.5 15v7.5" />
      </g>
    </svg>
  )
}

/**
 * Hộp hỏi lại trước một lần xoá không hoàn tác được. Bấm Xoá thì chờ máy chủ; xoá xong nắp thùng
 * rác bật mở, tờ giấy rơi vào, nắp đóng lại rồi hộp nhẹ nhàng rời đi. Huỷ, Escape hay bấm ra
 * ngoài cũng cho hộp rời đi như vậy. Trong lúc đang xoá, hai nút bị khoá bằng aria-disabled để
 * focus không rơi mất, và hộp không đóng được.
 *
 * Dựng trên thẻ <dialog> như Modal: bẫy focus, trả focus về chỗ cũ, nằm ở top layer.
 */
export function DeleteConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Xoá',
  cancelLabel = 'Huỷ',
  error,
  onConfirm,
  onDeleted,
  onClose,
}: DeleteConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const baseId = useId()
  // useId có dấu hai chấm, không dùng được trong url(#...) của clip-path.
  const safeId = `u436${baseId.replace(/[^a-zA-Z0-9_-]/g, '')}`
  const [phase, setPhase] = useState<Phase>('idle')
  /** Khoá bằng ref để hai lần bấm trong cùng một render chỉ gửi một yêu cầu. */
  const busyRef = useRef(false)
  const timersRef = useRef<number[]>([])

  // Mở lại thì bắt đầu từ đầu (điều chỉnh state lúc render, không dùng effect).
  const [wasOpen, setWasOpen] = useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) setPhase('idle')
  }

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    else if (!open && dialog.open) dialog.close()
    if (!open) busyRef.current = false
  }, [open])

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [open])

  useEffect(() => {
    const timers = timersRef.current
    return () => timers.forEach((timer) => window.clearTimeout(timer))
  }, [])

  function later(run: () => void, ms: number) {
    timersRef.current.push(window.setTimeout(run, ms))
  }

  function leave(next: 'leaving' | 'deleted-leaving', then: () => void) {
    setPhase(next)
    later(then, prefersReducedMotion() ? 0 : LEAVE_MS)
  }

  function cancel() {
    if (busyRef.current) return
    busyRef.current = true
    leave('leaving', onClose)
  }

  async function confirm() {
    if (busyRef.current) return
    busyRef.current = true
    setPhase('pending')
    const deleted = await onConfirm().catch(() => false)
    if (!deleted) {
      busyRef.current = false
      setPhase('idle')
      return
    }
    setPhase('deleting')
    later(
      () => leave('deleted-leaving', onDeleted),
      prefersReducedMotion() ? REDUCED_DELETE_MS : DELETE_MS,
    )
  }

  /** Bấm vào vùng nền: lúc đó target chính là thẻ dialog chứ không phải hộp bên trong. */
  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === dialogRef.current) cancel()
  }

  const isLocked = phase !== 'idle'

  return (
    <dialog
      ref={dialogRef}
      role="alertdialog"
      aria-labelledby={`${safeId}t`}
      aria-describedby={`${safeId}p`}
      onClick={handleBackdropClick}
      onKeyDown={(event) => {
        // Escape: tự cho hộp rời đi có hiệu ứng. Chặn ngay ở keydown vì khi chưa có thao tác
        // người dùng, Chrome đóng hộp thẳng mà không cho huỷ sự kiện cancel.
        if (event.key !== 'Escape') return
        event.preventDefault()
        cancel()
      }}
      onCancel={(event) => {
        event.preventDefault()
        cancel()
      }}
      className={cn(
        'u436',
        (phase === 'deleting' || phase === 'deleted-leaving') && 'is-del',
        (phase === 'leaving' || phase === 'deleted-leaving') && 'is-gone',
      )}
    >
      <div className="u436-d">
        <div className="u436-ic" aria-hidden>
          <TrashArt clipId={`${safeId}c`} />
        </div>
        <h2 id={`${safeId}t`}>{title}</h2>
        <div id={`${safeId}p`} className="u436-p">
          {description}
        </div>
        {error && (
          <p role="alert" className="u436-err">
            {error}
          </p>
        )}
        <div className="u436-bs">
          <button
            type="button"
            className="u436-no"
            aria-disabled={isLocked || undefined}
            onClick={cancel}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className="u436-ok"
            aria-disabled={isLocked || undefined}
            aria-busy={phase === 'pending' || undefined}
            onClick={() => void confirm()}
          >
            {phase === 'pending' && <span aria-hidden className="u436-spin" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  )
}
