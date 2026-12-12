import type { ReactNode } from 'react'

import type { useInterviewRecorder } from '@/hooks/useInterviewRecorder'
import { cn } from '@/utils/cn'

type CheckState = 'ok' | 'pending' | 'off'

export interface DeviceCheckProps {
  status: ReturnType<typeof useInterviewRecorder>['status']
  stream: MediaStream | null
  className?: string
}

function trackState(stream: MediaStream | null, kind: 'video' | 'audio', isRequesting: boolean) {
  const tracks = kind === 'video' ? stream?.getVideoTracks() : stream?.getAudioTracks()
  if (tracks?.some((track) => track.readyState === 'live')) return 'ok' as const
  return isRequesting ? ('pending' as const) : ('off' as const)
}

const ICON: Record<CheckState, ReactNode> = {
  ok: <path d="M4.5 10.5l3.5 3.5 7.5-8" />,
  pending: <path d="M10 3.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13M10 6.5V10l2.5 1.5" />,
  off: <path d="M6 6l8 8M14 6l-8 8" />,
}

const DETAIL: Record<CheckState, string> = {
  ok: 'Hoạt động',
  pending: 'Chờ quyền',
  off: 'Chưa bật',
}

const TONE: Record<CheckState, string> = {
  ok: 'bg-success-50 text-success-700',
  pending: 'bg-info-50 text-info-700',
  off: 'bg-surface-sunken text-content-subtle',
}

/** Bảng kiểm thiết bị ở phòng chờ: người dùng thấy ngay camera và micro đã sẵn sàng hay chưa. */
export function DeviceCheck({ status, stream, className }: DeviceCheckProps) {
  const isRequesting = status === 'requesting'
  const rows = [
    { key: 'camera', label: 'Camera', state: trackState(stream, 'video', isRequesting) },
    { key: 'mic', label: 'Micro', state: trackState(stream, 'audio', isRequesting) },
  ]

  return (
    <ul aria-label="Kiểm tra thiết bị" className={cn('grid grid-cols-2 gap-3', className)}>
      {rows.map((row) => (
        <li
          key={row.key}
          className="flex items-center gap-3 rounded-control border border-border bg-surface-muted px-3 py-3"
        >
          <span
            aria-hidden
            className={cn(
              'grid size-8 shrink-0 place-items-center rounded-full transition-colors duration-200',
              TONE[row.state],
            )}
          >
            <svg
              viewBox="0 0 20 20"
              className="size-4 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:2]"
            >
              {ICON[row.state]}
            </svg>
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-medium text-content">{row.label}</span>
            <span className="block text-xs text-content-muted">{DETAIL[row.state]}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}
