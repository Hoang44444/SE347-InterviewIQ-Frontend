import {
  Fragment,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
  type RefObject,
} from 'react'

import { DOMAIN_LABEL } from '@/constants/interview'
import type { QuestionDomain } from '@/types/interview'
import { cn } from '@/utils/cn'

/** Một dòng CV, chia ba để tô vàng đúng cụm từ mà câu hỏi bám vào. */
type Excerpt = [before: string, keyword: string, after: string]

interface CvLine {
  excerpt: Excerpt
  domain: QuestionDomain
  question: string
}

interface CvSection {
  title: string
  lines: CvLine[]
}

/* CV mẫu để minh hoạ, không phải dữ liệu của người dùng nào. */
const SECTIONS: CvSection[] = [
  {
    title: 'Dự án',
    lines: [
      {
        excerpt: ['Xây ', 'REST API', ' bằng Node.js cho đồ án quản lý thư viện'],
        domain: 'TECHNICAL',
        question: 'API của bạn có truy vấn nào chạy chậm? Bạn tối ưu nó thế nào?',
      },
      {
        excerpt: ['Làm đăng nhập bằng ', 'JWT', ' và phân quyền người dùng'],
        domain: 'TECHNICAL',
        question: 'Vì sao bạn chọn JWT? Nếu token bị lộ thì bạn xử lý ra sao?',
      },
    ],
  },
  {
    title: 'Hoạt động',
    lines: [
      {
        excerpt: ['', 'Trưởng nhóm 4 người', ' trong đồ án môn Công nghệ Web'],
        domain: 'BEHAVIORAL',
        question: 'Kể về một lần nhóm bạn bất đồng. Bạn làm gì để cả bốn người đi tiếp?',
      },
    ],
  },
  {
    title: 'Kỹ năng',
    lines: [
      {
        excerpt: ['', 'React', ', TypeScript, Tailwind CSS'],
        domain: 'TECHNICAL',
        question: 'Trong React, khi nào một component bị render lại?',
      },
      {
        excerpt: ['Triển khai ứng dụng bằng ', 'Docker', ''],
        domain: 'SITUATIONAL',
        question: 'Bản bạn vừa triển khai làm web sập lúc nửa đêm. Mười phút đầu bạn làm gì?',
      },
    ],
  },
]

const LINES = SECTIONS.flatMap((section) => section.lines)

/** Lúc mới vào trang kính tự đi qua vài dòng đầu một lượt rồi đứng yên cho người xem cầm. */
const TOUR_STOPS = 3
const TOUR_STEP_MS = 1800
const WORD_STEP_MS = 35
/** Dung sai (px) khi xét con trỏ có nằm trên một dòng hay không. */
const LINE_SLOP = 6
/** Thời hằng (ms) của chuyển động trượt: kính bám theo tay, không nhảy cóc. */
const GLIDE_MS = 90

const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

interface LineBand {
  top: number
  bottom: number
  /** Tâm cụm từ được tô vàng: kính đứng đúng đó để cụm từ nằm trọn giữa vòng tròn. */
  focusX: number
  focusY: number
}

/**
 * Hai bản của cùng một tờ CV: bản thường và bản phóng to nằm chồng lên nhau. Bản phóng
 * to bị cắt thành hình tròn ở CSS, nên kính chỉ cần di chuyển hai biến --x và --y.
 */
function CvSheet({
  isLit = false,
  lineRefs,
}: {
  isLit?: boolean
  lineRefs?: RefObject<(HTMLParagraphElement | null)[]>
}) {
  let index = -1

  return (
    <div className={cn('cv-sheet', isLit && 'cv-sheet-lit')} aria-hidden={isLit || undefined}>
      <div className="cv-head">
        <span className="cv-avatar">VA</span>
        <div>
          <p className="cv-name">Nguyễn Văn A</p>
          <p className="cv-role">Ứng tuyển Thực tập sinh Web</p>
        </div>
      </div>

      {SECTIONS.map((section) => (
        <Fragment key={section.title}>
          <p className="cv-section">{section.title}</p>
          {section.lines.map(({ excerpt: [before, keyword, after] }) => {
            const position = ++index
            return (
              <p
                key={keyword}
                ref={(node) => {
                  if (lineRefs) lineRefs.current[position] = node
                }}
                className="cv-line"
              >
                {before}
                <mark>{keyword}</mark>
                {after}
              </p>
            )
          })}
        </Fragment>
      ))}
    </div>
  )
}

function Words({ text }: { text: string }) {
  return text.split(' ').map((word, position) => (
    <Fragment key={position}>
      <span className="animate-word-in" style={{ animationDelay: `${position * WORD_STEP_MS}ms` }}>
        {word}
      </span>{' '}
    </Fragment>
  ))
}

/**
 * Tờ CV mẫu dưới một cái kính lúp. Kính trượt theo con trỏ hay ngón tay, dòng CV nằm
 * dưới kính được phóng to và hiện câu hỏi phỏng vấn mà dòng đó có thể gợi ra. Người
 * chưa chạm vào thì kính tự đi qua vài dòng đầu; nút "Dòng tiếp theo" dành cho bàn phím.
 */
export function CvLens() {
  const frameRef = useRef<HTMLDivElement>(null)
  const lineRefs = useRef<(HTMLParagraphElement | null)[]>([])
  const bands = useRef<LineBand[]>([])
  /* Vị trí kính ghi thẳng vào CSS variable mỗi khung hình, không render lại React. */
  const lens = useRef({ x: 0, y: 0, targetX: 0, targetY: 0, frame: 0, last: 0 })
  const activeRef = useRef(0)
  const [active, setActive] = useState(0)
  const [isTouring, setIsTouring] = useState(() => !prefersReducedMotion())

  const writePosition = useCallback(() => {
    const { x, y } = lens.current
    frameRef.current?.style.setProperty('--x', `${x}px`)
    frameRef.current?.style.setProperty('--y', `${y}px`)
  }, [])

  const moveTo = useCallback(
    (x: number, y: number, isInstant = false) => {
      const state = lens.current
      state.targetX = x
      state.targetY = y
      if (isInstant || prefersReducedMotion()) {
        state.x = x
        state.y = y
        writePosition()
        return
      }
      if (state.frame) return

      function glide(time: number) {
        const ease = 1 - Math.exp(-Math.min(time - state.last, 50) / GLIDE_MS)
        state.last = time
        state.x += (state.targetX - state.x) * ease
        state.y += (state.targetY - state.y) * ease
        const isSettled =
          Math.abs(state.targetX - state.x) < 0.1 && Math.abs(state.targetY - state.y) < 0.1
        if (isSettled) {
          state.x = state.targetX
          state.y = state.targetY
        }
        writePosition()
        // Đứng yên thì thôi, không giữ vòng lặp khung hình chạy mãi.
        state.frame = isSettled ? 0 : requestAnimationFrame(glide)
      }

      state.last = performance.now()
      state.frame = requestAnimationFrame(glide)
    },
    [writePosition],
  )

  const focusLine = useCallback(
    (index: number, isInstant = false) => {
      activeRef.current = index
      setActive(index)
      const band = bands.current[index]
      if (band) moveTo(band.focusX, band.focusY, isInstant)
    },
    [moveTo],
  )

  const measure = useCallback(() => {
    bands.current = lineRefs.current.flatMap((line) => {
      if (!line) return []
      // mark nằm trong dòng (dòng có position: relative) nên toạ độ của nó tính từ dòng.
      const mark = line.querySelector('mark')
      return [
        {
          top: line.offsetTop,
          bottom: line.offsetTop + line.offsetHeight,
          focusX:
            line.offsetLeft +
            (mark ? mark.offsetLeft + mark.offsetWidth / 2 : line.offsetWidth / 2),
          focusY:
            line.offsetTop +
            (mark ? mark.offsetTop + mark.offsetHeight / 2 : line.offsetHeight / 2),
        },
      ]
    })
  }, [])

  // Đo các dòng, đặt kính lên dòng đầu; đo lại khi khung đổi cỡ (cỡ chữ theo màn hình, font tải xong).
  useLayoutEffect(() => {
    const frame = frameRef.current
    if (!frame) return
    const place = () => {
      measure()
      focusLine(activeRef.current, true)
    }
    place()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(place)
    observer.observe(frame)
    return () => observer.disconnect()
  }, [measure, focusLine])

  useEffect(() => {
    const state = lens.current
    return () => cancelAnimationFrame(state.frame)
  }, [])

  // Một lượt tự soi: qua vài dòng đầu rồi dừng, để không có gì tự chạy mãi (WCAG 2.2.2).
  useEffect(() => {
    if (!isTouring) return
    const timers = [
      ...Array.from({ length: TOUR_STOPS - 1 }, (_, step) =>
        window.setTimeout(() => focusLine(step + 1), (step + 1) * TOUR_STEP_MS),
      ),
      window.setTimeout(() => setIsTouring(false), TOUR_STOPS * TOUR_STEP_MS),
    ]
    return () => timers.forEach(window.clearTimeout)
  }, [isTouring, focusLine])

  function handlePointer(event: PointerEvent<HTMLDivElement>) {
    const frame = frameRef.current
    const rect = frame?.getBoundingClientRect()
    if (!frame || !rect?.width) return
    setIsTouring(false)
    // Quy về toạ độ của khung, kể cả khi khung bị co giãn bởi phần tử cha.
    const scale = frame.offsetWidth / rect.width
    const x = Math.min(Math.max((event.clientX - rect.left) * scale, 0), frame.offsetWidth)
    const y = Math.min(Math.max((event.clientY - rect.top) * scale, 0), frame.offsetHeight)
    moveTo(x, y)
    const hit = bands.current.findIndex(
      (band) => y >= band.top - LINE_SLOP && y <= band.bottom + LINE_SLOP,
    )
    if (hit >= 0 && hit !== activeRef.current) {
      activeRef.current = hit
      setActive(hit)
    }
  }

  function showNextLine() {
    setIsTouring(false)
    focusLine((activeRef.current + 1) % LINES.length)
  }

  const line = LINES[active]

  return (
    <section
      aria-label="Ví dụ câu hỏi phỏng vấn"
      className="lens-col flex w-full flex-col items-center gap-3 max-lg:[@media(max-height:740px)]:gap-2"
    >
      <div
        onPointerMove={handlePointer}
        onPointerDown={handlePointer}
        className="touch-pan-y pointer-fine:cursor-none"
      >
        <div ref={frameRef} className="lens-frame">
          <CvSheet lineRefs={lineRefs} />
          <CvSheet isLit />
          <div aria-hidden className="lens-ring" />
        </div>
      </div>

      {/* relative z-10: tay cầm kính chui xuống dưới ô câu hỏi, không che câu vừa hiện ra. */}
      <div className="lens-panel relative z-10 rounded-panel border border-white/20 bg-brand-950 px-4 py-3 text-white sm:px-6">
        <p
          aria-live={isTouring ? 'off' : 'polite'}
          className="min-h-[3lh] text-base leading-snug font-semibold max-lg:[@media(max-height:740px)]:min-h-[2lh] max-lg:[@media(max-height:740px)]:text-sm"
        >
          {/* key đổi theo dòng để chữ hiện lại lần lượt như người phỏng vấn đang hỏi. */}
          <span key={active}>
            <Words text={line.question} />
          </span>
        </p>
        <div className="mt-1 flex items-center justify-between gap-3 text-xs text-brand-200">
          <p className="whitespace-nowrap">
            <span className="font-semibold text-note-yellow">{DOMAIN_LABEL[line.domain]}</span> · ví
            dụ · {active + 1}/{LINES.length}
          </p>
          <button
            type="button"
            onClick={showNextLine}
            className="min-h-11 rounded-control px-3 text-sm font-semibold whitespace-nowrap text-white underline decoration-brand-400 underline-offset-4 transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Dòng tiếp theo
          </button>
        </div>
      </div>
    </section>
  )
}
