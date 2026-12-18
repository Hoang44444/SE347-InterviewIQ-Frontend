import { AuthSteps } from './AuthSteps'

const STEPS = ['Thông tin tài khoản', 'Xác nhận email'] as const

export interface RegisterStepsProps {
  /** Bước đang làm, đếm từ 1. */
  current: 1 | 2
}

/** Cho người dùng biết trước rằng sau form còn một bước nhập mã gửi qua email. */
export function RegisterSteps({ current }: RegisterStepsProps) {
  return <AuthSteps steps={STEPS} current={current} label="Các bước đăng ký" />
}
