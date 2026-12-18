/** Key lưu trong localStorage. Gom một chỗ để tránh gõ nhầm chuỗi. */
export const STORAGE_KEYS = {
  accessToken: 'interviewiq:access_token',
  refreshToken: 'interviewiq:refresh_token',
  user: 'interviewiq:user',
  pendingRegistration: 'interviewiq:pending_registration',
} as const

export const APP_NAME = import.meta.env.VITE_APP_NAME ?? 'InterviewIQ'

export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api'

/** Thời gian chờ tối đa cho một request (ms). */
export const REQUEST_TIMEOUT = 15_000

/**
 * Thời gian chờ cho request bắt backend gọi AI ngay trong lúc xử lý (ms).
 * Backend chờ mỗi nhà cung cấp AI tối đa LLM_TIMEOUT_MS (mặc định 30 giây) và
 * có thể thử thêm nhà cung cấp dự phòng, nên phải chờ lâu hơn hai lượt đó.
 * Bỏ chờ sớm hơn thì giao diện báo lỗi trong khi backend vẫn tạo xong.
 */
export const AI_REQUEST_TIMEOUT = 75_000
