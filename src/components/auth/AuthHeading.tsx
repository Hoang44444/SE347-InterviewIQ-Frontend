import type { ReactNode } from 'react'

import { cn } from '@/utils/cn'

export interface AuthHeadingProps {
  title: string
  /** Một hai câu nói người dùng cần làm gì ở bước này. */
  children?: ReactNode
  /** Biểu tượng tròn phía trên; có biểu tượng thì cả khối canh giữa. */
  icon?: ReactNode
}

/**
 * Đầu tờ giấy ở các màn xác thực: tiêu đề đậm và một đường kẻ mực dày bên dưới,
 * giống đầu tờ CV mẫu ở trang chủ, để form trông như cùng một tờ giấy với CV.
 */
export function AuthHeading({ title, children, icon }: AuthHeadingProps) {
  return (
    <div
      className={cn(
        'border-b-2 border-paper-ink pb-4',
        icon && 'flex flex-col items-center text-center',
      )}
    >
      {icon && (
        <span className="mb-4 flex size-12 items-center justify-center rounded-full bg-brand-50 text-brand-600">
          {icon}
        </span>
      )}
      <h1 className="text-2xl font-extrabold tracking-tight text-content">{title}</h1>
      {children && <p className="mt-1 text-sm leading-relaxed text-content-muted">{children}</p>}
    </div>
  )
}
