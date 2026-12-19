import { Button, Stack } from '@/components/ui'
import type { PageResult } from '@/types/api'

export interface AdminPaginationProps {
  page: PageResult<unknown>
  disabled: boolean
  label: string
  onChange: (pageNumber: number) => void
}

export function AdminPagination({ page, disabled, label, onChange }: AdminPaginationProps) {
  return (
    <nav aria-label={label} className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-content-muted">
        Trang {page.currentPage} / {Math.max(1, page.totalPages)}
      </p>
      <Stack direction="row" gap="sm">
        <Button
          variant="secondary"
          disabled={!page.hasPrevious || disabled}
          onClick={() => onChange(page.currentPage - 1)}
        >
          Trang trước
        </Button>
        <Button
          variant="secondary"
          disabled={!page.hasNext || disabled}
          onClick={() => onChange(page.currentPage + 1)}
        >
          Trang sau
        </Button>
      </Stack>
    </nav>
  )
}
