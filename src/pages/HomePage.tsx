import { StepAccordion, type AccordionStep } from '@/components/home/StepAccordion'
import { TransitionLink } from '@/components/ui'
import { QUESTION_COUNT_MAX, QUESTION_COUNT_MIN } from '@/constants/interview'
import { useAuth } from '@/hooks/useAuth'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { ROUTES } from '@/routes/paths'

/** Ảnh minh hoạ lấy từ Unsplash, cắt sẵn cỡ vừa khung để trang nhẹ. */
const unsplash = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=70`

/** Năm bước của một buổi luyện, đúng thứ tự người dùng sẽ đi qua. */
const STEPS: AccordionStep[] = [
  {
    id: 'cv',
    title: 'Tải CV lên',
    description:
      'Gửi CV dạng PDF. Dự án, kỹ năng và kinh nghiệm trong đó là nguyên liệu cho câu hỏi.',
    imageUrl: unsplash('1434030216411-0b793f4b4173'),
  },
  {
    id: 'questions',
    title: 'Nhận câu hỏi',
    description: `Mỗi buổi ${QUESTION_COUNT_MIN} đến ${QUESTION_COUNT_MAX} câu, sinh từ CV và từ mô tả công việc nếu bạn thêm.`,
    imageUrl: unsplash('1486312338219-ce68d2c6f44d'),
  },
  {
    id: 'answer',
    title: 'Trả lời trước camera',
    description: 'Nói như đang ngồi trước người phỏng vấn. Buổi tập có ghi hình và giám sát.',
    imageUrl: unsplash('1573497019940-1c28c88b4f3e'),
  },
  {
    id: 'score',
    title: 'Điểm và nhận xét',
    description: 'Sau khi nộp, bạn nhận điểm theo từng tiêu chí và nhận xét để sửa câu trả lời.',
    imageUrl: unsplash('1551836022-d5d88e9218df'),
  },
  {
    id: 'progress',
    title: 'Theo dõi tiến bộ',
    description: 'Xem lại video, lời đã nói và biểu đồ điểm qua các buổi.',
    imageUrl: unsplash('1460925895917-afdab827c52f'),
  },
]

/** Hành động chính của trang: khách thì đăng ký, người đã đăng nhập thì vào tập luôn. */
function StartLink() {
  const { isAuthenticated } = useAuth()

  return (
    <TransitionLink
      to={isAuthenticated ? ROUTES.interviews : ROUTES.register}
      className="group inline-flex min-h-12 items-center gap-2 rounded-control bg-brand-600 px-8 font-semibold text-white shadow-popover transition hover:bg-brand-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 active:scale-[0.97]"
    >
      {isAuthenticated ? 'Vào luyện tập' : 'Thử với CV của bạn'}
      <svg
        aria-hidden
        viewBox="0 0 20 20"
        className="size-5 fill-none stroke-current transition-transform duration-200 ease-out-soft group-hover:translate-x-1 [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:2]"
      >
        <path d="M4 10h12M11 5l5 5-5 5" />
      </svg>
    </TransitionLink>
  )
}

export function HomePage() {
  useDocumentTitle('Trang chủ')

  return (
    <section className="px-4 py-12 lg:py-16">
      <div className="mx-auto grid max-w-page items-center gap-12 lg:min-h-[calc(100svh-12rem)] lg:grid-cols-2 lg:gap-16">
        <div className="text-center lg:text-left">
          <h1 className="text-4xl leading-tight font-bold tracking-tighter text-balance text-content md:text-6xl">
            Soi CV của bạn trước khi bị soi.
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-content-muted lg:mx-0">
            Câu hỏi bám theo CV của bạn, và theo mô tả công việc nếu bạn thêm. Bạn trả lời trước
            camera rồi nhận điểm và nhận xét sau khi nộp.
          </p>
          <div className="mt-8">
            <StartLink />
          </div>
          <p className="mx-auto mt-6 max-w-xl text-sm text-content-subtle lg:mx-0">
            Cần CV dạng PDF, camera và micro. Mỗi buổi {QUESTION_COUNT_MIN} đến {QUESTION_COUNT_MAX}{' '}
            câu. Có ghi hình và giám sát, xem chi tiết ở phòng chờ.
          </p>
        </div>

        <StepAccordion steps={STEPS} />
      </div>
    </section>
  )
}
