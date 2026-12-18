import { useEffect, useState } from 'react'

import {
  BankInvite,
  BankList,
  BankListSkeleton,
  BankNoMatch,
  BankPagination,
  BankReader,
  BankFilterPills,
  BankSearch,
} from '@/components/questionBank'
import { Button, Modal, PageHeader, Stack } from '@/components/ui'
import { BANK_MAX_ITEMS } from '@/constants/questionBank'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useQuestionBank } from '@/hooks/useQuestionBank'
import { useToast } from '@/hooks/useToast'
import { hasActiveBankFilter } from '@/services/questionBankService'
import type { BankItem } from '@/types/questionBank'
import { cn } from '@/utils/cn'

/** Trang quản lý ngân hàng câu hỏi: xem, lọc, tìm và xoá. Câu chỉ vào ngân hàng khi người dùng lưu. */
export function QuestionBankPage() {
  useDocumentTitle('Ngân hàng câu hỏi')
  const toast = useToast()
  const bank = useQuestionBank()
  const { page, pageFilter, filter, items, isLoading, loadError, deletingId } = bank
  const [pendingDelete, setPendingDelete] = useState<BankItem | null>(null)
  const [deleteError, setDeleteError] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [direction, setDirection] = useState<'next' | 'prev'>('next')

  const isFiltering = hasActiveBankFilter(filter) || bank.searchText.trim() !== ''
  /** Theo bộ lọc của kết quả đang hiện, không theo lựa chọn vừa bấm mà kết quả chưa về. */
  const isPageFiltered = hasActiveBankFilter(pageFilter)
  /** Chưa có câu nào, khác với "trang này rỗng" hay "lọc không ra gì". */
  const isEmptyBank = !isPageFiltered && items.length === 0 && !page?.hasNext && !page?.hasPrevious
  const isDeleting = deletingId !== null
  const isRefreshing = isLoading && page !== null
  /** Mờ dần có trễ: tải nhanh thì không thấy chớp, tải chậm mới thấy kết quả cũ lùi lại. */
  const refreshingClass = cn(
    'transition-opacity duration-200',
    isRefreshing && 'pointer-events-none opacity-50 delay-150',
  )
  /** Chưa chọn, hoặc câu đã chọn không còn trong trang (đổi lọc, xoá), thì đọc câu đầu tiên. */
  const selected = items.find((item) => item.id === selectedId) ?? items[0]
  const selectedIndex = selected ? items.indexOf(selected) : -1

  /** Chọn một câu theo vị trí; hướng trượt theo việc đi tới hay đi lui trong danh sách. */
  function goTo(index: number) {
    const target = items[index]
    if (!target || target.id === selected?.id) return
    setDirection(index > selectedIndex ? 'next' : 'prev')
    setSelectedId(target.id)
  }

  function select(item: BankItem) {
    goTo(items.indexOf(item))
    // Dưới lg khung đọc nằm trên danh sách, nên chọn xong phải đưa nó vào tầm mắt.
    if (window.matchMedia?.('(min-width: 64rem)').matches === false) {
      document
        .getElementById('bank-reader')
        ?.scrollIntoView?.({ block: 'start', behavior: 'smooth' })
    }
  }

  function step(delta: 1 | -1) {
    goTo(Math.min(items.length - 1, Math.max(0, selectedIndex + delta)))
  }

  /** Mũi tên và j/k chuyển câu, trừ khi đang gõ, đang ở một ô chọn hoặc có hộp thoại mở. */
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return
      if (pendingDelete) return
      const target = event.target
      if (target instanceof Element && target.closest('input, textarea, select, [role="dialog"]')) {
        return
      }
      const delta = ['ArrowDown', 'ArrowRight', 'j'].includes(event.key)
        ? 1
        : ['ArrowUp', 'ArrowLeft', 'k'].includes(event.key)
          ? -1
          : 0
      if (delta === 0) return
      event.preventDefault()
      step(delta)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  function askDelete(item: BankItem) {
    setDeleteError('')
    setPendingDelete(item)
  }

  async function confirmDelete() {
    if (!pendingDelete) return
    const result = await bank.remove(pendingDelete)
    if (!result) return
    if (result.ok) {
      toast.success('Đã xoá khỏi ngân hàng', pendingDelete.content)
      setPendingDelete(null)
    } else {
      setDeleteError(result.error.message)
    }
  }

  const pills = (
    <BankFilterPills
      filter={filter}
      onDomainChange={bank.setDomain}
      onDifficultyChange={bank.setDifficulty}
    />
  )

  return (
    <div className="flex flex-col gap-4 lg:h-[calc(100dvh-var(--bank-chrome))] lg:min-h-[28rem]">
      <PageHeader
        className="animate-rise-in"
        title="Ngân hàng câu hỏi"
        description={`Các câu hỏi bạn đã lưu để dùng lại. Mỗi người lưu tối đa ${BANK_MAX_ITEMS} câu.`}
        actions={
          // Ẩn khi ngân hàng còn trống: chưa có gì để tìm hay lọc.
          !(isEmptyBank && page) && (
            <BankSearch
              searchText={bank.searchText}
              onSearchChange={bank.setSearchText}
              onClear={bank.clearFilter}
              canClear={isFiltering}
            />
          )
        }
      />

      {loadError && (
        <Stack gap="sm">
          <p role="alert" className="rounded-card bg-warning-50 px-4 py-3 text-sm text-warning-700">
            Chưa tải được ngân hàng: {loadError}
          </p>
          <Button variant="secondary" className="self-start" onClick={bank.reload}>
            Tải lại
          </Button>
        </Stack>
      )}

      {/* Skeleton chỉ cho lần tải đầu. Đổi lọc hay đổi trang thì giữ nguyên bố cục, kết quả cũ mờ
          đi trong lúc chờ, để hàng lọc vừa bấm không biến mất rồi nhảy sang chỗ khác. */}
      {!page ? (
        isLoading && <BankListSkeleton />
      ) : isEmptyBank && !loadError ? (
        <BankInvite />
      ) : (
        <div
          aria-busy={isRefreshing}
          className="grid min-h-0 flex-1 gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12"
        >
          <div className={cn('flex min-h-0 flex-col', refreshingClass)}>
            {selected ? (
              <BankReader
                item={selected}
                position={selectedIndex + 1}
                total={items.length}
                direction={direction}
                isDeleting={deletingId === selected.id}
                isDeleteDisabled={isDeleting}
                onDelete={askDelete}
                onStep={step}
              />
            ) : (
              <BankNoMatch
                filter={pageFilter}
                isFiltering={isPageFiltered}
                onClearDomain={() => bank.setDomain('')}
                onClearDifficulty={() => bank.setDifficulty('')}
                onClearSearch={bank.clearSearch}
                onClearAll={bank.clearFilter}
                onPreviousPage={
                  page.hasPrevious ? () => bank.changePage(page.currentPage - 1) : undefined
                }
              />
            )}
          </div>
          <div className="flex min-h-0 flex-col gap-3">
            <div className="animate-rise-in stagger-1">{pills}</div>
            {selected ? (
              <div className={cn('flex min-h-0 flex-1 flex-col', refreshingClass)}>
                <BankList items={items} selectedId={selected.id} onSelect={select} />
              </div>
            ) : (
              <p className="px-4 pt-2 text-sm text-content-subtle max-lg:hidden">
                Danh sách trống với bộ lọc này.
              </p>
            )}
            {(page.totalPages > 1 || page.hasPrevious || page.hasNext) && (
              <BankPagination
                page={page}
                disabled={isLoading || !!loadError || isDeleting}
                onChange={bank.changePage}
              />
            )}
          </div>
        </div>
      )}

      <Modal
        open={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        title="Xoá câu hỏi khỏi ngân hàng?"
        size="sm"
        dismissible={!isDeleting}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setPendingDelete(null)}
              disabled={isDeleting}
            >
              Huỷ
            </Button>
            <Button variant="danger" onClick={() => void confirmDelete()} isLoading={isDeleting}>
              Xoá câu hỏi
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-3 text-sm text-content-muted">
          <p className="wrap-anywhere font-medium text-content">{pendingDelete?.content}</p>
          <p>Câu này bị xoá khỏi ngân hàng và không khôi phục được.</p>
          <p>Các phiên đã dùng câu này vẫn giữ nguyên câu hỏi của mình.</p>
          {deleteError && (
            <p role="alert" className="rounded-control bg-danger-50 px-3 py-2 text-danger-700">
              {deleteError}
            </p>
          )}
        </div>
      </Modal>
    </div>
  )
}
