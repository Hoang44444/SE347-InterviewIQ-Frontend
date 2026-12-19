/*
 * AI trả mô tả trong CV dưới dạng một đoạn văn liền. Các hàm ở đây chỉ dùng để
 * hiển thị: tách đoạn thành từng ý cho dễ đọc, và nhặt câu "Công nghệ: …" ra
 * khỏi mô tả dự án (dự án chưa có trường technologies riêng như kinh nghiệm).
 * Không bao giờ sửa dữ liệu gốc — trình chỉnh sửa vẫn thấy đúng chữ AI trả về.
 */

/** Dấu đầu dòng AI hay để sẵn khi đã tự xuống dòng: "-", "•", "*", "–". */
const BULLET_PREFIX = /^[-•*–]\s+/

/*
 * Ngắt sau . ! ? … nếu theo sau là khoảng trắng và chữ hoa hoặc số. Dấu chấm
 * không có khoảng trắng phía sau ("Node.js", "Socket.IO") vốn đã không bị ngắt.
 * Chữ viết tắt hay gặp trong CV ("TP. HCM", "ThS. Lê") được liệt kê riêng — không
 * chặn mọi từ toàn hoa, vì câu trong CV rất hay kết thúc bằng "AI.", "CSV.", "API.".
 */
const SENTENCE_BREAK =
  /(?<!(?:^|[\s(])(?:TP|Tp|Q|P|TS|ThS|PGS|GS|Mr|Mrs|Ms|Dr)[.])(?<=[.!?…])\s+(?=[\p{Lu}\p{N}])/u

const TECH_LABEL = /^(?:công nghệ(?: sử dụng)?|tech(?:nolog(?:y|ies))?(?: stack)?|stack)\s*:\s*/iu

function stripTrailingPeriod(text: string): string {
  return text.replace(/\.$/, '').trim()
}

/** Tách một đoạn mô tả thành từng ý, bỏ dấu chấm cuối mỗi ý. */
export function splitSentences(text: string | null): string[] {
  if (!text) return []
  return text
    .split(/\n+/)
    .flatMap((line) => line.replace(BULLET_PREFIX, '').split(SENTENCE_BREAK))
    .map(stripTrailingPeriod)
    .filter(Boolean)
}

/** Tách mô tả thành các ý và danh sách công nghệ nằm trong câu "Công nghệ: …". */
export function splitDescription(text: string | null): {
  points: string[]
  technologies: string[]
} {
  const points: string[] = []
  const technologies: string[] = []

  for (const sentence of splitSentences(text)) {
    if (TECH_LABEL.test(sentence)) {
      technologies.push(
        ...sentence
          .replace(TECH_LABEL, '')
          .split(/\s*[,;·]\s*/)
          .map(stripTrailingPeriod)
          .filter(Boolean),
      )
    } else {
      points.push(sentence)
    }
  }

  return { points, technologies }
}

/** Viết hoa chữ cái đầu: AI hay trả vai trò kiểu "trưởng nhóm frontend". */
export function capitalizeFirst(text: string): string {
  return text.charAt(0).toLocaleUpperCase('vi-VN') + text.slice(1)
}
