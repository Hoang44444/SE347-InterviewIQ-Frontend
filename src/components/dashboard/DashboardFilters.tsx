import { Button, Input } from '@/components/ui'
import type { DashboardDateRange } from '@/types/dashboard'

export interface DashboardFiltersProps {
  range: DashboardDateRange
  onChange: (next: DashboardDateRange) => void
  onClear: () => void
  /** Lỗi khoảng ngày, hiện ngay dưới ô "Đến ngày". */
  rangeError?: string
  /** Đang có lọc: mở nút xoá lọc. */
  isFiltered?: boolean
}

/**
 * Khoảng ngày cho số liệu của dashboard, một hàng gọn nằm cạnh tiêu đề thay vì một thẻ riêng.
 *
 * Chỉ có hai ô ngày vì GET /interviews/stats chỉ nhận fromDate/toDate. Không
 * vẽ thêm ô lọc trạng thái như màn lịch sử: thống kê chỉ tính buổi đã chấm xong,
 * nên lọc trạng thái ở đây sẽ là ô chết.
 *
 * Hàng này canh theo đáy (items-end) để nút xoá lọc thẳng với hai ô nhập; dòng nhắc phạm
 * vi nằm ở DashboardFilterNote để không đẩy cao hàng này khi đang lọc.
 */
export function DashboardFilters({
  range,
  onChange,
  onClear,
  rangeError,
  isFiltered = false,
}: DashboardFiltersProps) {
  return (
    <div className="flex flex-wrap items-start gap-x-3 gap-y-2">
      <div className="w-[calc(50%-0.375rem)] sm:w-36">
        <Input
          type="date"
          label="Từ ngày"
          value={range.fromDate}
          // Chặn ở trình duyệt luôn, đỡ phải sửa sau khi thấy lỗi.
          max={range.toDate || undefined}
          onChange={(event) => onChange({ ...range, fromDate: event.target.value })}
        />
      </div>
      <div className="w-[calc(50%-0.375rem)] sm:w-36">
        <Input
          type="date"
          label="Đến ngày"
          value={range.toDate}
          min={range.fromDate || undefined}
          error={rangeError}
          onChange={(event) => onChange({ ...range, toDate: event.target.value })}
        />
      </div>
      {/* Đệm trên cho thẳng hàng với ô nhập, vì hai ô kia có nhãn ở trên. */}
      <div className="sm:pt-6">
        <Button variant="ghost" onClick={onClear} disabled={!isFiltered}>
          Xoá lọc
        </Button>
      </div>
    </div>
  )
}

/** Nhắc phạm vi của khoảng ngày; chỉ hiện khi đang lọc. */
export function DashboardFilterNote() {
  return (
    <p className="text-sm text-content-muted">
      Khoảng ngày chỉ áp dụng cho số liệu và hai biểu đồ. Nhận xét của AI luôn dựa trên toàn bộ lịch
      sử.
    </p>
  )
}
