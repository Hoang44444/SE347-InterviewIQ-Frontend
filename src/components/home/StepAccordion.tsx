import { useState } from 'react'

import { cn } from '@/utils/cn'

export interface AccordionStep {
  id: string
  title: string
  description: string
  imageUrl: string
}

interface StepAccordionProps {
  steps: AccordionStep[]
  /** Thẻ mở sẵn khi vào trang. */
  initialIndex?: number
}

/**
 * Dãy ảnh xếp cạnh nhau, chỉ một tấm mở rộng. Rê chuột, chạm hoặc Tab tới tấm nào thì tấm
 * đó mở, nên người dùng bàn phím và màn cảm ứng cũng xem được hết. Màn hẹp xếp dọc thành
 * các dải ngang; từ 64rem xếp ngang, tấm đóng hiện tiêu đề dựng đứng.
 */
export function StepAccordion({ steps, initialIndex = 0 }: StepAccordionProps) {
  const [activeIndex, setActiveIndex] = useState(initialIndex)

  return (
    <ul className="flex h-104 w-full flex-col gap-2 lg:h-120 lg:flex-row lg:gap-3">
      {steps.map((step, index) => {
        const isActive = index === activeIndex
        return (
          <li
            key={step.id}
            className={cn(
              'relative min-h-0 min-w-0 basis-0 overflow-hidden rounded-panel bg-brand-950 transition-[flex-grow] duration-700 ease-out-soft',
              isActive ? 'grow-4 lg:grow-5' : 'grow',
            )}
          >
            <button
              type="button"
              aria-expanded={isActive}
              onMouseEnter={() => setActiveIndex(index)}
              onFocus={() => setActiveIndex(index)}
              onClick={() => setActiveIndex(index)}
              className="group absolute inset-0 block w-full cursor-pointer text-left text-white focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
            >
              <img
                src={step.imageUrl}
                alt=""
                loading="lazy"
                decoding="async"
                className={cn(
                  'absolute inset-0 size-full object-cover transition duration-700 ease-out-soft',
                  isActive ? 'scale-100 opacity-100' : 'scale-110 opacity-60',
                )}
              />
              {/* Phủ tối dần xuống đáy để chữ trắng đọc được trên mọi ảnh. */}
              <span
                aria-hidden
                className="absolute inset-0 bg-linear-to-t from-black/80 via-black/30 to-black/10"
              />

              <span
                className={cn(
                  'absolute font-semibold whitespace-nowrap',
                  isActive
                    ? 'inset-x-0 bottom-0 p-6 text-xl'
                    : 'inset-x-0 top-1/2 -translate-y-1/2 truncate px-4 text-base lg:inset-x-auto lg:top-auto lg:bottom-6 lg:left-1/2 lg:translate-y-0 lg:-translate-x-1/2 lg:rotate-180 lg:px-0 lg:[writing-mode:vertical-rl]',
                )}
              >
                <span className="flex items-baseline gap-3">
                  <span className="text-sm font-medium tabular-nums text-white/60">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  {step.title}
                </span>
                {isActive && (
                  <span className="mt-2 block max-w-sm text-sm leading-relaxed font-normal whitespace-normal text-white/80 animate-rise-in">
                    {step.description}
                  </span>
                )}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
