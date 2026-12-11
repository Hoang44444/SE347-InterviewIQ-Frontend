const STEPS = [
  {
    title: 'Tải CV của bạn',
    desc: 'AI đọc file PDF rồi soạn câu hỏi Kỹ thuật, Hành vi và Tình huống bám theo CV. Dán thêm mô tả công việc để câu hỏi sát vị trí bạn nhắm tới.',
  },
  {
    title: 'Trả lời trước camera',
    desc: 'Mỗi lần một câu, ghi thành video. Lời bạn nói được chép thành chữ để sửa lại trước khi nộp.',
  },
  {
    title: 'Đọc điểm và nhận xét',
    desc: 'Vài phút sau khi nộp, bạn có điểm cho cả buổi, điểm mạnh và chỗ cần cải thiện. Lịch sử cho thấy bạn thay đổi ra sao qua từng buổi.',
  },
]

/** Ba bước của một buổi luyện tập, theo đúng thứ tự người dùng sẽ đi qua. */
export function SessionSteps() {
  return (
    <section aria-labelledby="session-steps-title">
      <h2 id="session-steps-title" className="text-2xl font-bold tracking-tight text-content">
        Một buổi luyện tập gồm ba bước
      </h2>

      <ol className="mt-6 grid gap-6 md:grid-cols-3 md:gap-8">
        {STEPS.map((step, index) => (
          <li key={step.title} className="border-t border-border-strong pt-4">
            <div className="flex items-center gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-600 text-sm font-semibold text-white">
                {index + 1}
              </span>
              <h3 className="font-semibold text-content">{step.title}</h3>
            </div>
            <p className="mt-3 text-content-muted">{step.desc}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
