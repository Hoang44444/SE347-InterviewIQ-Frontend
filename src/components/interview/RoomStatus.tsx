import { cn } from '@/utils/cn'

/** Trạng thái của câu đang làm: chưa ghi, đang ghi, đang lưu, vừa lưu xong. */
export type RoomStatusKind = 'idle' | 'recording' | 'saving' | 'saved'

const LABEL: Record<RoomStatusKind, string> = {
  idle: 'Sẵn sàng',
  recording: 'Đang ghi',
  saving: 'Đang lưu',
  saved: 'Đã lưu',
}

const TILE: Record<RoomStatusKind, string> = {
  idle: 'bg-brand-50 text-brand-600',
  recording: 'bg-danger-50 text-danger-600',
  saving: 'bg-info-50 text-info-600',
  saved: 'bg-success-50 text-success-600',
}

export interface RoomStatusProps {
  status: RoomStatusKind
  className?: string
}

/**
 * Trạng thái ghi hình và lưu của câu hiện tại, thay cho lời nói của nhân vật: một ô biểu tượng
 * và một nhãn ngắn. Chỉ để nhìn lướt, thông báo cho trình đọc màn hình đã có ở thanh trạng thái
 * của khung camera và ở toast nên ẩn ở đây để khỏi đọc hai lần.
 */
export function RoomStatus({ status, className }: RoomStatusProps) {
  return (
    <div aria-hidden className={cn('flex items-center gap-3', className)}>
      <span
        className={cn(
          'grid size-12 shrink-0 place-items-center rounded-full transition-colors duration-300',
          TILE[status],
        )}
      >
        {status === 'recording' ? (
          <span className="size-3.5 animate-pulse rounded-full bg-danger-600" />
        ) : status === 'saving' ? (
          <span className="size-6 animate-spin rounded-full border-2 border-info-100 border-t-info-600" />
        ) : (
          <svg
            viewBox="0 0 24 24"
            className="size-6 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.75]"
          >
            {status === 'saved' ? (
              <path d="M5 12.5l4.5 4.5L19 7" />
            ) : (
              <>
                <path d="M15 10l4.5-2.6a.6.6 0 0 1 .9.5v8.2a.6.6 0 0 1-.9.5L15 14" />
                <rect x="3" y="6" width="12" height="12" rx="2" />
              </>
            )}
          </svg>
        )}
      </span>
      <span className="text-sm font-semibold text-content">{LABEL[status]}</span>
    </div>
  )
}
