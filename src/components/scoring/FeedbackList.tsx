import { Badge } from '@/components/ui'
import { FEEDBACK_CATEGORY_LABEL } from '@/constants/scoring'
import type { SessionSummary } from '@/types/scoring'
import { formatDateTime } from '@/utils/format'

export interface FeedbackListProps {
  summary: SessionSummary
  scoredAt: string
}

/**
 * Nhận xét của buổi: lời tổng kết, rồi hai cột "Điểm mạnh" và "Cần cải thiện" cạnh nhau để so
 * trong một màn hình. Mỗi mục là một khối, không lồng thẻ.
 */
export function FeedbackList({ summary, scoredAt }: FeedbackListProps) {
  return (
    <div className="flex flex-col gap-6">
      {summary.overallFeedback && (
        <p className="max-w-3xl text-base text-content">{summary.overallFeedback}</p>
      )}

      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <section aria-label="Điểm mạnh" className="flex flex-col gap-3">
          <h3 className="text-sm font-semibold text-content">
            Điểm mạnh
            <span className="ml-2 font-normal text-content-subtle tabular-nums">
              {summary.strengths.length}
            </span>
          </h3>
          {summary.strengths.length === 0 ? (
            <p className="text-sm text-content-muted">Chưa có điểm mạnh nào được ghi nhận.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {summary.strengths.map((strength, index) => (
                <li
                  key={`${strength.category}-${index}`}
                  className="rounded-card bg-success-50 p-(--space-sm)"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="neutral">
                      {FEEDBACK_CATEGORY_LABEL[strength.category] ?? strength.category}
                    </Badge>
                    <p className="text-sm font-medium text-content">{strength.title}</p>
                  </div>
                  <p className="mt-1 text-sm text-content-muted">{strength.description}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-label="Cần cải thiện" className="flex flex-col gap-3">
          <h3 className="text-sm font-semibold text-content">
            Cần cải thiện
            <span className="ml-2 font-normal text-content-subtle tabular-nums">
              {summary.improvements.length}
            </span>
          </h3>
          {summary.improvements.length === 0 ? (
            <p className="text-sm text-content-muted">
              Chưa có mục nào cần cải thiện được ghi nhận.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {summary.improvements.map((improvement, index) => (
                <li
                  key={`${improvement.category}-${index}`}
                  className="rounded-card bg-warning-50 p-(--space-sm)"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="neutral">
                      {FEEDBACK_CATEGORY_LABEL[improvement.category] ?? improvement.category}
                    </Badge>
                    <p className="text-sm font-medium text-content">{improvement.title}</p>
                  </div>
                  <p className="mt-1 text-sm text-content-muted">{improvement.description}</p>
                  {improvement.suggestion && (
                    <p className="mt-1 text-sm text-content-muted">
                      <span className="font-medium text-content">Gợi ý: </span>
                      {improvement.suggestion}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <p className="text-xs text-content-subtle">
        {summary.scoringModel}
        {' · '}
        {summary.promptVersion ?? '—'}
        {' · '}
        {formatDateTime(scoredAt)}
      </p>
    </div>
  )
}
