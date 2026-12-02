import { useRef, useState } from 'react'

const SKILLS = ['React', 'TypeScript', 'Node.js', 'PostgreSQL']

/* Ba trụ cột chấm điểm theo Rubric v2.0 (xem SCORE_CRITERIA), điểm là ví dụ. */
const CRITERIA = [
  { label: 'Nội dung', score: '8,5', width: 'w-[85%]' },
  { label: 'Phù hợp CV/JD', score: '8,0', width: 'w-[80%]' },
  { label: 'Tự tin', score: '7,8', width: 'w-[78%]' },
]

/** Một dòng chữ giữ chỗ trên tờ CV, chỉ cần có hình dạng của đoạn văn. */
function Line({ width }: { width: string }) {
  return <div className={`h-1.5 rounded-full bg-surface-sunken ${width}`} />
}

/**
 * Minh hoạ bằng hình: một tờ CV được quét, các kỹ năng sáng lên, rồi ba tiêu chí đánh giá
 * đầy dần. Chạy một lần khi vào trang và chạy lại khi rê chuột. Điểm và nội dung là ví dụ cố
 * định, không phải dữ liệu thật nên ẩn khỏi trình đọc màn hình.
 */
export function CvAnalysisPreview() {
  const [run, setRun] = useState(0)
  const lastRunAt = useRef(0)

  // Chỉ chạy lại khi lượt trước đã xong, để rê chuột qua lại không làm hiệu ứng giật.
  function replay() {
    const now = performance.now()
    if (now - lastRunAt.current < 3200) return
    lastRunAt.current = now
    setRun((count) => count + 1)
  }

  return (
    <div
      aria-hidden
      onPointerEnter={(event) => event.pointerType === 'mouse' && replay()}
      className="flex w-full max-w-md flex-col gap-3"
    >
      {/* Một bố cục: tờ CV ở trên, thẻ đánh giá lệch phải và đè lên mép dưới của nó. */}
      <div
        key={`cv-${run}`}
        className="relative w-11/12 overflow-hidden rounded-panel border border-border bg-surface p-(--space-md) text-content shadow-modal"
      >
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
            NA
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-content">Nguyễn Văn A</p>
            <p className="text-xs text-content-muted">Frontend Developer</p>
          </div>
        </div>

        <p className="mt-4 text-xs font-semibold tracking-wide text-content-subtle uppercase">
          Kỹ năng
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {SKILLS.map((skill, index) => (
            <span
              key={skill}
              className="animate-chip-hit rounded-full bg-surface-sunken px-3 py-1 text-xs font-medium text-content-subtle"
              style={{ animationDelay: `${0.7 + index * 0.3}s` }}
            >
              {skill}
            </span>
          ))}
        </div>

        <p className="mt-4 text-xs font-semibold tracking-wide text-content-subtle uppercase">
          Kinh nghiệm
        </p>
        <div className="mt-2 flex flex-col gap-2">
          <Line width="w-full" />
          <Line width="w-4/5" />
        </div>

        <p className="mt-4 text-xs font-semibold tracking-wide text-content-subtle uppercase">
          Dự án
        </p>
        <div className="mt-2 flex flex-col gap-2">
          <Line width="w-11/12" />
          <Line width="w-3/5" />
        </div>

        {/* Dải quét: cao 1/4 khung, đi từ trên xuống rồi tắt. */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1/4 animate-scan bg-linear-to-b from-transparent via-brand-200 to-transparent" />
      </div>

      <div
        key={`score-${run}`}
        className="relative -mt-(--space-xl) ml-auto w-4/5 rounded-panel border border-border bg-surface p-(--space-md) text-content shadow-modal"
      >
        <div className="flex items-baseline justify-between">
          <p className="text-sm font-semibold text-content">Đánh giá sau buổi phỏng vấn</p>
          <p
            className="animate-rise-in text-lg font-bold text-success-700 tabular-nums"
            style={{ animationDelay: '2.6s' }}
          >
            8,2
          </p>
        </div>
        <div className="mt-3 flex flex-col gap-3">
          {CRITERIA.map((criterion, index) => (
            <div key={criterion.label}>
              <div className="flex items-baseline justify-between text-xs text-content-muted">
                <span>{criterion.label}</span>
                <span className="font-semibold text-content tabular-nums">{criterion.score}</span>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-surface-sunken">
                <div
                  className={`h-full origin-left animate-grow-x rounded-full bg-success-600 ${criterion.width}`}
                  style={{ animationDelay: `${2 + index * 0.2}s` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
      <p className="text-xs text-brand-300">Ví dụ minh hoạ</p>
    </div>
  )
}
