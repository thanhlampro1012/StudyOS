/**
 * Hàng đợi của MỘT buổi ôn thẻ — reducer thuần (dễ test, không phụ thuộc React hay DB).
 *
 * Quy tắc: thẻ chấm "Quên" (q < 3) được đưa xuống cuối hàng đợi để gặp lại ngay trong buổi
 * (học lại khi trí nhớ còn nóng), các thẻ khác rời hàng đợi. Mỗi lần chấm vẫn được lưu SM-2
 * ngay lập tức -> tắt app giữa chừng không mất kết quả đã chấm.
 */
import { reviewCard, type Sm2Grade } from '@/lib/sm2'
import type { ReviewCard } from '@/types/cards'

export interface ReviewSession {
  queue: ReviewCard[]
  revealed: boolean
  /** Số lần chấm theo từng nút. */
  tally: Record<'again' | 'hard' | 'good' | 'easy', number>
  /** Số thẻ khác nhau đã xong (không còn trong hàng đợi). */
  finished: number
  total: number
}

export function startSession(cards: ReviewCard[]): ReviewSession {
  return { queue: cards, revealed: false, tally: { again: 0, hard: 0, good: 0, easy: 0 }, finished: 0, total: cards.length }
}

export const currentCard = (s: ReviewSession): ReviewCard | null => s.queue[0] ?? null
export const isComplete = (s: ReviewSession): boolean => s.queue.length === 0

export function reveal(s: ReviewSession): ReviewSession {
  return s.queue.length ? { ...s, revealed: true } : s
}

function bucket(grade: Sm2Grade): keyof ReviewSession['tally'] {
  if (grade < 3) return 'again'
  if (grade === 3) return 'hard'
  return grade === 4 ? 'good' : 'easy'
}

export interface AnswerOutcome {
  session: ReviewSession
  /** Thẻ với trạng thái SM-2 mới — cần lưu qua Repository. */
  updated: ReviewCard
}

/** Chấm thẻ hiện tại. Trả null nếu chưa lật đáp án hoặc hàng đợi rỗng (chống bấm nhầm phím). */
export function answer(s: ReviewSession, grade: Sm2Grade, now: Date): AnswerOutcome | null {
  const card = currentCard(s)
  if (!card || !s.revealed) return null
  const updated: ReviewCard = { ...card, ...reviewCard(card, grade, now) }
  const rest = s.queue.slice(1)
  const again = grade < 3
  return {
    updated,
    session: {
      ...s,
      queue: again ? [...rest, updated] : rest,
      revealed: false,
      tally: { ...s.tally, [bucket(grade)]: s.tally[bucket(grade)] + 1 },
      finished: again ? s.finished : s.finished + 1,
    },
  }
}

/** Tỉ lệ nhớ (không tính lần "Quên"), làm tròn %. */
export function retentionPct(s: ReviewSession): number {
  const { again, hard, good, easy } = s.tally
  const all = again + hard + good + easy
  return all === 0 ? 0 : Math.round(((hard + good + easy) / all) * 100)
}
