import { CheckNote } from '@/components/interview/CheckNote'
import { PRIVACY_NOTES } from '@/constants/interview'

const NEEDS = [
  'Bạn cần một địa chỉ email để nhận mã đăng ký, CV dạng PDF (tối đa 5 MB), camera và micro.',
  'Mỗi câu trả lời được ghi hình và lưu lại để chấm điểm. Bạn xem lại được video trong lịch sử.',
]

/** Nói trước về thiết bị, ghi hình và giám sát, để không ai bất ngờ sau khi đã đăng ký. */
export function BeforeYouStart() {
  return (
    <section
      aria-labelledby="before-start-title"
      className="grid gap-6 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-12"
    >
      <div>
        <h2 id="before-start-title" className="text-2xl font-bold tracking-tight text-content">
          Trước khi bắt đầu
        </h2>
        <p className="mt-2 text-content-muted">
          Đây là buổi tập, nhưng diễn ra giống phỏng vấn thật. Bạn nên biết trước vài điều.
        </p>
      </div>

      <ul className="grid max-w-text gap-3 text-content-muted">
        {[...NEEDS, ...PRIVACY_NOTES].map((note) => (
          <CheckNote key={note}>{note}</CheckNote>
        ))}
      </ul>
    </section>
  )
}
