import { useId } from 'react'

import { Button, Input, Segmented } from '@/components/ui'
import { STATUS_FILTER_OPTIONS } from '@/constants/history'
import type { InterviewHistoryFilter } from '@/types/history'
import { cn } from '@/utils/cn'

export interface HistoryFiltersProps {
  filter: InterviewHistoryFilter
  onChange: (next: InterviewHistoryFilter) => void
  onClear: () => void
  /** Lỗi khoảng ngày, hiện ngay dưới ô "Đến ngày". */
  rangeError?: string
  /** Đang lọc thì mới hiện nút xoá lọc, không treo một nút mờ chẳng làm được gì. */
  canClear?: boolean
}

/** Ô ngày bo tròn trên nền rãnh nhạt, cùng dáng với nhóm trạng thái bên cạnh. */
function dateClass(hasError: boolean) {
  return cn(
    'h-11 w-44 rounded-full bg-surface-sunken px-4 hover:bg-surface-muted focus:bg-surface',
    !hasError && 'border-transparent',
  )
}

/**
 * Thanh lọc của màn lịch sử: một nhóm chọn trạng thái và hai ô ngày trên cùng một hàng.
 *
 * Chỉ có đúng ba điều kiện vì backend chỉ nhận ba tham số đó. Không vẽ ô tìm theo từ
 * khoá hay lọc theo khoảng điểm: API chưa hỗ trợ, dựng ra sẽ thành ô chết.
 */
export function HistoryFilters({
  filter,
  onChange,
  onClear,
  rangeError,
  canClear = false,
}: HistoryFiltersProps) {
  const fromId = useId()
  const toId = useId()

  return (
    <div role="group" aria-label="Bộ lọc lịch sử" className="flex flex-wrap items-start gap-3">
      <Segmented
        legend="Trạng thái"
        value={filter.status}
        options={STATUS_FILTER_OPTIONS}
        onChange={(status) => onChange({ ...filter, status })}
      />

      <div className="flex flex-wrap items-start gap-3 lg:ml-auto">
        <div className="flex items-start gap-2">
          <label htmlFor={fromId} className="flex h-11 items-center text-sm text-content-muted">
            Từ ngày
          </label>
          <Input
            id={fromId}
            type="date"
            value={filter.fromDate}
            // Chặn ở trình duyệt luôn, đỡ phải sửa sau khi thấy lỗi.
            max={filter.toDate || undefined}
            className={dateClass(false)}
            onChange={(event) => onChange({ ...filter, fromDate: event.target.value })}
          />
        </div>
        <div className="flex items-start gap-2">
          <label htmlFor={toId} className="flex h-11 items-center text-sm text-content-muted">
            Đến ngày
          </label>
          <Input
            id={toId}
            type="date"
            value={filter.toDate}
            min={filter.fromDate || undefined}
            error={rangeError}
            className={dateClass(!!rangeError)}
            onChange={(event) => onChange({ ...filter, toDate: event.target.value })}
          />
        </div>
        {canClear && (
          <Button variant="ghost" onClick={onClear} className="h-11 rounded-full">
            Xoá lọc
          </Button>
        )}
      </div>
    </div>
  )
}
