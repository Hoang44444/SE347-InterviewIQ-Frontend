import { MAX_SCORE, scoreTone, type ScoreTone } from '@/constants/history'
import { SCORE_CRITERIA } from '@/constants/scoring'
import type { SessionScore } from '@/types/scoring'
import { cn } from '@/utils/cn'
import { formatScore } from '@/utils/format'

const TEXT_CLASS: Record<ScoreTone, string> = {
  success: 'text-success-700',
  warning: 'text-warning-700',
  danger: 'text-danger-700',
}

const BAR_CLASS: Record<ScoreTone, string> = {
  success: 'bg-success-600',
  warning: 'bg-warning-600',
  danger: 'bg-danger-600',
}

/** Thanh đầu tiên chờ số điểm tổng bắt đầu đếm, các thanh sau nối tiếp nhau. */
const FIRST_BAR_DELAY_MS = 300
const BAR_STAGGER_MS = 90

export interface CriteriaBarsProps {
  scores: SessionScore
}

/**
 * Ba tiêu chí chấm điểm (nội dung, độ phù hợp, phong thái) thành ba cột, mỗi cột một nhãn, một
 * con số và một thanh. Số luôn đi kèm thanh nên màu không phải tín hiệu duy nhất. Thanh dài ra
 * một lần từ trái, lần lượt từng thanh.
 */
export function CriteriaBars({ scores }: CriteriaBarsProps) {
  return (
    <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-3 sm:gap-y-2">
      {SCORE_CRITERIA.map((criterion, index) => {
        const value = scores[criterion.key]
        const tone = scoreTone(value)
        const ratio = Math.min(1, Math.max(0, value / MAX_SCORE))

        // Mỗi cột chiếm hai hàng chung (nhãn, thanh) nên nhãn dài xuống dòng cũng không làm lệch thanh.
        return (
          <li key={criterion.key} className="grid min-w-0 gap-2 sm:row-span-2 sm:grid-rows-subgrid">
            <div className="flex items-baseline justify-between gap-3">
              <p className="min-w-0 text-sm text-content">
                {criterion.label}{' '}
                <span className="text-xs whitespace-nowrap text-content-subtle">
                  ({criterion.weightLabel})
                </span>
              </p>
              <p className={cn('shrink-0 text-lg font-bold tabular-nums', TEXT_CLASS[tone])}>
                {formatScore(value)}
                <span className="text-xs font-medium text-content-subtle">/{MAX_SCORE}</span>
              </p>
            </div>
            <div aria-hidden className="h-2 w-full overflow-hidden rounded-full bg-surface-sunken">
              <div
                className={cn('h-full origin-left animate-bar-grow rounded-full', BAR_CLASS[tone])}
                style={{
                  width: `${Math.round(ratio * 100)}%`,
                  animationDelay: `${FIRST_BAR_DELAY_MS + index * BAR_STAGGER_MS}ms`,
                }}
              />
            </div>
          </li>
        )
      })}
    </ul>
  )
}
