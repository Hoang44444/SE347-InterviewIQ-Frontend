import type { ReactNode } from 'react'
import { Outlet, useLocation } from 'react-router-dom'

import { CvAnalysisPreview, EmailCodePreview, ProgressPreview } from '@/components/auth'
import { BrandLogo } from '@/components/brand/BrandLogo'
import { StudioBackdrop, TransitionLink } from '@/components/ui'
import { APP_NAME } from '@/constants'
import { OTP_LENGTH } from '@/constants/auth'
import { ROUTES } from '@/routes/paths'

interface AsideContent {
  title: string
  text: string
  visual: ReactNode
}

/** Mỗi màn có một hình riêng, đúng việc người dùng đang làm ở đó. */
const ASIDE_BY_PATH: Record<string, AsideContent> = {
  [ROUTES.login]: {
    title: 'Quay lại và luyện tiếp.',
    text: 'Mỗi buổi được chấm điểm và lưu lại, để bạn thấy mình tiến bộ qua từng lần.',
    visual: <ProgressPreview />,
  },
  [ROUTES.register]: {
    title: 'Từ CV của bạn đến buổi phỏng vấn thử.',
    text: `${APP_NAME} đọc CV, đặt câu hỏi theo vị trí bạn nhắm tới và chấm điểm từng câu trả lời.`,
    visual: <CvAnalysisPreview />,
  },
  [ROUTES.registerVerify]: {
    title: 'Kiểm tra email của bạn.',
    text: `Chúng tôi vừa gửi mã xác nhận gồm ${OTP_LENGTH} chữ số. Nhập mã để hoàn tất đăng ký.`,
    visual: <EmailCodePreview />,
  },
}

/**
 * Khung chung của đăng nhập, đăng ký và xác thực OTP.
 *
 * Màn rộng chia đôi toàn bề ngang. Bên trái là "phòng thu tối" cùng màu với logo và khung
 * camera, có một vệt đèn rọi từ trên xuống; mọi thứ ở đó chung một mép trái. Bên phải là nền
 * trắng, form đặt thẳng lên nền, không bọc trong thẻ. Điện thoại và máy tính bảng giữ nền
 * studio sáng với form trong một thẻ.
 */
export function AuthLayout() {
  const { pathname } = useLocation()
  const aside = ASIDE_BY_PATH[pathname] ?? ASIDE_BY_PATH[ROUTES.register]

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <StudioBackdrop light="soft" />

      {/* view-transition-name: phần đứng yên giữa đăng nhập và đăng ký không bị cross-fade theo cả trang. */}
      <aside className="hidden bg-[radial-gradient(70%_45%_at_50%_0%,var(--color-brand-800),var(--color-brand-950))] text-white [view-transition-name:auth-aside] lg:block">
        <div className="mx-auto flex min-h-screen w-full max-w-xl animate-rise-in flex-col justify-between gap-(--space-xl) px-(--space-xl) py-(--space-xl)">
          <TransitionLink
            to={ROUTES.home}
            className="self-start rounded-control focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            <BrandLogo name={APP_NAME} tone="inverse" />
          </TransitionLink>

          <div className="flex flex-col gap-(--space-xl)">
            <div className="flex flex-col gap-3">
              <p className="max-w-md text-3xl font-semibold tracking-tight text-balance xl:text-4xl">
                {aside.title}
              </p>
              <p className="max-w-md text-brand-200">{aside.text}</p>
            </div>
            {aside.visual}
          </div>

          <p className="text-sm text-brand-300">
            &copy; {new Date().getFullYear()} {APP_NAME} &middot; Đồ án SE347
          </p>
        </div>
      </aside>

      <main className="flex min-h-screen items-center justify-center px-4 py-12 [view-transition-name:auth-panel] lg:bg-surface">
        <div className="w-full max-w-form">
          <TransitionLink
            to={ROUTES.home}
            className="mb-6 flex justify-center rounded-control focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600 lg:hidden"
          >
            <BrandLogo name={APP_NAME} />
          </TransitionLink>
          {/* Thẻ chỉ có trên màn nhỏ; từ lg form nằm thẳng trên nền trắng. */}
          <div className="animate-rise-in rounded-panel border border-border bg-surface p-(--space-xl) shadow-card [view-transition-name:auth-card] stagger-1 lg:rounded-none lg:border-0 lg:p-0 lg:shadow-none">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  )
}
