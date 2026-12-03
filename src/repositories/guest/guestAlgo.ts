/** Bài tập thuật toán trên IndexedDB (Guest Mode). */
import { mergeSyncFields, syncKey } from '@/lib/algo/mergeSync'
import type { StudyOSGuestDb } from '@/lib/dexieDb'
import { AlgoProblemPatchSchema, AlgoProblemSchema, NewAlgoProblemSchema, type AlgoProblem } from '@/types/domain'
import { EntityNotFoundError, type AlgoProblemRepository } from '../IRepository'

interface Deps {
  db: StudyOSGuestDb
  ready: () => Promise<void>
  generateId: () => string
  now: () => Date
}

const byCreatedDesc = (a: AlgoProblem, b: AlgoProblem) => b.createdAt.localeCompare(a.createdAt)

export function createGuestAlgo({ db, ready, generateId, now }: Deps): AlgoProblemRepository {
  const build = (input: unknown) =>
    AlgoProblemSchema.parse({ ...NewAlgoProblemSchema.parse(input), id: generateId(), createdAt: now().toISOString() })

  return {
    async list() {
      await ready()
      return (await db.algoProblems.toArray()).sort(byCreatedDesc)
    },

    async create(input) {
      await ready()
      const problem = build(input)
      await db.algoProblems.add(problem)
      return problem
    },

    async update(id, patch) {
      await ready()
      const changes = AlgoProblemPatchSchema.parse(patch)
      return db.transaction('rw', db.algoProblems, async () => {
        const existing = await db.algoProblems.get(id)
        if (!existing) throw new EntityNotFoundError('AlgoProblem', id)
        const updated = AlgoProblemSchema.parse({ ...existing, ...changes })
        await db.algoProblems.put(updated)
        return updated
      })
    },

    async remove(id) {
      await ready()
      await db.algoProblems.delete(id)
    },

    async upsertMany(inputs) {
      await ready()
      return db.transaction('rw', db.algoProblems, async () => {
        const existing = new Map((await db.algoProblems.toArray()).map((p) => [syncKey(p), p]))
        let added = 0
        let updated = 0
        for (const raw of inputs) {
          const input = NewAlgoProblemSchema.parse(raw)
          const found = input.externalId ? existing.get(syncKey(input)) : undefined
          if (found) {
            await db.algoProblems.put(AlgoProblemSchema.parse({ ...found, ...mergeSyncFields(found, input) }))
            updated++
          } else {
            const created = build(input)
            await db.algoProblems.add(created)
            existing.set(syncKey(created), created)
            added++
          }
        }
        return { added, updated }
      })
    },
  }
}
