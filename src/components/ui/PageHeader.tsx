import type { ReactNode } from 'react'

import { cn } from '@/utils/cn'

export interface PageHeaderProps {
  title: string
  description?: string
  /** Nút hành động bên phải tiêu đề, ví dụ "Tạo buổi mới". */
  actions?: ReactNode
  /** Tiêu đề nhỏ hơn cho màn cần vừa một màn hình, như phòng phỏng vấn. */
  compact?: boolean
  className?: string
}

/** Đầu trang thống nhất cho mọi màn hình bên trong app, cùng giọng chữ đậm lớn với trang chủ. */
export function PageHeader({
  title,
  description,
  actions,
  compact = false,
  className,
}: PageHeaderProps) {
  return (
    <div className={cn('flex flex-wrap items-end justify-between gap-x-6 gap-y-4', className)}>
      <div className="min-w-0">
        <h1
          className={cn(
            'font-bold tracking-tighter text-balance text-content',
            compact ? 'text-2xl' : 'text-3xl',
          )}
        >
          {title}
        </h1>
        {description && <p className="mt-1 text-base text-content-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}
