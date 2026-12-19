const PURPOSE_LABEL: Record<string, string> = {
  cv_parse: 'Phân tích CV',
  scoring: 'Chấm điểm câu trả lời',
  question_generation: 'Sinh câu hỏi',
  history_insight: 'Nhận xét lịch sử',
  unknown: 'Chưa xác định',
}

/** Nhãn tiếng Việt cho purpose đã biết; purpose lạ giữ nguyên khoá. */
export function purposeLabel(key: string): string {
  return PURPOSE_LABEL[key] ?? key
}

export const PURPOSE_OPTIONS = [
  { value: '', label: 'Mọi mục đích' },
  ...Object.entries(PURPOSE_LABEL).map(([value, label]) => ({ value, label })),
]

const NUMBER = new Intl.NumberFormat('vi-VN')
export function formatCount(value: number | null): string {
  return value === null ? '—' : NUMBER.format(value)
}

/** Chi phí ước tính: số nhỏ vẫn hiện được (vd. $0.0042). */
export function formatUsd(value: number | null): string {
  if (value === null) return '—'
  const digits = value >= 1 ? 2 : 4
  return `$${value.toFixed(digits)}`
}
