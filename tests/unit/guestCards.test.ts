import { afterEach, describe, expect, it } from 'vitest'
import Dexie from 'dexie'
import rawSeed from '@contracts/demo_seed_data.json'
import { StudyOSGuestDb } from '@/lib/dexieDb'
import { LocalGuestRepository } from '@/repositories/LocalGuestRepository'
import { CardRowSchema } from '@/repositories/supabase/supabaseCards'
import { parseDemoSeed } from '@/types/seed'

const dbs: Dexie[] = []
let counter = 0

function setup() {
  const db = new StudyOSGuestDb(`cards-test-${++counter}`)
  dbs.push(db)
  let t = Date.UTC(2027, 0, 1, 8)
  let n = 0
  const repo = new LocalGuestRepository({
    db,
    loadSeed: async () => parseDemoSeed(rawSeed),
    generateId: () => `card_${++n}`,
    now: () => new Date((t += 60_000)), // mỗi lần gọi tiến 1 phút
  })
  return { db, repo }
}

afterEach(async () => {
  await Promise.all(dbs.splice(0).map((db) => db.delete()))
})

const capture = { subjectId: 'sub_net', sourceType: 'pdf_capture' as const, sourceRefId: 'doc_1', sourcePage: 12 }

describe('Guest SM-2 cards', () => {
  it('thẻ mới: trạng thái SM-2 ban đầu, đến hạn ngay, giữ nguồn tài liệu + trang', async () => {
    const { repo } = setup()
    const card = await repo.cards.create({ ...capture, frontMd: '  VLSM  ', backMd: 'Chia mạng con độ dài thay đổi' })
    expect(card).toMatchObject({
      id: 'card_1',
      frontMd: 'VLSM',
      easeFactor: 2.5,
      intervalDays: 0,
      repetitions: 0,
      lastReviewedAt: null,
      sourceRefId: 'doc_1',
      sourcePage: 12,
      nextReviewAt: '2027-01-01T08:01:00.000Z',
      createdAt: '2027-01-01T08:01:00.000Z',
    })
  })

  it('mặc định sourceType flashcard khi tạo tay', async () => {
    const { repo } = setup()
    const card = await repo.cards.create({ subjectId: null, frontMd: 'Q', backMd: 'A' })
    expect(card).toMatchObject({ sourceType: 'flashcard', sourceRefId: null, sourcePage: null })
  })

  it('từ chối mặt trước / mặt sau trống', async () => {
    const { repo } = setup()
    await expect(repo.cards.create({ ...capture, frontMd: '   ', backMd: 'A' })).rejects.toThrow()
    await expect(repo.cards.create({ ...capture, frontMd: 'Q', backMd: '' })).rejects.toThrow()
    expect(await repo.cards.list()).toEqual([])
  })

  it('lọc theo tài liệu / môn, mới nhất trước; xóa được', async () => {
    const { repo } = setup()
    await repo.cards.create({ ...capture, frontMd: 'Q1', backMd: 'A1' })
    await repo.cards.create({ ...capture, sourceRefId: 'doc_2', frontMd: 'Q2', backMd: 'A2' })
    await repo.cards.create({ ...capture, subjectId: 'sub_dsa', frontMd: 'Q3', backMd: 'A3' })
    expect((await repo.cards.list({ sourceRefId: 'doc_1' })).map((c) => c.id)).toEqual(['card_3', 'card_1'])
    expect((await repo.cards.list({ subjectId: 'sub_net' })).map((c) => c.id)).toEqual(['card_2', 'card_1'])
    await repo.cards.remove('card_1')
    expect((await repo.cards.list()).map((c) => c.id)).toEqual(['card_3', 'card_2'])
  })

  it('countDue đếm thẻ có nextReviewAt <= thời điểm hỏi', async () => {
    const { repo } = setup()
    await repo.cards.create({ ...capture, frontMd: 'Q1', backMd: 'A1' }) // 08:01
    await repo.cards.create({ ...capture, frontMd: 'Q2', backMd: 'A2' }) // 08:02
    expect(await repo.cards.countDue(new Date(Date.UTC(2027, 0, 1, 8, 1)))).toBe(1)
    expect(await repo.cards.countDue(new Date(Date.UTC(2027, 0, 2)))).toBe(2)
  })

  it('reset dữ liệu demo xóa cả thẻ khách tự tạo', async () => {
    const { repo } = setup()
    await repo.cards.create({ ...capture, frontMd: 'Q', backMd: 'A' })
    await repo.reset()
    expect(await repo.cards.list()).toEqual([])
  })
})

describe('CardRowSchema (Supabase -> domain)', () => {
  const row = {
    id: '6f1c2c1e-4b7a-4d55-9a53-0c8f7b2d6a11',
    subject_id: null,
    source_type: 'pdf_capture',
    source_ref_id: null,
    source_page: 3,
    front_md: 'Q',
    back_md: 'A',
    ease_factor: '2.50', // NUMERIC của PostgreSQL có thể về dạng chuỗi
    interval_days: 0,
    repetitions: 0,
    next_review_at: '2027-01-01T08:00:00+00:00',
    last_reviewed_at: null,
    created_at: '2027-01-01T08:00:00+00:00',
  }
  it('snake_case -> camelCase, NUMERIC chuỗi -> number', () => {
    expect(CardRowSchema.parse(row)).toMatchObject({ easeFactor: 2.5, sourcePage: 3, frontMd: 'Q', sourceType: 'pdf_capture' })
  })
  it('từ chối source_type lạ', () => {
    expect(() => CardRowSchema.parse({ ...row, source_type: 'hack' })).toThrow()
  })
})
