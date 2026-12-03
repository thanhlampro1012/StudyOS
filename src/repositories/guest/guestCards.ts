/** Thẻ SM-2 trên IndexedDB (Guest Mode). */
import type { StudyOSGuestDb } from '@/lib/dexieDb'
import { NewReviewCardSchema, ReviewCardSchema, ReviewResultSchema, freshCardState, type ReviewCard } from '@/types/cards'
import { EntityNotFoundError, type CardRepository } from '../IRepository'

interface Deps {
  db: StudyOSGuestDb
  ready: () => Promise<void>
  generateId: () => string
  now: () => Date
}

const byCreatedDesc = (a: ReviewCard, b: ReviewCard) => b.createdAt.localeCompare(a.createdAt)

export function createGuestCards({ db, ready, generateId, now }: Deps): CardRepository {
  return {
    async list(filter) {
      await ready()
      let cards = filter?.subjectId
        ? await db.cards.where('subjectId').equals(filter.subjectId).toArray()
        : await db.cards.toArray()
      if (filter?.sourceRefId) cards = cards.filter((c) => c.sourceRefId === filter.sourceRefId)
      return cards.sort(byCreatedDesc)
    },

    async countDue(at) {
      await ready()
      return db.cards.where('nextReviewAt').belowOrEqual(at.toISOString()).count()
    },

    async listDue({ at, limit, subjectId }) {
      await ready()
      // Index nextReviewAt đã sắp sẵn tăng dần -> hạn sớm nhất trước, không cần sort
      const due = db.cards.where('nextReviewAt').belowOrEqual(at.toISOString())
      const filtered = subjectId ? due.filter((c) => c.subjectId === subjectId) : due
      return filtered.limit(limit).toArray()
    },

    async saveReview(id, result) {
      await ready()
      const changes = ReviewResultSchema.parse(result)
      return db.transaction('rw', db.cards, async () => {
        const existing = await db.cards.get(id)
        if (!existing) throw new EntityNotFoundError('Card', id)
        const updated = ReviewCardSchema.parse({ ...existing, ...changes })
        await db.cards.put(updated)
        return updated
      })
    },

    async create(input) {
      await ready()
      const card = ReviewCardSchema.parse({
        ...NewReviewCardSchema.parse(input),
        ...freshCardState(now()),
        id: generateId(),
      })
      await db.cards.add(card)
      return card
    },

    async remove(id) {
      await ready()
      await db.cards.delete(id)
    },
  }
}
