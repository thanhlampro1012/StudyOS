import { describe, expect, it } from 'vitest'
import rawSeed from '@contracts/demo_seed_data.json'
import { parseDemoSeed } from '@/types/seed'

describe('contracts/demo_seed_data.json', () => {
  it('khớp hợp đồng Zod và có đúng 4 môn học CNTT mẫu', () => {
    const seed = parseDemoSeed(rawSeed)
    expect(seed.subjects).toHaveLength(4)
    expect(seed.subjects.map((s) => s.code)).toEqual(['CS201', 'CS204', 'MTH202', 'ENG210'])
    expect(seed.profile.studyPresets).toHaveLength(3)
  })

  it('điền giá trị mặc định cho trường seed bỏ trống', () => {
    const seed = parseDemoSeed(rawSeed)
    expect(seed.subjects.every((s) => s.isArchived === false)).toBe(true)
  })

  it('mọi subjectId trong notes/mistakes trỏ tới môn có thật', () => {
    const seed = parseDemoSeed(rawSeed)
    const ids = new Set(seed.subjects.map((s) => s.id))
    for (const ref of [...seed.notes, ...seed.mistakes]) {
      expect(ref.subjectId === null || ids.has(ref.subjectId)).toBe(true)
    }
  })

  it('từ chối seed sai hợp đồng (màu không hợp lệ)', () => {
    const broken = structuredClone(rawSeed)
    broken.subjects[0]!.colorHex = 'blue'
    expect(() => parseDemoSeed(broken)).toThrow()
  })
})
