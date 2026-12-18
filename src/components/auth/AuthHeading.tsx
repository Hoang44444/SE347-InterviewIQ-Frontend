import type { ReactNode } from 'react'

import { cn } from '@/utils/cn'

export interface AuthHeadingProps {
  title: string
  /** Một hai câu nói người dùng cần làm gì ở bước này. */
  children?: ReactNode
  /** Biểu tượng tròn phía trên; có biểu tượng thì cả khối canh giữa. */
  icon?: ReactNode
}

/** Tiêu đề và lời dẫn ở đầu form của các màn xác thực. */
export function AuthHeading({ title, children, icon }: AuthHeadingProps) {
  return (
    <div className={cn(icon && 'flex flex-col items-center text-center')}>
      {icon && (
        <span className="mb-4 flex size-12 items-center justify-center rounded-full bg-brand-50 text-brand-600">
          {icon}
        </span>
      )}
      <h1 className="text-xl font-semibold text-content">{title}</h1>
      {children && <p className="mt-1 text-sm text-content-muted">{children}</p>}
    </div>
  )
}
