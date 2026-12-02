import { describe, expect, it } from 'vitest'
import {
  SubjectRowSchema,
  newSubjectToRow,
  subjectPatchToRow,
} from '@/repositories/supabase/mappers'

const row = {
  id: '9b1c6a2e-0000-4000-8000-000000000001',
  code: 'CS204',
  name: 'Mạng máy tính',
  color_hex: '#0EA5E9',
  exam_date: '2027-01-08',
  target_chapters: 8,
  completed_chapters: 5,
  xp: 1340,
  is_archived: false,
}

describe('Supabase mappers', () => {
  it('chuyển dòng snake_case của PostgreSQL thành domain camelCase', () => {
    expect(SubjectRowSchema.parse(row)).toEqual({
      id: row.id,
      code: 'CS204',
      name: 'Mạng máy tính',
      colorHex: '#0EA5E9',
      examDate: '2027-01-08',
      targetChapters: 8,
      completedChapters: 5,
      xp: 1340,
      isArchived: false,
    })
  })

  it('ném lỗi khi DB trả về dữ liệu lệch hợp đồng', () => {
    expect(() => SubjectRowSchema.parse({ ...row, color_hex: 'xanh' })).toThrow()
    expect(() => SubjectRowSchema.parse({ ...row, xp: '1340' })).toThrow()
  })

  it('INSERT luôn kèm user_id để thỏa policy RLS WITH CHECK', () => {
    const insert = newSubjectToRow(
      { code: null, name: 'OS', colorHex: '#000000', examDate: null, targetChapters: 5 },
      'user-123',
    )
    expect(insert).toMatchObject({ user_id: 'user-123', color_hex: '#000000', completed_chapters: 0 })
  })

  it('PATCH chỉ gửi cột thay đổi', () => {
    expect(subjectPatchToRow({ completedChapters: 6, isArchived: true })).toEqual({
      completed_chapters: 6,
      is_archived: true,
    })
    expect(subjectPatchToRow({})).toEqual({})
  })
})
