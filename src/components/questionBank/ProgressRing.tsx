import { cn } from '@/utils/cn'

export interface ProgressRingProps {
  /** Tỉ lệ đã đi, từ 0 đến 1. */
  value: number
  className?: string
}

/** Vòng tiến độ nhỏ. Chỉ để nhìn: chữ đi kèm (vd. "Câu 2 / 5") mới là thông tin cho trình đọc màn hình. */
export function ProgressRing({ value, className }: ProgressRingProps) {
  const percent = Math.max(0, Math.min(100, value * 100))
  return (
    <svg aria-hidden viewBox="0 0 40 40" className={cn('size-10 shrink-0 -rotate-90', className)}>
      <circle cx="20" cy="20" r="16" fill="none" strokeWidth="4" className="stroke-brand-100" />
      {percent > 0 && (
        <circle
          cx="20"
          cy="20"
          r="16"
          fill="none"
          strokeWidth="4"
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray={`${percent} 100`}
          className="stroke-brand-600 transition-[stroke-dasharray] duration-500 ease-out"
        />
      )}
    </svg>
  )
}
