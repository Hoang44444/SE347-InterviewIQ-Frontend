import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import {
  DeleteInterviewDialog,
  type DeleteInterviewTarget,
} from '@/components/interview/DeleteInterviewDialog'
import {
  InterviewListSkeleton,
  InterviewSessionRow,
  type InterviewSessionRowProps,
} from '@/components/interview/InterviewSessionRow'
import { PracticeBoard } from '@/components/interview/PracticeBoard'
import { Button, buttonClass, EmptyState, PageHeader, Stack } from '@/components/ui'
import { STAGE_FILTERS, type StageKey } from '@/constants/interviewStages'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { NO_QUESTIONS_MESSAGE, useStartInterviewSession } from '@/hooks/useStartInterviewSession'
import { useToast } from '@/hooks/useToast'
import { ROUTES } from '@/routes/paths'
import { interviewService } from '@/services/interviewService'
import type { ApiError, PageResult } from '@/types/api'
import type {
  InterviewSession,
  InterviewSessionStatus,
  InterviewRoomLocationState,
} from '@/types/interview'
import { isSessionId } from '@/utils/sessionId'

/** Buổi còn việc để làm tiếp: chưa bắt đầu hoặc đang làm dở. Hiện lên đầu danh sách. */
const WAITING_STATUSES: InterviewSessionStatus[] = ['CREATED', 'IN_PROGRESS']

export function InterviewListPage() {
  useDocumentTitle('Phòng phỏng vấn')
  const navigate = useNavigate()
  const toast = useToast()
  const [pageNumber, setPageNumber] = useState(1)
  const [page, setPage] = useState<PageResult<InterviewSession> | null>(null)
  const [loadError, setLoadError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [pendingDelete, setPendingDelete] = useState<DeleteInterviewTarget | null>(null)
  const [filter, setFilter] = useState<StageKey | null>(null)
  const requestRef = useRef(0)

  const loadPage = useCallback(() => {
    const request = ++requestRef.current
    return interviewService
      .listSessions(pageNumber, 20)
      .then((result) => {
        if (request !== requestRef.current) return
        setPage(result)
        setLoadError('')
      })
      .catch((cause: ApiError) => {
        if (request === requestRef.current) setLoadError(cause.message || 'Hãy thử lại.')
        throw cause
      })
      .finally(() => {
        if (request === requestRef.current) setIsLoading(false)
      })
  }, [pageNumber])

  const start = useStartInterviewSession({
    reload: loadPage,
    onStarted: (session) => {
      setPage((previous) =>
        previous
          ? {
              ...previous,
              items: previous.items.map((item) =>
                item.sessionPublicId === session.sessionPublicId ? session : item,
              ),
            }
          : previous,
      )
      const state: InterviewRoomLocationState = { session }
      navigate(ROUTES.interviewRoom(session.sessionPublicId), { state })
    },
    // Phòng của phiên CREATED là nơi sinh câu hỏi: đưa người dùng tới đó thay vì bắt đầu.
    onMissingQuestions: (session) => {
      toast.info('Chưa có câu hỏi', NO_QUESTIONS_MESSAGE)
      navigate(ROUTES.interviewRoom(session.sessionPublicId))
    },
  })

  useEffect(() => {
    void loadPage().catch(() => {})
    return () => {
      requestRef.current += 1
    }
  }, [loadPage])

  function changePage(nextPage: number) {
    setFilter(null)
    setIsLoading(true)
    setLoadError('')
    setPageNumber(nextPage)
  }

  /** Phòng cuối của trang sau đã biến mất thì lùi một trang, còn lại tải lại tại chỗ. */
  function refreshAfterDelete(isGone: boolean) {
    if (isGone && page?.items.length === 1 && page.currentPage > 1) {
      changePage(page.currentPage - 1)
    } else {
      setIsLoading(true)
      void start.retryLoad()
    }
  }

  const items = page?.items ?? []
  const waiting = items.filter((session) => WAITING_STATUSES.includes(session.status))
  const finished = items.filter((session) => !WAITING_STATUSES.includes(session.status))
  const isFirstPage = (page?.currentPage ?? 1) === 1
  const description =
    waiting.length > 0
      ? `${waiting.length} buổi đang chờ bạn${isFirstPage ? '' : ' trên trang này'}. Làm tiếp hoặc tạo buổi mới.`
      : 'Danh sách các buổi luyện tập của bạn.'
  const isEmptyAccount =
    items.length === 0 && pageNumber === 1 && !page?.hasNext && !page?.hasPrevious

  function rowProps(session: InterviewSession): InterviewSessionRowProps {
    return {
      session,
      isLocked: start.isLocked || !!loadError,
      canStart: !start.isLocked && !loadError && isSessionId(session.sessionPublicId),
      isStarting: start.startingId === session.sessionPublicId,
      onStart: () => void start.start(session),
      onDelete: () =>
        setPendingDelete({
          id: session.sessionPublicId,
          title: session.title || 'Phòng phỏng vấn',
        }),
    }
  }

  function renderRows(sessions: InterviewSession[]) {
    return (
      <ul className="flex flex-col gap-3">
        {sessions.map((session) => (
          <InterviewSessionRow key={session.sessionPublicId} {...rowProps(session)} />
        ))}
      </ul>
    )
  }

  const counts: Record<StageKey, number> = {
    CREATED: 0,
    IN_PROGRESS: 0,
    SUBMITTED: 0,
    SCORING: 0,
    COMPLETED: 0,
    PROBLEM: 0,
  }
  for (const { status } of items) {
    if (status === 'FAILED' || status === 'CANCELLED') counts.PROBLEM += 1
    else counts[status] += 1
  }
  const featured = waiting[0] ? rowProps(waiting[0]) : null
  const isPaged = !!page && (page.totalPages > 1 || page.hasPrevious || page.hasNext)
  const matchesFilter = (status: InterviewSessionStatus) =>
    filter === 'PROBLEM' ? status === 'FAILED' || status === 'CANCELLED' : status === filter
  // Danh sách luôn đủ mọi buổi của trang, kể cả buổi đang được làm nổi trong khối xanh đêm:
  // tổng các nhóm phải khớp với tổng số ở đường đi, để "Xem tất cả" đúng là tất cả.
  const groups = filter
    ? [
        {
          title: STAGE_FILTERS.find(({ key }) => key === filter)?.label ?? '',
          total: counts[filter],
          sessions: items.filter((session) => matchesFilter(session.status)),
        },
      ]
    : [
        { title: 'Đang chờ bạn', total: waiting.length, sessions: waiting },
        { title: 'Các buổi khác', total: finished.length, sessions: finished },
      ].filter((group) => group.sessions.length > 0)

  return (
    <Stack gap="lg">
      <PageHeader
        title="Phòng phỏng vấn"
        description={description}
        // Tài khoản chưa có buổi nào đã có nút lớn trong khối xanh đêm; đừng để hai nút chính cùng lúc.
        actions={
          isEmptyAccount && !isLoading && !loadError ? undefined : (
            <Link to={ROUTES.interviewNew} className={buttonClass()}>
              Tạo buổi mới
            </Link>
          )
        }
      />
      {start.error && (
        <p role="alert" className="text-sm text-danger-700">
          {start.error}
        </p>
      )}
      {start.isSynchronizing && (
        <p role="status" className="text-sm text-content-muted">
          Đang đồng bộ phiên phỏng vấn…
        </p>
      )}
      {loadError && (
        <Stack gap="sm">
          <p role="alert" className="rounded-card bg-warning-50 px-4 py-3 text-sm text-warning-700">
            Chưa tải được danh sách: {loadError}
          </p>
          <Button
            variant="secondary"
            className="self-start"
            onClick={() => void start.retryLoad()}
            disabled={isLoading || start.isSynchronizing}
          >
            Tải lại
          </Button>
        </Stack>
      )}
      {isLoading ? (
        <InterviewListSkeleton />
      ) : (
        <>
          {!loadError && items.length === 0 && isEmptyAccount && (
            <section className="animate-rise-in flex flex-col items-start gap-6 rounded-panel bg-brand-600 p-6 text-white md:p-8">
              <div className="flex max-w-xl flex-col gap-3">
                <h2 className="text-2xl font-bold tracking-tighter text-balance md:text-3xl">
                  Chưa có buổi phỏng vấn nào
                </h2>
                <p className="text-lg text-white/80">
                  Chọn một CV, nhận câu hỏi bám theo chính CV đó rồi luyện trả lời trước camera.
                </p>
              </div>
              <Link
                to={ROUTES.interviewNew}
                className={buttonClass({
                  size: 'lg',
                  className:
                    'bg-white text-brand-600 hover:bg-white/90 focus-visible:outline-white',
                })}
              >
                Tạo buổi đầu tiên
              </Link>
            </section>
          )}
          {!loadError && items.length === 0 && !isEmptyAccount && (
            <EmptyState
              title="Trang này không có buổi phỏng vấn"
              description="Chọn trang trước để xem các buổi phỏng vấn khác."
            />
          )}
          {!loadError && items.length > 0 && (
            <PracticeBoard
              featured={featured}
              counts={counts}
              filter={filter}
              onFilter={setFilter}
              isPaged={isPaged}
            />
          )}
          {groups.map((group) => (
            <section key={group.title} className="flex flex-col gap-3">
              <h2 className="text-xl font-bold tracking-tight text-content">
                {group.title}{' '}
                <span className="font-medium text-content-subtle tabular-nums">{group.total}</span>
              </h2>
              {renderRows(group.sessions)}
            </section>
          ))}
        </>
      )}
      {page && (page.totalPages > 1 || page.hasPrevious || page.hasNext) && (
        <nav
          aria-label="Phân trang buổi phỏng vấn"
          className="flex flex-wrap items-center justify-between gap-3"
        >
          <p className="text-sm text-content-muted">
            Trang {page.currentPage} / {Math.max(1, page.totalPages)}
          </p>
          <Stack direction="row" gap="sm">
            <Button
              variant="secondary"
              disabled={!page.hasPrevious || isLoading || start.isLocked || !!loadError}
              onClick={() => changePage(page.currentPage - 1)}
            >
              Trang trước
            </Button>
            <Button
              variant="secondary"
              disabled={!page.hasNext || isLoading || start.isLocked || !!loadError}
              onClick={() => changePage(page.currentPage + 1)}
            >
              Trang sau
            </Button>
          </Stack>
        </nav>
      )}
      <DeleteInterviewDialog
        target={pendingDelete}
        onClose={() => setPendingDelete(null)}
        onSettled={refreshAfterDelete}
      />
    </Stack>
  )
}
