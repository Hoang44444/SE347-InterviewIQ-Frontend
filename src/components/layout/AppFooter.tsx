import { Link } from 'react-router-dom'

import { Container } from '@/components/ui'
import { APP_NAME } from '@/constants'
import { ROUTES } from '@/routes/paths'

const MEMBER_LINKS = [
  { to: ROUTES.interviews, label: 'Phòng phỏng vấn' },
  { to: ROUTES.questionBank, label: 'Ngân hàng câu hỏi' },
  { to: ROUTES.history, label: 'Lịch sử' },
  { to: ROUTES.cvs, label: 'CV của tôi' },
]

const GUEST_LINKS = [
  { to: ROUTES.login, label: 'Đăng nhập' },
  { to: ROUTES.register, label: 'Đăng ký' },
]

export interface AppFooterProps {
  isAuthenticated: boolean
  hidden?: boolean
}

/**
 * Chân trang: một câu nói đúng điều khác biệt của sản phẩm, vài lối tắt có thật,
 * và dòng bản quyền ở cỡ chữ nhỏ nhất. Không lưới bốn cột, không biểu tượng mạng xã hội.
 */
export function AppFooter({ isAuthenticated, hidden }: AppFooterProps) {
  const links = isAuthenticated ? MEMBER_LINKS : GUEST_LINKS

  return (
    <footer hidden={hidden} className="border-t border-border bg-surface">
      <Container className="flex flex-col gap-6 py-8 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-2">
          <p className="text-lg font-bold tracking-tight text-content">
            Câu hỏi đến từ chính CV của bạn.
          </p>
          <p className="text-sm text-content-subtle">
            &copy; {new Date().getFullYear()} {APP_NAME} &middot; Đồ án môn SE347
          </p>
        </div>

        <nav aria-label="Lối tắt ở chân trang">
          <ul className="-mx-3 flex flex-wrap">
            {links.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className="inline-flex min-h-11 items-center rounded-control px-3 text-sm text-content-muted transition hover:text-content focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </footer>
  )
}
