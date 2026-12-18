import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  BankInvite,
  BankList,
  BankListSkeleton,
  BankPagination,
  BankReader,
  BankToolbar,
} from '@/components/questionBank'
import { Button, Modal, PageHeader, Stack } from '@/components/ui'
import { BANK_MAX_ITEMS } from '@/constants/questionBank'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useQuestionBank } from '@/hooks/useQuestionBank'
import { useToast } from '@/hooks/useToast'
import { ROUTES } from '@/routes/paths'
import { hasActiveBankFilter } from '@/services/questionBankService'
import type { BankItem } from '@/types/questionBank'

/** Trang quản lý ngân hàng câu hỏi: xem, lọc, tìm và xoá. Câu chỉ vào ngân hàng khi người dùng lưu. */
export function QuestionBankPage() {
  useDocumentTitle('Ngân hàng câu hỏi')
  const navigate = useNavigate()
  const toast = useToast()
  const bank = useQuestionBank()
  const { page, filter, items, isLoading, loadError, deletingId } = bank
  const [pendingDelete, setPendingDelete] = useState<BankItem | null>(null)
  const [deleteError, setDeleteError] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const isFiltering = hasActiveBankFilter(filter) || bank.searchText.trim() !== ''
  /** Chưa có câu nào, khác với "trang này rỗng" hay "lọc không ra gì". */
  const isEmptyBank = !isFiltering && items.length === 0 && !page?.hasNext && !page?.hasPrevious
  const isDeleting = deletingId !== null
  /** Chưa chọn, hoặc câu đã chọn không còn trong trang (đổi lọc, xoá), thì đọc câu đầu tiên. */
  const selected = items.find((item) => item.id === selectedId) ?? items[0]
  const selectedIndex = selected ? items.indexOf(selected) : -1

  /** Dưới lg khung đọc nằm trên danh sách, nên chọn xong phải đưa nó vào tầm mắt. */
  function select(item: BankItem) {
    setSelectedId(item.id)
    if (window.matchMedia?.('(min-width: 64rem)').matches === false) {
      document
        .getElementById('bank-reader')
        ?.scrollIntoView?.({ block: 'start', behavior: 'smooth' })
    }
  }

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

  return (
    <Stack gap="lg">
      <PageHeader
        className="animate-rise-in"
        title="Ngân hàng câu hỏi"
        description={`Các câu hỏi bạn đã lưu, xếp theo lĩnh vực và độ khó, mới nhất trước. Mỗi người lưu tối đa ${BANK_MAX_ITEMS} câu.`}
        actions={
          <Button variant="secondary" onClick={() => navigate(ROUTES.interviews)}>
            Phòng phỏng vấn
          </Button>
        }
      />

      {!(isEmptyBank && page) && (
        <div className="animate-rise-in stagger-1">
          <BankToolbar
            filter={filter}
            searchText={bank.searchText}
            onDomainChange={bank.setDomain}
            onDifficultyChange={bank.setDifficulty}
            onSearchChange={bank.setSearchText}
            onClear={bank.clearFilter}
            canClear={isFiltering}
          />
        </div>
      )}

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

      {isLoading ? (
        <BankListSkeleton />
      ) : (
        <>
          {!loadError && items.length === 0 && isEmptyBank && <BankInvite />}

          {!loadError && items.length === 0 && !isEmptyBank && (
            <div
              role="status"
              className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-y border-border-strong py-4"
            >
              <div>
                <h2 className="font-semibold text-content">
                  {isFiltering ? 'Không có câu nào khớp bộ lọc' : 'Trang này không có câu hỏi'}
                </h2>
                <p className="text-sm text-content-muted">
                  {isFiltering
                    ? 'Thử đổi từ khoá hoặc bỏ lọc lĩnh vực, độ khó.'
                    : 'Chọn trang trước để xem các câu khác.'}
                </p>
              </div>
              {isFiltering && (
                <Button variant="secondary" onClick={bank.clearFilter}>
                  Bỏ lọc để xem tất cả
                </Button>
              )}
            </div>
          )}

          {selected && (
            <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start lg:gap-12">
              <BankReader
                item={selected}
                position={selectedIndex + 1}
                total={items.length}
                isDeleting={deletingId === selected.id}
                isDeleteDisabled={isDeleting}
                onDelete={askDelete}
              />
              <Stack gap="md">
                <BankList items={items} selectedId={selected.id} onSelect={select} />
                {page && (page.totalPages > 1 || page.hasPrevious || page.hasNext) && (
                  <BankPagination
                    page={page}
                    disabled={isLoading || !!loadError || isDeleting}
                    onChange={bank.changePage}
                  />
                )}
              </Stack>
            </div>
          )}
        </>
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
    </Stack>
  )
}
