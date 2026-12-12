import { cn } from '@/utils/cn'

export interface ScoringStepperProps {
  /** Bài đã gửi lên máy chủ thành công. */
  isSubmitted: boolean
  isSubmitting: boolean
  scoring: 'waiting' | 'running' | 'done' | 'failed'
  className?: string
}

type StepState = 'done' | 'current' | 'todo' | 'failed'

const STATE_LABEL: Record<StepState, string> = {
  done: 'xong',
  current: 'đang làm',
  todo: 'chưa tới',
  failed: 'thất bại',
}

const DOT: Record<StepState, string> = {
  done: 'bg-success-600 text-white',
  current: 'bg-brand-600 text-white',
  todo: 'bg-surface-sunken text-content-subtle ring-1 ring-border-strong',
  failed: 'bg-danger-600 text-white',
}

const MARK: Record<StepState, string> = {
  done: 'M4.5 10.5l3.5 3.5 7.5-8',
  current: 'M10 3.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13M10 6.5V10l2.5 1.5',
  todo: 'M10 10h.01',
  failed: 'M6.5 6.5l7 7M13.5 6.5l-7 7',
}

/** Tiến trình sau khi nộp: chốt bài, gửi lên máy chủ, chấm điểm. Chỉ trình bày trạng thái đã có. */
export function ScoringStepper({
  isSubmitted,
  isSubmitting,
  scoring,
  className,
}: ScoringStepperProps) {
  const steps: { key: string; label: string; state: StepState }[] = [
    { key: 'lock', label: 'Chốt bài', state: 'done' },
    {
      key: 'submit',
      label: 'Nộp bài',
      state: isSubmitted ? 'done' : 'current',
    },
    {
      key: 'score',
      label: 'Chấm điểm',
      state: !isSubmitted
        ? 'todo'
        : scoring === 'done'
          ? 'done'
          : scoring === 'failed'
            ? 'failed'
            : 'current',
    },
  ]

  return (
    <ol aria-label="Tiến trình nộp bài" className={cn('flex items-start', className)}>
      {steps.map((step, index) => (
        <li key={step.key} className="flex flex-1 flex-col items-center gap-2 text-center">
          <div className="flex w-full items-center">
            <span
              aria-hidden
              className={cn(
                'h-0.5 flex-1 transition-colors duration-300',
                index === 0
                  ? 'bg-transparent'
                  : step.state === 'todo'
                    ? 'bg-border'
                    : 'bg-success-600',
              )}
            />
            <span
              aria-hidden
              className={cn(
                'grid size-8 shrink-0 place-items-center rounded-full transition-colors duration-300',
                DOT[step.state],
                step.state === 'current' && !isSubmitting && 'animate-pulse',
              )}
            >
              <svg
                viewBox="0 0 20 20"
                className="size-4 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:2]"
              >
                <path d={MARK[step.state]} />
              </svg>
            </span>
            <span
              aria-hidden
              className={cn(
                'h-0.5 flex-1 transition-colors duration-300',
                index === steps.length - 1
                  ? 'bg-transparent'
                  : steps[index + 1].state === 'todo'
                    ? 'bg-border'
                    : 'bg-success-600',
              )}
            />
          </div>
          <span className="text-sm font-medium text-content">{step.label}</span>
          <span className="sr-only">{STATE_LABEL[step.state]}</span>
        </li>
      ))}
    </ol>
  )
}
