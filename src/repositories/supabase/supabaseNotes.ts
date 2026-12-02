/**
 * Ghi chú trên PostgreSQL. `updated_at` do trigger `set_updated_at` của DB đặt (nguồn thời gian
 * duy nhất là server — quan trọng cho phát hiện xung đột ở Chặng 4), nên client không gửi lên.
 */
import type { SupabaseClient } from '@supabase/supabase-js'
import { z } from 'zod'
import { extractWikiLinks } from '@/lib/wikiLinks'
import { NewNoteSchema, NotePatchSchema, type NewNote, type NotePatch } from '@/types/domain'
import { EntityNotFoundError, type NoteRepository } from '../IRepository'
import { NoteRowSchema } from './mappers'
import { unwrap } from './unwrap'

const COLUMNS = 'id, subject_id, title, content_md, wiki_links, tags, updated_at'

export function createSupabaseNotes(client: SupabaseClient, requireUserId: () => Promise<string>): NoteRepository {
  return {
    async list(filter) {
      let query = client.from('notes').select(COLUMNS).order('updated_at', { ascending: false })
      if (filter?.subjectId) query = query.eq('subject_id', filter.subjectId)
      const rows: unknown = unwrap(await query)
      return z.array(NoteRowSchema).parse(rows)
    },

    async getById(id) {
      const row: unknown = unwrap(await client.from('notes').select(COLUMNS).eq('id', id).maybeSingle())
      return row === null ? null : NoteRowSchema.parse(row)
    },

    async create(input: NewNote) {
      const data = NewNoteSchema.parse(input)
      const userId = await requireUserId()
      const row: unknown = unwrap(
        await client
          .from('notes')
          .insert({
            user_id: userId,
            subject_id: data.subjectId,
            title: data.title,
            content_md: data.contentMd,
            tags: data.tags,
            wiki_links: extractWikiLinks(data.contentMd),
          })
          .select(COLUMNS)
          .single(),
      )
      return NoteRowSchema.parse(row)
    },

    async update(id: string, patch: NotePatch) {
      const changes = NotePatchSchema.parse(patch)
      const row: Record<string, unknown> = {}
      if (changes.subjectId !== undefined) row.subject_id = changes.subjectId
      if (changes.title !== undefined) row.title = changes.title
      if (changes.tags !== undefined) row.tags = changes.tags
      if (changes.contentMd !== undefined) {
        row.content_md = changes.contentMd
        row.wiki_links = extractWikiLinks(changes.contentMd)
      }
      const updated: unknown = unwrap(
        await client.from('notes').update(row).eq('id', id).select(COLUMNS).maybeSingle(),
      )
      if (updated === null) throw new EntityNotFoundError('Note', id)
      return NoteRowSchema.parse(updated)
    },

    async remove(id: string) {
      unwrap(await client.from('notes').delete().eq('id', id))
    },
  }
}
