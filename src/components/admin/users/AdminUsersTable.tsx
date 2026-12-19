import { Avatar, Badge } from '@/components/ui'
import type { AdminUser } from '@/types/admin'
import { formatDate } from '@/utils/format'

export function AdminUsersTable({ items }: { items: AdminUser[] }) {
  return (
    <div className="overflow-x-auto rounded-card border border-border">
      <table className="w-full min-w-[40rem] text-left text-sm">
        <caption className="sr-only">Danh sách người dùng</caption>
        <thead className="bg-surface-sunken text-xs text-content-muted uppercase">
          <tr>
            <th scope="col" className="px-4 py-3 font-semibold">
              Người dùng
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Vai trò
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Ngày tạo
            </th>
            <th scope="col" className="px-4 py-3 text-right font-semibold">
              Số CV
            </th>
            <th scope="col" className="px-4 py-3 text-right font-semibold">
              Phiên phỏng vấn
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {items.map((user) => (
            <tr key={user.id}>
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <Avatar src={user.avatarUrl} name={user.fullName || user.email} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate font-medium text-content">{user.fullName}</p>
                    <p className="truncate text-content-muted">{user.email}</p>
                  </div>
                </div>
              </td>
              <td className="px-4 py-3">
                <Badge tone={user.role === 'ADMIN' ? 'warning' : 'neutral'}>
                  {user.role === 'ADMIN' ? 'Quản trị viên' : 'Người dùng'}
                </Badge>
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-content-muted">
                {formatDate(user.createdAt)}
              </td>
              <td className="px-4 py-3 text-right tabular-nums">{user.cvCount}</td>
              <td className="px-4 py-3 text-right tabular-nums">{user.interviewCount}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
