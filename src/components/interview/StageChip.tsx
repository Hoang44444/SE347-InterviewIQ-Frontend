import { SESSION_STATUS_LABEL } from '@/constants/interview'
import { STAGE_COUNT, stageIndex } from '@/constants/interviewStages'
import type { InterviewSessionStatus } from '@/types/interview'
import { cn } from '@/utils/cn'

/**
 * Mỗi chip một tông: nền nhạt, chữ và vạch cùng một màu (currentColor), nên chip đọc như một
 * thể thống nhất. Tông trạng thái chỉ dành cho tình trạng thật; buổi mới tạo dùng xanh đêm.
 */
const TONE: Record<InterviewSessionStatus, string> = {
  CREATED: 'bg-surface-sunken text-brand-950',
  IN_PROGRESS: 'bg-info-50 text-info-700',
  SUBMITTED: 'bg-info-50 text-info-700',
  SCORING: 'bg-warning-50 text-warning-700',
  COMPLETED: 'bg-success-50 text-success-700',
  FAILED: 'bg-danger-50 text-danger-700',
  CANCELLED: 'bg-surface-sunken text-content-subtle',
}

/**
 * Chip giai đoạn: năm vạch là đường đi của một buổi. Vạch đã qua đặc, vạch hiện tại dài hơn
 * hẳn, vạch sắp tới mờ. Nhìn lướt cả cột là biết buổi nào đi tới đâu; chữ bên cạnh vẫn nói
 * rõ nên không dựa vào màu một mình. Trên khối xanh đêm (`onInk`) chip đổi sang trắng.
 */
export function StageChip({
  status,
  onInk = false,
  className,
}: {
  status: InterviewSessionStatus
  onInk?: boolean
  className?: string
}) {
  const current = stageIndex(status)
  const isCancelled = current === null
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full sm:gap-3 py-1.5 pr-4 pl-3 text-sm font-semibold whitespace-nowrap',
        onInk ? 'bg-white/10 text-white' : TONE[status],
        className,
      )}
    >
      <span aria-hidden className="flex items-center gap-1">
        {Array.from({ length: STAGE_COUNT }, (_, index) => {
          const isReached = current !== null && index <= current
          return (
            <span
              key={index}
              style={{ animationDelay: `${index * 70}ms` }}
              className={cn(
                'animate-bar-grow h-2 origin-left rounded-full bg-current',
                index === current ? 'w-5 sm:w-8' : 'w-2 sm:w-3',
                !isReached && 'opacity-25',
              )}
            />
          )
        })}
      </span>
      <span className={cn(isCancelled && 'line-through decoration-1')}>
        {SESSION_STATUS_LABEL[status]}
      </span>
    </span>
  )
}
