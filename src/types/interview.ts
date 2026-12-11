import type { CheatLogService } from '@/types/cheat'
import type { EmotionSummary } from '@/types/emotion'
import type { InterviewRecording } from '@/types/recording'

export type InterviewStatus = 'draft' | 'in_progress' | 'completed' | 'cancelled'

export type InterviewSessionStatus =
  'CREATED' | 'IN_PROGRESS' | 'SUBMITTED' | 'SCORING' | 'COMPLETED' | 'FAILED' | 'CANCELLED'

export interface InterviewSession {
  sessionPublicId: string
  cvPublicId: string | null
  title: string
  status: InterviewSessionStatus
  totalQuestion: number
  jobDescription: string | null
  createdAt: string
  /** Chỉ có sau response Start; API danh sách không trả trường này. */
  startedAt?: string
}

export interface StartInterviewSessionResult {
  sessionPublicId: string
  status: 'IN_PROGRESS'
  startedAt: string
}

export type QuestionKind = 'behavioral' | 'technical' | 'coding'

export type QuestionDomain = 'TECHNICAL' | 'BEHAVIORAL' | 'SITUATIONAL'

export type QuestionDifficulty = 'EASY' | 'MEDIUM' | 'HARD'

/** Câu hỏi do AI sinh cho một phiên, đúng hình dạng backend trả về. */
export interface GeneratedQuestion {
  publicId: string
  orderIndex: number
  /** Tối đa 500 ký tự. */
  content: string
  domain: QuestionDomain
  difficulty: QuestionDifficulty
}

export interface SessionQuestions {
  sessionPublicId: string
  questions: GeneratedQuestion[]
}

/** Câu hỏi như phòng phỏng vấn dùng. */
export interface Question {
  id: string
  content: string
  domain: QuestionDomain
  difficulty: QuestionDifficulty
  /** Thời gian gợi ý để trả lời (giây). Backend chưa trả trường này, chỉ phòng demo có. */
  suggestedSeconds?: number
}

/** Thông tin buổi phỏng vấn mà phòng cần hiển thị và nộp bài. */
export interface Interview {
  id: string
  title: string
  /** Backend chưa trả vị trí ứng tuyển, chỉ phòng demo có. */
  position?: string
  /** CV gắn với session, cần khi nộp session để chấm điểm. */
  cvPublicId?: string
  /** Mốc server bắt đầu phiên. Vắng ở phòng demo: phòng đó không khôi phục gì sau khi tải lại. */
  startedAt?: string
  /** Câu trả lời đã lưu từ trước, dùng khi vào lại phòng. */
  savedAnswers?: SavedAnswer[]
}

export interface Answer {
  publicId: string
  questionPublicId: string
  videoUrl: string
  transcript: string
  /** Thời lượng video được backend xác minh, không phải thời gian trả lời. */
  durationSeconds: number
  createdAt: string
  updatedAt: string
}

/** Phần của một câu trả lời đã lưu mà phòng cần; đọc lại từ backend chỉ có chừng này. */
export type SavedAnswer = Pick<
  Answer,
  'questionPublicId' | 'videoUrl' | 'transcript' | 'durationSeconds'
>

export interface InterviewRecordingSignedParams {
  uploadUrl: string
  apiKey: string
  timestamp: number
  signature: string
  cloudinaryPublicId: string
  resourceType: 'video'
  allowedFormats: string
  overwrite: false
  maxFileSizeBytes: number
  /** Nằm trong chữ ký nên phải gửi lại cho Cloudinary; backend cũ không trả field này. */
  assetFolder?: string
}

export interface SaveAnswerPayload {
  cloudinaryPublicId: string
  transcript: string
  /** Tóm tắt biểu cảm tính trên máy; vắng khi camera hoặc model không cho đủ dữ liệu. */
  emotionSummary?: EmotionSummary
}

export type ScoringJobStatus = 'QUEUED' | 'PROCESSING' | 'COMPLETED' | 'FAILED'

export interface SubmitInterviewSessionResult {
  sessionPublicId: string
  jobId: string
  status: ScoringJobStatus
}

export interface ScoringJob {
  jobId: string
  sessionId: string
  status: ScoringJobStatus
  createdAt: string
  completedAt: string | null
}

export interface InterviewSessionTiming {
  startedAt: string
  endedAt: string
  durationSeconds: number
}

export interface SubmitInterviewSessionPayload {
  cvPublicId: string
  totalQuestions: number
  durationSeconds: number
}

/** Cho phép phòng development dùng dữ liệu mẫu mà không gọi backend. */
/** Một câu đang được nộp nền. Câu đã lưu xong thì không còn nằm trong danh sách này. */
export interface AnswerUpload {
  status: 'queued' | 'uploading' | 'saving' | 'failed'
  /** Chỉ có khi lỗi; trống nếu câu bị bỏ vì hàng đợi đã dừng. */
  error?: string
}

export interface InterviewRoomService {
  getById: (id: string) => Promise<Interview>
  getQuestions: (id: string) => Promise<Question[]>
  getAnswerSignedParams: (id: string, questionId: string) => Promise<InterviewRecordingSignedParams>
  uploadAnswerVideo: (
    params: InterviewRecordingSignedParams,
    recording: InterviewRecording,
  ) => Promise<string>
  submitAnswer: (id: string, questionId: string, payload: SaveAnswerPayload) => Promise<Answer>
  finishSession: (
    id: string,
    payload: SubmitInterviewSessionPayload,
  ) => Promise<SubmitInterviewSessionResult>
  getScoringJobStatus: (jobId: string, signal?: AbortSignal) => Promise<ScoringJob>
  /** Không có thì phòng không gửi log gian lận (phòng demo, test). */
  cheatLogs?: CheatLogService
}

export interface CreateInterviewPayload {
  title: string
  position: string
  kind: QuestionKind
}

export interface CreateInterviewSessionPayload {
  /** Public ID của CV, đúng định dạng UUID. */
  cvPublicId: string
  /** Tối đa 255 ký tự; backend cho phép chuỗi rỗng. */
  title: string
  /** Tối đa 10.000 ký tự; không truyền hoặc truyền null thì backend lưu null. */
  jobDescription?: string | null
}

export interface CreateInterviewSessionResult {
  publicId: string
}

/** Thông tin vừa tạo để mở phòng CREATED trước khi backend cung cấp câu hỏi. */
export interface CreatedInterviewSession extends CreateInterviewSessionResult {
  title: string
  cvFileName: string
}

export interface InterviewRoomLocationState {
  createdSession?: CreatedInterviewSession
  session?: InterviewSession
}

/** Tuỳ chọn khi sinh cả bộ; trường bỏ trống thì không gửi lên backend. */
export interface GenerateQuestionsOptions {
  /** 3 đến 10, mặc định 5 ở backend. */
  count?: number
  domain?: QuestionDomain
  difficulty?: QuestionDifficulty
}

/** Tuỳ chọn khi sinh lại một câu; bỏ trống thì giữ giá trị của câu cũ. */
export type RegenerateQuestionOptions = Pick<GenerateQuestionsOptions, 'domain' | 'difficulty'>
