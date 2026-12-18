import { Link } from 'react-router-dom'

import { StageChip } from './StageChip'

import { Button, Skeleton, buttonClass } from '@/components/ui'
import { historyActionLabel, isDeletable } from '@/constants/history'
import { ROUTES } from '@/routes/paths'
import type { InterviewSession } from '@/types/interview'
import { cn } from '@/utils/cn'

/** Nút đủ cao để chạm trên điện thoại (44px); từ sm trở lên dùng cỡ mặc định. */
const TOUCH = 'max-sm:min-h-11'

/** Nút chính đảo màu trên khối xanh đêm: nền trắng, chữ xanh đêm. */
const ON_INK = 'bg-white text-brand-950 hover:bg-white/90 focus-visible:outline-white'

export interface InterviewSessionRowProps {
  session: InterviewSession
  /** Đang bận hoặc danh sách đang lỗi: khoá mọi nút thao tác. */
  isLocked: boolean
  /** Được bấm Bắt đầu hay không (id hợp lệ và không bị khoá). */
  canStart: boolean
  isStarting: boolean
  onStart: () => void
  onDelete: () => void
}

/**
 * Mỗi trạng thái có đúng một việc nên làm tiếp, nằm cùng một chỗ ở mọi hàng:
 * chưa bắt đầu thì Bắt đầu, đang làm thì Tiếp tục, đã chấm thì Xem kết quả.
 * `onInk` đảo màu cho nút nằm trong khối xanh đêm.
 */
export function PrimaryAction({
  session,
  canStart,
  isStarting,
  onStart,
  onInk = false,
}: Pick<InterviewSessionRowProps, 'session' | 'canStart' | 'isStarting' | 'onStart'> & {
  onInk?: boolean
}) {
  const title = session.title || 'Phòng phỏng vấn'
  const size = onInk ? 'lg' : 'md'
  const primaryClass = cn(TOUCH, onInk && ON_INK)
  switch (session.status) {
    case 'CREATED':
      return (
        <Button
          size={size}
          className={primaryClass}
          onClick={onStart}
          disabled={!canStart}
          isLoading={isStarting}
        >
          Bắt đầu
        </Button>
      )
    case 'IN_PROGRESS':
      return (
        <Link
          to={ROUTES.interviewRoom(session.sessionPublicId)}
          aria-label={`${historyActionLabel(session.status)} ${title}`}
          className={buttonClass({ size, className: primaryClass })}
        >
          {historyActionLabel(session.status)}
        </Link>
      )
    case 'SUBMITTED':
    case 'SCORING':
    case 'FAILED': {
      // Vào lại phòng để xem bài đang chấm tới đâu, hoặc vì sao chấm lỗi.
      const label =
        session.status === 'FAILED' ? historyActionLabel(session.status) : 'Xem tiến trình'
      return (
        <Link
          to={ROUTES.interviewRoom(session.sessionPublicId)}
          aria-label={`${label} ${title}`}
          className={buttonClass({ variant: 'secondary', className: TOUCH })}
        >
          {label}
        </Link>
      )
    }
    case 'COMPLETED':
      return (
        <Link
          to={ROUTES.historyDetail(session.sessionPublicId)}
          aria-label={`${historyActionLabel(session.status)} ${title}`}
          className={buttonClass({ variant: 'secondary', className: TOUCH })}
        >
          {historyActionLabel(session.status)}
        </Link>
      )
    default:
      return null
  }
}

/** Ngày tạo tách thành số to và tháng nhỏ để làm cuống vé. Chuỗi ngày hỏng thì để dấu gạch. */
function stubDate(iso: string) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return { day: '-', month: '', year: '' }
  return {
    day: String(date.getDate()),
    month: `thg ${date.getMonth() + 1}`,
    year: String(date.getFullYear()),
  }
}

/** Một vết khuyết tròn ăn vào mép vé, nằm trên đường đục lỗ giữa cuống và thân. */
function Notch({ edge }: { edge: 'top' | 'bottom' }) {
  return (
    <span
      aria-hidden
      className={cn(
        'absolute left-20 size-4 -translate-x-1/2 rounded-full border border-border bg-surface sm:left-24',
        edge === 'top' ? '-top-2' : '-bottom-2',
      )}
    />
  )
}

/**
 * Mỗi buổi là một tấm vé: cuống bên trái mang ngày tạo, đường đục lỗ, thân vé có tên, số câu hỏi,
 * chip giai đoạn và nút chính. Chip nằm cùng một cột ở mọi vé nên cả danh sách đọc như một bảng tiến độ.
 */
export function InterviewSessionRow({
  session,
  isLocked,
  canStart,
  isStarting,
  onStart,
  onDelete,
}: InterviewSessionRowProps) {
  const title = session.title || 'Phòng phỏng vấn'
  const stub = stubDate(session.createdAt)
  return (
    <li className="group relative flex overflow-hidden rounded-card border border-border bg-surface transition-colors hover:border-border-strong">
      <Notch edge="top" />
      <Notch edge="bottom" />
      <div className="flex w-20 shrink-0 flex-col items-center justify-center gap-0.5 border-r border-dashed border-border-strong py-4 sm:w-24">
        <span className="text-3xl leading-none font-extrabold tracking-tighter text-content tabular-nums">
          {stub.day}
        </span>
        <span className="text-xs font-semibold text-content-muted uppercase">{stub.month}</span>
        <span className="text-xs text-content-subtle tabular-nums">{stub.year}</span>
      </div>
      <div className="grid min-w-0 flex-1 grid-cols-1 items-center gap-x-6 gap-y-3 p-4 lg:grid-cols-[minmax(0,1fr)_17rem_15rem] lg:px-6">
        <div className="min-w-0">
          <h3 className="text-base font-semibold wrap-anywhere text-content">
            <Link
              to={ROUTES.interviewRoom(session.sessionPublicId)}
              className="hover:underline focus-visible:outline-brand-600"
            >
              {title}
            </Link>
          </h3>
          <p className="mt-1 text-sm text-content-subtle">{session.totalQuestion} câu hỏi</p>
        </div>
        <div>
          <StageChip status={session.status} />
        </div>
        <div className="flex items-center justify-start gap-2 lg:justify-end">
          <PrimaryAction
            session={session}
            canStart={canStart}
            isStarting={isStarting}
            onStart={onStart}
          />
          {/* Ô Xoá giữ chỗ cả khi buổi không xoá được, để nút chính thẳng cột giữa các vé. */}
          {isDeletable(session.status) ? (
            <Button
              variant="ghost"
              className={`${TOUCH} sm:w-16`}
              aria-label={`Xoá ${title}`}
              disabled={isLocked}
              onClick={onDelete}
            >
              Xoá
            </Button>
          ) : (
            <span aria-hidden className="hidden w-16 sm:block" />
          )}
        </div>
      </div>
    </li>
  )
}

/** Khung giữ chỗ đúng hình tấm vé, để danh sách hiện ra không làm bố cục giật. */
export function InterviewListSkeleton() {
  return (
    <div role="status" aria-busy aria-label="Đang tải danh sách" className="flex flex-col gap-6">
      <Skeleton className="h-72 rounded-panel" />
      <ul className="flex flex-col gap-3">
        {[0, 1, 2].map((index) => (
          <li key={index} className="flex overflow-hidden rounded-card border border-border">
            <Skeleton className="h-24 w-24 shrink-0 rounded-none" />
            <div className="flex flex-1 flex-col justify-center gap-2 p-4">
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-4 w-1/3" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
