// Lucian UX/UI Prompt #432 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#432
import { useEffect, useRef, useState, type DragEvent, type KeyboardEvent } from 'react'

import './CvDropzone.css'

import { Button } from '@/components/ui'
import { CV_MIME_TYPE, MAX_CV_FILE_NAME_LENGTH, MAX_CV_SIZE_BYTES } from '@/constants/cv'
import type { CvUploadingFile } from '@/hooks/useCvUpload'
import type { CvUploadStage } from '@/types/cv'
import { cn } from '@/utils/cn'
import { formatFileSize } from '@/utils/format'

/** Chu vi vòng tiến độ (r = 46 trong viewBox 100), khớp stroke-dasharray trong CSS. */
const RING = 289
/** Giữ dấu tích bao lâu trước khi trả vùng thả về như cũ, và thời gian khối tải lên mờ đi. */
const HOLD_MS = 1700
const HOLD_REDUCED_MS = 900
const OUT_MS = 350

type View = 'idle' | 'up' | 'done' | 'err'

export interface CvDropzoneProps {
  /** File đang tải lên, null khi không có lượt upload nào chạy. */
  file: CvUploadingFile | null
  stage: CvUploadStage
  /** Phần trăm đã gửi lên Cloudinary, 0 → 100. */
  progress: number
  /** Lỗi của lượt upload vừa rồi; trang tự hiện câu chi tiết, ở đây chỉ đổi trạng thái. */
  error: string
  onFile: (file: File) => void
  onCancel: () => void
}

function percentOf(stage: CvUploadStage, progress: number) {
  if (stage === 'signing') return 4
  if (stage === 'saving') return 100
  return progress
}

function stageLabel(stage: CvUploadStage, progress: number) {
  if (stage === 'signing') return 'Đang chuẩn bị…'
  if (stage === 'uploading') return `Đang tải lên ${progress}%`
  return 'Đang lưu CV…'
}

function extensionOf(name: string) {
  return (/\.([a-z0-9]+)$/i.exec(name)?.[1] ?? 'file').toLowerCase()
}

/**
 * Vùng kéo thả hoặc bấm để chọn một file PDF, kiêm luôn phần hiện tiến độ upload.
 * Kiểm tra file nằm ở cvService, không ở đây.
 */
export function CvDropzone({ file, stage, progress, error, onFile, onCancel }: CvDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const depthRef = useRef(0)
  const [isDragging, setIsDragging] = useState(false)
  const [view, setView] = useState<View>(file ? 'up' : 'idle')
  const [isLeaving, setIsLeaving] = useState(false)
  const [isCancelled, setIsCancelled] = useState(false)
  // Giữ tên và cỡ file để còn hiện trong lúc dấu tích bật ra, khi hook đã trả file về null.
  const [shown, setShown] = useState<CvUploadingFile | null>(file)
  const [previousFile, setPreviousFile] = useState(file)

  // Đổi trạng thái ngay trong lúc render khi lượt upload bắt đầu hoặc kết thúc.
  if (file !== previousFile) {
    setPreviousFile(file)
    if (file) {
      setShown(file)
      setView('up')
      setIsLeaving(false)
      setIsCancelled(false)
      setIsDragging(false)
    } else if (isCancelled) {
      setIsLeaving(true)
    } else {
      setView(error ? 'err' : 'done')
    }
  }

  // Kết thúc: giữ kết quả một lúc, mờ khối tải lên đi, rồi trả vùng thả về như cũ.
  useEffect(() => {
    if (view !== 'done' && view !== 'err') return
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    const timer = setTimeout(() => setIsLeaving(true), reduceMotion ? HOLD_REDUCED_MS : HOLD_MS)
    return () => clearTimeout(timer)
  }, [view])

  useEffect(() => {
    if (!isLeaving) return
    const timer = setTimeout(() => {
      setView('idle')
      setIsLeaving(false)
    }, OUT_MS)
    return () => clearTimeout(timer)
  }, [isLeaving])

  const isBusy = file !== null

  function pickFile() {
    if (!isBusy) inputRef.current?.click()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      pickFile()
    }
  }

  function handleDragEnter(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    depthRef.current += 1
    if (!isBusy) setIsDragging(true)
  }

  // dragleave cũng bắn khi chuột đi qua phần tử con, đếm độ sâu để chỉ tắt khi thật sự ra ngoài.
  function handleDragLeave() {
    depthRef.current = Math.max(0, depthRef.current - 1)
    if (!depthRef.current) setIsDragging(false)
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    depthRef.current = 0
    setIsDragging(false)
    const dropped = event.dataTransfer.files[0]
    if (dropped && !isBusy) onFile(dropped)
  }

  const ext = shown ? extensionOf(shown.name) : 'pdf'
  const percent = view === 'idle' ? 0 : view === 'done' ? 100 : percentOf(stage, progress)
  const detail =
    view === 'done' && shown
      ? formatFileSize(shown.size)
      : view === 'err'
        ? 'Tải lên thất bại'
        : stageLabel(stage, progress)

  return (
    <div
      className={cn(
        'cvdz',
        isDragging && 'is-drag',
        view !== 'idle' && 'is-up',
        view === 'done' && 'is-done',
        view === 'err' && 'is-err',
        isLeaving && 'is-out',
        isBusy && 'is-busy',
      )}
    >
      <div
        className="cvdz-dz"
        role={isBusy ? undefined : 'button'}
        tabIndex={isBusy ? undefined : 0}
        aria-label={isBusy ? undefined : 'Chọn hoặc kéo thả file CV'}
        aria-busy={isBusy || undefined}
        onClick={(event) => {
          // input.click() cũng nổi bọt lên đây, bỏ qua để không mở hộp chọn file hai lần.
          if (event.target !== inputRef.current) pickFile()
        }}
        onKeyDown={handleKeyDown}
        onDragEnter={handleDragEnter}
        onDragOver={(event) => {
          event.preventDefault()
          event.dataTransfer.dropEffect = isBusy ? 'none' : 'copy'
        }}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div className="cvdz-idle" aria-hidden={view !== 'idle' || undefined}>
          <span className="cvdz-ar" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M12 16V5M7 9.5 12 4.5l5 5" />
              <path d="M5 15v2.5A2.5 2.5 0 0 0 7.5 20h9a2.5 2.5 0 0 0 2.5-2.5V15" />
            </svg>
          </span>
          <b>Kéo thả CV vào đây</b>
          <b aria-hidden="true">Thả ra để tải lên</b>
          <small>
            hoặc <span className="cvdz-br">chọn file</span> &middot; chỉ nhận PDF, tối đa{' '}
            {formatFileSize(MAX_CV_SIZE_BYTES)} &middot; tên file tối đa {MAX_CV_FILE_NAME_LENGTH}{' '}
            ký tự
          </small>
        </div>

        <div className="cvdz-up" aria-hidden={view === 'idle' || undefined}>
          <div
            className="cvdz-st"
            {...(isBusy && {
              role: 'progressbar',
              'aria-label': 'Tiến độ tải CV',
              'aria-valuemin': 0,
              'aria-valuemax': 100,
              'aria-valuenow': percent,
            })}
          >
            <svg className="cvdz-ring" viewBox="0 0 100 100" aria-hidden="true">
              <circle className="tk" cx="50" cy="50" r="46" />
              <circle
                className="pg"
                cx="50"
                cy="50"
                r="46"
                style={{ strokeDashoffset: (RING * (1 - percent / 100)).toFixed(1) }}
              />
            </svg>
            <svg className="cvdz-doc" viewBox="0 0 50 62" aria-hidden="true">
              <path
                className="pp"
                d="M6 1h26l15 15v39a6 6 0 0 1-6 6H6a6 6 0 0 1-6-6V7a6 6 0 0 1 6-6z"
              />
              <path className="fd" d="M32 1v10a5 5 0 0 0 5 5h10z" />
              <rect className="ln" x="9" y="22" width="24" height="3" rx="1.5" />
              <rect className="ln" x="9" y="29" width="30" height="3" rx="1.5" />
              <rect
                className={cn('tg', ext === 'pdf' && 'is-pdf')}
                x="-4"
                y="40"
                width="28"
                height="14"
                rx="3.5"
              />
              <text x="10" y="50" textAnchor="middle">
                {ext.slice(0, 4).toUpperCase()}
              </text>
            </svg>
            <span className="cvdz-ok" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="m5 12.5 4.5 4.5L19 7.5" />
              </svg>
            </span>
          </div>
          <p className="cvdz-nm">
            <span>{shown?.name}</span> <small>&middot; {detail}</small>
          </p>
          {isBusy && (
            <Button
              variant="secondary"
              size="sm"
              className="cvdz-cancel"
              // Sang bước lưu thì request đã gửi đi, không huỷ được nữa.
              disabled={stage === 'saving'}
              onClick={(event) => {
                event.stopPropagation()
                setIsCancelled(true)
                onCancel()
              }}
            >
              Huỷ
            </Button>
          )}
        </div>

        <input
          ref={inputRef}
          type="file"
          accept={CV_MIME_TYPE}
          className="cvdz-file"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(event) => {
            const chosen = event.target.files?.[0]
            if (chosen) onFile(chosen)
            // Reset để chọn lại đúng file vừa chọn vẫn kích hoạt onChange.
            event.target.value = ''
          }}
        />
      </div>
    </div>
  )
}
