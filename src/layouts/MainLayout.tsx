import { useState } from 'react'
import { Link, Outlet, matchPath, useLocation, useNavigate } from 'react-router-dom'

import { BrandLogo } from '@/components/brand/BrandLogo'
import {
  Avatar,
  Button,
  Container,
  Modal,
  Navbar,
  StudioBackdrop,
  TransitionLink,
  type NavItem,
} from '@/components/ui'
import { APP_NAME } from '@/constants'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/useToast'
import { ROUTES } from '@/routes/paths'
import { cn } from '@/utils/cn'

const NAV_ITEMS: NavItem[] = [
  { to: ROUTES.dashboard, label: 'Tổng quan' },
  { to: ROUTES.interviews, label: 'Phòng phỏng vấn' },
  { to: ROUTES.questionBank, label: 'Ngân hàng câu hỏi' },
  { to: ROUTES.history, label: 'Lịch sử' },
  { to: ROUTES.cvs, label: 'CV của tôi' },
  { to: ROUTES.profile, label: 'Hồ sơ' },
  { to: ROUTES.designSystem, label: 'Design system' },
]

export function MainLayout() {
  const { isAuthenticated, user, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  // Phòng phỏng vấn cần vừa một màn hình: bỏ chân trang và thu bớt đệm để khỏi phải cuộn.
  const isRoom =
    pathname === ROUTES.devInterviewRoom || matchPath('/interviews/:id', pathname) !== null
  // Trang chủ tự vẽ cả căn phòng: nền đêm, không đèn studio, nội dung tràn hết bề ngang.
  const isHome = pathname === ROUTES.home
  const toast = useToast()
  const [isLogoutOpen, setIsLogoutOpen] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  async function handleConfirmLogout() {
    setIsLoggingOut(true)
    try {
      await logout()
    } catch {
      // Gọi API lỗi thì logout() vẫn đã xoá phiên ở máy này, nên vẫn coi như đã đăng xuất.
    } finally {
      setIsLoggingOut(false)
      setIsLogoutOpen(false)
    }
    toast.success('Đã đăng xuất')
    navigate(ROUTES.login)
  }

  return (
    <div className={cn('flex min-h-screen flex-col', isHome && 'bg-brand-950 bg-lens-stage')}>
      {/* Nền studio đặt ở layout để không gắn lại khi chuyển giữa các trang làm việc. */}
      {!isHome && <StudioBackdrop light="quiet" />}
      {/* contents: chỉ để đổi màu cho thanh điều hướng, không tạo khung làm hỏng sticky. */}
      <div className={cn('contents', isHome && 'theme-night')}>
        <Navbar
          brand={<BrandLogo name={APP_NAME} />}
          variant={isHome ? 'glass' : 'solid'}
          brandTo={ROUTES.home}
          items={isAuthenticated ? NAV_ITEMS : []}
          actions={
            isAuthenticated ? (
              <>
                {/* Bấm vào ảnh hoặc tên để vào trang hồ sơ, như thói quen ở các app khác. */}
                <Link
                  to={ROUTES.profile}
                  title={user?.fullName ?? user?.email}
                  className="flex items-center gap-2 rounded-control px-1 py-1 transition hover:bg-surface-sunken focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
                >
                  <Avatar
                    src={user?.avatarUrl}
                    name={user?.fullName ?? user?.email ?? ''}
                    size="sm"
                  />
                  <span className="sr-only">{user?.fullName ?? user?.email}</span>
                </Link>
                <Button
                  variant="secondary"
                  size="sm"
                  className="whitespace-nowrap"
                  onClick={() => setIsLogoutOpen(true)}
                >
                  Đăng xuất
                </Button>
              </>
            ) : (
              // Link chữ để không tranh với nút đăng ký, là hành động chính của khách.
              <TransitionLink
                to={ROUTES.login}
                className={cn(
                  'inline-flex min-h-11 items-center rounded-control px-3 text-sm font-semibold whitespace-nowrap transition focus-visible:outline-2 focus-visible:outline-offset-2',
                  isHome
                    ? 'text-white hover:bg-white/10 focus-visible:outline-white'
                    : 'text-brand-700 hover:bg-brand-50 focus-visible:outline-brand-600',
                )}
              >
                Đăng nhập
              </TransitionLink>
            )
          }
        />
      </div>

      {isHome ? (
        <main className="flex-1">
          <Outlet />
        </main>
      ) : (
        <main className={isRoom ? 'flex-1 py-4' : 'flex-1 py-8'}>
          <Container>
            <Outlet />
          </Container>
        </main>
      )}

      <footer hidden={isRoom || isHome} className="border-t border-border bg-surface py-4">
        <p className="text-center text-sm text-content-subtle">
          &copy; {new Date().getFullYear()} {APP_NAME} &middot; Đồ án SE347
        </p>
      </footer>

      {/* Hỏi lại trước khi đăng xuất. Không cho đóng hộp trong lúc đang gọi API. */}
      <Modal
        open={isLogoutOpen}
        onClose={() => setIsLogoutOpen(false)}
        title="Đăng xuất?"
        description="Bạn sẽ cần đăng nhập lại để tiếp tục luyện phỏng vấn."
        size="sm"
        dismissible={!isLoggingOut}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setIsLogoutOpen(false)}
              disabled={isLoggingOut}
            >
              Hủy
            </Button>
            <Button onClick={handleConfirmLogout} isLoading={isLoggingOut}>
              Đăng xuất
            </Button>
          </>
        }
      />
    </div>
  )
}
