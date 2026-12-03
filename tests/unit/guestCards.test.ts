import { afterEach, describe, expect, it } from 'vitest'
import Dexie from 'dexie'
import rawSeed from '@contracts/demo_seed_data.json'
import { StudyOSGuestDb } from '@/lib/dexieDb'
import { EntityNotFoundError } from '@/repositories/IRepository'
import { LocalGuestRepository } from '@/repositories/LocalGuestRepository'
import { CardRowSchema } from '@/repositories/supabase/supabaseCards'
import { parseDemoSeed } from '@/types/seed'

const dbs: Dexie[] = []
let counter = 0

function setup({ withDemoCards = false } = {}) {
  const db = new StudyOSGuestDb(`cards-test-${++counter}`)
  dbs.push(db)
  let t = Date.UTC(2027, 0, 1, 8)
  let n = 0
  const repo = new LocalGuestRepository({
    db,
    // Mặc định bỏ thẻ demo để test CRUD độc lập với nội dung seed
    loadSeed: async () => {
      const seed = parseDemoSeed(rawSeed)
      return withDemoCards ? seed : { ...seed, cards: [] }
    },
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

  it('listDue: chỉ thẻ đến hạn, hạn sớm nhất trước, lọc môn + giới hạn số lượng', async () => {
    const { repo } = setup()
    const a = await repo.cards.create({ ...capture, frontMd: 'A', backMd: 'a' }) // 08:01
    const b = await repo.cards.create({ ...capture, subjectId: 'sub_dsa', frontMd: 'B', backMd: 'b' }) // 08:02
    const c = await repo.cards.create({ ...capture, frontMd: 'C', backMd: 'c' }) // 08:03
    // Đẩy A ra tương lai -> không còn đến hạn
    await repo.cards.saveReview(a.id, {
      easeFactor: 2.5,
      intervalDays: 1,
      repetitions: 1,
      nextReviewAt: '2027-01-02T08:00:00.000Z',
      lastReviewedAt: '2027-01-01T09:00:00.000Z',
    })
    const at = new Date(Date.UTC(2027, 0, 1, 12))
    expect((await repo.cards.listDue({ at, limit: 10 })).map((x) => x.id)).toEqual([b.id, c.id])
    expect((await repo.cards.listDue({ at, limit: 1 })).map((x) => x.id)).toEqual([b.id])
    expect((await repo.cards.listDue({ at, limit: 10, subjectId: 'sub_net' })).map((x) => x.id)).toEqual([c.id])
  })

  it('saveReview: chỉ đổi trường SM-2, giữ nội dung; thẻ không tồn tại -> lỗi', async () => {
    const { repo } = setup()
    const card = await repo.cards.create({ ...capture, frontMd: 'Q', backMd: 'A' })
    const saved = await repo.cards.saveReview(card.id, {
      easeFactor: 2.36,
      intervalDays: 6,
      repetitions: 2,
      nextReviewAt: '2027-01-07T08:00:00.000Z',
      lastReviewedAt: '2027-01-01T08:00:00.000Z',
    })
    expect(saved).toMatchObject({ frontMd: 'Q', sourcePage: 12, easeFactor: 2.36, intervalDays: 6, repetitions: 2 })
    await expect(
      repo.cards.saveReview(card.id, { ...saved, lastReviewedAt: saved.nextReviewAt, easeFactor: 1.1 }),
    ).rejects.toThrow() // EF < 1.3 bị Zod chặn
    await expect(
      repo.cards.saveReview('khong-co', { ...saved, lastReviewedAt: saved.nextReviewAt }),
    ).rejects.toBeInstanceOf(EntityNotFoundError)
  })

  it('Demo: nạp sẵn thẻ mẫu, tất cả đã đến hạn để nhà tuyển dụng ôn thử ngay', async () => {
    const { repo } = setup({ withDemoCards: true })
    const all = await repo.cards.list()
    expect(all.length).toBeGreaterThanOrEqual(6)
    expect(new Set(all.map((c) => c.subjectId))).toEqual(new Set(['sub_net', 'sub_dsa', 'sub_calc', 'sub_eng']))
    expect(await repo.cards.countDue(new Date(Date.UTC(2026, 11, 2)))).toBe(all.length)
  })

  it('reset dữ liệu demo xóa thẻ khách tự tạo, nạp lại thẻ mẫu', async () => {
    const { repo } = setup({ withDemoCards: true })
    const before = (await repo.cards.list()).length
    await repo.cards.create({ ...capture, frontMd: 'Q', backMd: 'A' })
    await repo.reset()
    expect(await repo.cards.list()).toHaveLength(before)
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
