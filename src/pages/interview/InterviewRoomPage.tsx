import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'

import { AiMascot, type AiMascotMood } from '@/components/brand/AiMascot'
import { CheckNote } from '@/components/interview/CheckNote'
import { InterviewSessionRoom } from '@/components/interview/InterviewSessionRoom'
import {
  AnswerUploadList,
  DeviceCheck,
  IntegrityStatus,
  InterviewRecorder,
  LeaveRoomGuard,
  QuestionPanel,
  QuestionProgress,
  RecordingPlayback,
  ScoringStepper,
  SpeechFeedback,
} from '@/components/interview'
import {
  Button,
  buttonClass,
  Card,
  EmptyState,
  Modal,
  PageHeader,
  Skeleton,
  Stack,
  Textarea,
} from '@/components/ui'
import { useAnswerTranscription } from '@/hooks/useAnswerTranscription'
import { useInterviewClock } from '@/hooks/useInterviewClock'
import { useAnswerSubmission } from '@/hooks/useAnswerSubmission'
import { useSessionSubmission } from '@/hooks/useSessionSubmission'
import { useScoringJob } from '@/hooks/useScoringJob'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useEmotionCollector } from '@/hooks/useEmotionCollector'
import { useIntegrityMonitor } from '@/hooks/useIntegrityMonitor'
import { useInterviewRecorder } from '@/hooks/useInterviewRecorder'
import { useToast } from '@/hooks/useToast'
import { PRIVACY_NOTES, roomClockKey } from '@/constants/interview'
import { ROUTES } from '@/routes/paths'
import { interviewService } from '@/services/interviewService'
import type { ApiError } from '@/types/api'
import type {
  Answer,
  Interview,
  InterviewRoomLocationState,
  InterviewRoomService,
  Question,
} from '@/types/interview'
import { cn } from '@/utils/cn'
import { formatDuration } from '@/utils/format'
import { isSessionId } from '@/utils/sessionId'
import { storage } from '@/utils/storage'

/* Lưu ý ở phòng chờ: không phải các bước tuần tự nên dùng dấu tích, không đánh số. */
const LOBBY_NOTES = [
  'Mỗi câu ghi một video. Bấm nộp là sang câu tiếp ngay, video được tải lên ở nền.',
  'Đồng hồ chỉ bắt đầu chạy khi bạn bấm Bắt đầu phỏng vấn.',
  'Bản ghi chưa nộp hoặc chưa tải xong sẽ mất nếu tải lại hoặc rời trang.',
]

/**
 * Mốc đồng hồ để làm tiếp một phiên: ưu tiên mốc đã nhớ trên máy này. Máy khác (hoặc
 * đã xoá storage) mà phiên có câu đã nộp thì dùng mốc của server.
 */
function rememberedStart(id: string, { startedAt }: Interview, hasAnswers: boolean) {
  if (!startedAt) return null
  const stored = storage.get<unknown>(roomClockKey(id))
  if (typeof stored === 'number' && stored > 0 && stored <= Date.now()) return stored
  const server = Date.parse(startedAt)
  return hasAnswers && Number.isFinite(server) ? Math.min(server, Date.now()) : null
}

export function InterviewRoomPage() {
  const { id = '' } = useParams<{ id: string }>()
  const { state } = useLocation()
  const session = (state as InterviewRoomLocationState | null)?.session
  return (
    <InterviewSessionRoom
      key={id}
      id={id}
      knownSession={session}
      liveRoom={<InterviewRoom id={id} />}
    />
  )
}

export function InterviewRoom({
  id,
  service = interviewService,
}: {
  id: string
  service?: InterviewRoomService
}) {
  const toast = useToast()
  const recorder = useInterviewRecorder()
  const { stopRecording, disableDevices } = recorder

  const [interview, setInterview] = useState<Interview | null>(null)
  const [questions, setQuestions] = useState<Question[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  /** Đổi giá trị này để chạy lại effect tải dữ liệu (nút "Thử lại"). */
  const [reloadToken, setReloadToken] = useState(0)

  const [currentIndex, setCurrentIndex] = useState(0)
  /** Nội dung đang gõ, chưa gửi lên máy chủ. */
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  /** Câu trả lời đã gửi thành công, dùng để đánh dấu tiến độ và xem tổng kết. */
  const answerSubmission = useAnswerSubmission(id, service)
  const { savedAnswers, restore: restoreAnswers } = answerSubmission
  /** Mốc đồng hồ của lần vào phòng trước; null khi đây là lần đầu. */
  const [resumeFrom, setResumeFrom] = useState<number | null>(null)
  const [answerDurations, setAnswerDurations] = useState<Record<string, number>>({})
  const [isFinalizing, setIsFinalizing] = useState(false)
  // Ref khoá ngay cả hai click/Ctrl+Enter trước khi React kịp render disabled.
  const actionRef = useRef(false)
  const activeRef = useRef(false)
  /** Thời gian đã tính cho một câu trước lần mở gần nhất (khi quay lại câu bị lỗi). */
  const durationBaseRef = useRef<Record<string, number>>({})
  const currentIdRef = useRef<string | undefined>(undefined)

  const [isFinishOpen, setIsFinishOpen] = useState(false)
  const [isStarted, setIsStarted] = useState(false)
  /** Nhân vật AI cười và vẫy tay một lúc sau mỗi câu được nộp. */
  const [isCelebrating, setIsCelebrating] = useState(false)
  const celebrateTimerRef = useRef(0)
  const sideRef = useRef<HTMLDivElement>(null)
  const roomRef = useRef<HTMLDivElement>(null)
  const { clock, elapsed } = useInterviewClock(isStarted)
  const sessionSubmission = useSessionSubmission(id, service, clock)
  const { timing: sessionTiming, submission, isSubmitting } = sessionSubmission
  const isFinished = sessionTiming !== null
  const scoring = useScoringJob(submission?.jobId ?? null, service)

  useEffect(() => {
    activeRef.current = true
    return () => {
      activeRef.current = false
      window.clearTimeout(celebrateTimerRef.current)
    }
  }, [])

  // Bắt đầu hay chuyển câu (kể cả quay lại câu 1) thì đưa focus về khối câu hỏi: nút vừa bấm
  // có thể đã biến mất, và trình đọc màn hình cần biết nội dung đã đổi.
  useEffect(() => {
    if (!isStarted) return
    // Màn hẹp: khối câu hỏi dính dưới navbar nên focus() không cuộn, và nó che mất camera.
    // Cuộn về đầu phòng để camera nằm ngay dưới câu hỏi.
    if (window.matchMedia?.('(width < 64rem)').matches)
      roomRef.current?.scrollIntoView?.({ block: 'start' })
    sideRef.current?.focus()
  }, [currentIndex, isStarted])

  useDocumentTitle(interview ? interview.title : 'Phòng phỏng vấn')

  useEffect(() => {
    let active = true

    Promise.all([service.getById(id), service.getQuestions(id)])
      .then(([detail, list]) => {
        if (!active) return

        const restored = detail.savedAnswers ?? []
        const answered = new Set(restored.map((answer) => answer.questionPublicId))
        const firstOpen = list.findIndex((question) => !answered.has(question.id))

        setInterview(detail)
        setQuestions(list)
        setCurrentIndex(firstOpen === -1 ? Math.max(0, list.length - 1) : firstOpen)
        restoreAnswers(restored)
        setDrafts((previous) => ({
          ...Object.fromEntries(
            restored.map((answer) => [answer.questionPublicId, answer.transcript]),
          ),
          ...previous,
        }))
        setResumeFrom(rememberedStart(id, detail, restored.length > 0))
      })
      .catch((err: ApiError) => {
        if (active) setLoadError(err.message)
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [id, reloadToken, service, restoreAnswers])

  // Nộp xong thì phiên đã đóng, không còn gì để vào lại.
  useEffect(() => {
    if (submission) storage.remove(roomClockKey(id))
  }, [id, submission])

  const currentQuestion = questions[currentIndex]
  const currentDraft = currentQuestion ? (drafts[currentQuestion.id] ?? '') : ''
  useEffect(() => {
    currentIdRef.current = currentQuestion?.id
  }, [currentQuestion?.id])
  // Dùng chung detector của giám sát gian lận: không nạp model nhận diện mặt lần hai.
  const emotion = useEmotionCollector({
    questionId: currentQuestion?.id,
    recording: recorder.status === 'recording',
  })
  const integrity = useIntegrityMonitor({
    enabled: isStarted && !isFinished,
    stream: recorder.stream,
    questionId: currentQuestion?.id,
    sessionId: id,
    cheatLogs: service.cheatLogs,
    onObservation: emotion.onObservation,
  })
  const violationCount = integrity.summary?.totalCount ?? integrity.events.length
  const transcription = useAnswerTranscription({
    recorderStatus: recorder.status,
    recordings: recorder.recordings,
    questionId: currentQuestion?.id,
    text: currentDraft,
    onChange: (questionId, text) => setDrafts((previous) => ({ ...previous, [questionId]: text })),
  })
  const answeredIds = useMemo(() => new Set(Object.keys(savedAnswers)), [savedAnswers])
  const answeredCount = questions.filter((question) => answeredIds.has(question.id)).length
  const isResuming = resumeFrom !== null || answeredCount > 0
  const { uploads, pendingCount } = answerSubmission
  const failedCount = Object.keys(uploads).length - pendingCount
  const unsentCount = questions.filter(
    (question) => !answeredIds.has(question.id) && !uploads[question.id],
  ).length
  /** Đã lưu hoặc đang tải: không sửa, không ghi lại. Câu lỗi thì mở lại cho sửa. */
  const isLocked = (questionId: string) =>
    answeredIds.has(questionId) ||
    (!!uploads[questionId] && uploads[questionId].status !== 'failed')

  const hasUnsaved = questions.some(
    (question) => (drafts[question.id] ?? '').trim() !== '' && !answeredIds.has(question.id),
  )

  const hasRecordings = Object.keys(recorder.recordings).length > 0
  const hasUnsavedRecordings = Object.keys(recorder.recordings).some(
    (questionId) => !answeredIds.has(questionId),
  )
  // Tải video chạy nền nên không làm phòng bận; chỉ lúc chốt bản ghi mới khoá thao tác.
  const isBusy = isFinalizing || isSubmitting || recorder.status === 'stopping'
  const isPermissionPending = recorder.status === 'requesting'
  const canSubmitSession =
    questions.length > 0 &&
    questions.every((question) => savedAnswers[question.id]) &&
    !!interview?.cvPublicId &&
    !isBusy &&
    !isPermissionPending &&
    !answerSubmission.blocked &&
    !isFinished
  const shouldWarnOnLeave =
    !submission &&
    ((isStarted && !isFinished) ||
      hasUnsaved ||
      hasUnsavedRecordings ||
      isFinished ||
      recorder.status === 'recording' ||
      recorder.status === 'stopping')
  const saveStatus = isFinalizing ? 'Đang chốt bản ghi' : ''

  useEffect(() => {
    if (!shouldWarnOnLeave) return

    function handleBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault()
      event.returnValue = ''
    }

    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [shouldWarnOnLeave])

  function handleStart() {
    // Đồng hồ chỉ chạy khi camera và micro đã sẵn sàng ở phòng chờ.
    if (!currentQuestion || isStarted || actionRef.current || recorder.status !== 'ready') return
    const startedAt = resumeFrom ?? Date.now()
    clock.start(currentQuestion.id, startedAt)
    if (interview?.startedAt) storage.set(roomClockKey(id), startedAt)
    setIsStarted(true)
    // Toàn màn hình giúp phát hiện việc rời phòng; từ chối cũng không sao.
    void document.documentElement.requestFullscreen?.().catch(() => {})
  }

  function handleDraftChange(value: string) {
    if (
      !currentQuestion ||
      !isStarted ||
      isFinished ||
      isLocked(currentQuestion.id) ||
      actionRef.current ||
      value.length > 50000
    )
      return
    setDrafts((previous) => ({ ...previous, [currentQuestion.id]: value }))
  }

  async function handleSave() {
    if (
      !currentQuestion ||
      !isStarted ||
      isLocked(currentQuestion.id) ||
      actionRef.current ||
      isBusy ||
      isPermissionPending
    )
      return

    if (isFinished || answerSubmission.blocked) return
    if (!recorder.recordings[currentQuestion.id] && recorder.status !== 'recording') {
      toast.warning(
        'Cần có video',
        'Hãy bật camera và micro rồi ghi video cho câu này trước khi nộp.',
      )
      return
    }
    const questionId = currentQuestion.id
    actionRef.current = true
    const answerSeconds = clock.submitQuestion()
    setIsFinalizing(true)
    try {
      const wasRecording = recorder.status === 'recording'
      const finalized = await stopRecording()
      if (!activeRef.current) return
      // Nếu bản ghi đang ghi bị lỗi, không tự nộp bản ghi cũ thay cho bản vừa ghi.
      if (wasRecording && !finalized)
        throw new Error('Không chốt được bản ghi mới. Hãy kiểm tra bản ghi và thử lại.')
      // Bài nộp lấy đúng chữ đang hiện trong ô; lời đến muộn không được sửa nó nữa.
      transcription.release()
      const upload = answerSubmission.enqueue(
        questionId,
        currentDraft,
        finalized ?? recorder.recordings[questionId],
        // Tính sau khi đã dừng ghi để gồm đủ mẫu; null khi không đủ dữ liệu đáng tin.
        emotion.summarize(questionId),
      )
      if (!upload) {
        clock.resumeQuestion()
        return
      }
      watchUpload(upload, questionId)
      setAnswerDurations((previous) => ({
        ...previous,
        [questionId]: (durationBaseRef.current[questionId] ?? 0) + answerSeconds,
      }))
      setIsCelebrating(true)
      window.clearTimeout(celebrateTimerRef.current)
      celebrateTimerRef.current = window.setTimeout(() => {
        if (activeRef.current) setIsCelebrating(false)
      }, 2500)
      // Sang câu chưa nộp kế tiếp, hết phía sau thì quay lại câu còn bỏ trống.
      const isUntouched = (question: Question) =>
        question.id !== questionId && !answeredIds.has(question.id) && !uploads[question.id]
      const ahead = questions.findIndex(
        (question, index) => index > currentIndex && isUntouched(question),
      )
      const nextIndex = ahead === -1 ? questions.findIndex(isUntouched) : ahead
      if (nextIndex !== -1) goToQuestion(nextIndex)
    } catch (err) {
      if (!activeRef.current) return
      toast.error('Không lưu được câu trả lời', (err as Error).message)
      clock.resumeQuestion()
    } finally {
      actionRef.current = false
      if (activeRef.current) setIsFinalizing(false)
    }
  }

  function goToQuestion(index: number) {
    const question = questions[index]
    durationBaseRef.current[question.id] = answerDurations[question.id] ?? 0
    clock.openQuestion(question.id)
    setCurrentIndex(index)
  }

  /** Báo kết quả của một câu đang nộp nền; lúc đó người dùng thường đã ở câu khác. */
  function watchUpload(upload: Promise<Answer | null>, questionId: string) {
    const number = questions.findIndex((question) => question.id === questionId) + 1
    upload
      .then((answer) => {
        if (answer && activeRef.current)
          toast.success('Đã lưu câu trả lời', `Câu ${number}/${questions.length}`)
      })
      .catch((err: ApiError) => {
        if (!activeRef.current) return
        toast.error(`Chưa lưu được câu ${number}`, err.message)
        if (currentIdRef.current === questionId) clock.resumeQuestion()
      })
  }

  /** Gửi bản mới nhất của câu đó: ghi chú, bản ghi và tóm tắt biểu cảm hiện có. */
  function handleRetryUpload(questionId: string) {
    try {
      const upload = answerSubmission.enqueue(
        questionId,
        drafts[questionId] ?? '',
        recorder.recordings[questionId],
        emotion.summarize(questionId),
      )
      if (upload) watchUpload(upload, questionId)
    } catch (err) {
      toast.error('Không lưu được câu trả lời', (err as Error).message)
    }
  }

  function handleOpenFailed(index: number) {
    if (actionRef.current || isBusy) return
    const leaving = currentQuestion.id
    const spent = (durationBaseRef.current[leaving] ?? 0) + clock.submitQuestion()
    setAnswerDurations((previous) => ({ ...previous, [leaving]: spent }))
    goToQuestion(index)
  }

  /** Ctrl/Cmd + Enter để lưu nhanh, khỏi rời tay khỏi bàn phím. */
  function handleTextareaKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault()
      void handleSave()
    }
  }

  async function handleFinish() {
    if (actionRef.current || isBusy || !isStarted || !interview || answerSubmission.blocked) return
    if (!canSubmitSession && !sessionSubmission.canRetry) return
    actionRef.current = true
    setIsFinishOpen(false)
    try {
      await sessionSubmission.submit(
        {
          cvPublicId: interview.cvPublicId,
          questionIds: questions.map((question) => question.id),
          savedAnswers,
          isPending: isBusy,
        },
        disableDevices,
      )
    } finally {
      actionRef.current = false
    }
  }

  function handleRetry() {
    setLoadError('')
    setIsLoading(true)
    setReloadToken((token) => token + 1)
  }

  if (isLoading) {
    // Khung giữ chỗ đúng hình phòng chờ: câu hỏi/camera/cột phải hiện ra không làm bố cục giật.
    return (
      <div role="status" aria-label="Đang tải câu hỏi" className="flex flex-col gap-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_23rem]">
          <Skeleton className="aspect-video w-full rounded-panel" />
          <Skeleton className="h-80 w-full rounded-panel" />
        </div>
      </div>
    )
  }

  if (loadError) {
    return (
      <Stack gap="lg">
        <PageHeader title="Phòng phỏng vấn" />
        <p role="alert" className="rounded-card bg-warning-50 px-4 py-3 text-sm text-warning-700">
          Chưa tải được buổi phỏng vấn: {loadError}. Kiểm tra backend và biến VITE_API_URL trong
          file .env.
        </p>
        <Stack direction="row" gap="sm">
          <Button onClick={handleRetry}>Thử lại</Button>
          <Link to={ROUTES.interviews} className={buttonClass({ variant: 'secondary' })}>
            Về danh sách
          </Link>
        </Stack>
      </Stack>
    )
  }

  if (!interview || questions.length === 0) {
    // Phiên đã chạy mà không có câu hỏi (bắt đầu trước khi sinh xong): máy chủ chỉ sinh câu hỏi
    // cho phiên chưa bắt đầu nên buổi này không cứu được, chỉ còn cách tạo buổi mới.
    return (
      <Stack gap="lg">
        <PageHeader title={interview ? interview.title : 'Phòng phỏng vấn'} />
        <EmptyState
          title="Buổi này chưa có câu hỏi nào"
          description="Buổi đã được bắt đầu khi chưa có câu hỏi nên không làm tiếp được. Hệ thống sẽ tự huỷ buổi này sau 24 giờ kể từ lúc bắt đầu. Bạn có thể tạo buổi mới ngay."
          action={
            <Stack direction="row" gap="sm" className="flex-wrap justify-center">
              <Link to={ROUTES.interviewNew} className={buttonClass()}>
                Tạo buổi mới
              </Link>
              <Link to={ROUTES.interviews} className={buttonClass({ variant: 'secondary' })}>
                Về danh sách
              </Link>
            </Stack>
          }
        />
      </Stack>
    )
  }

  const leaveGuard = <LeaveRoomGuard when={shouldWarnOnLeave} pendingUploads={pendingCount} />

  if (isFinished) {
    return (
      <Stack gap="lg">
        {leaveGuard}
        <PageHeader
          title={
            !submission
              ? 'Bài phỏng vấn đã chốt để nộp'
              : scoring.job?.status === 'COMPLETED'
                ? 'Đã nộp — đã chấm điểm'
                : scoring.job?.status === 'FAILED'
                  ? 'Đã nộp — chấm điểm thất bại'
                  : 'Đã nộp — đang chấm điểm'
          }
          description={interview.title}
        />
        <Card radius="panel" padding="lg">
          <ScoringStepper
            isSubmitted={!!submission}
            isSubmitting={isSubmitting}
            scoring={
              scoring.job?.status === 'COMPLETED'
                ? 'done'
                : scoring.job?.status === 'FAILED'
                  ? 'failed'
                  : submission
                    ? 'running'
                    : 'waiting'
            }
            className="mb-6 max-w-lg"
          />
          <Stack gap="md">
            {isSubmitting && <p role="status">Đang nộp bài phỏng vấn</p>}
            {sessionSubmission.error && (
              <p role="alert" className="text-sm text-danger-700">
                {sessionSubmission.error}
              </p>
            )}
            {sessionSubmission.canRetry && (
              <>
                <p className="text-sm text-content-muted">
                  Bài có thể đã được lưu trên máy chủ. Thời gian và câu trả lời đã khóa; thử nộp lại
                  để bắt đầu chấm điểm.
                </p>
                <Button onClick={handleFinish} isLoading={isSubmitting} className="self-start">
                  Thử nộp bài lại
                </Button>
              </>
            )}
            {submission && (
              <>
                {/* Tiêu đề trang và các bước đã cho thấy trạng thái; dòng này để trình đọc màn hình báo khi nó đổi. */}
                <p role="status" className="sr-only">
                  {scoring.job?.status === 'COMPLETED'
                    ? 'Đã chấm điểm xong'
                    : scoring.job?.status === 'FAILED'
                      ? 'Chấm điểm thất bại'
                      : 'Đã nộp — đang chấm điểm'}
                </p>
                {scoring.job?.status === 'COMPLETED' ? (
                  isSessionId(id) ? (
                    <Stack gap="sm">
                      <p className="text-sm text-content-subtle">
                        Chấm điểm đã hoàn tất. Xem bảng điểm, nhận xét chi tiết và biểu đồ biểu cảm.
                      </p>
                      <Link
                        to={ROUTES.historyDetail(id)}
                        className={buttonClass({ className: 'self-start' })}
                      >
                        Xem kết quả chi tiết
                      </Link>
                    </Stack>
                  ) : (
                    <p className="text-sm text-content-subtle">
                      Phiên demo đã chấm xong. Dữ liệu mẫu chỉ giữ tạm trong phòng này và không lưu
                      vào lịch sử.
                    </p>
                  )
                ) : scoring.job?.status === 'FAILED' ? (
                  <p className="text-sm text-content-muted">
                    Câu trả lời của bạn đã được lưu, nhưng hệ thống chưa chấm được bài này.
                  </p>
                ) : (
                  <p className="text-sm text-content-muted">
                    Việc chấm điểm thường mất vài phút.
                    {isSessionId(id) &&
                      ' Bạn có thể rời trang và xem kết quả sau trong Lịch sử phỏng vấn.'}
                  </p>
                )}
                {scoring.error && (
                  <>
                    <p role="alert" className="text-sm text-danger-700">
                      {scoring.error}
                    </p>
                    <Button
                      variant="secondary"
                      onClick={scoring.checkAgain}
                      isLoading={scoring.isChecking}
                      className="self-start"
                    >
                      Thử kiểm tra lại
                    </Button>
                  </>
                )}
              </>
            )}
          </Stack>
        </Card>
        <div className="grid gap-6 lg:grid-cols-[20rem_minmax(0,1fr)] lg:items-start">
          <Card radius="panel" padding="lg" className="flex flex-col gap-6 lg:sticky lg:top-24">
            <section aria-label="Tóm tắt buổi phỏng vấn">
              <dl className="flex flex-col divide-y divide-border">
                <div className="flex items-baseline justify-between gap-4 pb-4">
                  <dt className="text-sm text-content-subtle">Đã trả lời</dt>
                  <dd className="text-xl font-bold tracking-tight text-content tabular-nums">
                    {answeredIds.size}/{questions.length}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-4">
                  <dt className="text-sm text-content-subtle">Tổng thời gian</dt>
                  <dd className="text-xl font-bold tracking-tight text-content tabular-nums">
                    {formatDuration(sessionTiming?.durationSeconds ?? 0)}
                  </dd>
                </div>
                {interview.position && (
                  <div className="flex items-baseline justify-between gap-4 pt-4">
                    <dt className="text-sm text-content-subtle">Vị trí</dt>
                    <dd className="text-right font-semibold wrap-anywhere text-content">
                      {interview.position}
                    </dd>
                  </div>
                )}
              </dl>
            </section>
            {/* Nút phụ: hành động chính của màn này là xem kết quả ở thẻ trên. */}
            <Link
              to={ROUTES.interviews}
              className={buttonClass({ variant: 'secondary', className: 'w-full' })}
            >
              Về danh sách
            </Link>
          </Card>

          <Stack gap="lg">
            <Card radius="panel" padding="lg">
              <Stack gap="lg">
                <h2 className="text-lg font-semibold text-content">Câu trả lời đã nộp</h2>
                {questions.map((question, index) => {
                  const answer = savedAnswers[question.id]
                  return answer ? (
                    <details
                      key={question.id}
                      open={index === 0}
                      className="group rounded-control border border-border bg-surface-muted px-4 py-3"
                    >
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-control focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 [&::-webkit-details-marker]:hidden">
                        <h3 className="font-medium text-content">
                          Câu {index + 1}: {question.content}
                        </h3>
                        <svg
                          aria-hidden
                          viewBox="0 0 20 20"
                          className="size-4 shrink-0 fill-none stroke-current transition-transform duration-200 group-open:rotate-180 [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:2]"
                        >
                          <path d="M5 8l5 5 5-5" />
                        </svg>
                      </summary>
                      <Stack gap="sm" className="mt-3 animate-menu-in">
                        {answerDurations[question.id] !== undefined && (
                          <p className="text-sm text-content-subtle">
                            Thời gian trả lời: {formatDuration(answerDurations[question.id])}
                          </p>
                        )}
                        <p className="text-sm text-content-subtle">
                          Thời lượng video: {formatDuration(answer.durationSeconds)}
                        </p>
                        <p className="wrap-anywhere whitespace-pre-wrap text-content-muted">
                          {answer.transcript || 'Transcript rỗng'}
                        </p>
                        <video
                          controls
                          playsInline
                          preload="metadata"
                          src={answer.videoUrl}
                          aria-label={`Video đã lưu câu ${index + 1}`}
                          className="aspect-video w-full rounded-control bg-surface-sunken"
                        />
                      </Stack>
                    </details>
                  ) : null
                })}
              </Stack>
            </Card>
            {hasRecordings && (
              <Card radius="panel" padding="lg">
                <Stack gap="lg">
                  <h2 className="text-lg font-semibold text-content">Bản ghi trong phòng</h2>
                  <p className="text-sm text-content-muted">
                    Camera và micro đã tắt. Các bản ghi local sẽ mất khi rời phòng; video và
                    transcript đã lưu theo câu trả lời. Bạn có thể tải bản sao xuống.
                  </p>
                  <div className="grid gap-6 sm:grid-cols-2">
                    {questions.map((question, index) => {
                      const recording = recorder.recordings[question.id]
                      return recording ? (
                        <Stack key={question.id} gap="sm">
                          <p className="text-sm text-content-muted">{question.content}</p>
                          <RecordingPlayback recording={recording} questionNumber={index + 1} />
                        </Stack>
                      ) : null
                    })}
                  </div>
                </Stack>
              </Card>
            )}
          </Stack>
        </div>
      </Stack>
    )
  }

  const suggestedTotal = questions.reduce(
    (sum, question) => sum + (question.suggestedSeconds ?? 0),
    0,
  )
  const totalMinutes = suggestedTotal > 0 ? Math.max(1, Math.round(suggestedTotal / 60)) : 0
  const isReady = recorder.status === 'ready'
  const isAnswered = answeredIds.has(currentQuestion.id)
  const isSent = isLocked(currentQuestion.id)
  const isAllAnswered = questions.every((question) => answeredIds.has(question.id))
  const isAllSent = questions.every((question) => isLocked(question.id))
  const hasVideo = !!recorder.recordings[currentQuestion.id] || recorder.status === 'recording'
  const mood: AiMascotMood = isFinalizing
    ? 'thinking'
    : recorder.status === 'recording'
      ? 'listening'
      : // Chỉ vui một lúc sau khi nộp; vẫy tay mãi thì thành chuyển động lặp gây phân tâm.
        isCelebrating
        ? 'happy'
        : 'idle'
  const caption = isAllAnswered
    ? 'Xong hết rồi! Bấm Nộp bài phỏng vấn để chấm điểm.'
    : isAllSent
      ? 'Chờ video tải xong rồi nộp bài nhé.'
      : recorder.status === 'recording'
        ? 'Mình đang nghe đây.'
        : isCelebrating
          ? 'Tốt lắm! Sang câu tiếp theo nhé.'
          : 'Đọc kỹ câu hỏi, bấm Bắt đầu ghi khi bạn sẵn sàng.'

  const camera = (
    <InterviewRecorder
      // Cùng key ở cả hai vị trí để React giữ nguyên khung camera khi nó đổi chỗ.
      key="camera"
      recorder={recorder}
      phase={isStarted ? 'room' : 'lobby'}
      questionId={currentQuestion.id}
      questionNumber={currentIndex + 1}
      // Ở phòng chờ câu đang mở có thể đã nộp (vào lại phòng) mà vẫn cần bật camera.
      disabled={isBusy || (isStarted && isSent) || answerSubmission.blocked}
      className={cn('min-w-0 lg:col-start-1', isStarted ? 'lg:row-start-2' : 'lg:row-start-1')}
      actions={
        isStarted ? (
          <Button
            size="lg"
            variant={hasVideo ? 'primary' : 'secondary'}
            onClick={handleSave}
            aria-keyshortcuts="Control+Enter"
            isLoading={isFinalizing}
            disabled={isBusy || isPermissionPending || isSent || answerSubmission.blocked}
          >
            {isAnswered
              ? 'Đã nộp câu trả lời'
              : isSent
                ? 'Đang tải câu trả lời'
                : saveStatus || (uploads[currentQuestion.id] ? 'Thử lưu lại' : 'Nộp câu trả lời')}
            {!isSent && !isFinalizing && (
              <kbd
                aria-hidden
                className="hidden rounded-control bg-current/15 px-1.5 py-0.5 font-sans text-xs font-medium sm:inline"
              >
                Ctrl ⏎
              </kbd>
            )}
          </Button>
        ) : undefined
      }
    />
  )

  return (
    <Stack gap="lg">
      {leaveGuard}
      <PageHeader
        compact
        title={interview.title}
        description={interview.position}
        actions={
          isStarted ? (
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <QuestionProgress
                questions={questions}
                currentIndex={currentIndex}
                answeredIds={answeredIds}
                uploads={uploads}
              />
              <p
                role="timer"
                aria-label="Tổng thời gian"
                className="rounded-full bg-surface-sunken px-3 py-1 text-lg font-semibold text-content tabular-nums"
              >
                {formatDuration(elapsed.sessionSeconds)}
              </p>
              {unsentCount > 0 && (
                <p className="text-sm text-content-muted">Còn {unsentCount} câu chưa nộp</p>
              )}
              {pendingCount > 0 && (
                <p role="status" className="text-sm text-content-muted">
                  Đang tải {pendingCount} video
                </p>
              )}
              {failedCount > 0 && (
                <p className="text-sm text-danger-700">{failedCount} video chưa lưu được</p>
              )}
              <Button onClick={() => setIsFinishOpen(true)} disabled={!canSubmitSession}>
                Nộp bài phỏng vấn
              </Button>
            </div>
          ) : undefined
        }
      />

      {isStarted && !interview.cvPublicId && (
        <p
          role="alert"
          className="rounded-control bg-warning-50 px-4 py-3 text-sm text-warning-700"
        >
          Không tìm thấy CV gắn với buổi phỏng vấn. Chưa thể nộp bài để chấm điểm.
        </p>
      )}

      {/*
       * Phòng chờ và phòng phỏng vấn dùng chung một lưới: khung camera không bị gắn lại
       * khi bắt đầu hay chuyển câu, chỉ đổi chỗ bằng class.
       *  - Phòng chờ: camera bên trái, thẻ phòng chờ bên phải. Trên điện thoại camera đứng
       *    trước để nút bật camera, việc phải làm đầu tiên, nằm ngay trong màn hình.
       *  - Phòng phỏng vấn: câu hỏi chiếm cả hàng trên, dưới là camera (trái) và
       *    ghi chú + giám sát (phải). Đọc câu hỏi, ghi hình, rồi mới tới ghi chú.
       * Trên điện thoại khi đang phỏng vấn thứ tự đọc là: câu hỏi, camera, ghi chú.
       */}
      {/* Điện thoại xếp dọc bằng flex để khối câu hỏi dính được suốt chiều dài phòng; từ lg mới là lưới. */}
      <div
        ref={roomRef}
        className={cn(
          'flex scroll-mt-16 flex-col gap-6 lg:grid lg:items-stretch',
          // Phòng ghi hình: cột camera rộng đúng bằng khung hình vừa chiều cao màn hình (16:9), cột ghi chú
          // lấy phần còn lại, nên không còn khoảng trống hai bên camera. Phòng chờ: camera lấy phần còn lại.
          isStarted
            ? 'lg:grid-cols-[max(24rem,min(calc((100dvh_-_var(--room-chrome))*16/9),calc(100%_-_23.5rem)))_minmax(0,1fr)]'
            : 'lg:grid-cols-[minmax(0,1fr)_22rem]',
        )}
      >
        {!isStarted && camera}

        <div
          ref={sideRef}
          tabIndex={-1}
          // key đổi khi bắt đầu để khối này hiện lên lại, báo rằng nội dung đã đổi.
          key={isStarted ? 'room' : 'lobby'}
          className={cn(
            'animate-rise-in outline-none',
            // Điện thoại: câu hỏi dính dưới navbar để vẫn đọc được khi gõ ghi chú ở phía dưới.
            isStarted
              ? 'max-lg:sticky max-lg:top-16 max-lg:z-10 lg:col-span-2 lg:row-start-1'
              : 'lg:col-start-2 lg:row-start-1 lg:flex lg:flex-col',
          )}
        >
          {isStarted ? (
            <QuestionPanel
              question={currentQuestion}
              index={currentIndex}
              total={questions.length}
              questionSeconds={elapsed.questionSeconds}
              isAnswered={isAnswered}
              mood={mood}
              caption={caption}
            />
          ) : (
            <Card radius="panel" padding="lg" className="flex flex-1 flex-col gap-6">
              <div className="flex items-center gap-4">
                <AiMascot className="w-12 shrink-0" />
                <div>
                  <h2 className="text-2xl font-bold tracking-tighter text-content">Phòng chờ</h2>
                  <p className="mt-1 text-sm text-content-muted">
                    {questions.length} câu hỏi
                    {totalMinutes > 0 && `, khoảng ${totalMinutes} phút`}
                  </p>
                </div>
              </div>

              {isResuming && (
                <p className="rounded-control border border-border px-4 py-3 text-sm text-content">
                  {answeredCount === questions.length
                    ? `Đã nộp đủ ${questions.length} câu. Bấm Tiếp tục để nộp bài phỏng vấn.`
                    : `Bạn đã nộp ${answeredCount}/${questions.length} câu và sẽ làm tiếp từ câu ${currentIndex + 1}.`}{' '}
                  Đồng hồ tính cả thời gian bạn rời phòng.
                </p>
              )}

              <DeviceCheck status={recorder.status} stream={recorder.stream} />

              <ul className="flex flex-col gap-3 text-sm text-content-muted">
                {LOBBY_NOTES.map((note) => (
                  <CheckNote key={note}>{note}</CheckNote>
                ))}
              </ul>

              <details className="group rounded-control border border-border bg-surface-muted px-4 py-3">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-control text-sm font-medium text-content focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 [&::-webkit-details-marker]:hidden">
                  Dữ liệu và giám sát trong buổi phỏng vấn
                  <svg
                    aria-hidden
                    viewBox="0 0 20 20"
                    className="size-4 shrink-0 fill-none stroke-current transition-transform duration-200 group-open:rotate-180 [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:2]"
                  >
                    <path d="M5 8l5 5 5-5" />
                  </svg>
                </summary>
                <ul className="mt-3 flex animate-menu-in flex-col gap-3 text-sm text-content-muted">
                  {PRIVACY_NOTES.map((note) => (
                    <CheckNote key={note}>{note}</CheckNote>
                  ))}
                </ul>
              </details>

              <div className="mt-auto">
                <Button size="lg" fullWidth onClick={handleStart} disabled={!isReady}>
                  {isResuming ? 'Tiếp tục phỏng vấn' : 'Bắt đầu phỏng vấn'}
                </Button>
                {!isReady && (
                  <p className="mt-2 text-sm text-content-subtle">
                    Bật camera và micro để bắt đầu.
                  </p>
                )}
              </div>
            </Card>
          )}
        </div>

        {isStarted && camera}

        {isStarted && (
          <div className="animate-rise-in stagger-1 flex flex-col lg:col-start-2 lg:row-start-2">
            {/* Một thẻ cao bằng cột camera: ô ghi chú giãn ra, giọng nói và giám sát nằm ở chân thẻ. */}
            <Card radius="panel" padding="lg" className="flex flex-1 flex-col gap-4">
              <Textarea
                label="Ghi chú câu trả lời"
                maxLength={50000}
                hint={
                  transcription.isListening
                    ? 'Đang chép lời bạn nói. Dừng ghi để sửa nội dung. Ctrl + Enter để nộp.'
                    : 'Không bắt buộc. Nội dung này gửi kèm video và dùng để chấm điểm. Ctrl + Enter để nộp.'
                }
                readOnly={transcription.isListening}
                value={currentDraft}
                onChange={(event) => handleDraftChange(event.target.value)}
                onKeyDown={handleTextareaKeyDown}
                disabled={isBusy || isSent || answerSubmission.blocked}
                placeholder="Bối cảnh, nhiệm vụ, hành động, kết quả"
                fieldClassName="flex-1"
                className="min-h-40 flex-1"
              />
              <p className="-mt-3 text-right text-xs text-content-subtle tabular-nums">
                {currentDraft.length}/50.000 ký tự
              </p>
              {saveStatus && (
                <p role="status" className="text-sm text-content-muted">
                  {saveStatus}
                </p>
              )}
              {answerSubmission.error && (
                <p role="alert" className="text-sm text-danger-700">
                  {answerSubmission.error}
                </p>
              )}
              <AnswerUploadList
                questions={questions}
                uploads={uploads}
                currentId={currentQuestion.id}
                blocked={answerSubmission.blocked}
                isOpenDisabled={isBusy || recorder.status === 'recording' || isPermissionPending}
                onRetry={handleRetryUpload}
                onOpen={handleOpenFailed}
              />

              {!isFinished && (
                <div className="flex flex-col gap-3 border-t border-border pt-4">
                  {!isSent && (
                    <SpeechFeedback
                      status={transcription.status}
                      error={transcription.error}
                      pace={transcription.pace}
                      wpm={transcription.wpm}
                    />
                  )}
                  <IntegrityStatus
                    activeTypes={integrity.activeTypes}
                    violationCount={violationCount}
                    detectorState={integrity.detectorState}
                  />
                </div>
              )}
            </Card>
          </div>
        )}
      </div>

      <Modal
        open={isFinishOpen}
        dismissible={!isBusy}
        onClose={() => {
          if (!actionRef.current) setIsFinishOpen(false)
        }}
        title="Nộp bài phỏng vấn để chấm điểm"
        description="Bạn đã nộp đủ câu trả lời. Sau khi nộp, thời gian được chốt, bài bắt đầu được chấm điểm và không sửa được câu trả lời nữa."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsFinishOpen(false)} disabled={isBusy}>
              Quay lại làm tiếp
            </Button>
            <Button onClick={handleFinish} disabled={!canSubmitSession} isLoading={isSubmitting}>
              Xác nhận nộp
            </Button>
          </>
        }
      />
    </Stack>
  )
}
