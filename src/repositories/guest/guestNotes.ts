/** Ghi chú trên IndexedDB (Guest Mode). wikiLinks luôn được trích lại từ nội dung khi lưu. */
import type { StudyOSGuestDb } from '@/lib/dexieDb'
import { extractWikiLinks } from '@/lib/wikiLinks'
import { NewNoteSchema, NotePatchSchema, NoteSchema, type NewNote, type Note, type NotePatch } from '@/types/domain'
import { EntityNotFoundError, type NoteRepository } from '../IRepository'

interface Deps {
  db: StudyOSGuestDb
  ready: () => Promise<void>
  generateId: () => string
  now: () => Date
}

const byUpdatedDesc = (a: Note, b: Note) => b.updatedAt.localeCompare(a.updatedAt)

export function createGuestNotes({ db, ready, generateId, now }: Deps): NoteRepository {
  return {
    async list(filter) {
      await ready()
      const subjectId = filter?.subjectId
      const notes = subjectId ? await db.notes.where('subjectId').equals(subjectId).toArray() : await db.notes.toArray()
      return notes.sort(byUpdatedDesc)
    },

    async getById(id) {
      await ready()
      return (await db.notes.get(id)) ?? null
    },

    async create(input: NewNote) {
      await ready()
      const data = NewNoteSchema.parse(input)
      const note = NoteSchema.parse({
        ...data,
        id: generateId(),
        wikiLinks: extractWikiLinks(data.contentMd),
        updatedAt: now().toISOString(),
      })
      await db.notes.add(note)
      return note
    },

    async update(id: string, patch: NotePatch) {
      await ready()
      const changes = NotePatchSchema.parse(patch)
      return db.transaction('rw', db.notes, async () => {
        const existing = await db.notes.get(id)
        if (!existing) throw new EntityNotFoundError('Note', id)
        const merged = { ...existing, ...changes }
        const updated = NoteSchema.parse({
          ...merged,
          wikiLinks: extractWikiLinks(merged.contentMd),
          updatedAt: now().toISOString(),
        })
        await db.notes.put(updated)
        return updated
      })
    },

    async remove(id: string) {
      await ready()
      await db.notes.delete(id)
    },
  }
}
