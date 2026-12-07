import { Badge } from '@/components/ui'
import { INTEGRITY_LABEL } from '@/constants/integrity'
import type { FaceDetectorState, IntegrityEventType } from '@/types/integrity'

export interface IntegrityStatusProps {
  activeTypes: IntegrityEventType[]
  /** Số lần vi phạm: ưu tiên bộ đếm của backend, chưa có thì đếm cục bộ. */
  violationCount: number
  detectorState: FaceDetectorState
}

const DETECTOR_LABEL: Record<FaceDetectorState, string> = {
  idle: 'Đang giám sát',
  loading: 'Đang tải nhận diện khuôn mặt…',
  unavailable: 'Chỉ ghi nhận rời tab và thoát toàn màn hình',
  ready: 'Đang giám sát',
}

/** Báo cho người dùng biết hệ thống đang giám sát và đang thấy gì, để họ tự chỉnh lại. */
export function IntegrityStatus({
  activeTypes,
  violationCount,
  detectorState,
}: IntegrityStatusProps) {
  const hasAlert = activeTypes.length > 0
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2 text-sm text-content-muted">
        <span
          aria-hidden
          className={
            hasAlert
              ? 'size-2 shrink-0 animate-pulse rounded-full bg-warning-600'
              : detectorState === 'unavailable'
                ? 'size-2 shrink-0 rounded-full bg-border-strong'
                : 'size-2 shrink-0 rounded-full bg-success-600'
          }
        />
        <span className="font-medium text-content">{DETECTOR_LABEL[detectorState]}</span>
        {violationCount > 0 && <Badge tone="warning">{violationCount} lần vi phạm</Badge>}
      </div>
      <details className="group text-xs text-content-subtle">
        <summary className="cursor-pointer rounded-control py-1 select-none hover:text-content-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600">
          Hệ thống ghi nhận gì?
        </summary>
        <p className="mt-1 animate-menu-in">
          Hệ thống đang ghi nhận các tín hiệu bất thường để người xem xét. Hình camera được phân
          tích ngay trên máy bạn, chỉ loại và thời điểm cảnh báo được lưu.
        </p>
      </details>
      {hasAlert && (
        <ul
          role="status"
          aria-live="polite"
          className="flex flex-col gap-1 rounded-control bg-warning-50 px-4 py-3 text-sm text-warning-700"
        >
          {activeTypes.map((type) => (
            <li key={type}>{INTEGRITY_LABEL[type]}</li>
          ))}
          {violationCount > 0 && (
            <li className="font-medium">
              Đã ghi nhận {violationCount} lần vi phạm trong buổi này.
            </li>
          )}
        </ul>
      )}
    </div>
  )
}
