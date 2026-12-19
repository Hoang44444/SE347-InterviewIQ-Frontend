import { cn } from '@/utils/cn'

export interface BrandLogoProps {
  name: string
  className?: string
  /** Đặt trên nền tối (như chân trang) thì tên chuyển sang chữ trắng. */
  inverted?: boolean
}

/** Logo: kính lúp soi CV, cạnh tên ứng dụng. */
export function BrandLogo({ name, className, inverted }: BrandLogoProps) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden>
        <rect width="32" height="32" rx="10" className="fill-logo-tile" />
        <circle cx="14" cy="14" r="6.5" className="fill-none stroke-logo-face [stroke-width:3]" />
        <path
          d="M19 19l6 6"
          className="fill-none stroke-logo-face [stroke-linecap:round] [stroke-width:3.4]"
        />
      </svg>
      <span
        className={cn('text-lg font-bold tracking-tight', inverted ? 'text-white' : 'text-content')}
      >
        {name}
      </span>
    </span>
  )
}
