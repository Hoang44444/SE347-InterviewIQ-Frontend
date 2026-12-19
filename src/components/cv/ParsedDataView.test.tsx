import { render, screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'

import { ParsedDataView } from './ParsedDataView'

import type { CvParsedData } from '@/types/cv'

const base: CvParsedData = {
  summary: null,
  skills: { languages: [], frameworks: [], databases: [], tools: [] },
  experiences: [],
  education: [],
  projects: [],
}

function renderProject(project: CvParsedData['projects'][number]) {
  render(<ParsedDataView data={{ ...base, projects: [project] }} />)
}

describe('ParsedDataView projects', () => {
  test('shows the technologies the backend returned for a project', () => {
    renderProject({
      name: 'InterviewPrep',
      role: 'trưởng nhóm frontend',
      description: 'Ứng dụng luyện phỏng vấn với AI. Đồ án môn học.',
      technologies: ['React', 'Socket.IO'],
    })

    expect(
      // Cách tính tên truy cập cắt khoảng trắng đầu của <span>, nên không so cả khoảng trắng trước "·".
      screen.getByRole('heading', { name: /^InterviewPrep\s*· Trưởng nhóm frontend$/ }),
    ).toBeInTheDocument()
    expect(screen.getByText('React · Socket.IO')).toBeInTheDocument()
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Ứng dụng luyện phỏng vấn với AI',
      'Đồ án môn học',
    ])
  })

  test('prefers the backend list and drops a duplicate "Công nghệ" sentence from the description', () => {
    renderProject({
      name: 'Budget Buddy',
      role: null,
      description: 'Quản lý chi tiêu cá nhân. Công nghệ: Next.js, Prisma.',
      technologies: ['Next.js', 'PostgreSQL'],
    })

    expect(screen.getByText('Next.js · PostgreSQL')).toBeInTheDocument()
    expect(screen.queryByText(/Công nghệ:/)).not.toBeInTheDocument()
    expect(screen.getByText('Quản lý chi tiêu cá nhân')).toBeInTheDocument()
  })

  test('falls back to the "Công nghệ" sentence for CVs parsed before the field existed', () => {
    renderProject({
      name: 'Budget Buddy',
      role: null,
      description: 'Quản lý chi tiêu cá nhân. Công nghệ: Next.js, Prisma.',
      technologies: [],
    })

    expect(screen.getByText('Next.js · Prisma')).toBeInTheDocument()
  })
})
