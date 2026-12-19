import { BrandLogo } from '@/components/brand/BrandLogo'
import { Footer, type FooterSection, type FooterSocialLink } from '@/components/ui'
import { APP_NAME } from '@/constants'
import { ROUTES } from '@/routes/paths'

const REPO_URL = 'https://github.com/Hoang44444/SE347-InterviewIQ-Frontend'

const MEMBER_SECTIONS: FooterSection[] = [
  {
    title: 'Luyện tập',
    links: [
      { to: ROUTES.interviews, label: 'Phòng phỏng vấn' },
      { to: ROUTES.interviewNew, label: 'Tạo buổi mới' },
      { to: ROUTES.questionBank, label: 'Ngân hàng câu hỏi' },
    ],
  },
  {
    title: 'Tiến độ',
    links: [
      { to: ROUTES.dashboard, label: 'Tổng quan' },
      { to: ROUTES.history, label: 'Lịch sử' },
    ],
  },
  {
    title: 'Tài khoản',
    links: [
      { to: ROUTES.cvs, label: 'CV của tôi' },
      { to: ROUTES.profile, label: 'Hồ sơ' },
    ],
  },
]

/** Admin chỉ quản trị nên chân trang chỉ dẫn tới khu quản trị và hồ sơ, như menu trên cùng. */
const ADMIN_SECTIONS: FooterSection[] = [
  {
    title: 'Quản trị',
    links: [
      { to: ROUTES.adminUsers, label: 'Người dùng' },
      { to: ROUTES.adminLlmUsage, label: 'Chi phí LLM' },
      { to: ROUTES.adminQuestionBank, label: 'Ngân hàng chung' },
    ],
  },
  {
    title: 'Tài khoản',
    links: [{ to: ROUTES.profile, label: 'Hồ sơ' }],
  },
]

const GUEST_SECTIONS: FooterSection[] = [
  {
    title: 'Bắt đầu',
    links: [
      { to: ROUTES.register, label: 'Đăng ký' },
      { to: ROUTES.login, label: 'Đăng nhập' },
      { to: ROUTES.forgotPassword, label: 'Quên mật khẩu' },
    ],
  },
]

/** Logo GitHub (Simple Icons), vẽ thẳng để khỏi thêm thư viện icon chỉ vì một biểu tượng. */
function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 fill-current" aria-hidden>
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  )
}

const SOCIAL_LINKS: FooterSocialLink[] = [
  { icon: <GitHubIcon />, href: REPO_URL, label: 'Mã nguồn trên GitHub' },
]

export interface AppFooterProps {
  isAuthenticated: boolean
  isAdmin?: boolean
  hidden?: boolean
}

/**
 * Chân trang của app, dựng từ Footer trong design system. Chỉ dẫn tới những trang có thật,
 * và chỉ một biểu tượng mạng xã hội là repo GitHub của dự án vì nhóm chưa có tài khoản nào khác.
 */
export function AppFooter({ isAuthenticated, isAdmin = false, hidden }: AppFooterProps) {
  const sections = !isAuthenticated ? GUEST_SECTIONS : isAdmin ? ADMIN_SECTIONS : MEMBER_SECTIONS
  return (
    <Footer
      hidden={hidden}
      tone="dark"
      brand={<BrandLogo name={APP_NAME} inverted />}
      brandTo={ROUTES.home}
      description="Câu hỏi đến từ chính CV của bạn. Luyện phỏng vấn với AI đến khi trả lời tự tin."
      sections={sections}
      socialLinks={SOCIAL_LINKS}
      copyright={`© ${new Date().getFullYear()} ${APP_NAME}. Đồ án môn SE347.`}
    />
  )
}
