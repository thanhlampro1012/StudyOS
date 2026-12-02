/**
 * SupabaseRepository — Cloud Mode, đọc/ghi PostgreSQL qua PostgREST.
 *
 * Bảo mật nằm ở DB chứ không ở đây: mọi bảng bật RLS `auth.uid() = user_id`, nên kể cả khi
 * client gửi truy vấn không có điều kiện user_id, Postgres vẫn chỉ trả về dữ liệu của chính họ.
 * `user_id` vẫn được gửi khi INSERT để thỏa `WITH CHECK` của policy.
 *
 * Chặng 4 sẽ bọc lớp này bằng Offline Mutation Queue (src/sync/) mà không đổi interface.
 */
import type { SupabaseClient } from '@supabase/supabase-js'
import { z } from 'zod'
import {
  NewFocusSessionSchema,
  NewSubjectSchema,
  SubjectPatchSchema,
  type FocusSession,
  type NewFocusSession,
  type NewSubject,
  type Subject,
  type SubjectPatch,
} from '@/types/domain'
import { EntityNotFoundError, compareByExamDate, type IRepository } from './IRepository'
import {
  AlgoProblemRowSchema,
  FOCUS_SESSION_COLUMNS,
  FocusSessionRowSchema,
  MistakeRowSchema,
  NoteRowSchema,
  ProfileRowSchema,
  SubjectRowSchema,
  newFocusSessionToRow,
  newSubjectToRow,
  subjectPatchToRow,
} from './supabase/mappers'

const SUBJECT_COLUMNS =
  'id, code, name, color_hex, exam_date, target_chapters, completed_chapters, xp, is_archived'

/** Kết quả PostgREST: lỗi -> ném ra để TanStack Query xử lý retry/hiển thị. */
function unwrap<T>(result: { data: T; error: { message: string } | null }): T {
  if (result.error) throw new Error(result.error.message)
  return result.data
}

export class SupabaseRepository implements IRepository {
  readonly mode = 'cloud' as const

  constructor(private readonly client: SupabaseClient) {}

  private async requireUserId(): Promise<string> {
    const { data, error } = await this.client.auth.getUser()
    if (error || !data.user) throw new Error('Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại')
    return data.user.id
  }

  readonly profile = {
    get: async () => {
      const row: unknown = unwrap(
        await this.client
          .from('profiles')
          .select('display_name, theme_preference, streak_count, streak_freezes, study_presets_json')
          .maybeSingle(),
      )
      return row === null ? null : ProfileRowSchema.parse(row)
    },
  }

  readonly subjects = {
    list: async (): Promise<Subject[]> => {
      const rows: unknown = unwrap(
        await this.client.from('subjects').select(SUBJECT_COLUMNS).eq('is_archived', false),
      )
      return z.array(SubjectRowSchema).parse(rows).sort(compareByExamDate)
    },

    getById: async (id: string): Promise<Subject | null> => {
      const row: unknown = unwrap(
        await this.client.from('subjects').select(SUBJECT_COLUMNS).eq('id', id).maybeSingle(),
      )
      return row === null ? null : SubjectRowSchema.parse(row)
    },

    create: async (input: NewSubject): Promise<Subject> => {
      const data = NewSubjectSchema.parse(input)
      const userId = await this.requireUserId()
      const row: unknown = unwrap(
        await this.client
          .from('subjects')
          .insert(newSubjectToRow(data, userId))
          .select(SUBJECT_COLUMNS)
          .single(),
      )
      return SubjectRowSchema.parse(row)
    },

    update: async (id: string, patch: SubjectPatch): Promise<Subject> => {
      const changes = subjectPatchToRow(SubjectPatchSchema.parse(patch))
      const row: unknown = unwrap(
        await this.client
          .from('subjects')
          .update(changes)
          .eq('id', id)
          .select(SUBJECT_COLUMNS)
          .maybeSingle(),
      )
      if (row === null) throw new EntityNotFoundError('Subject', id)
      return SubjectRowSchema.parse(row)
    },
  }

  readonly notes = {
    list: async (filter?: { subjectId?: string }) => {
      let query = this.client
        .from('notes')
        .select('id, subject_id, title, content_md, wiki_links, tags')
        .order('updated_at', { ascending: false })
      if (filter?.subjectId) query = query.eq('subject_id', filter.subjectId)
      const rows: unknown = unwrap(await query)
      return z.array(NoteRowSchema).parse(rows)
    },
  }

  readonly mistakes = {
    list: async (filter?: { subjectId?: string }) => {
      let query = this.client
        .from('mistake_vault')
        .select(
          'id, subject_id, chapter_tag, title, problem_md, wrong_approach_md, correct_solution_md, root_cause, mastered',
        )
        .order('created_at', { ascending: false })
      if (filter?.subjectId) query = query.eq('subject_id', filter.subjectId)
      const rows: unknown = unwrap(await query)
      return z.array(MistakeRowSchema).parse(rows)
    },
  }

  readonly algoProblems = {
    list: async () => {
      const rows: unknown = unwrap(
        await this.client
          .from('algo_problems')
          .select(
            'id, platform, external_id, title, rating, status, tags, time_complexity, space_complexity',
          )
          .order('updated_at', { ascending: false }),
      )
      return z.array(AlgoProblemRowSchema).parse(rows)
    },
  }

  readonly focusSessions = {
    create: async (input: NewFocusSession): Promise<FocusSession> => {
      const data = NewFocusSessionSchema.parse(input)
      const userId = await this.requireUserId()
      const row: unknown = unwrap(
        await this.client
          .from('focus_sessions')
          .insert(newFocusSessionToRow(data, userId))
          .select(FOCUS_SESSION_COLUMNS)
          .single(),
      )
      return FocusSessionRowSchema.parse(row)
    },

    listRecent: async (limit: number): Promise<FocusSession[]> => {
      const rows: unknown = unwrap(
        await this.client
          .from('focus_sessions')
          .select(FOCUS_SESSION_COLUMNS)
          .order('started_at', { ascending: false })
          .limit(limit),
      )
      return z.array(FocusSessionRowSchema).parse(rows)
    },
  }
}
