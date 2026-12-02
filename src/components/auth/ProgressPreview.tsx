/* Điểm tổng của năm buổi gần nhất (ví dụ), thang 0-10. */
const SESSIONS = [
  { label: 'Buổi 1', score: 6.4 },
  { label: 'Buổi 2', score: 6.9 },
  { label: 'Buổi 3', score: 7.3 },
  { label: 'Buổi 4', score: 7.6 },
  { label: 'Buổi 5', score: 8.2 },
]

const MAX_SCORE = 10

/**
 * Minh hoạ cho màn đăng nhập: người dùng quay lại để thấy mình tiến bộ. Một biểu đồ cột điểm
 * qua các buổi, cột cuối nổi bật cùng mức tăng so với buổi trước. Chạy một lần khi vào trang.
 * Số liệu là ví dụ cố định nên ẩn khỏi trình đọc màn hình.
 */
export function ProgressPreview() {
  const last = SESSIONS[SESSIONS.length - 1]
  const previous = SESSIONS[SESSIONS.length - 2]
  const delta = (last.score - previous.score).toFixed(1).replace('.', ',')

  return (
    <div aria-hidden className="flex w-full max-w-md flex-col gap-3">
      <div className="rounded-panel border border-border bg-surface p-(--space-lg) text-content shadow-modal">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-content-muted">Điểm buổi gần nhất</p>
            <p className="mt-1 text-3xl font-bold text-content tabular-nums">
              {last.score.toFixed(1).replace('.', ',')}
              <span className="ml-1 text-base font-medium text-content-subtle">/ 10</span>
            </p>
          </div>
          <span
            className="animate-rise-in rounded-full bg-success-50 px-3 py-1 text-sm font-semibold whitespace-nowrap text-success-700 tabular-nums"
            style={{ animationDelay: '1.4s' }}
          >
            +{delta} điểm
          </span>
        </div>

        {/* Mỗi cột cao theo điểm, mọc từ đáy lên bằng scaleY. */}
        <div className="mt-6 flex h-40 items-end gap-3 border-b border-border">
          {SESSIONS.map((session, index) => {
            const isLast = index === SESSIONS.length - 1
            return (
              <div key={session.label} className="flex h-full flex-1 flex-col justify-end gap-1">
                <span
                  className="animate-rise-in text-center text-xs font-semibold text-content-muted tabular-nums"
                  style={{ animationDelay: `${0.5 + index * 0.15}s` }}
                >
                  {session.score.toFixed(1).replace('.', ',')}
                </span>
                <div
                  className={`animate-grow-y origin-bottom rounded-t-control ${
                    isLast ? 'bg-brand-600' : 'bg-brand-200'
                  }`}
                  style={{
                    height: `${(session.score / MAX_SCORE) * 100}%`,
                    animationDelay: `${0.3 + index * 0.15}s`,
                  }}
                />
              </div>
            )
          })}
        </div>
        <div className="mt-2 flex gap-3">
          {SESSIONS.map((session) => (
            <span key={session.label} className="flex-1 text-center text-xs text-content-subtle">
              {session.label}
            </span>
          ))}
        </div>
      </div>
      <p className="text-xs text-brand-300">Ví dụ minh hoạ</p>
    </div>
  )
}
