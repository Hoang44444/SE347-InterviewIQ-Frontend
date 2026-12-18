import { useState, type ReactNode } from 'react'

import { Button, Card, Spinner } from '@/components/ui'
import { FEEDBACK_CATEGORY_LABEL } from '@/constants/scoring'
import type {
  HistoryInsight,
  HistoryInsightState,
  InsightFeedbackItem,
  InsightRecommendation,
  InterviewStatsSession,
} from '@/types/dashboard'
import { cn } from '@/utils/cn'
import { formatDateTime, formatScore } from '@/utils/format'

export interface InsightCardProps {
  state: HistoryInsightState | null
  isLoading: boolean
  loadError: string
  onReload: () => void
  onRefresh: () => void
  isRefreshing: boolean
  refreshError: string
  /**
   * Các buổi gần nhất, cũ nhất trước, để dựng dải số liệu trên khối kết luận.
   * Bỏ trống khi trang đang lọc theo ngày: nhận xét luôn tính trên toàn bộ lịch
   * sử, số liệu của một khoảng ngày đặt cạnh nó sẽ lệch nhau.
   */
  trend?: InterviewStatsSession[]
}

/** Nút chính đảo màu trên khối xanh đêm. */
const ON_INK_BUTTON = 'bg-white text-brand-600 hover:bg-white/90 focus-visible:outline-white'

/**
 * Tách câu đầu của nhận xét làm câu kết luận. Câu kết thúc ở dấu chấm, chấm than
 * hoặc hỏi theo sau là chữ hoa, nên số thập phân như "5.3" không bị cắt nhầm.
 */
function splitVerdict(text: string): { verdict: string; rest: string } {
  const trimmed = text.trim()
  const match = /^(.+?[.!?])\s+(?=\p{Lu})/u.exec(trimmed)
  if (!match) return { verdict: trimmed, rest: '' }
  return { verdict: match[1], rest: trimmed.slice(match[0].length) }
}

function formatDelta(value: number): string {
  const rounded = Math.round(value * 10) / 10
  if (rounded === 0) return '0'
  return `${rounded > 0 ? '+' : '−'}${formatScore(Math.abs(rounded))}`
}

function TrendFigures({ trend }: { trend: InterviewStatsSession[] }) {
  const first = trend[0]
  const latest = trend[trend.length - 1]
  const previous = trend[trend.length - 2]
  return (
    <dl className="mt-6 flex flex-wrap gap-x-12 gap-y-4 tabular-nums">
      <div className="flex flex-col-reverse gap-1">
        <dt className="text-sm text-white/60">Điểm tổng, {trend.length} buổi gần nhất</dt>
        <dd className="text-3xl font-extrabold tracking-tighter">
          {formatScore(first.overallScore)} → {formatScore(latest.overallScore)}
        </dd>
      </div>
      <div className="flex flex-col-reverse gap-1">
        <dt className="text-sm text-white/60">So với buổi trước</dt>
        <dd className="text-3xl font-extrabold tracking-tighter">
          {formatDelta(latest.overallScore - previous.overallScore)}
        </dd>
      </div>
    </dl>
  )
}

function ChevronIcon({ isOpen }: { isOpen: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn('size-4 transition-transform duration-200', isOpen && 'rotate-180')}
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  )
}

function FeedbackColumn({
  title,
  items,
  showDetails,
}: {
  title: string
  items: InsightFeedbackItem[]
  showDetails: boolean
}) {
  return (
    <section className="flex flex-col gap-4 p-6 md:p-8">
      <h3 className="text-sm font-semibold tracking-wide text-content-subtle uppercase">{title}</h3>
      {items.length === 0 ? (
        <p className="text-sm text-content-subtle">Chưa có.</p>
      ) : (
        <ul className={cn('flex flex-col', showDetails ? 'gap-6' : 'gap-4')}>
          {items.map((item) => (
            <li key={`${item.category}-${item.title}`} className="flex flex-col gap-1">
              <p className="text-xs text-content-subtle">
                {FEEDBACK_CATEGORY_LABEL[item.category] ?? item.category}
              </p>
              <p className="font-semibold text-balance text-content">{item.title}</p>
              {showDetails && item.description && (
                <p className="text-sm text-content-muted">{item.description}</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function TargetIcon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5 shrink-0 text-brand-600"
    >
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="4" />
      <path d="M12 12l7-7M16 5h3v3" />
    </svg>
  )
}

function NextSession({
  items,
  showDetails,
}: {
  items: InsightRecommendation[]
  showDetails: boolean
}) {
  if (items.length === 0) return null
  return (
    <section className="flex flex-col gap-4 border-t border-border p-6 md:flex-row md:gap-8 md:p-8">
      <h3 className="flex shrink-0 items-center gap-2 self-start font-semibold text-content md:w-40">
        <TargetIcon />
        Buổi tới, hãy thử
      </h3>
      <ol className="flex min-w-0 flex-col gap-4">
        {items.map((item) => (
          <li key={item.title} className="flex flex-col gap-1">
            <p className="font-semibold text-balance text-content">{item.title}</p>
            {showDetails && item.description && (
              <p className="max-w-prose text-sm text-content-muted">{item.description}</p>
            )}
          </li>
        ))}
      </ol>
    </section>
  )
}

interface InsightReportProps {
  insight: HistoryInsight
  isStale: boolean
  trend?: InterviewStatsSession[]
  action: ReactNode
  status: ReactNode
}

/**
 * Bản nhận xét đã có. Mặc định chỉ hiện kết luận, số liệu và các tiêu đề để
 * lướt một lượt là nắm được; đoạn tóm tắt và mô tả từng ý nằm sau một nút chung.
 */
function InsightReport({ insight, isStale, trend, action, status }: InsightReportProps) {
  const [showDetails, setShowDetails] = useState(false)
  const { verdict, rest } = splitVerdict(insight.overallFeedback)
  const hasDetails =
    rest !== '' ||
    [...insight.strengths, ...insight.weaknesses, ...insight.recommendations].some(
      (item) => item.description.trim() !== '',
    )

  return (
    <article className="overflow-hidden rounded-panel border border-border bg-surface">
      <div className="bg-brand-600 p-6 text-white md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h2 className="text-sm font-semibold text-white">Nhận xét tổng hợp từ AI</h2>
            <p className="text-sm text-white/60">
              Dựa trên {insight.basedOnSessionCount} buổi · tạo lúc{' '}
              {formatDateTime(insight.generatedAt)}
            </p>
            {isStale && <p className="text-sm text-white/80">Có buổi mới từ lần tạo trước</p>}
          </div>
          {action}
        </div>
        <p className="mt-3 max-w-3xl text-2xl font-bold tracking-tighter text-balance md:text-3xl">
          {verdict}
        </p>
        {showDetails && rest && <p className="mt-3 max-w-prose text-white/80">{rest}</p>}
        {trend && trend.length >= 2 && <TrendFigures trend={trend} />}
      </div>

      {status && (
        <div className="flex flex-col gap-1 border-b border-border px-6 py-4 md:px-8">{status}</div>
      )}

      <div className="grid divide-y divide-border md:grid-cols-2 md:divide-x md:divide-y-0">
        <FeedbackColumn title="Đang làm tốt" items={insight.strengths} showDetails={showDetails} />
        <FeedbackColumn
          title="Cần cải thiện"
          items={insight.weaknesses}
          showDetails={showDetails}
        />
      </div>
      <NextSession items={insight.recommendations} showDetails={showDetails} />

      {hasDetails && (
        <div className="border-t border-border px-4 py-2 md:px-6">
          <Button
            variant="ghost"
            size="sm"
            aria-expanded={showDetails}
            onClick={() => setShowDetails((value) => !value)}
          >
            {showDetails ? 'Thu gọn' : 'Xem phân tích chi tiết'}
            <ChevronIcon isOpen={showDetails} />
          </Button>
        </div>
      )}
    </article>
  )
}

/**
 * Nhận xét AI về toàn bộ quá trình luyện tập.
 *
 * Nút chỉ hiện khi bấm có ích: chưa có nhận xét, hoặc nhận xét đã cũ vì có buổi
 * mới. Bấm khi lịch sử không đổi thì backend cũng chỉ trả lại bản cũ.
 */
export function InsightCard({
  state,
  isLoading,
  loadError,
  onReload,
  onRefresh,
  isRefreshing,
  refreshError,
  trend,
}: InsightCardProps) {
  const header = (action?: ReactNode) => (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="font-semibold text-content">Nhận xét tổng hợp từ AI</h2>
        <p className="text-sm text-content-muted">
          Điểm mạnh, điểm yếu lặp lại và gợi ý cho buổi luyện tập tiếp theo.
        </p>
      </div>
      {action}
    </div>
  )

  if (isLoading) {
    return (
      <Card className="flex flex-col gap-4">
        {header()}
        <div className="flex justify-center py-6">
          <Spinner label="Đang tải nhận xét" />
        </div>
      </Card>
    )
  }

  if (loadError || !state) {
    return (
      <Card className="flex flex-col gap-4">
        {header()}
        <p className="text-sm text-danger-700">{loadError}</p>
        <Button variant="secondary" size="sm" className="self-start" onClick={onReload}>
          Thử lại
        </Button>
      </Card>
    )
  }

  const { insight } = state
  const canRefresh = state.canGenerate && (insight === null || state.isStale)
  const status = (
    <>
      {refreshError && (
        <p role="alert" className="text-sm text-danger-700">
          {refreshError}
        </p>
      )}
      {isRefreshing && (
        <p className="text-sm text-content-muted">AI đang đọc lại lịch sử của bạn, chờ vài giây…</p>
      )}
    </>
  )

  if (insight) {
    return (
      <InsightReport
        insight={insight}
        isStale={state.isStale}
        trend={trend}
        action={
          canRefresh && (
            <Button
              size="sm"
              isLoading={isRefreshing}
              onClick={onRefresh}
              className={ON_INK_BUTTON}
            >
              Cập nhật nhận xét
            </Button>
          )
        }
        status={(refreshError || isRefreshing) && status}
      />
    )
  }

  const action = canRefresh ? (
    <Button size="sm" isLoading={isRefreshing} onClick={onRefresh}>
      Tạo nhận xét
    </Button>
  ) : undefined

  return (
    <Card className="flex flex-col gap-4">
      {header(action)}
      {status}

      {!state.canGenerate && (
        <p className="text-sm text-content-muted">
          Cần ít nhất {state.minCompletedSessions} buổi đã chấm xong để AI tổng hợp nhận xét. Bạn
          đang có {state.completedSessions} buổi.
        </p>
      )}

      {state.canGenerate && !isRefreshing && (
        <p className="text-sm text-content-muted">
          Bạn đã có {state.completedSessions} buổi đã chấm. Bấm “Tạo nhận xét” để AI đọc toàn bộ
          lịch sử và chỉ ra điểm mạnh, điểm yếu.
        </p>
      )}
    </Card>
  )
}
