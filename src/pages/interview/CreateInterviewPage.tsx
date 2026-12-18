import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { RoomTicket } from '@/components/interview/RoomTicket'
import { Button, buttonClass, Input, Select, Spinner, Stack, Textarea } from '@/components/ui'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useToast } from '@/hooks/useToast'
import { ROUTES } from '@/routes/paths'
import { cvService } from '@/services/cvService'
import { interviewService } from '@/services/interviewService'
import type { ApiError } from '@/types/api'
import type { CvSummary } from '@/types/cv'
import type {
  CreatedInterviewSession,
  CreateInterviewSessionPayload,
  InterviewRoomLocationState,
} from '@/types/interview'
import { cn } from '@/utils/cn'

type FormField = 'cvPublicId' | 'title' | 'jobDescription'
type FieldErrors = Partial<Record<FormField, string>>

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function isEligible(cv: CvSummary) {
  return cv.isActive === true && cv.parseStatus === 'COMPLETED'
}

function getCvLabel(cv: CvSummary) {
  if (!cv.isActive) return `${cv.fileName} — Không active`
  if (cv.parseStatus === 'FAILED') return `${cv.fileName} — Xử lý thất bại`
  if (cv.parseStatus !== 'COMPLETED') return `${cv.fileName} — Đang chờ xử lý`
  return cv.fileName
}

function validateTitle(title: string) {
  if (!title.trim()) return 'Vui lòng nhập tên buổi phỏng vấn.'
  if (title.trim().length > 255) return 'Tên buổi phỏng vấn tối đa 255 ký tự.'
}

function validateJd(jobDescription: string) {
  if (jobDescription.length > 10000) return 'Mô tả công việc tối đa 10.000 ký tự.'
}

/** Một bước của form: số thứ tự nằm trên một sợi dọc nối xuống bước sau; xong bước thì số thành dấu tích. */
function Step({
  number,
  title,
  description,
  isDone,
  isLast = false,
  isOptional = false,
  className,
  children,
}: {
  number: number
  title: string
  description: string
  isDone: boolean
  isLast?: boolean
  isOptional?: boolean
  className?: string
  children: ReactNode
}) {
  return (
    <li className={cn('relative pl-12', className)}>
      {!isLast && <span aria-hidden className="absolute top-10 bottom-0 left-4 w-px bg-border" />}
      <span
        aria-hidden
        className={cn(
          'absolute top-0 left-0 flex size-8 items-center justify-center rounded-full text-sm font-semibold tabular-nums transition-colors duration-200',
          isDone ? 'bg-brand-950 text-white' : 'text-content-muted ring-1 ring-border-strong',
        )}
      >
        {isDone ? (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-pop-in size-4"
          >
            <polyline points="5 12.5 10 17.5 19 7.5" />
          </svg>
        ) : (
          number
        )}
      </span>
      <div className={cn('flex flex-col gap-4', !isLast && 'pb-8')}>
        <div>
          <h2 className="text-xl font-bold tracking-tight text-content">
            {title}
            {isOptional && (
              <span className="ml-3 align-middle text-sm font-medium tracking-normal text-content-subtle">
                Không bắt buộc
              </span>
            )}
          </h2>
          <p className="mt-1 text-sm text-content-muted">{description}</p>
        </div>
        {children}
      </div>
    </li>
  )
}

export function CreateInterviewPage() {
  useDocumentTitle('Tạo phòng phỏng vấn')
  const navigate = useNavigate()
  const toast = useToast()
  const [cvs, setCvs] = useState<CvSummary[]>([])
  const [isLoadingCvs, setIsLoadingCvs] = useState(true)
  const [cvLoadError, setCvLoadError] = useState('')
  const [reloadToken, setReloadToken] = useState(0)
  const [form, setForm] = useState({ cvPublicId: '', title: '', jobDescription: '' })
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [createError, setCreateError] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const createLock = useRef(false)
  const activeRef = useRef(false)
  const errorRef = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    activeRef.current = true
    return () => {
      activeRef.current = false
    }
  }, [])

  useEffect(() => {
    let active = true
    cvService
      .list()
      .then((result) => {
        if (!active) return
        setCvs(result)
        setForm((previous) => ({
          ...previous,
          cvPublicId: result.some((cv) => cv.publicId === previous.cvPublicId && isEligible(cv))
            ? previous.cvPublicId
            : '',
        }))
      })
      .catch((err: ApiError) => {
        if (active) setCvLoadError(`Không tải được danh sách CV. ${err.message}`)
      })
      .finally(() => {
        if (active) setIsLoadingCvs(false)
      })
    return () => {
      active = false
    }
  }, [reloadToken])

  useEffect(() => {
    if (createError) errorRef.current?.focus()
  }, [createError])

  const hasEligibleCv = cvs.some(isEligible)
  const selectedCv = cvs.find((cv) => cv.publicId === form.cvPublicId && isEligible(cv))
  const cvUnavailable = isLoadingCvs || !!cvLoadError || !hasEligibleCv

  function reloadCvs() {
    setIsLoadingCvs(true)
    setCvLoadError('')
    setReloadToken((previous) => previous + 1)
  }

  function updateField(field: FormField, value: string) {
    setForm((previous) => ({ ...previous, [field]: value }))
    setFieldErrors((previous) => ({ ...previous, [field]: undefined }))
    setCreateError('')
  }

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (createLock.current) return

    const errors: FieldErrors = {
      title: validateTitle(form.title),
      jobDescription: validateJd(form.jobDescription),
      cvPublicId:
        cvUnavailable || !selectedCv || !UUID_PATTERN.test(form.cvPublicId)
          ? 'Vui lòng chọn CV active đã xử lý xong.'
          : undefined,
    }
    setFieldErrors(errors)
    if (Object.values(errors).some(Boolean)) {
      setCreateError('Vui lòng kiểm tra các trường được đánh dấu bên dưới.')
      return
    }

    createLock.current = true
    setIsCreating(true)
    setCreateError('')
    const payload: CreateInterviewSessionPayload = {
      cvPublicId: form.cvPublicId,
      title: form.title.trim(),
      ...(form.jobDescription.trim() ? { jobDescription: form.jobDescription } : {}),
    }
    try {
      const result = await interviewService.createSession(payload)
      if (!activeRef.current) return
      const createdSession: CreatedInterviewSession = {
        ...result,
        title: payload.title,
        cvFileName: selectedCv!.fileName,
      }
      toast.success('Đã tạo phòng phỏng vấn', createdSession.title)
      const state: InterviewRoomLocationState = { createdSession }
      navigate(ROUTES.interviewRoom(createdSession.publicId), { state })
    } catch (err) {
      if (!activeRef.current) return
      const error = err as ApiError
      switch (error.status) {
        case 400:
          setFieldErrors({
            cvPublicId: error.errors?.cvPublicId?.join(' '),
            title: error.errors?.title?.join(' '),
            jobDescription: error.errors?.jobDescription?.join(' '),
          })
          setCreateError('Thông tin chưa hợp lệ. Vui lòng kiểm tra và thử lại.')
          break
        case 401:
          // apiClient xoá token và chuyển tới trang đăng nhập.
          setCreateError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.')
          break
        case 403:
          setCreateError('Tài khoản không có quyền tạo phòng phỏng vấn.')
          break
        case 404:
          setForm((previous) => ({ ...previous, cvPublicId: '' }))
          setCreateError('CV không còn khả dụng. Vui lòng chọn lại CV sau khi tải lại danh sách.')
          reloadCvs()
          break
        default:
          setCreateError('Tạo phòng thất bại. Vui lòng thử lại sau ít phút.')
      }
    } finally {
      createLock.current = false
      if (activeRef.current) setIsCreating(false)
    }
  }

  return (
    <Stack gap="lg">
      <div className="animate-rise-in flex flex-col gap-3">
        <Link
          to={ROUTES.interviews}
          className="inline-flex items-center gap-2 self-start rounded-control text-sm font-medium text-content-muted transition hover:text-content focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
            className="size-4"
          >
            <polyline points="15 6 9 12 15 18" />
          </svg>
          Phòng phỏng vấn
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tighter text-balance text-content">
            Tạo phòng phỏng vấn
          </h1>
          <p className="mt-1 max-w-text text-base text-content-muted">
            Chọn CV, đặt tên cho buổi. Câu hỏi sẽ được sinh từ chính CV đó.
          </p>
        </div>
      </div>

      <form
        id="create-interview-form"
        onSubmit={handleCreate}
        noValidate
        aria-busy={isCreating}
        className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start lg:gap-12"
      >
        <Stack gap="lg">
          {createError && (
            <p
              ref={errorRef}
              role="alert"
              tabIndex={-1}
              className="rounded-card bg-danger-50 px-4 py-3 text-sm text-danger-700"
            >
              {createError}
            </p>
          )}

          <ol className="flex flex-col">
            <Step
              number={1}
              title="CV của bạn"
              description="Chỉ dùng được CV đang active và đã xử lý xong."
              isDone={Boolean(selectedCv)}
              className="animate-rise-in stagger-1"
            >
              <Stack gap="sm">
                <Select
                  label="Chọn CV"
                  required
                  placeholder={
                    isLoadingCvs ? 'Đang tải danh sách CV…' : 'Chọn CV cho buổi phỏng vấn'
                  }
                  value={form.cvPublicId}
                  onChange={(event) => updateField('cvPublicId', event.target.value)}
                  options={cvs.map((cv) => ({
                    value: cv.publicId,
                    label: getCvLabel(cv),
                    disabled: !isEligible(cv),
                  }))}
                  disabled={isCreating || cvUnavailable}
                  error={fieldErrors.cvPublicId}
                />
                {isLoadingCvs ? (
                  <div role="status" className="flex items-center gap-2 text-sm text-content-muted">
                    <Spinner size="sm" /> Đang tải danh sách CV…
                  </div>
                ) : cvLoadError ? (
                  <p role="alert" className="text-sm text-danger-700">
                    {cvLoadError}
                  </p>
                ) : !hasEligibleCv ? (
                  <div role="status" className="rounded-card bg-surface-muted px-4 py-3">
                    <p className="text-sm font-medium text-content">
                      Chưa có CV sẵn sàng để tạo phòng
                    </p>
                    <p className="mt-1 text-sm text-content-muted">
                      Hãy tải CV lên tài khoản và chờ xử lý hoàn tất. Nếu CV đang xử lý, hãy chờ rồi
                      tải lại danh sách. CV xử lý thất bại hoặc không active không thể dùng tạo
                      phòng.
                    </p>
                  </div>
                ) : null}
                <Button
                  variant="link"
                  size="sm"
                  className="-ml-3 self-start"
                  onClick={reloadCvs}
                  disabled={isLoadingCvs || isCreating}
                >
                  Tải lại danh sách CV
                </Button>
              </Stack>
            </Step>

            <Step
              number={2}
              title="Đặt tên cho buổi"
              description="Tên theo vị trí bạn nhắm tới để dễ tìm lại trong danh sách."
              isDone={form.title.trim().length > 0 && !fieldErrors.title}
              className="animate-rise-in stagger-2"
            >
              <Input
                label="Tên buổi phỏng vấn"
                required
                maxLength={255}
                value={form.title}
                onChange={(event) => updateField('title', event.target.value)}
                onBlur={() =>
                  setFieldErrors((previous) => ({ ...previous, title: validateTitle(form.title) }))
                }
                placeholder="Phỏng vấn Backend Developer"
                disabled={isCreating}
                error={fieldErrors.title}
                hint={`${form.title.length}/255 ký tự`}
              />
            </Step>

            <Step
              number={3}
              title="Mô tả công việc"
              description="Dán JD của tin tuyển dụng để câu hỏi sát vị trí hơn. JD chỉ nhập được lúc tạo phòng."
              isDone={form.jobDescription.trim().length > 0 && !fieldErrors.jobDescription}
              isOptional
              isLast
              className="animate-rise-in stagger-3"
            >
              <Textarea
                label="Mô tả công việc / JD"
                maxLength={10000}
                rows={6}
                value={form.jobDescription}
                onChange={(event) => updateField('jobDescription', event.target.value)}
                onBlur={() =>
                  setFieldErrors((previous) => ({
                    ...previous,
                    jobDescription: validateJd(form.jobDescription),
                  }))
                }
                placeholder="Mô tả vị trí, yêu cầu kỹ năng và kinh nghiệm…"
                disabled={isCreating}
                error={fieldErrors.jobDescription}
                hint={`${form.jobDescription.length.toLocaleString('vi-VN')}/10.000 ký tự`}
              />
            </Step>
          </ol>
        </Stack>

        <div className="lg:sticky lg:top-24">
          <RoomTicket
            title={form.title}
            cvName={selectedCv?.fileName}
            jdLength={form.jobDescription.trim().length}
            actions={
              <>
                <Button
                  type="submit"
                  size="lg"
                  fullWidth
                  isLoading={isCreating}
                  disabled={cvUnavailable || !selectedCv || !form.title.trim()}
                  className="bg-white text-brand-950 hover:bg-white/90 focus-visible:outline-white"
                >
                  {isCreating ? 'Đang tạo phòng…' : 'Tạo phòng'}
                </Button>
                <Link
                  to={ROUTES.interviews}
                  aria-disabled={isCreating || undefined}
                  tabIndex={isCreating ? -1 : undefined}
                  onClick={(event) => {
                    if (isCreating) event.preventDefault()
                  }}
                  className={buttonClass({
                    variant: 'ghost',
                    className:
                      'text-white/80 hover:bg-white/10 hover:text-white focus-visible:outline-white aria-disabled:pointer-events-none aria-disabled:opacity-60',
                  })}
                >
                  Huỷ
                </Link>
              </>
            }
          />
        </div>
      </form>
    </Stack>
  )
}
