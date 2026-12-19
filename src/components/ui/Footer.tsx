import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

import { Container } from './Container'

import { cn } from '@/utils/cn'

export interface FooterLink {
  label: string
  /** Đường dẫn trong app (bắt đầu bằng "/") hoặc URL ngoài (https://...). */
  to: string
}

export interface FooterSection {
  title: string
  links: FooterLink[]
}

export interface FooterSocialLink {
  icon: ReactNode
  href: string
  label: string
}

export interface FooterProps {
  /** Logo kèm tên, thường là <BrandLogo />. */
  brand: ReactNode
  /** Đích của logo, mặc định về trang chủ. */
  brandTo?: string
  description?: ReactNode
  sections: FooterSection[]
  socialLinks?: FooterSocialLink[]
  copyright: ReactNode
  /** Link ở hàng dưới cùng, bên phải dòng bản quyền. */
  bottomLinks?: FooterLink[]
  /** light: nền trắng như trang; dark: nền navy tối. */
  tone?: keyof typeof TONE
  hidden?: boolean
  className?: string
}

const TONE = {
  light: {
    root: 'border-t border-border bg-surface',
    title: 'text-content',
    muted: 'text-content-muted',
    subtle: 'text-content-subtle',
    divider: 'border-border',
    link: 'hover:text-brand-600 focus-visible:outline-brand-600',
  },
  dark: {
    root: 'bg-brand-950',
    title: 'text-white',
    muted: 'text-brand-200',
    subtle: 'text-brand-300',
    divider: 'border-white/10',
    link: 'hover:text-white focus-visible:outline-brand-300',
  },
} as const

const LINK_CLASS =
  'rounded-control font-medium whitespace-nowrap transition focus-visible:outline-2 focus-visible:outline-offset-2'

function isExternal(to: string) {
  return /^https?:\/\//.test(to)
}

function FooterAnchor({ link, className }: { link: FooterLink; className: string }) {
  if (isExternal(link.to)) {
    return (
      <a href={link.to} target="_blank" rel="noreferrer" className={className}>
        {link.label}
      </a>
    )
  }
  return (
    <Link to={link.to} className={className}>
      {link.label}
    </Link>
  )
}

/**
 * Chân trang nhiều cột (dựa trên mẫu Footer7 của shadcnblocks): bên trái là logo,
 * mô tả và mạng xã hội, bên phải là các nhóm link, dưới cùng là bản quyền.
 * Nền tràn hết bề ngang (sáng hoặc tối theo tone), nội dung canh theo khung rộng.
 */
export function Footer({
  brand,
  brandTo = '/',
  description,
  sections,
  socialLinks = [],
  copyright,
  bottomLinks = [],
  tone = 'light',
  hidden,
  className,
}: FooterProps) {
  const t = TONE[tone]
  const linkClass = cn(LINK_CLASS, t.link)

  return (
    <footer hidden={hidden} className={cn(t.root, className)}>
      <Container width="wide" className="md:px-8 lg:px-12">
        <div className="flex w-full flex-col justify-between gap-12 pt-16 pb-8 lg:flex-row lg:items-start">
          <div className="flex w-full flex-col gap-6 lg:max-w-xs xl:max-w-sm">
            <Link
              to={brandTo}
              className={cn(
                'self-start rounded-control focus-visible:outline-2 focus-visible:outline-offset-4',
                t.link,
              )}
            >
              {brand}
            </Link>
            {description && (
              <p className={cn('max-w-sm text-sm leading-relaxed', t.muted)}>{description}</p>
            )}
            {socialLinks.length > 0 && (
              <ul className={cn('flex items-center gap-6', t.muted)}>
                {socialLinks.map((social) => (
                  <li key={social.href}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={social.label}
                      className={cn(linkClass, 'inline-flex size-11 items-center justify-center')}
                    >
                      {social.icon}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <nav
            aria-label="Lối tắt ở chân trang"
            className={cn(
              'grid w-full grid-cols-2 gap-x-6 gap-y-8 lg:gap-x-8 xl:gap-x-16',
              sections.length >= 3 ? 'md:grid-cols-3' : 'md:max-w-md',
            )}
          >
            {sections.map((section) => (
              <div key={section.title}>
                <h3 className={cn('mb-4 font-bold', t.title)}>{section.title}</h3>
                <ul className={cn('space-y-3 text-sm', t.muted)}>
                  {section.links.map((link) => (
                    <li key={link.to}>
                      <FooterAnchor link={link} className={linkClass} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div
          className={cn(
            'flex flex-col justify-between gap-4 border-t py-8 text-xs font-medium md:flex-row md:items-center',
            t.divider,
            t.subtle,
          )}
        >
          <p className="order-2 md:order-1">{copyright}</p>
          {bottomLinks.length > 0 && (
            <ul className="order-1 flex flex-col gap-2 md:order-2 md:flex-row md:gap-6">
              {bottomLinks.map((link) => (
                <li key={link.to}>
                  <FooterAnchor link={link} className={linkClass} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </Container>
    </footer>
  )
}
