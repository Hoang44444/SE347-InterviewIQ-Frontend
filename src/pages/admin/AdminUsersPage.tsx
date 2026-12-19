import { AdminNav } from '@/components/admin/AdminNav'
import { AdminPagination } from '@/components/admin/AdminPagination'
import { AdminUsersTable } from '@/components/admin/users/AdminUsersTable'
import { Button, EmptyState, Input, PageHeader, Select, Skeleton, Stack } from '@/components/ui'
import { useAdminUsers } from '@/hooks/useAdminUsers'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { hasActiveAdminUserFilter } from '@/services/adminService'
import type { AdminUserFilter } from '@/types/admin'
import { cn } from '@/utils/cn'

const ROLE_OPTIONS = [
  { value: '', label: 'Mọi vai trò' },
  { value: 'USER', label: 'Người dùng' },
  { value: 'ADMIN', label: 'Quản trị viên' },
]

/** Quản trị: xem và tìm người dùng. Chỉ đọc. */
export function AdminUsersPage() {
  useDocumentTitle('Quản lý người dùng')
  const users = useAdminUsers()
  const { page, items, isLoading, loadError } = users
  const isFiltering = hasActiveAdminUserFilter(users.filter) || users.searchText.trim() !== ''
  const isRefreshing = isLoading && page !== null

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        className="animate-rise-in"
        title="Quản lý người dùng"
        description="Danh sách tài khoản trong hệ thống. Trang này chỉ để xem."
      />
      <AdminNav />

      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_14rem]">
        <Input
          label="Tìm người dùng"
          type="search"
          placeholder="Tên hoặc email"
          maxLength={100}
          value={users.searchText}
          onChange={(event) => users.setSearchText(event.target.value)}
        />
        <Select
          label="Vai trò"
          options={ROLE_OPTIONS}
          value={users.filter.role}
          onChange={(event) => users.setRole(event.target.value as AdminUserFilter['role'])}
        />
      </div>

      {loadError && (
        <Stack gap="sm">
          <p role="alert" className="rounded-card bg-warning-50 px-4 py-3 text-sm text-warning-700">
            Chưa tải được danh sách: {loadError}
          </p>
          <Button variant="secondary" className="self-start" onClick={users.reload}>
            Tải lại
          </Button>
        </Stack>
      )}

      {!page ? (
        isLoading && (
          <div className="flex flex-col gap-2" role="status" aria-label="Đang tải danh sách">
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton key={index} className="h-14 w-full" />
            ))}
          </div>
        )
      ) : items.length === 0 ? (
        <EmptyState
          title={isFiltering ? 'Không có người dùng nào khớp' : 'Chưa có người dùng nào'}
          description={isFiltering ? 'Thử đổi từ khoá hoặc bỏ bộ lọc.' : undefined}
          action={
            isFiltering ? (
              <Button variant="secondary" onClick={users.clearFilter}>
                Bỏ lọc
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div
          aria-busy={isRefreshing}
          className={cn(
            'flex flex-col gap-4 transition-opacity duration-200',
            isRefreshing && 'pointer-events-none opacity-50',
          )}
        >
          <AdminUsersTable items={items} />
          {(page.totalPages > 1 || page.hasPrevious || page.hasNext) && (
            <AdminPagination
              page={page}
              label="Phân trang người dùng"
              disabled={isLoading || !!loadError}
              onChange={users.changePage}
            />
          )}
        </div>
      )}
    </div>
  )
}
