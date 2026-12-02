/**
 * Validate form Môn học (dữ liệu thô từ <input> luôn là string) -> NewSubject.
 * Hàm thuần, trả về lỗi theo từng ô để hiển thị ngay dưới ô nhập.
 */
import { z } from 'zod'
import type { NewSubject } from '@/types/domain'

export interface SubjectFormValues {
  name: string
  code: string
  colorHex: string
  examDate: string
  targetChapters: string
  completedChapters: string
}

export type SubjectFormErrors = Partial<Record<keyof SubjectFormValues, string>>

export const SUBJECT_COLORS = ['#6366F1', '#0EA5E9', '#10B981', '#F59E0B', '#EF4444', '#EC4899', '#8B5CF6', '#14B8A6']

const intField = (label: string, min: number) =>
  z
    .string()
    .trim()
    .regex(/^\d+$/, `${label} phải là số nguyên`)
    .transform(Number)
    .pipe(z.number().min(min, `${label} tối thiểu là ${min}`).max(200, `${label} tối đa là 200`))

const SubjectFormSchema = z
  .object({
    name: z.string().trim().min(1, 'Nhập tên môn học').max(120, 'Tên quá dài (tối đa 120 ký tự)'),
    code: z
      .string()
      .trim()
      .max(20, 'Mã môn tối đa 20 ký tự')
      .transform((v) => (v === '' ? null : v.toUpperCase())),
    colorHex: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Màu không hợp lệ'),
    examDate: z.union([z.literal('').transform(() => null), z.iso.date('Ngày thi không hợp lệ')]),
    targetChapters: intField('Tổng số chương', 1),
    completedChapters: intField('Số chương đã học', 0),
  })
  .refine((v) => v.completedChapters <= v.targetChapters, {
    path: ['completedChapters'],
    message: 'Số chương đã học không được lớn hơn tổng số chương',
  })

export type SubjectFormResult = { ok: true; data: NewSubject } | { ok: false; errors: SubjectFormErrors }

export function parseSubjectForm(values: SubjectFormValues): SubjectFormResult {
  const parsed = SubjectFormSchema.safeParse(values)
  if (parsed.success) return { ok: true, data: parsed.data }
  const errors: SubjectFormErrors = {}
  for (const issue of parsed.error.issues) {
    const field = issue.path[0] as keyof SubjectFormValues | undefined
    if (field && !errors[field]) errors[field] = issue.message
  }
  return { ok: false, errors }
}

export function emptySubjectForm(colorIndex = 0): SubjectFormValues {
  return {
    name: '',
    code: '',
    colorHex: SUBJECT_COLORS[colorIndex % SUBJECT_COLORS.length] ?? '#6366F1',
    examDate: '',
    targetChapters: '10',
    completedChapters: '0',
  }
}

export function subjectToForm(s: {
  name: string
  code: string | null
  colorHex: string
  examDate: string | null
  targetChapters: number
  completedChapters: number
}): SubjectFormValues {
  return {
    name: s.name,
    code: s.code ?? '',
    colorHex: s.colorHex,
    examDate: s.examDate ?? '',
    targetChapters: String(s.targetChapters),
    completedChapters: String(s.completedChapters),
  }
}
