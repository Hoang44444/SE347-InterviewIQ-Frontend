import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import {
  DeleteInterviewDialog,
  type DeleteInterviewTarget,
} from '@/components/interview/DeleteInterviewDialog'
import {
  InterviewListSkeleton,
  InterviewSessionRow,
} from '@/components/interview/InterviewSessionRow'
import { Button, buttonClass, Card, EmptyState, PageHeader, Stack } from '@/components/ui'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useStartInterviewSession } from '@/hooks/useStartInterviewSession'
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
  const [pageNumber, setPageNumber] = useState(1)
  const [page, setPage] = useState<PageResult<InterviewSession> | null>(null)
  const [loadError, setLoadError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [pendingDelete, setPendingDelete] = useState<DeleteInterviewTarget | null>(null)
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
  })

  useEffect(() => {
    void loadPage().catch(() => {})
    return () => {
      requestRef.current += 1
    }
  }, [loadPage])

  function changePage(nextPage: number) {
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

  return (
    <Stack gap="lg">
      <PageHeader
        title="Phòng phỏng vấn"
        description={description}
        actions={
          <Link to={ROUTES.interviewNew} className={buttonClass()}>
            Tạo buổi mới
          </Link>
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
          {!loadError && items.length === 0 && (
            <EmptyState
              title={
                isEmptyAccount ? 'Chưa có buổi phỏng vấn nào' : 'Trang này không có buổi phỏng vấn'
              }
              description={
                isEmptyAccount
                  ? 'Chọn một CV, nhận câu hỏi bám theo chính CV đó rồi luyện trả lời trước camera.'
                  : 'Chọn trang trước để xem các buổi phỏng vấn khác.'
              }
              action={
                isEmptyAccount ? (
                  <Link to={ROUTES.interviewNew} className={buttonClass()}>
                    Tạo buổi đầu tiên
                  </Link>
                ) : undefined
              }
            />
          )}
          {/* Hai nhóm: việc đang chờ bạn lên đầu, các buổi còn lại bên dưới. Chỉ có một nhóm thì bỏ tiêu đề. */}
          {[
            { title: 'Đang chờ bạn', sessions: waiting },
            { title: 'Các buổi khác', sessions: finished },
          ]
            .filter((group) => group.sessions.length > 0)
            .map((group, _index, groups) => (
              <section key={group.title} className="flex flex-col gap-3">
                {groups.length > 1 && (
                  <h2 className="text-xl font-bold tracking-tight text-content">
                    {group.title}{' '}
                    <span className="font-medium text-content-subtle tabular-nums">
                      {group.sessions.length}
                    </span>
                  </h2>
                )}
                <Card padding="none" radius="panel" className="overflow-hidden">
                  <ul className="divide-y divide-border">
                    {group.sessions.map((session) => (
                      <InterviewSessionRow
                        key={session.sessionPublicId}
                        session={session}
                        isLocked={start.isLocked || !!loadError}
                        canStart={
                          !start.isLocked && !loadError && isSessionId(session.sessionPublicId)
                        }
                        isStarting={start.startingId === session.sessionPublicId}
                        onStart={() => void start.start(session)}
                        onDelete={() =>
                          setPendingDelete({
                            id: session.sessionPublicId,
                            title: session.title || 'Phòng phỏng vấn',
                          })
                        }
                      />
                    ))}
                  </ul>
                </Card>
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
