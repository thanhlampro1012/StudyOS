/**
 * Hợp đồng dữ liệu của `contracts/demo_seed_data.json` (Guest/Demo Mode).
 * File JSON là dữ liệu từ bên ngoài code -> luôn validate bằng Zod trước khi nạp vào IndexedDB.
 * Seed được phép thiếu một số trường (vd: `code`, `isArchived`) — ta điền mặc định khi chuẩn hóa.
 */
import { z } from 'zod'
import {
  AlgoProblemSchema,
  MistakeSchema,
  NoteSchema,
  ProfileSchema,
  SubjectSchema,
  type AlgoProblem,
  type Mistake,
  type Note,
  type Profile,
  type Subject,
} from './domain'

const SeedSubjectSchema = SubjectSchema.extend({
  code: z.string().nullable().default(null),
  isArchived: z.boolean().default(false),
})

/** Ghi chú demo không có updatedAt -> gán một mốc cố định (để seed luôn xác định). */
const SeedNoteSchema = NoteSchema.extend({
  updatedAt: z.iso.datetime({ offset: true }).default('2026-12-01T08:00:00.000Z'),
})

const SeedMistakeSchema = MistakeSchema.extend({
  wrongApproachMd: z.string().nullable().default(null),
})

const SeedAlgoProblemSchema = AlgoProblemSchema.extend({
  externalId: z.string().nullable().default(null),
  rating: z.number().int().nullable().default(null),
  timeComplexity: z.string().nullable().default(null),
  spaceComplexity: z.string().nullable().default(null),
})

export const DemoSeedSchema = z.object({
  meta: z.object({
    mode: z.literal('guest_demo'),
    version: z.string().min(1),
    studentLabel: z.string(),
  }),
  profile: ProfileSchema,
  subjects: z.array(SeedSubjectSchema),
  notes: z.array(SeedNoteSchema),
  mistakes: z.array(SeedMistakeSchema),
  algoProblems: z.array(SeedAlgoProblemSchema),
})

/** Kết quả sau khi parse: mọi trường mặc định đã được điền -> đúng kiểu domain. */
export interface DemoSeed {
  version: string
  studentLabel: string
  profile: Profile
  subjects: Subject[]
  notes: Note[]
  mistakes: Mistake[]
  algoProblems: AlgoProblem[]
}

/** Validate dữ liệu seed thô (unknown) -> DemoSeed. Ném ZodError nếu sai hợp đồng. */
export function parseDemoSeed(raw: unknown): DemoSeed {
  const seed = DemoSeedSchema.parse(raw)
  return {
    version: seed.meta.version,
    studentLabel: seed.meta.studentLabel,
    profile: seed.profile,
    subjects: seed.subjects,
    notes: seed.notes,
    mistakes: seed.mistakes,
    algoProblems: seed.algoProblems,
  }
}
