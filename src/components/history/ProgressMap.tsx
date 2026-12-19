import { Link } from 'react-router-dom'

import { computeHistoryStats, scoredItems } from './historyStats'

import { MAX_SCORE, SCORE_FILL_CLASS, isResumable, scoreTone } from '@/constants/history'
import { useCountUp } from '@/hooks/useCountUp'
import { useInView } from '@/hooks/useInView'
import { ROUTES } from '@/routes/paths'
import type { InterviewHistoryItem } from '@/types/history'
import { cn } from '@/utils/cn'
import { formatDate, formatScore } from '@/utils/format'

/** Chừa lề hai bên để chấm đầu và chấm cuối không dính mép khung. */
const X_MIN = 4
const X_MAX = 96
const Y_TICKS = [MAX_SCORE, MAX_SCORE / 2, 0]
/** Thời gian đường tự vẽ hết từ trái sang phải, cùng nhịp biểu đồ ở trang Tổng quan. */
const DRAW_MS = 1200

export interface ProgressMapProps {
  items: InterviewHistoryItem[]
  /** Danh sách có nhiều trang: số liệu chỉ tính trang đang xem. */
  isPaged: boolean
  selectedId: string | null
  onSelect: (id: string) => void
}

interface Point {
  item: InterviewHistoryItem
  /** Phần trăm từ trái, theo thời điểm tạo buổi. */
  x: number
  /** Phần trăm từ đáy, theo điểm. */
  y: number
}

/** Chấm đặt theo ngày thật: các buổi dồn trong vài ngày sẽ sát nhau, buổi cách xa sẽ cách xa. */
function layout(scored: InterviewHistoryItem[]): { points: Point[]; monthTicks: MonthTick[] } {
  const times = scored.map((item) => new Date(item.createdAt).getTime())
  const min = Math.min(...times)
  const max = Math.max(...times)
  const span = max - min
  const xOf = (time: number) => (span > 0 ? X_MIN + ((time - min) / span) * (X_MAX - X_MIN) : 50)
  const points = scored.map((item, index) => ({
    item,
    x: xOf(times[index]),
    y: (Math.min(MAX_SCORE, Math.max(0, item.overallScore as number)) / MAX_SCORE) * 100,
  }))

  // Mốc đầu tháng nằm giữa buổi đầu và buổi cuối; cùng một tháng thì ghi tháng đó ở giữa.
  const monthTicks: MonthTick[] = []
  const cursor = new Date(min)
  cursor.setDate(1)
  cursor.setHours(0, 0, 0, 0)
  cursor.setMonth(cursor.getMonth() + 1)
  while (cursor.getTime() <= max && monthTicks.length < 24) {
    monthTicks.push({ label: `Th ${cursor.getMonth() + 1}`, x: xOf(cursor.getTime()) })
    cursor.setMonth(cursor.getMonth() + 1)
  }
  if (monthTicks.length === 0) {
    monthTicks.push({ label: `Th ${new Date(min).getMonth() + 1}`, x: 50 })
  }
  return { points, monthTicks }
}

interface MonthTick {
  label: string
  x: number
}

/**
 * Bản đồ tiến bộ: mỗi buổi đã chấm là một chấm, ngang là thời gian thật, dọc là điểm 0 đến 10.
 * Bấm một chấm để xem buổi đó ngay dưới biểu đồ và để bảng bên dưới nhảy tới đúng dòng của nó.
 * Chấm tô theo dải điểm như thanh điểm ở bảng bên dưới; đường nối và đường kẻ giữ màu trung tính.
 */
export function ProgressMap({ items, isPaged, selectedId, onSelect }: ProgressMapProps) {
  const { ref: plotRef, inView } = useInView<HTMLDivElement>()
  const stats = computeHistoryStats(items)
  const average = useCountUp(stats.average)
  const scored = scoredItems(items).reverse()
  const hasScores = scored.length > 0
  const { points, monthTicks } = hasScores ? layout(scored) : { points: [], monthTicks: [] }
  const selected = points.find((point) => point.item.id === selectedId) ?? points[points.length - 1]
  const polyline = points.map((point) => `${point.x},${100 - point.y}`).join(' ')
  const clipId = 'progress-map-reveal'

  return (
    <section
      aria-label="Bản đồ tiến bộ"
      className="animate-rise-in grid gap-6 rounded-sheet bg-brand-50 p-6 text-content md:p-8 lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] lg:gap-8"
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium text-content-muted">
            Điểm trung bình
            {isPaged && <span className="text-content-subtle"> · trang này</span>}
          </p>
          {hasScores ? (
            <p className="text-7xl leading-none font-extrabold tracking-tighter text-content tabular-nums">
              {formatScore(average === null ? stats.average : Math.round(average * 10) / 10)}
              <span className="ml-1 text-2xl font-medium tracking-normal text-content-subtle">
                /{MAX_SCORE}
              </span>
            </p>
          ) : (
            <p className="text-2xl font-bold tracking-tighter text-balance text-content">
              Chưa có buổi nào được chấm điểm
            </p>
          )}
        </div>
        {hasScores && (
          <dl className="grid grid-cols-3 gap-3 lg:grid-cols-1">
            <div className="rounded-card bg-surface px-4 py-3">
              <dt className="text-sm text-content-muted">Cao nhất</dt>
              <dd className="text-xl font-bold tracking-tight text-content tabular-nums">
                {formatScore(stats.best)}
              </dd>
            </div>
            <div className="rounded-card bg-surface px-4 py-3">
              <dt className="text-sm text-content-muted">Đã chấm</dt>
              <dd className="text-xl font-bold tracking-tight text-content tabular-nums">
                {stats.scoredCount} buổi
              </dd>
            </div>
            <div className="rounded-card bg-surface px-4 py-3">
              <dt className="text-sm text-content-muted">So với buổi trước</dt>
              <dd
                className={cn(
                  'text-xl font-bold tracking-tight text-content tabular-nums',
                  stats.latestDelta !== null && stats.latestDelta > 0 && 'text-success-700',
                  stats.latestDelta !== null && stats.latestDelta < 0 && 'text-danger-700',
                )}
              >
                {stats.latestDelta === null ? (
                  <span className="text-base font-medium text-content-subtle">Chưa đủ dữ liệu</span>
                ) : (
                  <>
                    <span aria-hidden>
                      {stats.latestDelta > 0 ? '▲ ' : stats.latestDelta < 0 ? '▼ ' : ''}
                    </span>
                    <span className="sr-only">
                      {stats.latestDelta > 0
                        ? 'Tăng '
                        : stats.latestDelta < 0
                          ? 'Giảm '
                          : 'Giữ nguyên'}
                    </span>
                    {stats.latestDelta !== 0 ? formatScore(Math.abs(stats.latestDelta)) : '0'}
                  </>
                )}
              </dd>
            </div>
          </dl>
        )}
      </div>

      {/* Theo dõi cột luôn có mặt: khung biểu đồ chỉ hiện khi đã có điểm, có thể sau lần render đầu. */}
      <div
        ref={plotRef}
        className="flex min-w-0 flex-col gap-4 rounded-panel bg-surface p-4 sm:p-6"
      >
        {hasScores ? (
          <>
            <div className={cn('relative h-72', !inView && 'animations-paused')}>
              {/* Đổi bộ lọc ra tập buổi khác thì gắn lại khung để biểu đồ vẽ lại từ đầu. */}
              <div
                key={points.map((point) => point.item.id).join()}
                className="absolute top-3 right-3 bottom-8 left-8"
              >
                {Y_TICKS.map((tick) => (
                  <div
                    key={tick}
                    aria-hidden
                    className="animate-chart-fade absolute inset-x-0 border-t border-border"
                    style={{ bottom: `${(tick / MAX_SCORE) * 100}%` }}
                  >
                    <span className="absolute -left-8 w-6 -translate-y-1/2 text-right text-xs text-content-subtle tabular-nums">
                      {tick}
                    </span>
                  </div>
                ))}
                {monthTicks.map((tick) => (
                  <div
                    key={tick.label + tick.x}
                    aria-hidden
                    className="animate-chart-fade absolute inset-y-0 border-l border-dashed border-border"
                    style={{ left: `${tick.x}%` }}
                  >
                    <span className="absolute top-full mt-2 -translate-x-1/2 text-xs whitespace-nowrap text-content-subtle">
                      {tick.label}
                    </span>
                  </div>
                ))}
                {points.length > 1 && (
                  <svg
                    aria-hidden
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="absolute inset-0 size-full overflow-visible"
                  >
                    <defs>
                      <clipPath id={clipId}>
                        <rect
                          x={0}
                          y={-10}
                          width={100}
                          height={120}
                          className="animate-chart-wipe origin-left [transform-box:fill-box]"
                          style={{ animationDuration: `${DRAW_MS}ms` }}
                        />
                      </clipPath>
                    </defs>
                    <polyline
                      points={polyline}
                      clipPath={`url(#${clipId})`}
                      vectorEffect="non-scaling-stroke"
                      strokeWidth={2}
                      strokeLinejoin="round"
                      className="fill-none stroke-brand-600/40"
                    />
                  </svg>
                )}
                {points.map((point) => {
                  const isSelected = point.item.id === selected?.item.id
                  return (
                    <button
                      key={point.item.id}
                      type="button"
                      aria-pressed={isSelected}
                      aria-label={`${point.item.title || 'Buổi phỏng vấn'}, ${formatDate(point.item.createdAt)}, điểm ${formatScore(point.item.overallScore)}`}
                      onClick={() => onSelect(point.item.id)}
                      className="absolute flex size-11 -translate-x-1/2 translate-y-1/2 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-brand-600"
                      style={{ left: `${point.x}%`, bottom: `${point.y}%` }}
                    >
                      {/* Chấm bật lên đúng lúc nét vẽ chạy tới nó: nét lộ ra đều theo trục ngang. */}
                      <span
                        style={{ animationDelay: `${(point.x / 100) * DRAW_MS}ms` }}
                        className={cn(
                          'animate-chart-pop rounded-full transition-all duration-200',
                          SCORE_FILL_CLASS[scoreTone(point.item.overallScore as number)],
                          isSelected ? 'size-4 ring-4 ring-brand-600/20' : 'size-3',
                        )}
                      />
                    </button>
                  )
                })}
              </div>
            </div>

            {selected && (
              <p aria-live="polite" className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="text-lg font-bold tracking-tight text-content">
                  {selected.item.title || 'Buổi phỏng vấn'}
                </span>
                <span className="text-sm text-content-muted">
                  {formatDate(selected.item.createdAt)} &middot;{' '}
                  <span className="font-semibold text-content tabular-nums">
                    {formatScore(selected.item.overallScore)}
                  </span>
                  /{MAX_SCORE}
                </span>
                <Link
                  to={
                    isResumable(selected.item.status)
                      ? ROUTES.interviewRoom(selected.item.id)
                      : ROUTES.historyDetail(selected.item.id)
                  }
                  className="text-sm font-medium text-brand-600 underline underline-offset-4 hover:text-brand-500 focus-visible:outline-2 focus-visible:outline-brand-600"
                >
                  Xem buổi này
                </Link>
              </p>
            )}
          </>
        ) : (
          <p className="max-w-md self-center text-base text-content-muted">
            Hoàn thành một buổi và chờ chấm xong để thấy điểm của bạn chạy theo thời gian ở đây.
          </p>
        )}
      </div>
    </section>
  )
}
