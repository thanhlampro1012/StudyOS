import { describe, expect, it } from 'vitest'
import { answer, currentCard, isComplete, retentionPct, reveal, startSession, type ReviewSession } from '@/features/review/lib/reviewSession'
import { freshCardState, type ReviewCard } from '@/types/cards'

const now = new Date('2027-01-10T08:00:00.000Z')
const card = (id: string): ReviewCard => ({
  id,
  subjectId: null,
  sourceType: 'flashcard',
  sourceRefId: null,
  sourcePage: null,
  frontMd: `Q ${id}`,
  backMd: `A ${id}`,
  ...freshCardState(new Date('2027-01-01T00:00:00.000Z')),
})

function must<T>(v: T | null): T {
  if (v === null) throw new Error('unexpected null')
  return v
}

describe('reviewSession', () => {
  it('phải lật đáp án trước khi chấm', () => {
    const s = startSession([card('a')])
    expect(answer(s, 4, now)).toBeNull()
    expect(answer(reveal(s), 4, now)).not.toBeNull()
  })

  it('chấm Tốt: thẻ rời hàng đợi, trả trạng thái SM-2 mới để lưu', () => {
    const { session, updated } = must(answer(reveal(startSession([card('a'), card('b')])), 4, now))
    expect(updated).toMatchObject({ id: 'a', repetitions: 1, intervalDays: 1, lastReviewedAt: now.toISOString() })
    expect(currentCard(session)?.id).toBe('b')
    expect(session).toMatchObject({ revealed: false, finished: 1, total: 2, tally: { good: 1 } })
  })

  it('chấm Quên: thẻ xuống cuối hàng đợi (mang trạng thái mới), chưa tính là xong', () => {
    const { session } = must(answer(reveal(startSession([card('a'), card('b')])), 1, now))
    expect(session.queue.map((c) => c.id)).toEqual(['b', 'a'])
    expect(session.queue[1]?.repetitions).toBe(0)
    expect(session.finished).toBe(0)
  })

  it('cả buổi: Quên rồi nhớ lại -> hoàn thành, thống kê đúng', () => {
    let s: ReviewSession = startSession([card('a'), card('b')])
    for (const g of [1, 5, 3] as const) s = must(answer(reveal(s), g, now)).session
    expect(isComplete(s)).toBe(true)
    expect(s.tally).toEqual({ again: 1, hard: 1, good: 0, easy: 1 })
    expect(s.finished).toBe(2)
    expect(retentionPct(s)).toBe(67)
  })

  it('hàng đợi rỗng: không lật, không chấm, tỉ lệ 0', () => {
    const s = startSession([])
    expect(isComplete(s)).toBe(true)
    expect(reveal(s).revealed).toBe(false)
    expect(answer(s, 4, now)).toBeNull()
    expect(retentionPct(s)).toBe(0)
  })
})
