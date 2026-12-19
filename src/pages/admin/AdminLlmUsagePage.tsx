import { useState } from 'react'

import { AdminPagination } from '@/components/admin/AdminPagination'
import { LlmBreakdownTable } from '@/components/admin/llmUsage/LlmBreakdownTable'
import { LlmDailyChart } from '@/components/admin/llmUsage/LlmDailyChart'
import { LlmLogsTable } from '@/components/admin/llmUsage/LlmLogsTable'
import { LlmUserPicker } from '@/components/admin/llmUsage/LlmUserPicker'
import { LlmStatCards } from '@/components/admin/llmUsage/LlmStatCards'
import { PURPOSE_OPTIONS, purposeLabel } from '@/components/admin/llmUsage/labels'
import { Button, EmptyState, PageHeader, Segmented, Select, Skeleton } from '@/components/ui'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { LLM_USAGE_RANGES, useLlmUsageLogs, useLlmUsageSummary } from '@/hooks/useLlmUsage'
import { hasActiveLlmLogFilter } from '@/services/adminService'
import type { LlmUsageLogFilter, LlmUsageUser } from '@/types/admin'
import { cn } from '@/utils/cn'

const RANGE_OPTIONS = LLM_USAGE_RANGES.map((days) => ({
  value: String(days),
  label: `${days} ngày`,
}))

const SUCCESS_OPTIONS = [
  { value: '', label: 'Mọi kết quả' },
  { value: 'true', label: 'Thành công' },
  { value: 'false', label: 'Lỗi' },
]

function ErrorBox({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex flex-col gap-2">
      <p role="alert" className="rounded-card bg-warning-50 px-4 py-3 text-sm text-warning-700">
        {message}
      </p>
      <Button variant="secondary" className="self-start" onClick={onRetry}>
        Tải lại
      </Button>
    </div>
  )
}

/** Quản trị: theo dõi token và chi phí ước tính của các lượt gọi LLM. */
export function AdminLlmUsagePage() {
  useDocumentTitle('Chi phí LLM')
  const [selectedUser, setSelectedUser] = useState<LlmUsageUser | null>(null)
  const usage = useLlmUsageSummary(30, selectedUser?.id ?? '')
  const logs = useLlmUsageLogs()
  const { summary } = usage
  const logsFiltered = hasActiveLlmLogFilter(logs.filter)

  function chooseUser(user: LlmUsageUser | null) {
    setSelectedUser(user)
    logs.applyFilter({ ...logs.filter, userId: user?.id ?? '' })
  }

  const logsRefreshing = logs.isLoading && logs.page !== null

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        className="animate-rise-in"
        title="Chi phí LLM"
        description="Token và chi phí ước tính của các lượt gọi mô hình AI."
        actions={
          <Segmented
            legend="Khoảng thời gian"
            value={String(usage.days)}
            options={RANGE_OPTIONS}
            onChange={(value) => value && usage.setDays(Number(value))}
          />
        }
      />

      <LlmUserPicker
        selected={selectedUser}
        onSelect={chooseUser}
        onClear={() => chooseUser(null)}
      />

      {usage.error && (
        <ErrorBox message={`Chưa tải được số liệu: ${usage.error}`} onRetry={usage.reload} />
      )}

      {!summary ? (
        usage.isLoading && (
          // Giữ chỗ cả ô số liệu lẫn biểu đồ, gần đúng cỡ thật: thiếu khung biểu đồ thì lúc số liệu
          // về, mục "Lượt gọi gần đây" bên dưới bị đẩy xuống vài trăm px, nhìn giật.
          <div className="flex flex-col gap-6" role="status" aria-label="Đang tải số liệu">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
              {Array.from({ length: 5 }, (_, index) => (
                <Skeleton key={index} className="h-20" />
              ))}
            </div>
            <div className="flex flex-col gap-3">
              <Skeleton className="h-8 w-40" />
              <Skeleton className="h-40 w-full" />
              <Skeleton className="h-4 w-full" />
            </div>
          </div>
        )
      ) : (
        // Lớp ngoài nổi lên một lần khi số liệu về; lớp trong mờ đi khi đổi khoảng ngày. Tách hai lớp
        // vì rise-in giữ opacity 1 sau khi chạy, đặt chung sẽ đè mất hiệu ứng mờ.
        <div className="animate-rise-in">
          <div
            aria-busy={usage.isLoading}
            className={cn(
              'flex flex-col gap-6 transition-opacity duration-200',
              usage.isLoading && 'opacity-50',
            )}
          >
            <LlmStatCards totals={summary.totals} />
            <LlmDailyChart daily={summary.daily} />
            <div className="grid gap-6 xl:grid-cols-2">
              <LlmBreakdownTable
                title="Theo mục đích"
                keyHeader="Mục đích"
                rows={summary.byPurpose}
                renderKey={purposeLabel}
              />
              <LlmBreakdownTable
                title="Theo nhà cung cấp / model"
                keyHeader="Model"
                rows={summary.byModel}
              />
            </div>
          </div>
        </div>
      )}

      <section aria-labelledby="llm-logs-title" className="flex flex-col gap-3">
        <h2 id="llm-logs-title" className="font-semibold text-content">
          Lượt gọi gần đây
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[14rem_14rem]">
          <Select
            label="Mục đích"
            options={PURPOSE_OPTIONS}
            value={logs.filter.purpose}
            onChange={(event) => logs.applyFilter({ ...logs.filter, purpose: event.target.value })}
          />
          <Select
            label="Kết quả"
            options={SUCCESS_OPTIONS}
            value={logs.filter.success}
            onChange={(event) =>
              logs.applyFilter({
                ...logs.filter,
                success: event.target.value as LlmUsageLogFilter['success'],
              })
            }
          />
        </div>

        {logs.error && (
          <ErrorBox message={`Chưa tải được lượt gọi: ${logs.error}`} onRetry={logs.reload} />
        )}

        {!logs.page ? (
          logs.isLoading && <Skeleton className="h-40 w-full" />
        ) : logs.items.length === 0 ? (
          <EmptyState
            title={logsFiltered ? 'Không có lượt gọi nào khớp' : 'Chưa có lượt gọi nào'}
            description={logsFiltered ? 'Thử đổi hoặc bỏ bộ lọc.' : undefined}
          />
        ) : (
          <div
            aria-busy={logsRefreshing}
            className={cn(
              'flex flex-col gap-4 transition-opacity duration-200',
              logsRefreshing && 'pointer-events-none opacity-50',
            )}
          >
            <LlmLogsTable items={logs.items} onSelectUser={chooseUser} />
            {(logs.page.totalPages > 1 || logs.page.hasPrevious || logs.page.hasNext) && (
              <AdminPagination
                page={logs.page}
                label="Phân trang lượt gọi LLM"
                disabled={logs.isLoading || !!logs.error}
                onChange={logs.changePage}
              />
            )}
          </div>
        )}
      </section>
    </div>
  )
}
