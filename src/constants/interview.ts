import type { BadgeProps } from '@/components/ui'
import type {
  InterviewSessionStatus,
  InterviewStatus,
  QuestionDifficulty,
  QuestionDomain,
} from '@/types/interview'

export const SESSION_STATUS_LABEL: Record<InterviewSessionStatus, string> = {
  CREATED: 'Đã tạo',
  IN_PROGRESS: 'Đang diễn ra',
  SUBMITTED: 'Đã nộp',
  SCORING: 'Đang chấm điểm',
  COMPLETED: 'Hoàn thành',
  FAILED: 'Thất bại',
  CANCELLED: 'Đã huỷ',
}

export const SESSION_STATUS_TONE: Record<
  InterviewSessionStatus,
  NonNullable<BadgeProps['tone']>
> = {
  CREATED: 'brand',
  IN_PROGRESS: 'info',
  SUBMITTED: 'info',
  SCORING: 'warning',
  COMPLETED: 'success',
  FAILED: 'danger',
  CANCELLED: 'neutral',
}

/**
 * Nhãn và màu của trạng thái buổi phỏng vấn. Khai báo một chỗ để danh sách,
 * phòng phỏng vấn và dashboard không mỗi nơi hiện một kiểu.
 */
export const STATUS_LABEL: Record<InterviewStatus, string> = {
  draft: 'Nháp',
  in_progress: 'Đang diễn ra',
  completed: 'Hoàn thành',
  cancelled: 'Đã huỷ',
}

export const STATUS_TONE: Record<InterviewStatus, NonNullable<BadgeProps['tone']>> = {
  draft: 'neutral',
  in_progress: 'info',
  completed: 'success',
  cancelled: 'danger',
}

export const QUESTION_COUNT_MIN = 3
export const QUESTION_COUNT_MAX = 10
export const QUESTION_COUNT_DEFAULT = 5

/** Sinh câu hỏi chạy đồng bộ tới ~45 giây, dài hơn REQUEST_TIMEOUT 15 giây. */
export const GENERATE_QUESTIONS_TIMEOUT = 60_000

/** Thời gian chờ tối đa mà UI báo cho người dùng. */
export const GENERATE_EXPECTED_SECONDS = 45

export const DOMAIN_LABEL: Record<QuestionDomain, string> = {
  TECHNICAL: 'Kỹ thuật',
  BEHAVIORAL: 'Hành vi',
  SITUATIONAL: 'Tình huống',
}

export const DOMAIN_TONE: Record<QuestionDomain, NonNullable<BadgeProps['tone']>> = {
  TECHNICAL: 'info',
  BEHAVIORAL: 'brand',
  SITUATIONAL: 'neutral',
}

export const DIFFICULTY_LABEL: Record<QuestionDifficulty, string> = {
  EASY: 'Dễ',
  MEDIUM: 'Trung bình',
  HARD: 'Khó',
}

export const DIFFICULTY_TONE: Record<QuestionDifficulty, NonNullable<BadgeProps['tone']>> = {
  EASY: 'success',
  MEDIUM: 'warning',
  HARD: 'danger',
}

/** Khoá localStorage nhớ mốc bắt đầu đồng hồ của một phiên, để tải lại trang không về 0. */
export const roomClockKey = (sessionPublicId: string) => `interviewiq:room_clock:${sessionPublicId}`

/**
 * Dữ liệu và giám sát trong lúc phỏng vấn. Trang chủ và phòng chờ dùng chung để
 * điều nói trước khi đăng ký luôn khớp với điều nói trước khi bắt đầu.
 */
export const PRIVACY_NOTES = [
  'Khi đang ghi, trình duyệt chép lời bạn nói vào ô trả lời. Một số trình duyệt như Chrome gửi âm thanh tới máy chủ của hãng để làm việc này.',
  'Trong lúc phỏng vấn, hệ thống ghi nhận rời tab, thoát toàn màn hình và phân tích hình camera ngay trên máy bạn (không có mặt, nhiều người, nhìn đi chỗ khác) để người xem xét. Hình không bị gửi đi để phân tích; chỉ loại và thời điểm cảnh báo được lưu vào lịch sử của bạn.',
  'Máy bạn cũng tính một bản tóm tắt nét mặt cho mỗi câu (tỉ lệ thời gian tích cực, bình thản, ngạc nhiên và mức nhìn đi chỗ khác) gửi kèm câu trả lời để hỗ trợ chấm điểm sự tự tin. Chỉ có các con số, không có hình ảnh; đây chỉ là tín hiệu tham khảo.',
]

/**
 * Giữ video câu trả lời nhỏ để upload nhanh: đủ nhìn rõ mặt và nghe rõ lời. Dùng
 * `ideal` để thiết bị không hỗ trợ đúng cỡ này vẫn mở được camera.
 */
export const INTERVIEW_VIDEO_CONSTRAINTS: MediaTrackConstraints = {
  width: { ideal: 640 },
  height: { ideal: 480 },
  frameRate: { ideal: 24 },
}

export const INTERVIEW_RECORDER_BITRATE = {
  videoBitsPerSecond: 500_000,
  audioBitsPerSecond: 64_000,
} as const
