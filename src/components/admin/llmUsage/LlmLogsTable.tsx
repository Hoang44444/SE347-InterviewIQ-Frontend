import { formatCount, formatUsd, purposeLabel } from './labels'

import { Badge } from '@/components/ui'
import type { LlmUsageLog } from '@/types/admin'
import { formatDateTime } from '@/utils/format'

export function LlmLogsTable({ items }: { items: LlmUsageLog[] }) {
  return (
    <div className="overflow-x-auto rounded-card border border-border">
      <table className="w-full min-w-[52rem] text-left text-sm">
        <caption className="sr-only">Các lượt gọi LLM gần đây</caption>
        <thead className="bg-surface-sunken text-xs text-content-muted uppercase">
          <tr>
            <th scope="col" className="px-3 py-2 font-semibold">
              Thời gian
            </th>
            <th scope="col" className="px-3 py-2 font-semibold">
              Mục đích
            </th>
            <th scope="col" className="px-3 py-2 font-semibold">
              Model
            </th>
            <th scope="col" className="px-3 py-2 text-right font-semibold">
              Token vào
            </th>
            <th scope="col" className="px-3 py-2 text-right font-semibold">
              Token ra
            </th>
            <th scope="col" className="px-3 py-2 text-right font-semibold">
              Độ trễ
            </th>
            <th scope="col" className="px-3 py-2 font-semibold">
              Kết quả
            </th>
            <th scope="col" className="px-3 py-2 text-right font-semibold">
              Chi phí ước tính
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {items.map((log) => (
            <tr key={log.id}>
              <td className="px-3 py-2 whitespace-nowrap text-content-muted">
                {formatDateTime(log.createdAt)}
              </td>
              <td className="px-3 py-2">{purposeLabel(log.purpose)}</td>
              <td className="px-3 py-2">
                {log.provider && log.model ? `${log.provider}/${log.model}` : '—'}
              </td>
              <td className="px-3 py-2 text-right tabular-nums">{formatCount(log.inputTokens)}</td>
              <td className="px-3 py-2 text-right tabular-nums">{formatCount(log.outputTokens)}</td>
              <td className="px-3 py-2 text-right whitespace-nowrap tabular-nums">
                {formatCount(log.latencyMs)} ms
              </td>
              <td className="px-3 py-2">
                <Badge tone={log.success ? 'success' : 'danger'}>
                  {log.success ? 'Thành công' : 'Lỗi'}
                </Badge>
              </td>
              <td className="px-3 py-2 text-right tabular-nums">
                {formatUsd(log.estimatedCostUsd)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
