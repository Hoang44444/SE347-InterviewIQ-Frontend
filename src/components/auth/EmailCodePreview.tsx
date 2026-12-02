import { OTP_LENGTH } from '@/constants/auth'

/* Mã ví dụ, chỉ để minh hoạ. */
const SAMPLE_CODE = '482916'.slice(0, OTP_LENGTH).split('')

/**
 * Minh hoạ cho màn xác thực email: một lá thư chứa mã số, từng chữ số hiện lần lượt như đang
 * được nhập. Mã và địa chỉ là ví dụ cố định nên ẩn khỏi trình đọc màn hình.
 */
export function EmailCodePreview() {
  return (
    <div aria-hidden className="flex w-full max-w-md flex-col gap-3">
      <div className="overflow-hidden rounded-panel border border-border bg-surface text-content shadow-modal">
        <div className="border-b border-border bg-surface-muted px-(--space-lg) py-(--space-md)">
          <p className="text-xs text-content-subtle">Từ</p>
          <p className="text-sm font-semibold text-content">InterviewIQ</p>
          <p className="mt-2 text-xs text-content-subtle">Tiêu đề</p>
          <p className="text-sm text-content">Mã xác nhận tài khoản của bạn</p>
        </div>
        <div className="p-(--space-lg)">
          <p className="text-sm text-content-muted">Nhập mã này để hoàn tất đăng ký:</p>
          <div className="mt-4 flex gap-2">
            {SAMPLE_CODE.map((digit, index) => (
              <span
                key={index}
                className="grid h-14 flex-1 animate-rise-in place-items-center rounded-control border border-border bg-surface-muted text-2xl font-semibold text-content tabular-nums"
                style={{ animationDelay: `${0.4 + index * 0.18}s` }}
              >
                {digit}
              </span>
            ))}
          </div>
          <p className="mt-4 text-xs text-content-subtle">Mã có hiệu lực trong 5 phút.</p>
        </div>
      </div>
      <p className="text-xs text-brand-300">Ví dụ minh hoạ</p>
    </div>
  )
}
