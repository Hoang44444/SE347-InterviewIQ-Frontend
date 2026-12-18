import { Link } from 'react-router-dom'

import { ROUTES } from '@/routes/paths'

const STEPS = [
  'Tạo một buổi phỏng vấn và sinh câu hỏi từ CV của bạn.',
  'Ở màn câu hỏi, bấm “Lưu vào ngân hàng” cho những câu đáng giữ.',
  'Lần sau, chọn từ đây để dựng buổi mới mà không cần sinh lại.',
]

/**
 * Lời mời khi ngân hàng còn trống: khối xanh đêm duy nhất của màn hình, một nút chính đảo màu.
 * Ba bước là cách thật để câu vào ngân hàng, không phải số liệu hay ví dụ.
 */
export function BankInvite() {
  return (
    <section
      aria-labelledby="bank-invite-title"
      className="animate-rise-in grid gap-8 rounded-panel bg-brand-600 p-6 text-white md:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-end lg:gap-12"
    >
      <div className="flex flex-col gap-3">
        <h2
          id="bank-invite-title"
          className="text-3xl font-bold tracking-tighter text-balance md:text-4xl"
        >
          Ngân hàng chưa có câu nào
        </h2>
        <p className="max-w-md text-base text-white/80">
          Câu hỏi chỉ vào đây khi bạn chọn giữ lại, nên mọi câu ở đây đều do bạn tuyển.
        </p>
        <Link
          to={ROUTES.interviews}
          className="mt-3 inline-flex h-12 items-center justify-center self-start rounded-control bg-surface px-8 font-semibold text-brand-600 transition hover:bg-surface/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white enabled:active:scale-[0.97]"
        >
          Tới phòng phỏng vấn
        </Link>
      </div>

      <ol className="flex flex-col divide-y divide-white/15 border-y border-white/15">
        {STEPS.map((step, index) => (
          <li key={step} className="flex items-baseline gap-4 py-4">
            <span className="w-6 shrink-0 text-sm font-semibold text-white/60 tabular-nums">
              {index + 1}
            </span>
            <span className="text-base text-white/80">{step}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}
