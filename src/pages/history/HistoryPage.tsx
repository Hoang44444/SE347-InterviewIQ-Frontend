import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  HISTORY_COLUMNS,
  HistoryFilters,
  HistoryListSkeleton,
  HistoryNoMatch,
  HistoryRow,
  ProgressMap,
} from '@/components/history'
import { deltaById, groupByMonth } from '@/components/history/historyStats'
import {
  DeleteInterviewDialog,
  type DeleteInterviewTarget,
} from '@/components/interview/DeleteInterviewDialog'
import { Button, EmptyState, PageHeader, Stack } from '@/components/ui'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useInterviewHistory } from '@/hooks/useInterviewHistory'
import { ROUTES } from '@/routes/paths'
import { hasActiveFilter } from '@/services/interviewHistoryService'
import { cn } from '@/utils/cn'
import { RANGE_REVERSED_MESSAGE, isRangeReversed } from '@/utils/dateRange'

export function HistoryPage() {
  useDocumentTitle('Lịch sử phỏng vấn')
  const navigate = useNavigate()
  const history = useInterviewHistory()
  const { page, pageFilter, filter, items, isLoading, loadError } = history
  const [pendingDelete, setPendingDelete] = useState<DeleteInterviewTarget | null>(null)

  const rangeError = isRangeReversed(filter.fromDate, filter.toDate) ? RANGE_REVERSED_MESSAGE : ''
  const isFiltering = hasActiveFilter(filter)
  /** Theo bộ lọc của kết quả đang hiện, không theo lựa chọn vừa bấm mà kết quả chưa về. */
  const isPageFiltered = hasActiveFilter(pageFilter)
  /** Tài khoản chưa có buổi nào, khác với "trang này rỗng" hay "lọc không ra gì". */
  const isEmptyAccount =
    !isPageFiltered && items.length === 0 && !page?.hasNext && !page?.hasPrevious
  const isRefreshing = isLoading && page !== null
  /** Mờ dần có trễ: tải nhanh thì không thấy chớp, tải chậm mới thấy kết quả cũ lùi lại. */
  const refreshingClass = cn(
    'transition-opacity duration-200',
    isRefreshing && 'pointer-events-none opacity-50 delay-150',
  )

  const [selectedId, setSelectedId] = useState<string | null>(null)
  const groups = groupByMonth(items)
  const deltas = deltaById(items)

  /** Chọn một chấm trên bản đồ thì bảng cuộn tới dòng của buổi đó. */
  function selectRow(id: string) {
    setSelectedId(id)
    document
      .getElementById(`history-row-${id}`)
      ?.scrollIntoView?.({ block: 'center', behavior: 'smooth' })
  }

  return (
    <Stack gap="lg">
      <PageHeader
        title="Lịch sử phỏng vấn"
        description="Toàn bộ buổi luyện tập của bạn, mới nhất trước."
        actions={
          <Button variant="secondary" onClick={() => navigate(ROUTES.interviews)}>
            Phòng phỏng vấn
          </Button>
        }
      />

      {/* Bộ lọc đứng trên bản đồ: nó áp cho cả bản đồ lẫn bảng, và đổi lọc ra ít hay không có kết
          quả thì phần dưới co lại chứ hàng lọc vừa bấm không bị đẩy đi chỗ khác. */}
      <HistoryFilters
        filter={filter}
        onChange={history.applyFilter}
        onClear={history.clearFilter}
        rangeError={rangeError}
        canClear={isFiltering}
      />

      {/* Khoảng ngày đảo chiều đã hiện ngay dưới ô nhập, không nhắc lại ở đây. */}
      {loadError && !rangeError && (
        <Stack gap="sm">
          <p role="alert" className="rounded-card bg-warning-50 px-4 py-3 text-sm text-warning-700">
            Chưa tải được lịch sử: {loadError}
          </p>
          <Button variant="secondary" className="self-start" onClick={history.reload}>
            Tải lại
          </Button>
        </Stack>
      )}

      {/* Skeleton chỉ cho lần tải đầu. Đổi lọc, đổi trang hay xoá thì giữ nguyên bố cục, kết quả cũ
          mờ đi trong lúc chờ, rồi mới thay bằng kết quả mới. */}
      {!page ? (
        isLoading && <HistoryListSkeleton />
      ) : items.length === 0 ? (
        loadError ? null : isEmptyAccount ? (
          <EmptyState
            title="Chưa có buổi phỏng vấn nào"
            description="Hoàn thành buổi luyện tập đầu tiên để thấy kết quả ở đây."
            action={<Button onClick={() => navigate(ROUTES.interviews)}>Tạo buổi phỏng vấn</Button>}
          />
        ) : (
          <div aria-busy={isRefreshing} className={refreshingClass}>
            <HistoryNoMatch
              filter={pageFilter}
              isFiltering={isPageFiltered}
              onClearStatus={() => history.applyFilter({ ...filter, status: '' })}
              onClearFromDate={() => history.applyFilter({ ...filter, fromDate: '' })}
              onClearToDate={() => history.applyFilter({ ...filter, toDate: '' })}
              onClearAll={history.clearFilter}
              onPreviousPage={
                page.hasPrevious ? () => history.changePage(page.currentPage - 1) : undefined
              }
            />
          </div>
        )
      ) : (
        <div aria-busy={isRefreshing} className={cn('flex flex-col gap-6', refreshingClass)}>
          <ProgressMap
            items={items}
            isPaged={page.totalPages > 1 || page.hasPrevious || page.hasNext}
            selectedId={selectedId}
            onSelect={selectRow}
          />
          <table className="w-full table-fixed border-collapse text-left max-md:block">
            <colgroup className="max-md:hidden">
              {HISTORY_COLUMNS.map((width, index) => (
                <col key={index} className={width} />
              ))}
            </colgroup>
            <thead className="max-md:sr-only">
              <tr className="border-b border-border-strong text-sm text-content-muted">
                <th scope="col" className="px-4 py-3 font-medium">
                  Ngày
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Buổi phỏng vấn
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Điểm
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Trạng thái
                </th>
                <th scope="col" className="px-4 py-3">
                  <span className="sr-only">Hành động</span>
                </th>
              </tr>
            </thead>
            {groups.map((group) => (
              <tbody key={group.key} className="max-md:block">
                <tr className="max-md:block">
                  <th
                    scope="colgroup"
                    colSpan={5}
                    className="px-4 pt-8 pb-3 text-left max-md:block max-md:px-2"
                  >
                    <h2 className="flex items-center gap-3 text-xl font-bold tracking-tight text-content">
                      {group.label}
                      <span className="rounded-full bg-surface-sunken px-3 py-0.5 text-sm font-semibold tracking-normal text-content-muted tabular-nums">
                        {group.items.length} buổi
                      </span>
                    </h2>
                  </th>
                </tr>
                {group.items.map((item) => (
                  <HistoryRow
                    key={item.id}
                    item={item}
                    delta={deltas.get(item.id)}
                    isSelected={item.id === selectedId}
                    onDelete={setPendingDelete}
                  />
                ))}
              </tbody>
            ))}
          </table>
        </div>
      )}

      {page && (
        <nav
          aria-label="Phân trang lịch sử phỏng vấn"
          className="flex flex-wrap items-center justify-between gap-3"
        >
          <p className="text-sm text-content-muted">
            Trang {page.currentPage} / {Math.max(1, page.totalPages)}
          </p>
          <Stack direction="row" gap="sm">
            <Button
              variant="secondary"
              disabled={!page.hasPrevious || isLoading || !!loadError}
              onClick={() => history.changePage(page.currentPage - 1)}
            >
              Trang trước
            </Button>
            <Button
              variant="secondary"
              disabled={!page.hasNext || isLoading || !!loadError}
              onClick={() => history.changePage(page.currentPage + 1)}
            >
              Trang sau
            </Button>
          </Stack>
        </nav>
      )}

      <DeleteInterviewDialog
        target={pendingDelete}
        onClose={() => setPendingDelete(null)}
        onSettled={history.refreshAfterDelete}
      />
    </Stack>
  )
}
