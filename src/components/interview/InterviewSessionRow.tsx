import { Link } from 'react-router-dom'

import { Badge, Button, Skeleton, buttonClass } from '@/components/ui'
import { historyActionLabel, isDeletable } from '@/constants/history'
import { SESSION_STATUS_LABEL, SESSION_STATUS_TONE } from '@/constants/interview'
import { ROUTES } from '@/routes/paths'
import type { InterviewSession } from '@/types/interview'
import { formatDate } from '@/utils/format'

/** Hàng ở danh sách buổi: cột tên, cột trạng thái, cột hành động thẳng hàng giữa các buổi. */
const ROW_GRID =
  'grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 p-4 sm:grid-cols-[minmax(0,1fr)_8rem_15rem] sm:gap-x-6 sm:px-6'

/** Nút đủ cao để chạm trên điện thoại (44px); từ sm trở lên dùng cỡ mặc định. */
const TOUCH = 'max-sm:min-h-11'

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
 */
function PrimaryAction({
  session,
  canStart,
  isStarting,
  onStart,
}: Pick<InterviewSessionRowProps, 'session' | 'canStart' | 'isStarting' | 'onStart'>) {
  const title = session.title || 'Phòng phỏng vấn'
  switch (session.status) {
    case 'CREATED':
      return (
        <Button className={TOUCH} onClick={onStart} disabled={!canStart} isLoading={isStarting}>
          Bắt đầu
        </Button>
      )
    case 'IN_PROGRESS':
      return (
        <Link
          to={ROUTES.interviewRoom(session.sessionPublicId)}
          aria-label={`${historyActionLabel(session.status)} ${title}`}
          className={buttonClass({ className: TOUCH })}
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

export function InterviewSessionRow({
  session,
  isLocked,
  canStart,
  isStarting,
  onStart,
  onDelete,
}: InterviewSessionRowProps) {
  const title = session.title || 'Phòng phỏng vấn'
  return (
    <li className={ROW_GRID}>
      <div className="min-w-0">
        <h3 className="font-semibold wrap-anywhere text-content">
          <Link
            to={ROUTES.interviewRoom(session.sessionPublicId)}
            className="hover:underline focus-visible:outline-brand-600"
          >
            {title}
          </Link>
        </h3>
        <p className="mt-1 text-sm text-content-subtle">
          {session.totalQuestion} câu hỏi &middot; {formatDate(session.createdAt)}
        </p>
      </div>
      <div className="justify-self-end sm:justify-self-start">
        <Badge tone={SESSION_STATUS_TONE[session.status]}>
          {SESSION_STATUS_LABEL[session.status]}
        </Badge>
      </div>
      <div className="col-span-2 flex items-center justify-end gap-2 sm:col-span-1">
        <PrimaryAction
          session={session}
          canStart={canStart}
          isStarting={isStarting}
          onStart={onStart}
        />
        {/* Ô Xoá giữ chỗ cả khi buổi không xoá được, để nút chính thẳng cột giữa các hàng. */}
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
    </li>
  )
}

/** Khung giữ chỗ đúng hình hàng thật, để danh sách hiện ra không làm bố cục giật. */
export function InterviewListSkeleton() {
  return (
    <div role="status" aria-busy aria-label="Đang tải danh sách">
      <ul className="divide-y divide-border rounded-panel border border-border">
        {[0, 1, 2, 3].map((index) => (
          <li key={index} className={ROW_GRID}>
            <div className="min-w-0">
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="mt-2 h-4 w-1/3" />
            </div>
            <Skeleton className="h-6 w-20 justify-self-end rounded-full sm:justify-self-start" />
            <Skeleton className="col-span-2 h-10 w-28 justify-self-end sm:col-span-1" />
          </li>
        ))}
      </ul>
    </div>
  )
}
