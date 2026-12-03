import { describe, expect, it } from 'vitest'
import { NotePatchSchema, SubjectPatchSchema } from '@/types/domain'

describe('Patch schema không tự điền giá trị mặc định', () => {
  it('NotePatchSchema: chỉ giữ đúng trường được gửi', () => {
    expect(NotePatchSchema.parse({ title: 'x' })).toEqual({ title: 'x' })
    expect(NotePatchSchema.parse({})).toEqual({})
  })
  it('SubjectPatchSchema: chỉ giữ đúng trường được gửi', () => {
    expect(SubjectPatchSchema.parse({ isArchived: true })).toEqual({ isArchived: true })
  })
})
