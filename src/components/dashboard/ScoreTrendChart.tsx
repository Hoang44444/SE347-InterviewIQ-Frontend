import { useEffect, useId, useRef, useState } from 'react'

import { SCORE_SERIES, clampScore, formatShortDate, type ScoreKey } from './chartSeries'

import type { InterviewStatsSession } from '@/types/dashboard'
import { cn } from '@/utils/cn'
import { formatScore } from '@/utils/format'

// SVG vẽ đúng bằng bề rộng khung chứa (đo bằng ResizeObserver) nên chữ trục luôn đúng cỡ,
// không bị phóng to ở cột rộng hay co nhỏ trên điện thoại. 480 là cỡ dùng khi chưa đo được
// (lần render đầu, hoặc môi trường không có ResizeObserver như jsdom).
const DEFAULT_WIDTH = 480
const MIN_WIDTH = 280
/** Chiều cao theo bề rộng, kẹp lại để khung rất rộng không thành dải mỏng, khung hẹp không quá dẹt. */
const HEIGHT_RATIO = 0.4
const MIN_HEIGHT = 200
const MAX_HEIGHT = 300
const PAD = { top: 16, right: 20, bottom: 36, left: 36 } as const
/** Nhiều điểm hơn thì chỉ ghi ngày ở đầu, giữa và cuối để nhãn không đè nhau. */
const MAX_LABELED_POINTS = 8

export interface ScoreTrendChartProps {
  /** Cũ nhất trước, đúng thứ tự backend trả về. */
  points: InterviewStatsSession[]
  maxScore: number
  /**
   * light: nền trắng, bốn đường bốn màu. dark: đặt trong khối xanh đêm, điểm tổng trắng đặc,
   * ba tiêu chí trắng mờ và phân biệt bằng nét liền, nét đứt dài, nét chấm.
   */
  variant?: 'light' | 'dark'
}

/**
 * Biểu đồ đường điểm theo từng buổi. Trục x chia đều theo thứ tự buổi chứ không
 * theo thời gian thật: các buổi luyện tập cách nhau không đều, chia theo ngày thì
 * mấy buổi cùng tuần dồn cục lại một chỗ.
 */
export function ScoreTrendChart({ points, maxScore, variant = 'light' }: ScoreTrendChartProps) {
  const isDark = variant === 'dark'
  const titleId = useId()
  // useId trả về dạng ":r1:"; dấu hai chấm làm hỏng url(#...) của clip-path nên bỏ đi.
  const clipId = `${titleId.replaceAll(':', '')}-reveal`
  const frameRef = useRef<HTMLDivElement>(null)
  const [measured, setMeasured] = useState(DEFAULT_WIDTH)
  const WIDTH = Math.max(MIN_WIDTH, measured)
  const HEIGHT = Math.min(MAX_HEIGHT, Math.max(MIN_HEIGHT, Math.round(WIDTH * HEIGHT_RATIO)))
  const PLOT_W = WIDTH - PAD.left - PAD.right
  const PLOT_H = HEIGHT - PAD.top - PAD.bottom

  useEffect(() => {
    const frame = frameRef.current
    if (!frame) return
    const measure = () => {
      if (frame.clientWidth > 0) setMeasured(Math.round(frame.clientWidth))
    }
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(frame)
    return () => observer.disconnect()
  }, [])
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
    <div ref={frameRef} className="flex flex-col gap-3">
      <svg
        width={WIDTH}
        height={HEIGHT}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="block max-w-full"
        role="img"
        aria-labelledby={titleId}
      >
        <title id={titleId}>{`Xu hướng điểm của ${count} buổi gần nhất`}</title>
        <defs>
          {/* Khung cắt quét từ trái sang phải một lần khi biểu đồ hiện ra, để các đường vẽ dần. */}
          <clipPath id={clipId}>
            <rect
              x={0}
              y={0}
              width={WIDTH}
              height={HEIGHT}
              className="animate-wipe-in origin-left [transform-box:fill-box]"
            />
          </clipPath>
        </defs>

        {ticks.map((tick) => (
          <g key={tick}>
            <line
              x1={PAD.left}
              x2={WIDTH - PAD.right}
              y1={y(tick)}
              y2={y(tick)}
              className={isDark ? 'stroke-white/15' : 'stroke-border'}
              strokeDasharray={tick === 0 ? undefined : '4 4'}
            />
            <text
              x={PAD.left - 8}
              y={y(tick)}
              textAnchor="end"
              dominantBaseline="middle"
              className={cn(isDark ? 'fill-white/80' : 'fill-content-subtle', 'text-xs')}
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
              className={cn(isDark ? 'fill-white/80' : 'fill-content-subtle', 'text-xs')}
            >
              {formatShortDate(point.createdAt)}
            </text>
          ) : null,
        )}

        {SCORE_SERIES.filter((series) => !hidden.has(series.key)).map((series) => (
          <g key={series.key} data-series={series.key}>
            {count > 1 && (
              <polyline
                points={points
                  .map((point, index) => `${x(index)},${y(point[series.key])}`)
                  .join(' ')}
                clipPath={`url(#${clipId})`}
                className={cn('fill-none', isDark ? series.dark.strokeClass : series.strokeClass)}
                strokeDasharray={isDark ? series.dark.dash : undefined}
                strokeWidth={series.key === 'overallScore' ? 3 : 1.5}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            )}
            {points.map((point, index) => (
              <circle
                key={point.id}
                cx={x(index)}
                cy={y(point[series.key])}
                r={series.key === 'overallScore' ? 4.5 : 3}
                // Chấm bật ra đúng lúc đường vẽ tới nó.
                style={{
                  animationDelay: `${0.35 + (count > 1 ? (index / (count - 1)) * 1.1 : 0)}s`,
                }}
                className={cn(
                  'animate-pop-in origin-center [transform-box:fill-box]',
                  isDark ? series.dark.fillClass : series.fillClass,
                )}
              >
                <title>{`${point.title} (${formatShortDate(point.createdAt)}): ${series.label} ${formatScore(point[series.key])}`}</title>
              </circle>
            ))}
          </g>
        ))}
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
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ring-1 transition',
                isDark ? 'ring-white/30' : 'ring-border',
                isVisible
                  ? isDark
                    ? 'text-white'
                    : 'text-content'
                  : isDark
                    ? 'text-white/60 opacity-60'
                    : 'text-content-subtle opacity-60',
              )}
            >
              <span
                aria-hidden
                className={cn(
                  'size-2.5 rounded-full',
                  isDark ? series.dark.swatchClass : series.swatchClass,
                )}
              />
              {series.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
