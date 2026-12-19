import { formatCount, formatUsd } from './labels'

import { Card } from '@/components/ui'
import type { LlmUsageTotals } from '@/types/admin'

export function LlmStatCards({ totals }: { totals: LlmUsageTotals }) {
  const stats = [
    { label: 'Lượt gọi', value: formatCount(totals.calls) },
    { label: 'Lượt lỗi', value: formatCount(totals.failedCalls) },
    { label: 'Token vào', value: formatCount(totals.inputTokens) },
    { label: 'Token ra', value: formatCount(totals.outputTokens) },
    { label: 'Chi phí ước tính', value: formatUsd(totals.estimatedCostUsd) },
  ]
  return (
    <div className="flex flex-col gap-2">
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {stats.map((stat) => (
          <Card key={stat.label} padding="sm">
            <dt className="text-xs text-content-muted">{stat.label}</dt>
            <dd className="mt-1 text-2xl font-bold tracking-tight text-content tabular-nums">
              {stat.value}
            </dd>
          </Card>
        ))}
      </dl>
      <p className="text-xs text-content-muted">
        Chi phí là số ước tính theo bảng giá tĩnh, không phải hoá đơn thật của nhà cung cấp.
        {totals.unpricedCalls > 0 &&
          ` Có ${formatCount(totals.unpricedCalls)} lượt gọi chưa có giá nên chưa được tính vào chi phí.`}
      </p>
    </div>
  )
}
