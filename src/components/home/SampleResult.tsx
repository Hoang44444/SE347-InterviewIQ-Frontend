import { Badge, Card } from '@/components/ui'
import { SCORE_CRITERIA, type ScoreCriterionMeta } from '@/constants/scoring'

/* Điểm ví dụ. Điểm tổng là trung bình theo trọng số 40/40/20 của ba mục. */
const SAMPLE_OVERALL = 6.8
const SAMPLE_SCORES: Record<ScoreCriterionMeta['key'], number> = {
  contentScore: 7,
  relevanceScore: 6.5,
  confidenceScore: 7,
}

const formatScore = (score: number) => score.toLocaleString('vi-VN', { minimumFractionDigits: 1 })

/** Một kết quả mẫu để người xem biết mình sẽ nhận lại gì trước khi đăng ký. */
export function SampleResult() {
  return (
    <section aria-labelledby="sample-result-title">
      <h2 id="sample-result-title" className="text-2xl font-bold tracking-tight text-content">
        Sau mỗi buổi, bạn biết cần sửa gì
      </h2>

      <Card radius="panel" padding="lg" className="mt-6">
        <div className="grid gap-8 md:grid-cols-2 md:gap-12">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-semibold text-content">Điểm cả buổi</h3>
              <Badge>Ví dụ minh hoạ</Badge>
            </div>
            <p className="mt-2 text-content-muted">
              <span className="text-4xl font-bold text-content tabular-nums">
                {formatScore(SAMPLE_OVERALL)}
              </span>{' '}
              / 10
            </p>

            <dl className="mt-4 grid gap-4">
              {SCORE_CRITERIA.map((criterion) => (
                <div key={criterion.key}>
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <dt className="text-content-muted">
                      {criterion.label} ({criterion.weightLabel})
                    </dt>
                    <dd className="font-semibold text-content tabular-nums">
                      {formatScore(SAMPLE_SCORES[criterion.key])}
                    </dd>
                  </div>
                  <div aria-hidden className="mt-2 h-2 rounded-full bg-surface-sunken">
                    <div
                      className="h-full rounded-full bg-brand-600"
                      style={{ width: `${SAMPLE_SCORES[criterion.key] * 10}%` }}
                    />
                  </div>
                </div>
              ))}
            </dl>
          </div>

          <div className="grid content-start gap-6">
            <div>
              <h3 className="font-semibold text-success-700">Điểm mạnh</h3>
              <p className="mt-2 font-medium text-content">Giải thích rõ cách tổ chức API</p>
              <p className="mt-1 text-content-muted">
                Bạn nêu được các endpoint chính và lý do tách bảng sách khỏi bảng mượn trả.
              </p>
            </div>
            <div className="border-t border-border pt-6">
              <h3 className="font-semibold text-warning-700">Cần cải thiện</h3>
              <p className="mt-2 font-medium text-content">Nói về hiệu năng mà chưa có số liệu</p>
              <p className="mt-1 text-content-muted">
                Bạn bảo truy vấn tìm sách bị chậm nhưng không cho biết chậm bao nhiêu.
              </p>
              <p className="mt-3 rounded-control bg-brand-50 p-3 text-content">
                <span className="font-semibold">Lần tới:</span> nêu thời gian phản hồi trước và sau
                khi bạn thêm index.
              </p>
            </div>
          </div>
        </div>
      </Card>
    </section>
  )
}
