import { cn } from '@/utils/cn'

export interface SkeletonProps {
  className?: string
}

/**
 * Khối giữ chỗ khi đang tải. Dựng theo đúng hình nội dung sẽ hiện ra để bố cục không giật
 * khi dữ liệu về. Nhấp nháy bằng opacity; tắt theo prefers-reduced-motion nhờ rule chung.
 */
export function Skeleton({ className }: SkeletonProps) {
  return (
    <div aria-hidden className={cn('animate-pulse rounded-control bg-surface-sunken', className)} />
  )
}
