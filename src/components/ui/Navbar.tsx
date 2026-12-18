import { useEffect, useState, type ReactNode } from 'react'
import { Link, NavLink } from 'react-router-dom'

import { Container } from './Container'

import { cn } from '@/utils/cn'

export interface NavItem {
  to: string
  label: string
}

export interface NavbarProps {
  /** Tên hoặc logo bên trái, bấm vào sẽ về trang chủ. */
  brand: ReactNode
  brandTo: string
  items?: NavItem[]
  /** Vùng bên phải: nút đăng nhập, tên người dùng, nút đăng xuất... */
  actions?: ReactNode
  /**
   * solid: thanh nền đặc như các trang làm việc.
   * glass: trong suốt ở đầu trang để nền hiện qua, chỉ đặc lại khi cuộn xuống.
   */
  variant?: 'solid' | 'glass'
}

const linkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'rounded-control px-3 py-2 text-sm font-medium whitespace-nowrap transition',
    isActive
      ? 'bg-surface-sunken font-semibold text-content'
      : 'text-content-muted hover:bg-surface-sunken hover:text-content',
  )

export function Navbar({ brand, brandTo, items = [], actions, variant = 'solid' }: NavbarProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  /** Menu còn nằm trong cây DOM cho tới khi chạy xong hiệu ứng đóng. */
  const [isMenuMounted, setIsMenuMounted] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const isFloating = variant === 'glass' && !isScrolled && !isMenuOpen

  useEffect(() => {
    if (variant !== 'glass') return
    const update = () => setIsScrolled(window.scrollY > 8)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [variant])

  function toggleMenu() {
    if (isMenuOpen) {
      setIsMenuOpen(false)
    } else {
      setIsMenuMounted(true)
      setIsMenuOpen(true)
    }
  }

  return (
    <header
      className={cn(
        'sticky top-0 z-[var(--z-navbar)] border-b backdrop-blur-sm transition-colors duration-300',
        isFloating
          ? 'border-transparent bg-transparent backdrop-blur-none'
          : 'border-border bg-surface/85',
      )}
    >
      <Container>
        {/* Cho xuống dòng để cỡ chữ phóng to trên điện thoại không đẩy trang cuộn ngang. */}
        <div className="flex min-h-16 flex-wrap items-center gap-x-4 gap-y-2 py-2 xl:gap-x-6">
          <Link
            to={brandTo}
            className="flex min-h-11 shrink-0 items-center rounded-control focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600"
          >
            {brand}
          </Link>

          {/* Menu ngang cho màn hình rộng */}
          {items.length > 0 && (
            <nav className="hidden shrink-0 items-center gap-1 xl:flex">
              {items.map((item) => (
                <NavLink key={item.to} to={item.to} className={linkClass}>
                  {item.label}
                </NavLink>
              ))}
            </nav>
          )}

          <div className="ml-auto flex shrink-0 items-center gap-3">
            {actions}

            {/* Nút ba gạch chỉ hiện trên màn hình hẹp */}
            {items.length > 0 && (
              <button
                type="button"
                onClick={toggleMenu}
                aria-expanded={isMenuOpen}
                aria-label="Mở menu"
                className="rounded-control p-2 text-content-muted transition hover:bg-surface-sunken focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 xl:hidden"
              >
                {/* Ba vạch xoay thành dấu X: vạch giữa mờ đi, hai vạch ngoài trượt vào giữa rồi xoay. */}
                <span aria-hidden className="relative block size-5">
                  <span
                    className={cn(
                      'absolute inset-x-0.5 h-0.5 rounded-full bg-current transition-transform duration-200',
                      isMenuOpen ? 'top-2 rotate-45' : 'top-1',
                    )}
                  />
                  <span
                    className={cn(
                      'absolute inset-x-0.5 top-2 h-0.5 rounded-full bg-current transition-opacity duration-150',
                      isMenuOpen && 'opacity-0',
                    )}
                  />
                  <span
                    className={cn(
                      'absolute inset-x-0.5 h-0.5 rounded-full bg-current transition-transform duration-200',
                      isMenuOpen ? 'top-2 -rotate-45' : 'top-3',
                    )}
                  />
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Menu dọc bung ra trên màn hình hẹp, đóng bằng hiệu ứng rồi mới gỡ khỏi DOM. */}
        {isMenuMounted && items.length > 0 && (
          <nav
            onAnimationEnd={(event) => {
              if (event.target === event.currentTarget && !isMenuOpen) setIsMenuMounted(false)
            }}
            className={cn(
              'flex flex-col gap-1 border-t border-border py-3 xl:hidden',
              isMenuOpen ? 'animate-menu-in' : 'animate-menu-out',
            )}
          >
            {items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={linkClass}
                onClick={() => setIsMenuOpen(false)}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        )}
      </Container>
    </header>
  )
}
