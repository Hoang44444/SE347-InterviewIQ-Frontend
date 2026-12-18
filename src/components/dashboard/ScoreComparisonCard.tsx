import { useId, useState } from 'react'

import { clampScore, formatShortDate } from './chartSeries'
import { formatDelta } from './scoreText'

import { Badge, Card, Select, type SelectOption } from '@/components/ui'
import { SCORE_CRITERIA } from '@/constants/scoring'
import type { InterviewStats, InterviewStatsScores } from '@/types/dashboard'
import { formatScore } from '@/utils/format'

/** Giá trị của option "trung bình" trong ô chọn mốc so sánh. */
const AVERAGE = 'average'

function deltaTone(value: number): 'success' | 'danger' | 'neutral' {
  if (value > 0) return 'success'
  if (value < 0) return 'danger'
  return 'neutral'
}

const ROWS: { key: keyof InterviewStatsScores; label: string }[] = [
  { key: 'overallScore', label: 'Điểm tổng' },
  ...SCORE_CRITERIA.map((criterion) => ({ key: criterion.key, label: criterion.shortLabel })),
]

export interface ScoreComparisonCardProps {
  /** Đã có ít nhất một buổi: comparison và averages khác null. */
  stats: InterviewStats
}

/**
 * So buổi mới nhất với một mốc người dùng chọn (mặc định là trung bình): mỗi tiêu chí là một
 * thanh điểm, vạch đứng là mốc so sánh, nhãn bên phải là chênh lệch so với buổi liền trước.
 */
export function ScoreComparisonCard({ stats }: ScoreComparisonCardProps) {
  const selectId = useId()
  const [baselineId, setBaselineId] = useState(AVERAGE)

  const comparison = stats.comparison
  if (!comparison || !stats.averages) return null
  const { latest, previous, delta } = comparison

  // Mốc so sánh lấy từ chính trend, nên chỉ chọn được các buổi đang vẽ trên
  // biểu đồ đường; buổi mới nhất không tự so với chính nó.
  const candidates = stats.trend.filter((session) => session.id !== latest.id).reverse()
  const options: SelectOption[] = [
    { value: AVERAGE, label: 'Trung bình các buổi' },
    ...candidates.map((session) => ({
      value: session.id,
      label: `${formatShortDate(session.createdAt)} · ${session.title}`,
    })),
  ]
  const baselineSession = candidates.find((session) => session.id === baselineId)
  const baselineLabel = baselineSession
    ? `Buổi ${formatShortDate(baselineSession.createdAt)}`
    : 'Trung bình các buổi'
  const baselineScores: InterviewStatsScores = baselineSession ?? stats.averages
  const percent = (score: number) =>
    `${(clampScore(score, stats.maxScore) / stats.maxScore) * 100}%`

  return (
    <Card radius="panel" padding="xl" className="flex h-full flex-col gap-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-content">So sánh theo tiêu chí</h2>
        <p className="mt-1 text-sm text-content-muted">Buổi gần nhất: {latest.title}</p>
      </div>

      <Select
        id={selectId}
        label="So với"
        options={options}
        value={baselineSession ? baselineSession.id : AVERAGE}
        onChange={(event) => setBaselineId(event.target.value)}
      />

      <ul aria-label="So sánh theo tiêu chí" className="flex flex-col gap-4">
        {ROWS.map((row, rowIndex) => (
          <li key={row.key}>
            <div className="flex items-baseline justify-between gap-3">
              <span className="font-semibold text-content">{row.label}</span>
              <span className="flex items-baseline gap-2">
                <span className="text-xl font-extrabold text-content tabular-nums">
                  {formatScore(latest[row.key])}
                </span>
                {previous && delta && (
                  <Badge tone={deltaTone(delta[row.key])}>{formatDelta(delta[row.key])}</Badge>
                )}
              </span>
            </div>
            <div className="relative mt-2 h-3 rounded-full bg-border">
              {/* Thanh dài ra từ mép trái một lần khi vào trang, lần lượt từng tiêu chí. */}
              <div
                className="animate-bar-grow h-3 origin-left rounded-full bg-brand-950"
                style={{
                  width: percent(latest[row.key]),
                  animationDelay: `${0.6 + rowIndex * 0.1}s`,
                }}
              />
              {/* Vạch cao hơn thanh để vẫn thấy khi nằm trong phần đã tô. */}
              <div
                aria-hidden
                className="absolute -top-1 h-5 w-0.5 bg-content"
                style={{ left: percent(baselineScores[row.key]) }}
              />
            </div>
            <span className="sr-only">
              {`${row.label} ${formatScore(latest[row.key])}, ${baselineLabel} ${formatScore(baselineScores[row.key])}`}
            </span>
          </li>
        ))}
      </ul>

      <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-content-muted">
        <li className="flex items-center gap-2">
          <span aria-hidden className="h-2 w-4 rounded-full bg-brand-950" />
          Buổi gần nhất
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden className="h-4 w-0.5 bg-content" />
          {baselineLabel}
        </li>
      </ul>

      {previous && delta ? (
        <p className="text-sm text-content-muted">
          Nhãn bên phải: chênh lệch so với buổi liền trước.
        </p>
      ) : (
        <p className="text-sm text-content-subtle">Cần thêm một buổi nữa để so với lần trước.</p>
      )}
    </Card>
  )
}
