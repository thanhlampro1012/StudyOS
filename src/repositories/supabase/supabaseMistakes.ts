/** Kho lỗi sai trên PostgreSQL (`mistake_vault`), RLS lọc theo user. */
import type { SupabaseClient } from '@supabase/supabase-js'
import { z } from 'zod'
import { MistakePatchSchema, NewMistakeSchema } from '@/types/domain'
import { EntityNotFoundError, type MistakeRepository } from '../IRepository'
import { MistakeRowSchema } from './mappers'
import { unwrap } from './unwrap'

const COLUMNS =
  'id, subject_id, source_attempt_id, chapter_tag, title, problem_md, wrong_approach_md, correct_solution_md, root_cause, mastered, created_at'

/** camelCase -> snake_case, chỉ những trường có mặt trong patch. */
const FIELD_TO_COLUMN = {
  subjectId: 'subject_id',
  chapterTag: 'chapter_tag',
  title: 'title',
  problemMd: 'problem_md',
  wrongApproachMd: 'wrong_approach_md',
  correctSolutionMd: 'correct_solution_md',
  rootCause: 'root_cause',
  mastered: 'mastered',
} as const

export function createSupabaseMistakes(client: SupabaseClient, requireUserId: () => Promise<string>): MistakeRepository {
  return {
    async list(filter) {
      let query = client.from('mistake_vault').select(COLUMNS).order('created_at', { ascending: false })
      if (filter?.subjectId) query = query.eq('subject_id', filter.subjectId)
      const rows: unknown = unwrap(await query)
      return z.array(MistakeRowSchema).parse(rows)
    },

    async create(input) {
      const d = NewMistakeSchema.parse(input)
      const userId = await requireUserId()
      const row: unknown = unwrap(
        await client
          .from('mistake_vault')
          .insert({
            user_id: userId,
            subject_id: d.subjectId,
            source_attempt_id: d.sourceAttemptId,
            chapter_tag: d.chapterTag,
            title: d.title,
            problem_md: d.problemMd,
            wrong_approach_md: d.wrongApproachMd,
            correct_solution_md: d.correctSolutionMd,
            root_cause: d.rootCause,
          })
          .select(COLUMNS)
          .single(),
      )
      return MistakeRowSchema.parse(row)
    },

    async update(id, patch) {
      const changes = MistakePatchSchema.parse(patch)
      const row: Record<string, unknown> = {}
      for (const [field, column] of Object.entries(FIELD_TO_COLUMN)) {
        const value = changes[field as keyof typeof changes]
        if (value !== undefined) row[column] = value
      }
      const updated: unknown = unwrap(
        await client.from('mistake_vault').update(row).eq('id', id).select(COLUMNS).maybeSingle(),
      )
      if (updated === null) throw new EntityNotFoundError('Mistake', id)
      return MistakeRowSchema.parse(updated)
    },

    async remove(id) {
      unwrap(await client.from('mistake_vault').delete().eq('id', id))
    },
  }
}
