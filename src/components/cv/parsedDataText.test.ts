import { describe, expect, it } from 'vitest'

import { capitalizeFirst, splitDescription, splitSentences } from './parsedDataText'

describe('splitSentences', () => {
  it('tách đoạn văn thành từng ý và bỏ dấu chấm cuối', () => {
    expect(
      splitSentences(
        'Ứng dụng quản lý nhân sự. Sửa hơn 40 lỗi giao diện. Đảm bảo hiển thị từ 360px trở lên.',
      ),
    ).toEqual([
      'Ứng dụng quản lý nhân sự',
      'Sửa hơn 40 lỗi giao diện',
      'Đảm bảo hiển thị từ 360px trở lên',
    ])
  })

  it('không ngắt ở dấu chấm giữa tên công nghệ', () => {
    expect(
      splitSentences('Dùng Node.js và Socket.IO cho realtime. Triển khai bằng Docker.'),
    ).toEqual(['Dùng Node.js và Socket.IO cho realtime', 'Triển khai bằng Docker'])
  })

  it('không ngắt sau chữ viết tắt quen thuộc', () => {
    expect(splitSentences('Làm việc tại TP. HCM trong 2 năm.')).toEqual([
      'Làm việc tại TP. HCM trong 2 năm',
    ])
  })

  it('vẫn ngắt khi câu kết thúc bằng từ viết tắt công nghệ', () => {
    expect(
      splitSentences('Luyện phỏng vấn với AI. Đồ án môn học. Xuất báo cáo CSV. Có CI/CD.'),
    ).toEqual(['Luyện phỏng vấn với AI', 'Đồ án môn học', 'Xuất báo cáo CSV', 'Có CI/CD'])
  })

  it('tôn trọng xuống dòng và bỏ dấu đầu dòng có sẵn', () => {
    expect(splitSentences('- Viết API REST\n• Review code cho thực tập sinh')).toEqual([
      'Viết API REST',
      'Review code cho thực tập sinh',
    ])
  })

  it('trả về mảng rỗng khi không có mô tả', () => {
    expect(splitSentences(null)).toEqual([])
    expect(splitSentences('')).toEqual([])
  })
})

describe('splitDescription', () => {
  it('nhặt câu "Công nghệ: …" ra thành danh sách riêng', () => {
    expect(
      splitDescription(
        'Hiển thị điểm qua WebSocket (Socket.IO). Công nghệ: React, TypeScript, Socket.IO, Node.js, MongoDB.',
      ),
    ).toEqual({
      points: ['Hiển thị điểm qua WebSocket (Socket.IO)'],
      technologies: ['React', 'TypeScript', 'Socket.IO', 'Node.js', 'MongoDB'],
    })
  })

  it('nhận cả nhãn tiếng Anh', () => {
    expect(splitDescription('Tech stack: Next.js; Prisma').technologies).toEqual([
      'Next.js',
      'Prisma',
    ])
  })

  it('giữ nguyên mô tả khi không có câu công nghệ', () => {
    expect(splitDescription('Ứng dụng quản lý chi tiêu.')).toEqual({
      points: ['Ứng dụng quản lý chi tiêu'],
      technologies: [],
    })
  })
})

describe('capitalizeFirst', () => {
  it('viết hoa chữ cái đầu, kể cả chữ có dấu', () => {
    expect(capitalizeFirst('trưởng nhóm frontend')).toBe('Trưởng nhóm frontend')
    expect(capitalizeFirst('đồ án')).toBe('Đồ án')
  })
})
