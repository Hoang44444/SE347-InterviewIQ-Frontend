import { useState } from 'react'

import { SystemQuestionFormDialog, SystemQuestionTable } from '@/components/admin/questionBank'
import { BankFilters, BankPagination } from '@/components/questionBank'
import {
  Button,
  DeleteConfirmDialog,
  EmptyState,
  PageHeader,
  Skeleton,
  Stack,
} from '@/components/ui'
import { useAdminSystemQuestions } from '@/hooks/useAdminSystemQuestions'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useToast } from '@/hooks/useToast'
import { hasActiveBankFilter } from '@/services/questionBankService'
import type { AdminSystemQuestion } from '@/types/systemQuestionBank'
import { cn } from '@/utils/cn'

type FormTarget = { mode: 'create' } | { mode: 'edit'; item: AdminSystemQuestion } | null

/** Quản trị ngân hàng câu hỏi chung: xem dạng bảng, lọc, thêm, sửa, xoá. */
export function AdminQuestionBankPage() {
  useDocumentTitle('Quản lý ngân hàng chung')
  const toast = useToast()
  const bank = useAdminSystemQuestions()
  const { page, items, filter, isLoading, loadError } = bank
  const [form, setForm] = useState<FormTarget>(null)
  const [pendingDelete, setPendingDelete] = useState<AdminSystemQuestion | null>(null)
  const [deleteError, setDeleteError] = useState('')

  const isFiltering = hasActiveBankFilter(filter) || bank.searchText.trim() !== ''
  const isRefreshing = isLoading && !!page

  async function create(payload: Parameters<typeof bank.create>[0]) {
    const result = await bank.create(payload)
    if (result?.ok) {
      toast.success('Đã thêm câu hỏi vào ngân hàng chung')
      setForm(null)
    }
    return result && !result.ok ? result.error : undefined
  }

  async function update(id: string, patch: Parameters<typeof bank.update>[1]) {
    const result = await bank.update(id, patch)
    if (result?.ok) {
      toast.success('Đã lưu thay đổi')
      setForm(null)
    }
    return result && !result.ok ? result.error : undefined
  }

  async function confirmDelete() {
    if (!pendingDelete) return false
    setDeleteError('')
    const result = await bank.remove(pendingDelete.id)
    if (result && !result.ok) {
      setDeleteError(result.error.message)
      // 404: câu đã mất sẵn, thử lại vô ích nên đóng hộp (danh sách đã được tải lại).
      if (result.error.isStale) setPendingDelete(null)
    }
    return result?.ok ?? false
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Ngân hàng câu hỏi chung"
        description="Bộ câu hỏi dùng chung cho mọi người dùng khi chuẩn bị phiên phỏng vấn."
        actions={<Button onClick={() => setForm({ mode: 'create' })}>Thêm câu hỏi</Button>}
      />

      <BankFilters
        idPrefix="admin-bank"
        filter={filter}
        searchText={bank.searchText}
        onDomainChange={bank.setDomain}
        onDifficultyChange={bank.setDifficulty}
        onSearchChange={bank.setSearchText}
        onClear={bank.clearFilter}
        canClear={isFiltering}
      />

      {loadError && (
        <Stack gap="sm">
          <p role="alert" className="rounded-card bg-warning-50 px-4 py-3 text-sm text-warning-700">
            Chưa tải được ngân hàng chung: {loadError}
          </p>
          <Button variant="secondary" className="self-start" onClick={bank.reload}>
            Tải lại
          </Button>
        </Stack>
      )}

      {!page ? (
        isLoading && (
          <div role="status" aria-label="Đang tải ngân hàng chung" className="flex flex-col gap-2">
            {[0, 1, 2, 3].map((row) => (
              <Skeleton key={row} className="h-12 w-full" />
            ))}
          </div>
        )
      ) : items.length === 0 && !loadError ? (
        isFiltering ? (
          <EmptyState
            title="Không có câu nào khớp bộ lọc"
            description="Thử đổi hoặc xoá bộ lọc."
            action={
              <Button variant="secondary" onClick={bank.clearFilter}>
                Xoá lọc
              </Button>
            }
          />
        ) : page.currentPage > 1 ? (
          <EmptyState
            title="Trang này không có câu hỏi"
            action={
              <Button variant="secondary" onClick={() => bank.changePage(page.currentPage - 1)}>
                Về trang trước
              </Button>
            }
          />
        ) : (
          <EmptyState
            title="Ngân hàng chung chưa có câu nào"
            description="Thêm câu hỏi đầu tiên để người dùng có thể chọn khi tạo phiên."
            action={<Button onClick={() => setForm({ mode: 'create' })}>Thêm câu hỏi</Button>}
          />
        )
      ) : (
        // Lớp ngoài nổi lên một lần khi danh sách về; lớp trong mờ đi khi đổi lọc hay đổi trang.
        <div className="animate-rise-in">
          <div aria-busy={isRefreshing} className={cn(isRefreshing && 'opacity-60 transition')}>
            <SystemQuestionTable
              items={items}
              disabled={bank.isSaving || isRefreshing}
              onEdit={(item) => setForm({ mode: 'edit', item })}
              onDelete={(item) => {
                setDeleteError('')
                setPendingDelete(item)
              }}
            />
          </div>
        </div>
      )}

      {page && (page.totalPages > 1 || page.hasPrevious || page.hasNext) && (
        <BankPagination
          page={page}
          disabled={isLoading || !!loadError || bank.isSaving}
          onChange={bank.changePage}
        />
      )}

      <SystemQuestionFormDialog
        open={form !== null}
        editing={form?.mode === 'edit' ? form.item : null}
        isSaving={bank.isSaving}
        onClose={() => setForm(null)}
        onCreate={create}
        onUpdate={update}
      />

      <DeleteConfirmDialog
        open={pendingDelete !== null}
        title="Xoá câu hỏi khỏi ngân hàng chung?"
        description={
          <>
            <p className="wrap-anywhere">
              <strong>{pendingDelete?.content}</strong>
            </p>
            <p>Câu này biến mất khỏi ngân hàng chung và không khôi phục được.</p>
            <p>Các phiên đã dùng câu này vẫn giữ nguyên câu hỏi của mình.</p>
          </>
        }
        confirmLabel="Xoá câu hỏi"
        error={deleteError}
        onConfirm={confirmDelete}
        onDeleted={() => {
          toast.success('Đã xoá câu hỏi khỏi ngân hàng chung')
          setPendingDelete(null)
        }}
        onClose={() => setPendingDelete(null)}
      />
    </div>
  )
}
