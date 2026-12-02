import { cn } from '@/utils/cn'

export interface BrandLogoProps {
  name: string
  className?: string
  /** inverse: dùng trên nền tối, mặt robot sáng và tên màu trắng. */
  tone?: 'default' | 'inverse'
}

/**
 * Logo: mặt robot AI cạnh tên ứng dụng. Mắt chớp một lần khi rê chuột vào.
 */
export function BrandLogo({ name, className, tone = 'default' }: BrandLogoProps) {
  const isInverse = tone === 'inverse'
  return (
    <span className={cn('group inline-flex items-center gap-2', className)}>
      <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden>
        <rect
          width="32"
          height="32"
          rx="10"
          className={isInverse ? 'fill-white' : 'fill-brand-950'}
        />
        <rect
          x="8"
          y="9"
          width="4"
          height="8"
          rx="2"
          className={cn(
            'origin-center transition-transform duration-150 group-hover:scale-y-[0.2]',
            isInverse ? 'fill-brand-600' : 'fill-brand-300',
          )}
        />
        <rect
          x="20"
          y="9"
          width="4"
          height="8"
          rx="2"
          className={cn(
            'origin-center transition-transform duration-150 group-hover:scale-y-[0.2]',
            isInverse ? 'fill-brand-600' : 'fill-brand-300',
          )}
        />
        <path
          d="M10.5 21.5q5.5 3.5 11 0"
          className={cn(
            'fill-none [stroke-linecap:round] [stroke-width:2]',
            isInverse ? 'stroke-brand-600' : 'stroke-brand-300',
          )}
        />
      </svg>
      <span
        className={cn(
          'text-lg font-bold tracking-tight',
          isInverse ? 'text-white' : 'text-content',
        )}
      >
        {name}
      </span>
    </span>
  )
}
