import { AiInterviewer } from '@/components/home/AiInterviewer'
import { BeforeYouStart } from '@/components/home/BeforeYouStart'
import { SampleResult } from '@/components/home/SampleResult'
import { SessionSteps } from '@/components/home/SessionSteps'
import { TransitionLink } from '@/components/ui'
import { QUESTION_COUNT_MAX, QUESTION_COUNT_MIN } from '@/constants/interview'
import { useAuth } from '@/hooks/useAuth'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { ROUTES } from '@/routes/paths'

/** Hành động chính của trang: khách thì đăng ký, người đã đăng nhập thì vào tập luôn. */
function StartLink() {
  const { isAuthenticated } = useAuth()

  return (
    <TransitionLink
      to={isAuthenticated ? ROUTES.interviews : ROUTES.register}
      className="inline-flex min-h-12 items-center rounded-control bg-brand-600 px-6 font-medium text-white transition duration-200 ease-out-soft hover:-translate-y-0.5 hover:bg-brand-700 hover:shadow-popover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 active:translate-y-0"
    >
      {isAuthenticated ? 'Vào luyện tập' : 'Bắt đầu miễn phí'}
    </TransitionLink>
  )
}

export function HomePage() {
  useDocumentTitle('Trang chủ')

  return (
    <div className="flex flex-col gap-16">
      <section className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] lg:gap-12 lg:py-8">
        <div>
          <h1 className="max-w-xl animate-rise-in text-4xl leading-tight font-bold tracking-tight text-balance text-content stagger-1 sm:text-5xl">
            {/* Khoảng trắng không ngắt để "câu hỏi" không bị tách hai dòng. */}
            Phỏng vấn thử với câu&nbsp;hỏi từ chính CV của bạn
          </h1>
          <p className="mt-4 max-w-xl animate-rise-in text-lg text-content-muted stagger-2">
            Tải CV, dán mô tả công việc bạn muốn ứng tuyển, rồi trả lời trước camera. Nộp bài xong
            vài phút là có điểm và nhận xét.
          </p>
          {/* Animation đặt ở khung ngoài để không đè transform hover của nút. */}
          <div className="mt-6 animate-rise-in stagger-3">
            <StartLink />
            <p className="mt-3 text-sm text-content-muted">
              Chuẩn bị sẵn CV dạng PDF, camera và micro. Mỗi buổi {QUESTION_COUNT_MIN} đến{' '}
              {QUESTION_COUNT_MAX} câu.
            </p>
          </div>
        </div>

        <div className="animate-rise-in stagger-4">
          <AiInterviewer />
        </div>
      </section>

      <SessionSteps />
      <SampleResult />
      <BeforeYouStart />

      <section
        aria-labelledby="closing-title"
        className="flex flex-col items-center gap-4 border-t border-border pt-12 pb-4 text-center"
      >
        <h2 id="closing-title" className="text-2xl font-bold tracking-tight text-balance">
          Thử một buổi với CV của bạn
        </h2>
        <StartLink />
      </section>
    </div>
  )
}
