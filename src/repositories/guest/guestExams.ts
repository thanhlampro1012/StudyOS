/** Ngân hàng đề + lượt thi trên IndexedDB (Guest Mode). Câu hỏi nằm luôn trong bản ghi đề. */
import type { StudyOSGuestDb } from '@/lib/dexieDb'
import { ExamAttemptSchema, ExamBankSchema, NewExamAttemptSchema, NewExamBankSchema, type ExamAttempt, type ExamBank } from '@/types/exam'
import type { ExamRepository } from '../IRepository'

interface Deps {
  db: StudyOSGuestDb
  ready: () => Promise<void>
  generateId: () => string
  now: () => Date
}

const byCreatedDesc = (a: ExamBank, b: ExamBank) => b.createdAt.localeCompare(a.createdAt)

export function createGuestExams({ db, ready, generateId, now }: Deps): ExamRepository {
  return {
    async listBanks() {
      await ready()
      return (await db.examBanks.toArray()).sort(byCreatedDesc)
    },

    async getBank(id) {
      await ready()
      return (await db.examBanks.get(id)) ?? null
    },

    async createBank(input) {
      await ready()
      const bank = ExamBankSchema.parse({ ...NewExamBankSchema.parse(input), id: generateId(), createdAt: now().toISOString() })
      await db.examBanks.add(bank)
      return bank
    },

    async removeBank(id) {
      await ready()
      await db.examBanks.delete(id) // lượt thi cũ vẫn giữ (có snapshot riêng)
    },

    async saveAttempt(input) {
      await ready()
      const attempt = ExamAttemptSchema.parse({ ...NewExamAttemptSchema.parse(input), id: generateId() })
      await db.examAttempts.add(attempt)
      return attempt
    },

    async getAttempt(id) {
      await ready()
      return (await db.examAttempts.get(id)) ?? null
    },

    async listAttempts(filter) {
      await ready()
      let rows: ExamAttempt[] = await db.examAttempts.orderBy('completedAt').reverse().toArray()
      if (filter?.bankId) rows = rows.filter((a) => a.bankId === filter.bankId)
      if (filter?.subjectId) rows = rows.filter((a) => a.subjectId === filter.subjectId)
      return rows.slice(0, filter?.limit ?? 50)
    },
  }
}
