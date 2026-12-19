import { useState, type FormEvent } from 'react'

import type { SystemQuestionError } from './systemQuestionErrors'

import { Button, Modal, Select, Stack, Textarea } from '@/components/ui'
import { DIFFICULTY_LABEL, DOMAIN_LABEL } from '@/constants/interview'
import type { QuestionDifficulty, QuestionDomain } from '@/types/interview'
import type {
  AdminSystemQuestion,
  SystemQuestionPatch,
  SystemQuestionPayload,
} from '@/types/systemQuestionBank'

export const SYSTEM_QUESTION_MAX_LENGTH = 500

const DOMAIN_OPTIONS = (Object.keys(DOMAIN_LABEL) as QuestionDomain[]).map((value) => ({
  value,
  label: DOMAIN_LABEL[value],
}))
const DIFFICULTY_OPTIONS = (Object.keys(DIFFICULTY_LABEL) as QuestionDifficulty[]).map((value) => ({
  value,
  label: DIFFICULTY_LABEL[value],
}))

export interface SystemQuestionFormDialogProps {
  open: boolean
  /** null là thêm mới; có giá trị là sửa câu đó. */
  editing: AdminSystemQuestion | null
  isSaving: boolean
  onClose: () => void
  /** Trả lỗi để hộp ở lại; trả undefined khi thành công hoặc bị chặn. */
  onCreate: (payload: SystemQuestionPayload) => Promise<SystemQuestionError | undefined>
  onUpdate: (id: string, patch: SystemQuestionPatch) => Promise<SystemQuestionError | undefined>
}

function FormBody({
  editing,
  isSaving,
  onClose,
  onCreate,
  onUpdate,
}: Omit<SystemQuestionFormDialogProps, 'open'>) {
  const [content, setContent] = useState(editing?.content ?? '')
  const [domain, setDomain] = useState<QuestionDomain>(editing?.domain ?? 'TECHNICAL')
  const [difficulty, setDifficulty] = useState<QuestionDifficulty>(editing?.difficulty ?? 'MEDIUM')
  const [error, setError] = useState<SystemQuestionError | null>(null)

  const trimmed = content.trim()
  const patch: SystemQuestionPatch = {}
  if (editing) {
    if (trimmed !== editing.content) patch.content = trimmed
    if (domain !== editing.domain) patch.domain = domain
    if (difficulty !== editing.difficulty) patch.difficulty = difficulty
  }
  const isChanged = !editing || Object.keys(patch).length > 0
  const isValid = trimmed.length >= 1 && content.length <= SYSTEM_QUESTION_MAX_LENGTH
  const fieldError = (name: string) => error?.fieldErrors[name]?.join(' ')

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!isValid || !isChanged || isSaving) return
    setError(null)
    const failure = editing
      ? await onUpdate(editing.id, patch)
      : await onCreate({ content: trimmed, domain, difficulty })
    if (failure) setError(failure)
  }

  return (
    <form onSubmit={(event) => void submit(event)} noValidate>
      <Stack gap="md">
        {error && (
          <p
            role="alert"
            className="rounded-control bg-danger-50 px-3 py-2 text-sm text-danger-700"
          >
            {error.message}
          </p>
        )}
        <div>
          <Textarea
            id="system-question-content"
            label="Nội dung câu hỏi"
            rows={4}
            required
            value={content}
            maxLength={SYSTEM_QUESTION_MAX_LENGTH}
            error={fieldError('content')}
            onChange={(event) => setContent(event.target.value)}
          />
          <p className="mt-1 text-right text-xs text-content-subtle" aria-live="off">
            {content.length}/{SYSTEM_QUESTION_MAX_LENGTH}
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Select
            id="system-question-domain"
            label="Lĩnh vực"
            options={DOMAIN_OPTIONS}
            value={domain}
            error={fieldError('domain')}
            onChange={(event) => setDomain(event.target.value as QuestionDomain)}
          />
          <Select
            id="system-question-difficulty"
            label="Độ khó"
            options={DIFFICULTY_OPTIONS}
            value={difficulty}
            error={fieldError('difficulty')}
            onChange={(event) => setDifficulty(event.target.value as QuestionDifficulty)}
          />
        </div>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose} disabled={isSaving}>
            Huỷ
          </Button>
          <Button type="submit" isLoading={isSaving} disabled={!isValid || !isChanged}>
            {editing ? 'Lưu thay đổi' : 'Thêm câu hỏi'}
          </Button>
        </div>
      </Stack>
    </form>
  )
}

/** Hộp thêm/sửa câu của ngân hàng chung. Thân chỉ dựng khi mở nên form luôn bắt đầu từ giá trị mới. */
export function SystemQuestionFormDialog({
  open,
  onClose,
  ...rest
}: SystemQuestionFormDialogProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={rest.editing ? 'Sửa câu hỏi' : 'Thêm câu hỏi'}
      description="Câu hỏi này xuất hiện trong ngân hàng chung cho mọi người dùng."
      size="lg"
      dismissible={!rest.isSaving}
    >
      {open && <FormBody key={rest.editing?.id ?? 'new'} onClose={onClose} {...rest} />}
    </Modal>
  )
}
