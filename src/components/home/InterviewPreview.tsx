const LEVEL_BARS = [0, 0.25, 0.1, 0.4, 0.15, 0.35]

/**
 * Minh hoạ ngắn gọn cho trang chủ: khung ghi hình có chip REC, thanh mức âm và câu hỏi hiện
 * tại, đúng thứ người dùng thấy trong phòng phỏng vấn. Khác với hình CV ở trang đăng nhập.
 * Nội dung là ví dụ cố định nên ẩn khỏi trình đọc màn hình.
 */
export function InterviewPreview() {
  return (
    <div aria-hidden className="mx-auto w-full max-w-xs">
      <div className="overflow-hidden rounded-panel border border-border bg-surface shadow-popover">
        <div className="relative aspect-video bg-brand-950">
          {/* Bóng người đơn giản: đầu và vai, không phải ảnh thật của ai. */}
          <svg viewBox="0 0 160 90" className="absolute inset-0 size-full">
            <circle cx="80" cy="38" r="15" className="fill-brand-800" />
            <path d="M44 90c0-20 16-31 36-31s36 11 36 31Z" className="fill-brand-800" />
          </svg>
          <span className="absolute top-3 left-3 inline-flex items-center gap-2 rounded-full bg-danger-600 px-3 py-1 text-xs font-semibold text-white tabular-nums">
            <span className="size-2 animate-pulse rounded-full bg-white" />
            REC 00:48
          </span>
          <div className="absolute bottom-3 left-3 flex h-4 items-end gap-0.5 rounded-full bg-content/70 px-2 py-1">
            {LEVEL_BARS.map((delay, index) => (
              <span
                key={index}
                className="h-full w-1 origin-bottom animate-level rounded-full bg-success-600"
                style={{ animationDelay: `${delay}s` }}
              />
            ))}
          </div>
        </div>
        <div className="p-(--space-md)">
          <div className="flex items-baseline justify-between text-xs">
            <span className="font-semibold text-brand-700">Câu 2/5</span>
            <span className="text-content-muted tabular-nums">00:48 / 02:00</span>
          </div>
          <p className="mt-1 text-sm font-semibold text-content">
            Hãy kể về một dự án bạn tự hào nhất.
          </p>
          <div className="mt-3 h-1.5 rounded-full bg-surface-sunken">
            <div className="h-full w-2/5 origin-left animate-grow-x rounded-full bg-brand-600" />
          </div>
        </div>
      </div>
      <p className="mt-2 text-xs text-content-subtle">Ví dụ minh hoạ</p>
    </div>
  )
}
