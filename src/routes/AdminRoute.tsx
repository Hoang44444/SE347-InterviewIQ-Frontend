import { Navigate, Outlet, useLocation } from 'react-router-dom'

import { ROUTES } from './paths'

import { Spinner } from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import { NotFoundPage } from '@/pages/NotFoundPage'

/**
 * Chặn các route quản trị. Chỉ là UX: backend mới là nơi kiểm tra quyền thật.
 * Người không phải ADMIN thấy trang 404 để không lộ việc trang quản trị tồn tại.
 */
export function AdminRoute() {
  const { user, isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner size="lg" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.login} replace state={{ from: location }} />
  }

  if (user?.role !== 'ADMIN') return <NotFoundPage />

  return <Outlet />
}
