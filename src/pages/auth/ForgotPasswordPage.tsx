import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  AuthHeading,
  AuthSteps,
  AuthSubmitButton,
  MailIcon,
  OtpInput,
  PasswordField,
} from '@/components/auth'
import { Button, Input, PasswordInput, Stack, TransitionLink } from '@/components/ui'
import {
  AUTH_ERROR_MESSAGES,
  EMAIL_PATTERN,
  OTP_LENGTH,
  OTP_MAX_ATTEMPTS,
  OTP_RESEND_COOLDOWN_SECONDS,
  OTP_TTL_MINUTES,
  OTP_VERIFIED_PAUSE_MS,
} from '@/constants/auth'
import { useAuth } from '@/hooks/useAuth'
import { useCountdown } from '@/hooks/useCountdown'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useToast } from '@/hooks/useToast'
import { ROUTES } from '@/routes/paths'
import { authService } from '@/services/authService'
import { getErrorMessage, isApiError } from '@/utils/apiError'
import { formatDuration } from '@/utils/format'
import { formatPasswordServerError, validateNewPassword } from '@/utils/passwordPolicy'

const STEPS = ['Nhập email', 'Nhập mã xác nhận', 'Đặt mật khẩu mới'] as const

type Step = 1 | 2 | 3

/**
 * Quên mật khẩu, ba bước trên cùng một trang: nhập email → nhập OTP → đặt mật khẩu mới.
 *
 * Gộp một trang vì reset token chỉ được giữ trong memory (không localStorage, không
 * URL): tách thành ba route thì phải đẩy token qua chỗ lưu nào đó mới sống sót
 * được lần chuyển trang. Đổi lại, F5 giữa luồng là phải xin mã mới — chấp nhận
 * được, vì mã cũng chỉ sống 5 phút.
 */
export function ForgotPasswordPage() {
  useDocumentTitle('Quên mật khẩu')
  const navigate = useNavigate()
  const toast = useToast()
  const { logout } = useAuth()

  const [step, setStep] = useState<Step>(1)

  // Email đã chuẩn hoá (trim + chữ thường) sau khi bước 1 thành công.
  const [email, setEmail] = useState('')
  const [emailInput, setEmailInput] = useState('')
  const [emailError, setEmailError] = useState('')

  const [otp, setOtp] = useState('')
  const [otpError, setOtpError] = useState('')
  const otpRef = useRef<HTMLInputElement>(null)
  // Mã đúng: sáu ô gom thành dấu tick, chờ hiệu ứng chạy xong rồi mới sang bước 3.
  const [isOtpVerified, setIsOtpVerified] = useState(false)
  const nextStepTimerRef = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(nextStepTimerRef.current), [])

  /** Chỉ sống trong state: không ghi xuống localStorage, không đưa vào URL. */
  const [resetToken, setResetToken] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [newPasswordError, setNewPasswordError] = useState('')
  const [confirmError, setConfirmError] = useState('')

  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isResending, setIsResending] = useState(false)

  const cooldown = useCountdown(0)

  // Ô OTP bị khoá trong lúc chờ API nên mất focus; có lỗi thì trả focus để gõ lại ngay.
  useEffect(() => {
    if (step === 2 && otpError && !isSubmitting) otpRef.current?.focus()
  }, [step, otpError, isSubmitting])

  /** Về bước 1 khi mã hoặc token không còn dùng được. */
  function restartFlow(reason: string) {
    // Đang chờ dấu tick mà quay lại thì huỷ, không để trang tự nhảy sang bước 3.
    window.clearTimeout(nextStepTimerRef.current)
    setIsOtpVerified(false)
    setIsSubmitting(false)
    setStep(1)
    setOtp('')
    setResetToken('')
    setNewPassword('')
    setConfirmPassword('')
    setNewPasswordError('')
    setConfirmError('')
    setOtpError('')
    cooldown.reset(0)
    setFormError(reason)
  }

  /* ---------- Bước 1: nhập email ---------- */

  /** Gửi mã và bắt đầu đếm ngược; dùng cho cả lần đầu và lần gửi lại. */
  async function sendOtp(target: string) {
    await authService.requestPasswordReset({ email: target })
    cooldown.reset(OTP_RESEND_COOLDOWN_SECONDS, true)
  }

  async function handleEmailSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError('')

    const target = emailInput.trim().toLowerCase()
    if (!target) {
      setEmailError('Vui lòng nhập email')
      return
    }
    if (!EMAIL_PATTERN.test(target)) {
      setEmailError('Email không đúng định dạng')
      return
    }
    setEmailError('')

    setIsSubmitting(true)
    try {
      await sendOtp(target)
      setEmail(target)
      setStep(2)
    } catch (cause) {
      /*
       * 429 = email này vừa được gửi mã chưa quá 60 giây. Mã đó vẫn còn hiệu lực
       * nên cứ đi tiếp sang bước nhập mã, chỉ chặn nút gửi lại cho trọn một lượt.
       */
      if (isApiError(cause) && cause.status === 429) {
        setEmail(target)
        cooldown.reset(OTP_RESEND_COOLDOWN_SECONDS, true)
        setStep(2)
        setFormError('Mã xác nhận vừa được gửi tới email này. Hãy kiểm tra hộp thư.')
        return
      }
      if (isApiError(cause) && cause.status === 400 && cause.errors?.email?.length) {
        setEmailError('Email không đúng định dạng')
        return
      }
      setFormError(getErrorMessage(cause, 'Không gửi được mã. Vui lòng thử lại.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  /* ---------- Bước 2: nhập OTP ---------- */

  async function verifyOtp(code: string) {
    setFormError('')
    setOtpError('')
    setIsSubmitting(true)
    try {
      const { resetToken: token } = await authService.verifyPasswordResetOtp({ email, otp: code })
      // Giữ isSubmitting để ô và nút vẫn khoá trong lúc dấu tick chạy.
      setIsOtpVerified(true)
      nextStepTimerRef.current = window.setTimeout(() => {
        setResetToken(token)
        setIsOtpVerified(false)
        setIsSubmitting(false)
        setStep(3)
      }, OTP_VERIFIED_PAUSE_MS)
    } catch (cause) {
      setIsSubmitting(false)
      setOtp('')
      // Sai quá OTP_MAX_ATTEMPTS lần: backend đã xoá mã nên được gửi lại ngay.
      if (isApiError(cause) && cause.status === 429) {
        cooldown.reset(0)
        setOtpError(`Bạn đã nhập sai ${OTP_MAX_ATTEMPTS} lần. Hãy gửi lại mã mới.`)
        return
      }
      if (isApiError(cause) && cause.status === 400) {
        setOtpError('Mã không đúng hoặc đã hết hạn.')
        return
      }
      setOtpError(getErrorMessage(cause, 'Không xác nhận được mã. Vui lòng thử lại.'))
    }
  }

  function handleOtpChange(next: string) {
    setOtp(next)
    if (otpError) setOtpError('')
    // Nhập hoặc dán đủ 6 số thì tự xác nhận, khỏi phải bấm nút.
    if (next.length === OTP_LENGTH && otp.length !== OTP_LENGTH) void verifyOtp(next)
  }

  function handleOtpSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (otp.length === OTP_LENGTH && !isSubmitting) void verifyOtp(otp)
  }

  async function handleResend() {
    setFormError('')
    setOtpError('')
    setIsResending(true)
    try {
      await sendOtp(email)
      setOtp('')
      otpRef.current?.focus()
      toast.success('Đã gửi mã mới', `Kiểm tra hộp thư ${email}.`)
    } catch (cause) {
      // Mã vừa được gửi từ nơi khác (tab khác chẳng hạn): chờ trọn một lượt cho chắc.
      if (isApiError(cause) && cause.status === 429) {
        cooldown.reset(OTP_RESEND_COOLDOWN_SECONDS, true)
        setOtpError('Mã vừa được gửi gần đây. Vui lòng đợi rồi thử lại.')
        return
      }
      setOtpError(getErrorMessage(cause, 'Không gửi lại được mã. Vui lòng thử lại.'))
    } finally {
      setIsResending(false)
    }
  }

  /* ---------- Bước 3: đặt mật khẩu mới ---------- */

  function handleResetError(cause: unknown) {
    if (isApiError(cause) && cause.status === 400) {
      // Token hết hạn, đã dùng rồi, hoặc sai: phải xin mã mới từ đầu.
      if (
        cause.message === AUTH_ERROR_MESSAGES.invalidResetToken ||
        cause.errors?.resetToken?.length ||
        cause.errors?.email?.length
      ) {
        restartFlow('Mã đặt lại đã hết hạn hoặc đã dùng. Vui lòng xin mã mới.')
        return
      }
      const messages = cause.errors?.newPassword
      setNewPasswordError(
        messages?.length ? formatPasswordServerError(messages) : 'Mật khẩu mới không hợp lệ',
      )
      return
    }
    setFormError(getErrorMessage(cause, 'Không đặt lại được mật khẩu. Vui lòng thử lại.'))
  }

  async function handleResetSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError('')

    // Luật mật khẩu mới dùng chung với form đăng ký và đổi mật khẩu.
    const passwordError = validateNewPassword(newPassword, 'Vui lòng nhập mật khẩu mới')
    const mismatch = !passwordError && confirmPassword !== newPassword
    setNewPasswordError(passwordError ?? '')
    setConfirmError(mismatch ? 'Mật khẩu nhập lại không khớp' : '')
    if (passwordError || mismatch) return

    setIsSubmitting(true)
    try {
      await authService.resetPassword({ email, resetToken, newPassword })
      /*
       * Backend đã thu hồi refresh token của mọi thiết bị. Nếu máy này đang có
       * phiên (đổi mật khẩu hộ chính mình chẳng hạn) thì phiên đó đã chết, phải
       * xoá đi chứ không để lại token không dùng được.
       */
      try {
        await logout()
      } catch {
        // logout() đã xoá phiên trong finally; lời gọi API lỗi cũng không sao.
      }
      toast.success('Đã đặt lại mật khẩu', 'Hãy đăng nhập bằng mật khẩu mới.')
      navigate(ROUTES.login, { replace: true })
    } catch (cause) {
      handleResetError(cause)
      setIsSubmitting(false)
    }
  }

  /* ---------- Giao diện ---------- */

  const alert = formError && (
    <p role="alert" className="rounded-control bg-danger-50 px-3 py-2 text-sm text-danger-700">
      {formError}
    </p>
  )

  return (
    <Stack gap="lg">
      <AuthSteps steps={STEPS} current={step} label="Các bước đặt lại mật khẩu" />

      {step === 1 && (
        <>
          <AuthHeading title="Quên mật khẩu">
            Nhập email của tài khoản. Nếu email đã đăng ký, chúng tôi sẽ gửi mã xác nhận{' '}
            {OTP_LENGTH} số tới hộp thư đó.
          </AuthHeading>

          {/* noValidate: tự báo lỗi dưới từng ô cho đồng bộ, không dùng bong bóng của trình duyệt. */}
          <form noValidate onSubmit={handleEmailSubmit}>
            <Stack gap="md">
              <Input
                id="forgot-email"
                label="Email"
                type="email"
                autoComplete="email"
                required
                autoFocus
                value={emailInput}
                onChange={(event: ChangeEvent<HTMLInputElement>) => {
                  setEmailInput(event.target.value)
                  setEmailError('')
                  setFormError('')
                }}
                error={emailError || undefined}
                placeholder="ban@example.com"
              />

              {alert}

              <AuthSubmitButton isLoading={isSubmitting} className="mt-2">
                Gửi mã xác nhận
              </AuthSubmitButton>
            </Stack>
          </form>

          <p className="text-center text-sm text-content-muted">
            Nhớ ra mật khẩu rồi?{' '}
            <TransitionLink
              to={ROUTES.login}
              className="font-medium text-brand-600 hover:underline"
            >
              Đăng nhập
            </TransitionLink>
          </p>
        </>
      )}

      {step === 2 && (
        <>
          <AuthHeading title="Nhập mã xác nhận" icon={<MailIcon />}>
            Nếu <span className="font-medium break-all text-content">{email}</span> đã đăng ký thì
            mã {OTP_LENGTH} số vừa được gửi tới hộp thư đó. Mã có hiệu lực trong {OTP_TTL_MINUTES}{' '}
            phút.
          </AuthHeading>

          <form noValidate onSubmit={handleOtpSubmit}>
            <Stack gap="md">
              <OtpInput
                ref={otpRef}
                label={`Mã xác nhận ${OTP_LENGTH} số`}
                value={otp}
                onChange={handleOtpChange}
                error={otpError || undefined}
                disabled={isSubmitting}
                status={isOtpVerified ? 'verified' : isSubmitting ? 'checking' : 'idle'}
                autoFocus
              />

              {alert}

              <AuthSubmitButton isLoading={isSubmitting} disabled={otp.length !== OTP_LENGTH}>
                Xác nhận mã
              </AuthSubmitButton>
            </Stack>
          </form>

          <div className="flex flex-col items-center gap-2 text-center text-sm text-content-muted">
            <p>
              Không thấy email? Kiểm tra cả thư mục Spam, hoặc{' '}
              {cooldown.secondsLeft > 0 ? (
                <span>
                  gửi lại sau{' '}
                  <span className="font-medium text-content tabular-nums">
                    {formatDuration(cooldown.secondsLeft)}
                  </span>
                </span>
              ) : (
                <Button
                  variant="link"
                  size="sm"
                  isLoading={isResending}
                  disabled={isOtpVerified}
                  onClick={() => void handleResend()}
                  className="h-auto px-0 align-baseline"
                >
                  gửi lại mã
                </Button>
              )}
              .
            </p>
            <p>
              Nhập sai email?{' '}
              <Button
                variant="link"
                size="sm"
                disabled={isOtpVerified}
                onClick={() => restartFlow('')}
                className="h-auto px-0 align-baseline"
              >
                Quay lại sửa
              </Button>
            </p>
          </div>
        </>
      )}

      {step === 3 && (
        <>
          <AuthHeading title="Đặt mật khẩu mới">
            Mật khẩu mới cho <span className="font-medium break-all text-content">{email}</span>.
            Đặt xong, mọi thiết bị đang đăng nhập sẽ bị đăng xuất.
          </AuthHeading>

          <form noValidate onSubmit={handleResetSubmit}>
            <Stack gap="md">
              <PasswordField
                id="forgot-new-password"
                label="Mật khẩu mới"
                autoFocus
                value={newPassword}
                onChange={(event: ChangeEvent<HTMLInputElement>) => {
                  setNewPassword(event.target.value)
                  setNewPasswordError('')
                  setFormError('')
                }}
                error={newPasswordError || undefined}
                showUnmet={Boolean(newPasswordError)}
              />
              <PasswordInput
                id="forgot-confirm-password"
                label="Nhập lại mật khẩu mới"
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(event: ChangeEvent<HTMLInputElement>) => {
                  setConfirmPassword(event.target.value)
                  setConfirmError('')
                }}
                error={confirmError || undefined}
              />

              {alert}

              <AuthSubmitButton isLoading={isSubmitting} className="mt-2">
                Đặt lại mật khẩu
              </AuthSubmitButton>
            </Stack>
          </form>
        </>
      )}
    </Stack>
  )
}
