import { Fragment, useEffect, useState, type PointerEvent } from 'react'

import { AiMascot } from '@/components/brand/AiMascot'
import { Badge } from '@/components/ui'
import { DIFFICULTY_LABEL, DOMAIN_LABEL, DOMAIN_TONE } from '@/constants/interview'
import type { QuestionDifficulty, QuestionDomain } from '@/types/interview'

/** Một đoạn trích, chia ba để tô đậm đúng cụm từ mà câu hỏi bám vào. */
type Excerpt = [before: string, keyword: string, after: string]

interface Sample {
  cv: Excerpt
  jd: Excerpt
  question: string
  domain: QuestionDomain
  difficulty: QuestionDifficulty
}

/* Ví dụ minh hoạ cho cả ba lĩnh vực, không phải dữ liệu của người dùng nào. */
const SAMPLES: Sample[] = [
  {
    cv: ['Xây REST API bằng ', 'Node.js', ' cho đồ án quản lý thư viện'],
    jd: ['Biết ', 'tối ưu truy vấn', ' cơ sở dữ liệu'],
    question:
      'Trong API quản lý thư viện của bạn, truy vấn nào chạy chậm nhất và bạn sẽ tối ưu nó thế nào?',
    domain: 'TECHNICAL',
    difficulty: 'MEDIUM',
  },
  {
    cv: ['', 'Trưởng nhóm 4 người', ' trong đồ án môn Công nghệ Web'],
    jd: ['Phối hợp tốt trong ', 'nhóm Agile', ''],
    question: 'Kể về một lần nhóm bạn bất đồng. Bạn đã làm gì để cả bốn người đi tiếp?',
    domain: 'BEHAVIORAL',
    difficulty: 'EASY',
  },
  {
    cv: ['Triển khai ứng dụng bằng ', 'Docker', ' lên máy chủ riêng'],
    jd: ['Tham gia ', 'xử lý sự cố', ' hệ thống'],
    question:
      'Bản Docker bạn vừa triển khai làm trang web sập lúc nửa đêm. Mười phút đầu bạn làm gì?',
    domain: 'SITUATIONAL',
    difficulty: 'HARD',
  },
]

/** Robot vui bao lâu sau khi được hỏi câu khác. */
const CHEER_MS = 1600
/** Chờ phần đầu trang hiện xong rồi robot mới "nói". */
const SPEAK_DELAY_MS = 350
const WORD_STEP_MS = 40

function Source({ label, excerpt }: { label: string; excerpt: Excerpt }) {
  const [before, keyword, after] = excerpt

  return (
    <div className="grid gap-1 px-4 py-3 sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-3">
      <dt className="text-xs font-semibold text-content-subtle sm:pt-0.5">{label}</dt>
      <dd className="text-sm text-content">
        {before}
        <mark className="rounded-sm bg-brand-100 px-0.5 font-semibold text-brand-800">
          {keyword}
        </mark>
        {after}
      </dd>
    </div>
  )
}

/**
 * Người phỏng vấn AI ở đầu trang chủ: cho thấy một dòng trong CV và một yêu cầu
 * tuyển dụng biến thành câu hỏi nào. Robot chỉ để trang trí; mọi nội dung là chữ
 * thật nên trình đọc màn hình đọc được.
 */
export function AiInterviewer() {
  const [index, setIndex] = useState(0)
  const [isCheering, setIsCheering] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const sample = SAMPLES[index]
  const words = sample.question.split(' ')

  useEffect(() => {
    if (!isCheering) return
    const timer = window.setTimeout(() => setIsCheering(false), CHEER_MS)
    return () => window.clearTimeout(timer)
    // index: hỏi tiếp trong lúc đang vui thì tính giờ lại từ đầu.
  }, [isCheering, index])

  function showNext() {
    setIndex((current) => (current + 1) % SAMPLES.length)
    setIsCheering(true)
  }

  function handlePointer(event: PointerEvent, hovered: boolean) {
    if (event.pointerType === 'mouse') setIsHovered(hovered)
  }

  return (
    <section aria-label="Ví dụ câu hỏi phỏng vấn" className="w-full">
      <dl className="divide-y divide-border rounded-card border border-border bg-surface shadow-card">
        <Source label="Trong CV" excerpt={sample.cv} />
        <Source label="Tin tuyển dụng" excerpt={sample.jd} />
      </dl>

      <div className="mt-4 flex items-end gap-3 sm:gap-4">
        <div
          className="w-20 shrink-0 sm:w-32"
          onPointerEnter={(event) => handlePointer(event, true)}
          onPointerLeave={(event) => handlePointer(event, false)}
        >
          <AiMascot mood={isCheering || isHovered ? 'happy' : 'idle'} />
        </div>

        <div className="relative mb-4 min-w-0 flex-1 rounded-panel border border-brand-300 bg-surface p-4 shadow-popover">
          {/* Đuôi bong bóng chỉ về phía robot. */}
          <span
            aria-hidden
            className="absolute bottom-4 -left-1.5 size-3 rotate-45 border-b border-l border-brand-300 bg-surface"
          />
          <div className="flex flex-wrap gap-2">
            <Badge tone={DOMAIN_TONE[sample.domain]}>{DOMAIN_LABEL[sample.domain]}</Badge>
            <Badge>{DIFFICULTY_LABEL[sample.difficulty]}</Badge>
          </div>
          <p aria-live="polite" className="mt-2 min-h-24 font-medium text-content">
            {/* key đổi theo câu để chữ hiện lại lần lượt. */}
            <span key={index}>
              {words.map((word, position) => (
                <Fragment key={position}>
                  <span
                    className="animate-word-in"
                    style={{ animationDelay: `${SPEAK_DELAY_MS + position * WORD_STEP_MS}ms` }}
                  >
                    {word}
                  </span>{' '}
                </Fragment>
              ))}
            </span>
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <p className="text-xs text-content-subtle">Ví dụ minh hoạ</p>
        <button
          type="button"
          onClick={showNext}
          className="min-h-11 rounded-control px-3 text-sm font-semibold text-brand-700 transition hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        >
          Xem câu hỏi khác
        </button>
      </div>
    </section>
  )
}
