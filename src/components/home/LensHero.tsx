import type { ReactNode } from 'react'

import { CvLens } from './CvLens'

import { QUESTION_COUNT_MAX, QUESTION_COUNT_MIN } from '@/constants/interview'

/**
 * Cả trang chủ chỉ là một màn hình: bên trái là lời hứa và nút bắt đầu, bên phải là tờ CV
 * mẫu dưới kính lúp, để người xem tự thấy dòng CV nào cũng có thể thành một câu hỏi
 * phỏng vấn. Dòng lưu ý nằm riêng để trên điện thoại nó xuống sau tờ CV.
 */
export function LensHero({ action }: { action: ReactNode }) {
  return (
    <section className="bg-lens-stage overflow-x-clip px-4">
      <div className="mx-auto grid min-h-[calc(100svh-4.0625rem)] max-w-page content-center gap-3 py-4 lg:grid-cols-[1fr_1.1fr] lg:gap-x-16 lg:gap-y-4">
        <div className="text-center lg:self-end lg:text-left">
          <h1 className="text-[clamp(2.125rem,4.25vw,4.125rem)] leading-[1.15] font-extrabold tracking-tight text-balance text-white">
            Soi CV của bạn <span className="block text-note-yellow">trước khi bị soi.</span>
          </h1>
          <p className="mx-auto mt-4 hidden max-w-md text-lg leading-relaxed font-medium text-brand-100 sm:block lg:mx-0">
            Rê kính lúp lên CV mẫu: dòng nào cũng có thể thành một câu hỏi phỏng vấn. Tải CV của bạn
            lên, câu hỏi sẽ bám theo đúng những gì bạn đã viết.
          </p>
          <div className="mt-6 lg:mt-8">{action}</div>
        </div>

        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <CvLens />
        </div>

        <div className="text-center text-xs text-brand-100 sm:text-sm lg:self-start lg:text-left">
          <p>
            Cần CV dạng PDF, camera và micro. Mỗi buổi {QUESTION_COUNT_MIN} đến {QUESTION_COUNT_MAX}{' '}
            câu.
          </p>
          <p className="mt-1">Buổi tập có ghi hình và giám sát, xem chi tiết ở phòng chờ.</p>
        </div>
      </div>
    </section>
  )
}
