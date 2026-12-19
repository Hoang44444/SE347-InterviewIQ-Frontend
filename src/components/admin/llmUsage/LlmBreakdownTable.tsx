import { formatCount, formatUsd } from './labels'

import type { LlmUsageBreakdown } from '@/types/admin'

export interface LlmBreakdownTableProps {
  title: string
  keyHeader: string
  rows: LlmUsageBreakdown[]
  renderKey?: (key: string) => string
}

export function LlmBreakdownTable({ title, keyHeader, rows, renderKey }: LlmBreakdownTableProps) {
  return (
    <section className="flex min-w-0 flex-col gap-2">
      <h2 className="font-semibold text-content">{title}</h2>
      {rows.length === 0 ? (
        <p className="text-sm text-content-muted">Chưa có lượt gọi nào trong khoảng này.</p>
      ) : (
        <div className="overflow-x-auto rounded-card border border-border">
          <table className="w-full min-w-[30rem] text-left text-sm">
            <caption className="sr-only">{title}</caption>
            <thead className="bg-surface-sunken text-xs text-content-muted uppercase">
              <tr>
                <th scope="col" className="px-3 py-2 font-semibold">
                  {keyHeader}
                </th>
                <th scope="col" className="px-3 py-2 text-right font-semibold">
                  Lượt gọi
                </th>
                <th scope="col" className="px-3 py-2 text-right font-semibold">
                  Lỗi
                </th>
                <th scope="col" className="px-3 py-2 text-right font-semibold">
                  Token vào
                </th>
                <th scope="col" className="px-3 py-2 text-right font-semibold">
                  Token ra
                </th>
                <th scope="col" className="px-3 py-2 text-right font-semibold">
                  Chi phí ước tính
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((row) => (
                <tr key={row.key}>
                  <th scope="row" className="px-3 py-2 font-medium text-content">
                    {renderKey ? renderKey(row.key) : row.key}
                  </th>
                  <td className="px-3 py-2 text-right tabular-nums">{formatCount(row.calls)}</td>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {formatCount(row.failedCalls)}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {formatCount(row.inputTokens)}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {formatCount(row.outputTokens)}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {formatUsd(row.estimatedCostUsd)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
