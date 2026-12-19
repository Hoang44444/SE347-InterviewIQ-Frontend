import type { PageResult } from './api'
import type { UserRole } from './auth'

/** Khớp LlmUsageTotalsDto. Tiền là ước tính theo bảng giá tĩnh ở backend. */
export interface LlmUsageTotals {
  calls: number
  failedCalls: number
  inputTokens: number
  outputTokens: number
  estimatedCostUsd: number
  /** Lượt gọi thành công nhưng model chưa có giá, nên không cộng vào chi phí. */
  unpricedCalls: number
}

export interface LlmUsageBreakdown {
  /** purpose (cv_parse, scoring, ...) hoặc `provider/model`; `none` khi mọi vendor đều lỗi. */
  key: string
  calls: number
  failedCalls: number
  inputTokens: number
  outputTokens: number
  estimatedCostUsd: number
}

export interface LlmUsageDaily {
  /** Ngày UTC, `YYYY-MM-DD`. */
  day: string
  calls: number
  inputTokens: number
  outputTokens: number
  estimatedCostUsd: number
}

/** GET /admin/llm-usage/summary */
export interface LlmUsageSummary {
  from: string
  to: string
  days: number
  totals: LlmUsageTotals
  byPurpose: LlmUsageBreakdown[]
  byModel: LlmUsageBreakdown[]
  /** Mỗi ngày một phần tử, cũ nhất trước, ngày không có lượt gọi vẫn có (toàn số 0). */
  daily: LlmUsageDaily[]
}

/** Người dùng đã gọi LLM (lượt gọi của request hoặc job chấm điểm của họ). */
export interface LlmUsageUser {
  /** publicId */
  id: string
  email: string
  fullName: string
}

/** Một lượt gọi LLM. Không có prompt hay kết quả, chỉ có số token. */
export interface LlmUsageLog {
  id: number
  createdAt: string
  provider: string | null
  model: string | null
  purpose: string
  inputTokens: number | null
  outputTokens: number | null
  latencyMs: number
  success: boolean
  /** null khi không biết ai gọi (lượt gọi cũ, không đăng nhập, hoặc tài khoản đã xoá). */
  user: LlmUsageUser | null
  /** null khi lượt gọi lỗi hoặc model chưa có giá. */
  estimatedCostUsd: number | null
}

export type LlmUsageLogPage = PageResult<LlmUsageLog>

/** Rỗng nghĩa là không lọc và không gửi tham số đó lên backend. */
export interface LlmUsageLogFilter {
  purpose: string
  /** '' = tất cả. */
  success: '' | 'true' | 'false'
  /** publicId của người dùng; '' = mọi người dùng. */
  userId: string
}

/** Một dòng của bảng người dùng (GET /admin/users). */
export interface AdminUser {
  id: string
  email: string
  fullName: string
  avatarUrl: string | null
  role: UserRole
  createdAt: string
  cvCount: number
  interviewCount: number
}

export type AdminUserPage = PageResult<AdminUser>

export interface AdminUserFilter {
  search: string
  role: UserRole | ''
}
