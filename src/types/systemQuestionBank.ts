import type { PageResult } from './api'
import type { QuestionDifficulty, QuestionDomain } from './interview'
import type { BankItem } from './questionBank'

/** Câu hỏi của ngân hàng chung do admin soạn. Cùng dạng với BankItem để dùng lại UI. */
export interface SystemQuestion extends BankItem {
  updatedAt: string
}

export type SystemQuestionPage = PageResult<SystemQuestion>

/** Bảng quản trị có thêm email admin đã tạo câu (null khi tài khoản đó đã bị xoá). */
export interface AdminSystemQuestion extends SystemQuestion {
  createdByEmail: string | null
}

export type AdminSystemQuestionPage = PageResult<AdminSystemQuestion>

export interface SystemQuestionPayload {
  /** 1 đến 500 ký tự, backend tự cắt khoảng trắng hai đầu. */
  content: string
  domain: QuestionDomain
  difficulty: QuestionDifficulty
}

/** Chỉ gửi field thay đổi; backend từ chối 400 khi không có field nào. */
export type SystemQuestionPatch = Partial<SystemQuestionPayload>

/** Nguồn câu hỏi khi "Dùng câu từ ngân hàng": ngân hàng riêng hay ngân hàng chung. */
export type BankSource = 'PERSONAL' | 'SYSTEM'
