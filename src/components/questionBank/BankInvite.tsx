import { Link } from 'react-router-dom'

import { ROUTES } from '@/routes/paths'

const STEPS = [
  'Tạo một buổi phỏng vấn và sinh câu hỏi từ CV của bạn.',
  'Ở màn câu hỏi, bấm “Lưu vào ngân hàng” cho những câu đáng giữ.',
  'Lần sau, chọn từ đây để dựng buổi mới mà không cần sinh lại.',
]

/**
 * Lời mời khi ngân hàng còn trống: cùng kiểu thẻ nền xanh nhạt bo tròn với khung đọc, một nút
 * chính xanh đêm. Ba bước là cách thật để câu vào ngân hàng, không phải số liệu hay ví dụ; số
 * thứ tự nằm trong vòng tròn như ở danh sách câu hỏi.
 */
export function BankInvite() {
  return (
    <section
      aria-labelledby="bank-invite-title"
      className="animate-rise-in grid gap-8 rounded-sheet bg-brand-50 p-6 text-content md:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-center lg:gap-12"
    >
      <div className="flex flex-col gap-3">
        <h2
          id="bank-invite-title"
          className="text-3xl leading-tight font-semibold tracking-tight text-balance text-brand-600 md:text-4xl"
        >
          Ngân hàng chưa có câu nào
        </h2>
        <p className="max-w-md text-base text-pretty text-content-muted">
          Câu hỏi chỉ vào đây khi bạn chọn giữ lại, nên mọi câu ở đây đều do bạn tuyển.
        </p>
        <Link
          to={ROUTES.interviews}
          className="mt-3 inline-flex h-12 items-center justify-center self-start rounded-full bg-brand-600 px-6 font-semibold text-white transition hover:bg-brand-500 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        >
          Tới phòng phỏng vấn
        </Link>
      </div>

      <ol className="flex flex-col gap-2">
        {STEPS.map((step, index) => (
          <li key={step} className="flex items-center gap-4 rounded-panel bg-surface px-4 py-3">
            <span
              aria-hidden
              className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-600 text-xs font-semibold text-white tabular-nums"
            >
              {index + 1}
            </span>
            <span className="text-base text-pretty text-content">{step}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}
