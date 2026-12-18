import { useId, useState } from 'react'

import { SCORE_SERIES, clampScore, formatShortDate, type ScoreKey } from './chartSeries'

import { useInView } from '@/hooks/useInView'
import type { InterviewStatsSession } from '@/types/dashboard'
import { cn } from '@/utils/cn'
import { formatScore } from '@/utils/format'

// SVG co giãn theo bề rộng card, chữ co theo. Khung hẹp (480) để trên điện thoại
// nhãn trục vẫn đọc được; trên desktop biểu đồ chỉ to ra chứ không vỡ.
const WIDTH = 480
const HEIGHT = 240
const PAD = { top: 16, right: 20, bottom: 36, left: 36 } as const
const PLOT_W = WIDTH - PAD.left - PAD.right
const PLOT_H = HEIGHT - PAD.top - PAD.bottom
/** Nhiều điểm hơn thì chỉ ghi ngày ở đầu, giữa và cuối để nhãn không đè nhau. */
const MAX_LABELED_POINTS = 8
/** Thời gian một đường tự vẽ hết từ trái sang phải. */
const DRAW_MS = 1200
/** Các đường bắt đầu vẽ lệch nhau một chút cho có nhịp. */
const SERIES_STAGGER_MS = 120

/**
 * Tỉ lệ quãng đường (0..1) từ đầu đường tới từng chấm. Nét vẽ chạy đều theo
 * độ dài nên chấm phải bật lên theo quãng đường chứ không theo thứ tự buổi:
 * đoạn dốc dài hơn đoạn bằng.
 */
function travelRatios(coords: ReadonlyArray<readonly [number, number]>): number[] {
  const lengths = [0]
  for (let index = 1; index < coords.length; index++) {
    const [x0, y0] = coords[index - 1]
    const [x1, y1] = coords[index]
    lengths.push(lengths[index - 1] + Math.hypot(x1 - x0, y1 - y0))
  }
  const total = lengths[lengths.length - 1]
  return lengths.map((length) => (total > 0 ? length / total : 0))
}

export interface ScoreTrendChartProps {
  /** Cũ nhất trước, đúng thứ tự backend trả về. */
  points: InterviewStatsSession[]
  maxScore: number
}

/**
 * Biểu đồ đường điểm theo từng buổi. Trục x chia đều theo thứ tự buổi chứ không
 * theo thời gian thật: các buổi luyện tập cách nhau không đều, chia theo ngày thì
 * mấy buổi cùng tuần dồn cục lại một chỗ.
 */
export function ScoreTrendChart({ points, maxScore }: ScoreTrendChartProps) {
  const titleId = useId()
  const { ref, inView } = useInView<SVGSVGElement>()
  const [hidden, setHidden] = useState<ReadonlySet<ScoreKey>>(new Set())

  const count = points.length
  const x = (index: number) =>
    PAD.left + (count === 1 ? PLOT_W / 2 : (index / (count - 1)) * PLOT_W)
  const y = (score: number) => PAD.top + PLOT_H - (clampScore(score, maxScore) / maxScore) * PLOT_H

  const ticks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ratio * maxScore)
  const labeled = (index: number) =>
    count <= MAX_LABELED_POINTS ||
    index === 0 ||
    index === count - 1 ||
    index === Math.floor((count - 1) / 2)

  function toggle(key: ScoreKey) {
    setHidden((current) => {
      const next = new Set(current)
      if (next.has(key)) next.delete(key)
      // Luôn chừa ít nhất một đường, biểu đồ trống không nói được gì.
      else if (next.size < SCORE_SERIES.length - 1) next.add(key)
      return next
    })
  }

  return (
    <div className="flex flex-col gap-3">
      <svg
        ref={ref}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className={cn('h-auto w-full', !inView && 'animations-paused')}
        role="img"
        aria-labelledby={titleId}
      >
        <title id={titleId}>{`Xu hướng điểm của ${count} buổi gần nhất`}</title>

        {ticks.map((tick) => (
          <g key={tick} className="animate-chart-fade">
            <line
              x1={PAD.left}
              x2={WIDTH - PAD.right}
              y1={y(tick)}
              y2={y(tick)}
              className="stroke-border"
              strokeDasharray={tick === 0 ? undefined : '4 4'}
            />
            <text
              x={PAD.left - 8}
              y={y(tick)}
              textAnchor="end"
              dominantBaseline="middle"
              className="fill-content-subtle text-xs"
            >
              {formatScore(tick)}
            </text>
          </g>
        ))}

        {points.map((point, index) =>
          labeled(index) ? (
            <text
              key={point.id}
              x={x(index)}
              y={HEIGHT - PAD.bottom + 20}
              textAnchor="middle"
              className="fill-content-subtle text-xs"
            >
              {formatShortDate(point.createdAt)}
            </text>
          ) : null,
        )}

        {/* Đổi bộ lọc ra tập buổi khác thì gắn lại nhóm để biểu đồ vẽ lại từ đầu. */}
        <g key={points.map((point) => point.id).join()}>
          {SCORE_SERIES.filter((series) => !hidden.has(series.key)).map((series, order) => {
            const coords = points.map((point, index) => [x(index), y(point[series.key])] as const)
            const ratios = travelRatios(coords)
            const startMs = order * SERIES_STAGGER_MS
            return (
              <g key={series.key} data-series={series.key}>
                {count > 1 && (
                  <polyline
                    points={coords.map(([px, py]) => `${px},${py}`).join(' ')}
                    pathLength={1}
                    className={cn('animate-chart-draw fill-none', series.strokeClass)}
                    style={{ animationDuration: `${DRAW_MS}ms`, animationDelay: `${startMs}ms` }}
                    strokeWidth={series.key === 'overallScore' ? 3 : 1.5}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                )}
                {points.map((point, index) => (
                  <circle
                    key={point.id}
                    cx={coords[index][0]}
                    cy={coords[index][1]}
                    r={series.key === 'overallScore' ? 4.5 : 3}
                    className={cn(
                      'animate-chart-pop origin-center transform-fill',
                      series.fillClass,
                    )}
                    style={{ animationDelay: `${startMs + ratios[index] * DRAW_MS}ms` }}
                  >
                    <title>{`${point.title} (${formatShortDate(point.createdAt)}): ${series.label} ${formatScore(point[series.key])}`}</title>
                  </circle>
                ))}
              </g>
            )
          })}
        </g>
      </svg>

      <div className="flex flex-wrap gap-2" aria-label="Chọn đường hiển thị">
        {SCORE_SERIES.map((series) => {
          const isVisible = !hidden.has(series.key)
          return (
            <button
              key={series.key}
              type="button"
              aria-pressed={isVisible}
              onClick={() => toggle(series.key)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ring-1 ring-border transition',
                isVisible ? 'text-content' : 'text-content-subtle opacity-60',
              )}
            >
              <span aria-hidden className={cn('size-2.5 rounded-full', series.swatchClass)} />
              {series.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
