import type { ReactNode } from 'react'

import type { CvParsedData } from '@/types/cv'
import { formatYearMonth } from '@/utils/format'

import { capitalizeFirst, splitDescription, splitSentences } from './parsedDataText'

const SKILL_GROUPS: { key: keyof CvParsedData['skills']; label: string }[] = [
  { key: 'languages', label: 'Ngôn ngữ' },
  { key: 'frameworks', label: 'Framework' },
  { key: 'databases', label: 'CSDL' },
  { key: 'tools', label: 'Công cụ' },
]

function SectionTitle({ children }: { children: string }) {
  return (
    <h3 className="text-xs font-semibold tracking-wide text-content-subtle uppercase">
      {children}
    </h3>
  )
}

/** Một ý thì để đoạn văn, nhiều ý thì gạch đầu dòng cho mắt có chỗ dừng. */
function Points({ points }: { points: string[] }) {
  if (points.length === 0) return null
  if (points.length === 1) {
    return <p className="text-sm leading-relaxed text-content-muted">{points[0]}</p>
  }
  return (
    <ul className="flex list-disc flex-col gap-1 pl-4 text-sm leading-relaxed text-content-muted marker:text-content-subtle">
      {points.map((point, index) => (
        <li key={index}>{point}</li>
      ))}
    </ul>
  )
}

function Technologies({ items }: { items: string[] }) {
  if (items.length === 0) return null
  return <p className="text-xs text-content-subtle">{items.join(' · ')}</p>
}

/** Khung chung cho một mục kinh nghiệm / dự án: tiêu đề, phụ đề, mốc thời gian, nội dung. */
function Entry({
  title,
  subtitle,
  meta,
  children,
}: {
  title: ReactNode
  subtitle?: string | null
  meta?: string
  children: ReactNode
}) {
  return (
    <article className="flex flex-col gap-2 border-b border-border pb-4 last:border-b-0 last:pb-0">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
        <div className="min-w-0">
          <h4 className="text-sm font-semibold text-content">{title}</h4>
          {subtitle && <p className="text-sm text-content-muted">{subtitle}</p>}
        </div>
        {meta && <p className="text-xs whitespace-nowrap text-content-subtle">{meta}</p>}
      </div>
      {children}
    </article>
  )
}

/** Hiện nội dung AI đọc được từ CV. Danh sách rỗng thì ẩn cả mục, không hiện tiêu đề trơ. */
export function ParsedDataView({ data }: { data: CvParsedData }) {
  const skillGroups = SKILL_GROUPS.filter((group) => data.skills[group.key].length > 0)

  return (
    <div className="flex flex-col gap-8">
      {data.summary && (
        <section className="flex flex-col gap-2">
          <SectionTitle>Tóm tắt</SectionTitle>
          <p className="text-sm leading-relaxed text-content-muted">{data.summary}</p>
        </section>
      )}

      {skillGroups.length > 0 && (
        <section className="flex flex-col gap-3">
          <SectionTitle>Kỹ năng</SectionTitle>
          {skillGroups.map((group) => (
            <div
              key={group.key}
              className="grid grid-cols-[6rem_minmax(0,1fr)] items-baseline gap-3"
            >
              <span className="text-sm text-content-muted">{group.label}</span>
              <ul className="flex flex-wrap gap-1.5">
                {data.skills[group.key].map((skill) => (
                  <li
                    key={skill}
                    className="rounded-full bg-surface-sunken px-2 py-0.5 text-xs font-medium text-content-muted"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}

      {data.experiences.length > 0 && (
        <section className="flex flex-col gap-4">
          <SectionTitle>Kinh nghiệm</SectionTitle>
          {data.experiences.map((item, index) => (
            <Entry
              key={`${item.company}-${index}`}
              title={item.position}
              subtitle={item.company}
              meta={`${formatYearMonth(item.startDate)} – ${formatYearMonth(item.endDate)}`}
            >
              <Points points={splitSentences(item.description)} />
              <Technologies items={item.technologies} />
            </Entry>
          ))}
        </section>
      )}

      {data.projects.length > 0 && (
        <section className="flex flex-col gap-4">
          <SectionTitle>Dự án</SectionTitle>
          {data.projects.map((item, index) => {
            // Mô tả vẫn được lọc câu "Công nghệ: …" để không lặp với dòng công nghệ;
            // danh sách tách từ mô tả chỉ dùng khi backend chưa có gì (CV parse trước cv-v2).
            const fromText = splitDescription(item.description)
            const technologies =
              item.technologies.length > 0 ? item.technologies : fromText.technologies
            return (
              <Entry
                key={`${item.name}-${index}`}
                title={
                  <>
                    {item.name}
                    {item.role && (
                      <span className="font-normal text-content-muted">
                        {' · '}
                        {capitalizeFirst(item.role)}
                      </span>
                    )}
                  </>
                }
              >
                <Points points={fromText.points} />
                <Technologies items={technologies} />
              </Entry>
            )
          })}
        </section>
      )}

      {data.education.length > 0 && (
        <section className="flex flex-col gap-2">
          <SectionTitle>Học vấn</SectionTitle>
          {data.education.map((item, index) => (
            <p key={`${item.institution}-${index}`} className="text-sm text-content-muted">
              <span className="font-semibold text-content">{item.institution}</span>
              {[item.degree, item.graduationYear]
                .filter(Boolean)
                .map((part) => ` · ${part}`)
                .join('')}
            </p>
          ))}
        </section>
      )}
    </div>
  )
}
