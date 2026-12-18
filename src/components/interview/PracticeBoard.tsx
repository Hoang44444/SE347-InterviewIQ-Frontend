import { Link } from 'react-router-dom'

import { PrimaryAction, type InterviewSessionRowProps } from './InterviewSessionRow'
import { StageChip } from './StageChip'

import { Button } from '@/components/ui'
import { isDeletable } from '@/constants/history'
import { STAGE_FILTERS, type StageKey } from '@/constants/interviewStages'
import { ROUTES } from '@/routes/paths'
import { cn } from '@/utils/cn'
import { formatDate } from '@/utils/format'

export interface PracticeBoardProps {
  /** Buổi đang chờ bạn đầu tiên; không có thì khối chỉ hiện đường đi. */
  featured: InterviewSessionRowProps | null
  counts: Record<StageKey, number>
  filter: StageKey | null
  onFilter: (next: StageKey | null) => void
  /** Danh sách có nhiều trang: số đếm chỉ tính trang đang xem. */
  isPaged: boolean
}

/**
 * Khối xanh đêm duy nhất của trang: trên là buổi nên làm tiếp, dưới là đường đi của mọi buổi
 * (tạo, làm bài, nộp, chấm, kết quả) với số buổi ở từng chặng. Bấm một chặng để lọc danh sách.
 */
export function PracticeBoard({ featured, counts, filter, onFilter, isPaged }: PracticeBoardProps) {
  const session = featured?.session
  const title = session ? session.title || 'Phòng phỏng vấn' : ''
  const isResuming = session?.status === 'IN_PROGRESS'
  // Chặng "Lỗi hoặc huỷ" chỉ hiện khi có, để đường đi mặc định luôn là năm chặng.
  const stages = STAGE_FILTERS.filter(({ key }) => key !== 'PROBLEM' || counts.PROBLEM > 0)

  return (
    <section
      aria-label="Tiến độ luyện tập"
      className="animate-rise-in relative overflow-hidden rounded-panel bg-brand-950 p-6 text-white md:p-8"
    >
      {session && featured ? (
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <div className="flex min-w-0 flex-col gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-sm font-semibold tracking-wide text-white/60 uppercase">
                {isResuming ? 'Làm tiếp buổi này' : 'Sẵn sàng bắt đầu'}
              </p>
              <StageChip status={session.status} onInk />
            </div>
            <h3 className="text-2xl font-bold tracking-tighter text-balance wrap-anywhere md:text-4xl">
              <Link
                to={ROUTES.interviewRoom(session.sessionPublicId)}
                className="hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {title}
              </Link>
            </h3>
            <p className="text-base text-white/80">
              {session.totalQuestion} câu hỏi &middot; {formatDate(session.createdAt)}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <PrimaryAction
              session={session}
              canStart={featured.canStart}
              isStarting={featured.isStarting}
              onStart={featured.onStart}
              onInk
            />
            {isDeletable(session.status) && (
              <Button
                variant="ghost"
                size="lg"
                className="text-white/80 hover:bg-white/10 hover:text-white focus-visible:outline-white max-sm:min-h-11"
                aria-label={`Xoá ${title}`}
                disabled={featured.isLocked}
                onClick={featured.onDelete}
              >
                Xoá
              </Button>
            )}
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold tracking-wide text-white/60 uppercase">
            Không có buổi nào đang chờ
          </p>
          <p className="max-w-xl text-2xl font-bold tracking-tighter text-balance md:text-4xl">
            Bạn đã làm xong mọi buổi. Tạo buổi mới để luyện tiếp.
          </p>
        </div>
      )}

      {/* Đường đục lỗ của tấm vé, cùng ngôn ngữ với phiếu phòng ở trang tạo phòng. */}
      <div aria-hidden className="relative -mx-6 my-8 md:-mx-8">
        <div className="border-t border-dashed border-white/25" />
        <span className="absolute top-1/2 -left-2 size-4 -translate-y-1/2 rounded-full bg-surface" />
        <span className="absolute top-1/2 -right-2 size-4 -translate-y-1/2 rounded-full bg-surface" />
      </div>

      <div className="flex items-baseline justify-between gap-3">
        <p className="text-sm font-semibold tracking-wide text-white/60 uppercase">
          Đường đi của các buổi
        </p>
        {filter ? (
          <button
            type="button"
            onClick={() => onFilter(null)}
            className="rounded-control px-2 py-1 text-sm font-medium text-white underline underline-offset-4 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white"
          >
            Xem tất cả
          </button>
        ) : (
          isPaged && <p className="text-sm text-white/60">Tính trên trang này</p>
        )}
      </div>

      <div
        role="group"
        aria-label="Lọc theo chặng"
        className="mt-4 grid grid-cols-3 gap-x-3 gap-y-6 sm:flex"
      >
        {stages.map(({ key, label }) => {
          const count = counts[key]
          const isActive = filter === key
          return (
            <button
              key={key}
              type="button"
              aria-pressed={isActive}
              disabled={count === 0 && !isActive}
              onClick={() => onFilter(isActive ? null : key)}
              className={cn(
                'relative flex flex-1 flex-col items-start rounded-control pt-4 pr-2 pb-2 pl-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white',
                isActive ? 'bg-white/10' : 'enabled:hover:bg-white/5',
                'disabled:cursor-default',
              )}
            >
              <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-white/25" />
              <span
                aria-hidden
                className={cn(
                  'absolute top-0 left-2 size-2 -translate-y-1/2 rounded-full transition-colors',
                  isActive ? 'bg-white' : count > 0 ? 'bg-white/70' : 'bg-white/25',
                )}
              />
              <span
                className={cn(
                  'text-4xl leading-none font-extrabold tracking-tighter tabular-nums',
                  count === 0 && 'text-white/40',
                )}
              >
                {count}
              </span>
              <span className={cn('mt-2 text-sm', count === 0 ? 'text-white/40' : 'text-white/80')}>
                {label}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
