import { formatCount, formatUsd, purposeLabel } from './labels'

import { Badge } from '@/components/ui'
import type { LlmUsageLog, LlmUsageUser } from '@/types/admin'
import { formatDateTime } from '@/utils/format'

interface LlmLogsTableProps {
  items: LlmUsageLog[]
  /** Bấm tên người dùng để lọc theo họ. */
  onSelectUser?: (user: LlmUsageUser) => void
}

export function LlmLogsTable({ items, onSelectUser }: LlmLogsTableProps) {
  return (
    <div className="overflow-x-auto rounded-card border border-border">
      <table className="w-full min-w-[64rem] text-left text-sm">
        <caption className="sr-only">Các lượt gọi LLM gần đây</caption>
        <thead className="bg-surface-sunken text-xs text-content-muted uppercase">
          <tr>
            <th scope="col" className="px-3 py-2 font-semibold">
              Thời gian
            </th>
            <th scope="col" className="px-3 py-2 font-semibold">
              Người dùng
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
              <td className="max-w-56 px-3 py-2">
                {log.user ? (
                  <UserCell user={log.user} onSelect={onSelectUser} />
                ) : (
                  <span className="text-content-muted">Không rõ</span>
                )}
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

function UserCell({
  user,
  onSelect,
}: {
  user: LlmUsageUser
  onSelect?: (user: LlmUsageUser) => void
}) {
  const name = user.fullName.trim() || user.email
  return (
    <div className="flex min-w-0 flex-col" title={`${name} (${user.email})`}>
      {onSelect ? (
        <button
          type="button"
          onClick={() => onSelect(user)}
          aria-label={`Lọc theo ${name}`}
          className="truncate rounded-sm text-left font-medium text-content hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          {name}
        </button>
      ) : (
        <span className="truncate font-medium">{name}</span>
      )}
      <span className="truncate text-xs text-content-muted">{user.email}</span>
    </div>
  )
}
