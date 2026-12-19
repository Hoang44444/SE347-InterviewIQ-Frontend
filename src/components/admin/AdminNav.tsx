import { NavLink } from 'react-router-dom'

import { ROUTES } from '@/routes/paths'
import { cn } from '@/utils/cn'

const ADMIN_LINKS = [
  { to: ROUTES.adminUsers, label: 'Người dùng' },
  { to: ROUTES.adminLlmUsage, label: 'Chi phí LLM' },
  { to: ROUTES.adminQuestionBank, label: 'Ngân hàng chung' },
] as const

/** Thanh tab chung của ba trang quản trị. */
export function AdminNav() {
  return (
    <nav aria-label="Quản trị" className="scrollbar-none -mx-1 flex gap-1 overflow-x-auto px-1">
      {ADMIN_LINKS.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          className={({ isActive }) =>
            cn(
              'rounded-control px-3 py-2 text-sm font-medium whitespace-nowrap transition',
              isActive
                ? 'bg-surface-sunken font-semibold text-content'
                : 'text-content-muted hover:bg-surface-sunken hover:text-content',
            )
          }
        >
          {link.label}
        </NavLink>
      ))}
    </nav>
  )
}
