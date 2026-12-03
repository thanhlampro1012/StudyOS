/**
 * LocalGuestRepository — chạy 100% trên IndexedDB, không cần đăng nhập hay mạng.
 *
 * Seed "lười" (lazy) và idempotent: lần đầu truy cập sẽ nạp `demo_seed_data.json` trong
 * một transaction duy nhất; các lần sau chỉ đọc mốc `seedVersion` trong bảng meta.
 * Khi file seed đổi version, dữ liệu demo được nạp lại -> recruiter luôn thấy bản mới nhất.
 */
import type { StudyOSGuestDb } from '@/lib/dexieDb'
import type { DemoSeed } from '@/types/seed'
import {
  FocusSessionSchema,
  NewFocusSessionSchema,
  NewSubjectSchema,
  SubjectPatchSchema,
  SubjectSchema,
  type FocusSession,
  type NewFocusSession,
  type NewSubject,
  type Subject,
  type SubjectPatch,
} from '@/types/domain'
import { EntityNotFoundError, compareByExamDate, type CardRepository, type IRepository, type NoteRepository } from './IRepository'
import { createGuestCards } from './guest/guestCards'
import { createGuestNotes } from './guest/guestNotes'

const SEED_VERSION_KEY = 'seedVersion'

export interface LocalGuestRepositoryOptions {
  db: StudyOSGuestDb
  /** Hàm trả về seed đã validate — tách ra để test có thể bơm seed giả. */
  loadSeed: () => Promise<DemoSeed>
  /** Sinh id cho bản ghi mới — inject được để test cho ra kết quả xác định. */
  generateId?: () => string
  /** Đồng hồ — inject được để test updatedAt. */
  now?: () => Date
}

export class LocalGuestRepository implements IRepository {
  readonly mode = 'guest' as const
  private readonly db: StudyOSGuestDb
  private readonly loadSeed: () => Promise<DemoSeed>
  private readonly generateId: () => string
  private readonly now: () => Date
  private seeding: Promise<void> | null = null

  constructor(options: LocalGuestRepositoryOptions) {
    this.db = options.db
    this.loadSeed = options.loadSeed
    this.generateId = options.generateId ?? (() => crypto.randomUUID())
    this.now = options.now ?? (() => new Date())
    // Gán trong constructor (không phải field initializer) vì cần this.db đã có giá trị
    const deps = {
      db: this.db,
      ready: () => this.ensureSeeded(),
      generateId: () => this.generateId(),
      now: () => this.now(),
    }
    this.notes = createGuestNotes(deps)
    this.cards = createGuestCards(deps)
  }

  /** Đảm bảo dữ liệu demo đã nạp. Gọi nhiều lần đồng thời vẫn chỉ seed một lần. */
  ensureSeeded(): Promise<void> {
    this.seeding ??= this.seedIfNeeded().catch((error: unknown) => {
      this.seeding = null // cho phép thử lại ở lần gọi sau
      throw error
    })
    return this.seeding
  }

  /** Xóa mọi thay đổi của khách và nạp lại dữ liệu demo gốc. */
  async reset(): Promise<void> {
    await this.db.meta.delete(SEED_VERSION_KEY)
    this.seeding = null
    await this.ensureSeeded()
  }

  private async seedIfNeeded(): Promise<void> {
    const seed = await this.loadSeed()
    const { db } = this
    await db.transaction(
      'rw',
      [db.meta, db.profile, db.subjects, db.notes, db.mistakes, db.algoProblems, db.focusSessions, db.cards],
      async () => {
        const current = await db.meta.get(SEED_VERSION_KEY)
        if (current?.value === seed.version) return
        await Promise.all([
          db.profile.clear(),
          db.subjects.clear(),
          db.notes.clear(),
          db.mistakes.clear(),
          db.algoProblems.clear(),
          db.focusSessions.clear(),
          db.cards.clear(),
        ])
        await db.profile.put({ key: 'me', ...seed.profile })
        await db.subjects.bulkPut(seed.subjects)
        await db.notes.bulkPut(seed.notes)
        await db.mistakes.bulkPut(seed.mistakes)
        await db.algoProblems.bulkPut(seed.algoProblems)
        await db.cards.bulkPut(seed.cards)
        await db.meta.put({ key: SEED_VERSION_KEY, value: seed.version })
      },
    )
  }

  readonly profile = {
    get: async () => {
      await this.ensureSeeded()
      const record = await this.db.profile.get('me')
      if (!record) return null
      const { key: _key, ...profile } = record
      return profile
    },
  }

  readonly subjects = {
    list: async (): Promise<Subject[]> => {
      await this.ensureSeeded()
      const all = await this.db.subjects.toArray()
      return all.filter((s) => !s.isArchived).sort(compareByExamDate)
    },

    getById: async (id: string): Promise<Subject | null> => {
      await this.ensureSeeded()
      return (await this.db.subjects.get(id)) ?? null
    },

    create: async (input: NewSubject): Promise<Subject> => {
      await this.ensureSeeded()
      const data = NewSubjectSchema.parse(input)
      const subject = SubjectSchema.parse({ ...data, id: this.generateId(), xp: 0, isArchived: false })
      await this.db.subjects.add(subject)
      return subject
    },

    update: async (id: string, patch: SubjectPatch): Promise<Subject> => {
      await this.ensureSeeded()
      const changes = SubjectPatchSchema.parse(patch)
      return this.db.transaction('rw', this.db.subjects, async () => {
        const existing = await this.db.subjects.get(id)
        if (!existing) throw new EntityNotFoundError('Subject', id)
        const updated = SubjectSchema.parse({ ...existing, ...changes, id })
        await this.db.subjects.put(updated)
        return updated
      })
    },
  }

  readonly notes: NoteRepository
  readonly cards: CardRepository

  readonly mistakes = {
    list: async (filter?: { subjectId?: string }) => {
      await this.ensureSeeded()
      const subjectId = filter?.subjectId
      return subjectId
        ? this.db.mistakes.where('subjectId').equals(subjectId).toArray()
        : this.db.mistakes.toArray()
    },
  }

  readonly algoProblems = {
    list: async () => {
      await this.ensureSeeded()
      return this.db.algoProblems.toArray()
    },
  }

  readonly focusSessions = {
    create: async (input: NewFocusSession): Promise<FocusSession> => {
      const session = FocusSessionSchema.parse({ ...NewFocusSessionSchema.parse(input), id: this.generateId() })
      await this.db.focusSessions.add(session)
      return session
    },

    listRecent: async (limit: number): Promise<FocusSession[]> =>
      this.db.focusSessions.orderBy('startedAt').reverse().limit(limit).toArray(),
  }
}
