import { useCallback, useEffect, useRef, useState } from 'react'

import { validateInterviewVideo } from '@/services/interviewVideoUpload'
import type { ApiError } from '@/types/api'
import type { EmotionSummary } from '@/types/emotion'
import type { Answer, AnswerUpload, InterviewRoomService, SavedAnswer } from '@/types/interview'
import type { InterviewRecording } from '@/types/recording'

/** Dữ liệu chụp lại lúc bấm nộp; sửa ô ghi chú hay ghi lại sau đó không đụng tới nó. */
interface AnswerJob {
  questionId: string
  transcript: string
  recording: InterviewRecording
  emotionSummary?: EmotionSummary | null
}

interface QueuedJob {
  job: AnswerJob
  resolve: (answer: Answer | null) => void
  reject: (cause: unknown) => void
}

/**
 * Hàng đợi nộp câu trả lời chạy nền: người dùng sang câu tiếp ngay, còn video được
 * tải lên lần lượt từng câu (xin chữ ký, upload Cloudinary, PUT answer).
 *
 * Thử lại một câu lỗi là gọi `enqueue` lần nữa; video đã upload xong được dùng lại.
 * Promise của `enqueue` trả về câu đã lưu, reject khi câu đó lỗi, và trả null
 * khi câu bị bỏ (rời phòng, hoặc hàng đợi đã bị chặn bởi 404/409).
 */
export function useAnswerSubmission(id: string, service: InterviewRoomService) {
  const [uploads, setUploads] = useState<Record<string, AnswerUpload>>({})
  const [savedAnswers, setSavedAnswers] = useState<Record<string, SavedAnswer>>({})
  const [blocked, setBlocked] = useState(false)
  const [error, setError] = useState('')
  const activeRef = useRef(false)
  const runningRef = useRef(false)
  const blockedRef = useRef(false)
  const queueRef = useRef<QueuedJob[]>([])
  const uploadsRef = useRef<Record<string, AnswerUpload>>({})
  const savedRef = useRef<Record<string, SavedAnswer>>({})
  const assetsRef = useRef(new Map<string, { blob: Blob; publicId: string }>())

  useEffect(() => {
    activeRef.current = true
    return () => {
      activeRef.current = false
    }
  }, [])

  /** Nạp các câu đã lưu từ trước khi vào lại phòng; câu vừa lưu trong lần này được ưu tiên. */
  const restore = useCallback((answers: SavedAnswer[]) => {
    const restored = Object.fromEntries(answers.map((answer) => [answer.questionPublicId, answer]))
    savedRef.current = { ...restored, ...savedRef.current }
    setSavedAnswers(savedRef.current)
  }, [])

  function setUpload(questionId: string, upload?: AnswerUpload) {
    const next = { ...uploadsRef.current }
    if (upload) next[questionId] = upload
    else delete next[questionId]
    uploadsRef.current = next
    setUploads(next)
  }

  async function run({ job, resolve, reject }: QueuedJob) {
    const { questionId, transcript, recording, emotionSummary } = job
    if (!activeRef.current) return resolve(null)
    if (blockedRef.current) {
      setUpload(questionId, { status: 'failed' })
      return resolve(null)
    }
    try {
      let asset = assetsRef.current.get(questionId)
      if (asset?.blob !== recording.blob) {
        // Chỉ Blob mới hoàn tất mới thay thế cache; chỉnh transcript không đổi asset.
        assetsRef.current.delete(questionId)
        setUpload(questionId, { status: 'uploading' })
        const params = await service.getAnswerSignedParams(id, questionId)
        if (!activeRef.current) return resolve(null)
        const publicId = await service.uploadAnswerVideo(params, recording)
        if (!activeRef.current) return resolve(null)
        asset = { blob: recording.blob, publicId }
        assetsRef.current.set(questionId, asset)
      }
      setUpload(questionId, { status: 'saving' })
      const answer = await service.submitAnswer(id, questionId, {
        cloudinaryPublicId: asset.publicId,
        transcript,
        // Bỏ trường khi không có tóm tắt: backend hiểu là xóa tóm tắt cũ của câu này.
        ...(emotionSummary ? { emotionSummary } : {}),
      })
      if (!activeRef.current) return resolve(null)
      savedRef.current = { ...savedRef.current, [questionId]: answer }
      setSavedAnswers(savedRef.current)
      setUpload(questionId)
      resolve(answer)
    } catch (cause) {
      if (!activeRef.current) return resolve(null)
      const status = (cause as ApiError).status
      const message =
        status === 404
          ? 'Không tìm thấy câu hỏi hoặc bạn không còn quyền truy cập phòng. Không thể tiếp tục nộp.'
          : status === 409
            ? 'Session đã đóng hoặc đã nộp. Không thể lưu thêm câu trả lời.'
            : (cause as Error).message || 'Không lưu được câu trả lời. Hãy thử lại.'
      if (status === 404 || status === 409) {
        // Phiên không còn nhận câu trả lời: các câu đang chờ cũng không gửi nữa.
        blockedRef.current = true
        setBlocked(true)
        setError(message)
      }
      setUpload(questionId, { status: 'failed', error: message })
      reject(cause)
    }
  }

  async function drain() {
    if (runningRef.current) return
    runningRef.current = true
    let next: QueuedJob | undefined
    while ((next = queueRef.current.shift())) await run(next)
    runningRef.current = false
  }

  /**
   * Kiểm tra ngay (ném lỗi nếu thiếu video, sai định dạng, transcript quá dài) rồi xếp
   * vào hàng đợi. Trả null khi không nhận câu này.
   */
  function enqueue(
    questionId: string,
    transcript: string,
    recording?: InterviewRecording,
    emotionSummary?: EmotionSummary | null,
  ): Promise<Answer | null> | null {
    const upload = uploadsRef.current[questionId]
    // Câu đã lưu hoặc đang trong hàng đợi thì không nhận thêm.
    const isTaken = !!savedRef.current[questionId] || (!!upload && upload.status !== 'failed')
    if (!activeRef.current || blockedRef.current || isTaken) return null
    if (!recording || recording.questionId !== questionId)
      throw new Error('Hãy ghi video cho câu này trước khi nộp.')
    validateInterviewVideo(recording.blob)
    if (transcript.length > 50000) throw new Error('Transcript không được vượt quá 50.000 ký tự.')
    setUpload(questionId, { status: 'queued' })
    return new Promise<Answer | null>((resolve, reject) => {
      queueRef.current.push({
        job: { questionId, transcript, recording, emotionSummary },
        resolve,
        reject,
      })
      void drain()
    })
  }

  const pendingCount = Object.values(uploads).filter((upload) => upload.status !== 'failed').length

  return { uploads, pendingCount, savedAnswers, blocked, error, enqueue, restore }
}
