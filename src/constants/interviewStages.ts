import type { InterviewSessionStatus } from '@/types/interview'

/** Năm chặng của một buổi: tạo, làm bài, nộp, chấm, có kết quả. */
export const STAGE_COUNT = 5

/** Buổi đang ở chặng nào (0 đến 4). Huỷ không nằm trên đường đi nên trả null. */
export function stageIndex(status: InterviewSessionStatus): number | null {
  switch (status) {
    case 'CREATED':
      return 0
    case 'IN_PROGRESS':
      return 1
    case 'SUBMITTED':
      return 2
    case 'SCORING':
    case 'FAILED':
      return 3
    case 'COMPLETED':
      return 4
    default:
      return null
  }
}

/** Các chặng dùng để lọc danh sách. PROBLEM gom buổi chấm lỗi và buổi đã huỷ. */
export type StageKey = 'CREATED' | 'IN_PROGRESS' | 'SUBMITTED' | 'SCORING' | 'COMPLETED' | 'PROBLEM'

export const STAGE_FILTERS: { key: StageKey; label: string }[] = [
  { key: 'CREATED', label: 'Tạo' },
  { key: 'IN_PROGRESS', label: 'Làm bài' },
  { key: 'SUBMITTED', label: 'Nộp' },
  { key: 'SCORING', label: 'Chấm' },
  { key: 'COMPLETED', label: 'Kết quả' },
  { key: 'PROBLEM', label: 'Lỗi hoặc huỷ' },
]
