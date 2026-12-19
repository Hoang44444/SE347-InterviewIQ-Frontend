import { useState } from 'react'

import { formatCount } from './labels'

import { Segmented } from '@/components/ui'
import { useInView } from '@/hooks/useInView'
import type { LlmUsageDaily } from '@/types/admin'
import { cn } from '@/utils/cn'

type Metric = 'calls' | 'tokens'

const OPTIONS = [
  { value: 'calls' as const, label: 'Lượt gọi' },
  { value: 'tokens' as const, label: 'Token' },
]

/** Cột cuối bắt đầu mọc sau chừng này: cả dải chạy lần lượt từ trái sang, như nét vẽ bên Tổng quan. */
const STAGGER_SPAN_MS = 600

function valueOf(day: LlmUsageDaily, metric: Metric): number {
  return metric === 'calls' ? day.calls : day.inputTokens + day.outputTokens
}

/** Cột theo ngày, vẽ bằng div. Mỗi cột có title và nhãn đọc được cho trình đọc màn hình. */
export function LlmDailyChart({ daily }: { daily: LlmUsageDaily[] }) {
  const [metric, setMetric] = useState<Metric>('calls')
  // Cột chỉ mọc khi biểu đồ lọt vào màn hình, như các biểu đồ bên Tổng quan. Theo dõi thẻ section
  // (không bao giờ gắn lại) chứ không theo dõi dải cột có key: dải cột bị thay khi đổi số liệu,
  // observer sẽ bám vào thẻ đã gỡ và cột đứng yên ở 0 mãi.
  const { ref, inView } = useInView<HTMLElement>()
  const max = Math.max(1, ...daily.map((day) => valueOf(day, metric)))
  const unit = metric === 'calls' ? 'lượt gọi' : 'token'

  return (
    <section ref={ref} aria-labelledby="llm-daily-title" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="llm-daily-title" className="font-semibold text-content">
          Theo ngày (UTC)
        </h2>
        <Segmented
          legend="Số liệu của biểu đồ"
          value={metric}
          options={OPTIONS}
          onChange={(next) => next && setMetric(next)}
        />
      </div>
      {/* Đổi số liệu, khoảng ngày hay người dùng thì gắn lại dải cột để biểu đồ vẽ lại từ đầu. */}
      <div
        key={`${metric}-${daily.map((day) => `${day.day}:${valueOf(day, metric)}`).join()}`}
        role="img"
        aria-label={`Biểu đồ ${unit} mỗi ngày, ${daily.length} ngày`}
        className={cn(
          'flex h-40 items-end gap-0.5 rounded-card border border-border p-3',
          !inView && 'animations-paused',
        )}
      >
        {daily.map((day, index) => {
          const value = valueOf(day, metric)
          return (
            <div
              key={day.day}
              title={`${day.day}: ${formatCount(value)} ${unit}`}
              className="flex h-full min-w-0 flex-1 items-end"
            >
              <div
                data-testid="daily-bar"
                className="w-full origin-bottom animate-chart-rise rounded-t-sm bg-brand-600"
                style={{
                  height: value === 0 ? '2px' : `${Math.max(3, (value / max) * 100)}%`,
                  animationDelay: `${Math.round((index / Math.max(1, daily.length - 1)) * STAGGER_SPAN_MS)}ms`,
                }}
              />
            </div>
          )
        })}
      </div>
      {daily.length > 0 && (
        <p className="flex justify-between text-xs text-content-muted">
          <span>{daily[0].day}</span>
          <span>{daily[daily.length - 1].day}</span>
        </p>
      )}
    </section>
  )
}
