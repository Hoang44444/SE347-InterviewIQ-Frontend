import { CheatLogPanel } from './CheatLogPanel'
import { HistoryTimeline } from './HistoryTimeline'

import type { InterviewHistoryDetail } from '@/types/history'
import { formatDurationLabel } from '@/utils/format'

export interface SessionInfoPanelProps {
  detail: InterviewHistoryDetail
}

/**
 * Mọi thứ về chính buổi phỏng vấn, không phải về điểm: số câu, thời lượng, CV, bốn mốc thời gian,
 * mô tả công việc và (nếu có) cảnh báo trong buổi. Hai cột trên màn rộng, một cột trên điện thoại.
 */
export function SessionInfoPanel({ detail }: SessionInfoPanelProps) {
  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
      <div className="flex flex-col gap-8">
        <section aria-label="Thông tin buổi" className="flex flex-col gap-3">
          <h3 className="text-sm font-semibold text-content">Thông tin buổi</h3>
          <SessionFacts detail={detail} />
        </section>

        <section aria-label="Tiến trình" className="flex flex-col gap-3">
          <h3 className="text-sm font-semibold text-content">Tiến trình</h3>
          <HistoryTimeline detail={detail} />
        </section>
      </div>

      <div className="flex flex-col gap-8">
        {detail.isFlagged && (
          <CheatLogPanel summary={detail.cheatSummary} logs={detail.cheatLogs} />
        )}

        {detail.jobDescription && (
          <section aria-label="Mô tả công việc" className="flex flex-col gap-3">
            <h3 className="text-sm font-semibold text-content">Mô tả công việc</h3>
            <p className="text-sm whitespace-pre-line text-content-muted wrap-anywhere">
              {detail.jobDescription}
            </p>
          </section>
        )}
      </div>
    </div>
  )
}

function SessionFacts({ detail }: { detail: InterviewHistoryDetail }) {
  return (
    <dl className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-4">
        <dt className="text-sm text-content-muted">Số câu hỏi</dt>
        <dd className="text-sm font-medium text-content tabular-nums">{detail.totalQuestions}</dd>
      </div>
      <div className="flex items-center justify-between gap-4">
        <dt className="text-sm text-content-muted">Thời lượng</dt>
        <dd className="text-sm font-medium text-content tabular-nums">
          {formatDurationLabel(detail.durationSeconds)}
        </dd>
      </div>
      <div className="flex items-start justify-between gap-4">
        <dt className="text-sm text-content-muted">CV</dt>
        {/*
          Quan hệ CV là onDelete: SetNull, nên null ở đây có thể là chưa gắn CV
          hoặc CV đã bị xoá. Nói rõ là không còn, đừng để ô trống.
        */}
        <dd className="min-w-0 text-right text-sm font-medium text-content wrap-anywhere">
          {detail.cv ? detail.cv.fileName : <span className="text-content-subtle">Không còn</span>}
        </dd>
      </div>
    </dl>
  )
}
