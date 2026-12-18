import {
  DashboardFilterNote,
  DashboardFilters,
  InsightCard,
  ScoreComparisonCard,
  ScoreTrendChart,
} from '@/components/dashboard'
import { dashboardLead, formatDelta } from '@/components/dashboard/scoreText'
import {
  Button,
  Card,
  EmptyState,
  Skeleton,
  Stack,
  TransitionLink,
  buttonClass,
} from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import { useCountUp } from '@/hooks/useCountUp'
import { useDashboardStats } from '@/hooks/useDashboardStats'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useHistoryInsight } from '@/hooks/useHistoryInsight'
import { ROUTES } from '@/routes/paths'
import { hasActiveDateRange } from '@/services/dashboardService'
import type { InterviewStats } from '@/types/dashboard'
import { cn } from '@/utils/cn'
import { formatScore } from '@/utils/format'

/** Ba số phụ nằm dưới biểu đồ, đúng thứ tự người dùng hay hỏi: tốt nhất, bao nhiêu buổi, bao nhiêu câu. */
function secondaryFigures(stats: InterviewStats) {
  return [
    {
      label: 'Điểm cao nhất',
      value: stats.best ? formatScore(stats.best.overallScore) : '—',
      suffix: stats.best ? `/${stats.maxScore}` : undefined,
    },
    { label: 'Buổi đã hoàn thành', value: String(stats.completedSessions) },
    { label: 'Câu hỏi đã trả lời', value: String(stats.answeredQuestions) },
  ]
}

/** Khung giữ chỗ đúng hình khối điểm để bố cục không giật khi dữ liệu về. */
function OverviewSkeleton() {
  return (
    <div role="status" aria-label="Đang tải thống kê">
      <Skeleton className="h-96 w-full rounded-panel" />
    </div>
  )
}

export function DashboardPage() {
  useDocumentTitle('Tổng quan')
  const { user } = useAuth()
  const { stats, range, rangeError, isLoading, loadError, applyRange, clearRange, reload } =
    useDashboardStats()
  const insight = useHistoryInsight()
  // Số điểm chạy lên một lần khi vào trang và khi đổi khoảng ngày; giảm chuyển động thì hiện thẳng.
  const averageScore = useCountUp(stats?.averages?.overallScore ?? null)

  const isFiltered = hasActiveDateRange(range)
  const hasScores = stats !== null && stats.completedSessions > 0
  // Lần đầu, chưa có buổi nào: lời mời bên dưới đã là nút bắt đầu, không cần thêm nút thứ hai.
  const isFirstRun = stats !== null && !hasScores && !isFiltered

  const greeting = `Xin chào, ${user?.fullName ?? 'bạn'}`
  const lead =
    (stats && hasScores ? dashboardLead(stats) : null) ??
    'Đây là tổng quan quá trình luyện tập của bạn.'
  const startLink = (
    <TransitionLink to={ROUTES.interviews} className={buttonClass({ size: 'md' })}>
      Luyện buổi mới
    </TransitionLink>
  )
  const filters = (
    <DashboardFilters
      range={range}
      onChange={applyRange}
      onClear={clearRange}
      rangeError={rangeError}
      isFiltered={isFiltered}
    />
  )
  const insightCard = (
    <InsightCard
      state={insight.state}
      isLoading={insight.isLoading}
      loadError={insight.loadError}
      onReload={insight.reload}
      onRefresh={() => void insight.refresh()}
      isRefreshing={insight.isRefreshing}
      refreshError={insight.refreshError}
    />
  )

  return (
    <Stack gap="lg">
      {/* Một hàng đầu cho mọi trạng thái: lời chào bên trái, lọc ngày và nút bắt đầu bên phải. */}
      <header className="animate-rise-in flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
        <div className="min-w-0 flex-1 basis-96">
          <h1 className="text-3xl font-bold tracking-tighter text-balance text-content">
            {greeting}
          </h1>
          <p className="mt-1 text-base text-pretty text-content-muted">{lead}</p>
        </div>
        <div className="flex flex-wrap items-start gap-x-3 gap-y-2">
          {filters}
          {isFirstRun ? undefined : (
            <div className="order-first w-full sm:order-none sm:w-auto sm:pt-6">{startLink}</div>
          )}
        </div>
      </header>
      {isFiltered && <DashboardFilterNote />}

      {stats && hasScores && (
        // Điểm trung bình là câu trả lời cho "tôi có tiến bộ không", nên cả khối này là của nó.
        // Lớp nổi lên nằm ở div ngoài: animation giữ opacity 1 sẽ đè lên opacity-60 lúc đang tải lại.
        <div className="animate-rise-in stagger-1">
          <section
            aria-label="Tổng quan điểm"
            aria-busy={isLoading}
            className={cn(
              'grid gap-8 rounded-panel bg-score-panel p-6 text-white transition-opacity duration-200 md:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:items-stretch lg:gap-12',
              isLoading && 'opacity-60',
            )}
          >
            <div className="flex flex-col gap-8">
              <div>
                <p className="text-sm font-medium text-white/80">Điểm trung bình</p>
                <p className="mt-1 text-6xl font-extrabold tracking-tighter tabular-nums md:text-7xl">
                  {stats.averages ? formatScore(averageScore) : '—'}
                  {stats.averages && (
                    <span className="text-2xl font-medium tracking-normal text-white/60">
                      /{stats.maxScore}
                    </span>
                  )}
                </p>
              </div>

              <dl className="mt-auto grid grid-cols-3 gap-4 border-t border-white/15 pt-6 lg:grid-cols-1 lg:gap-0 lg:divide-y lg:divide-white/15 lg:pt-0">
                {secondaryFigures(stats).map((figure) => (
                  <div
                    key={figure.label}
                    className="lg:flex lg:items-baseline lg:justify-between lg:gap-4 lg:py-4"
                  >
                    <dt className="text-sm text-white/80">{figure.label}</dt>
                    <dd className="mt-1 text-2xl font-bold tabular-nums lg:mt-0">
                      {figure.value}
                      {figure.suffix && (
                        <span className="text-base font-medium text-white/60">{figure.suffix}</span>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                <div>
                  <h2 className="text-xl font-bold">Xu hướng điểm</h2>
                  <p className="text-sm text-white/80">
                    {stats.trend.length} buổi gần nhất{isFiltered ? ' trong khoảng đã chọn' : ''},
                    cũ nhất bên trái. Trung bình tính trên cả {stats.completedSessions} buổi.
                  </p>
                </div>
                {stats.comparison && (
                  <span className="rounded-full px-4 py-1.5 text-sm font-semibold ring-1 ring-white/35">
                    {`Buổi mới nhất ${formatScore(stats.comparison.latest.overallScore)}`}
                    {stats.comparison.delta
                      ? ` (${formatDelta(stats.comparison.delta.overallScore)})`
                      : ''}
                  </span>
                )}
              </div>
              <ScoreTrendChart points={stats.trend} maxScore={stats.maxScore} variant="dark" />
            </div>
          </section>
        </div>
      )}

      {/* Khoảng ngày đảo chiều đã hiện ngay dưới ô nhập, không nhắc lại ở đây. */}
      {loadError && !rangeError && (
        <Card className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-danger-700">{loadError}</p>
          <Button variant="secondary" size="sm" onClick={reload}>
            Thử lại
          </Button>
        </Card>
      )}

      {stats === null && isLoading && <OverviewSkeleton />}

      {stats &&
        !hasScores &&
        (isFiltered ? (
          <EmptyState
            title="Không có buổi nào trong khoảng ngày này"
            description="Thử nới khoảng thời gian, hoặc xoá lọc để xem lại toàn bộ quá trình luyện tập."
            action={
              <Button variant="secondary" onClick={clearRange}>
                Xoá lọc
              </Button>
            }
          />
        ) : (
          <section className="flex flex-col items-start gap-6 rounded-panel bg-score-panel p-8 text-white md:p-8">
            <div className="flex max-w-xl flex-col gap-3">
              <h2 className="text-2xl font-bold tracking-tighter text-balance md:text-3xl">
                Chưa có buổi nào được chấm điểm
              </h2>
              <p className="text-lg text-white/80">
                Hoàn thành một buổi phỏng vấn thử để xem điểm, xu hướng và so sánh theo từng tiêu
                chí ở đây.
              </p>
            </div>
            <TransitionLink
              to={ROUTES.interviews}
              className={buttonClass({
                size: 'lg',
                className:
                  'bg-white text-score-panel hover:bg-white/90 focus-visible:outline-white',
              })}
            >
              Bắt đầu luyện tập
            </TransitionLink>
          </section>
        ))}

      {stats && hasScores ? (
        // items-stretch: hai thẻ cùng cao, đáy thẳng hàng
        <div className="animate-rise-in stagger-3 grid gap-6 lg:grid-cols-5 lg:items-stretch">
          <div className="lg:col-span-2">
            <ScoreComparisonCard stats={stats} />
          </div>
          <div className="lg:col-span-3">{insightCard}</div>
        </div>
      ) : (
        insightCard
      )}
    </Stack>
  )
}
