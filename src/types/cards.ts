/**
 * Thẻ ôn tập SM-2 — map tới bảng `sm2_cards`.
 * Thẻ mới luôn bắt đầu ở trạng thái SM-2 chuẩn (EF 2.5, interval 0, đến hạn ngay);
 * thuật toán chấm điểm & lên lịch nằm ở `src/lib/sm2.ts` (Chặng 3).
 */
import { z } from 'zod'

export const CardSourceSchema = z.enum(['flashcard', 'mistake', 'algo_problem', 'pdf_capture'])
export type CardSource = z.infer<typeof CardSourceSchema>

export const SM2_DEFAULT_EASE = 2.5
export const SM2_MIN_EASE = 1.3

export const ReviewCardSchema = z.object({
  id: z.string().min(1),
  subjectId: z.string().nullable(),
  sourceType: CardSourceSchema,
  /** ID của tài liệu / lỗi sai / bài thuật toán sinh ra thẻ (nếu có). */
  sourceRefId: z.string().nullable(),
  /** Trang PDF lúc tạo thẻ — bấm vào thẻ sẽ mở lại đúng trang. */
  sourcePage: z.number().int().positive().nullable(),
  frontMd: z.string().min(1),
  backMd: z.string().min(1),
  easeFactor: z.number().min(SM2_MIN_EASE),
  intervalDays: z.number().int().nonnegative(),
  repetitions: z.number().int().nonnegative(),
  nextReviewAt: z.iso.datetime({ offset: true }),
  lastReviewedAt: z.iso.datetime({ offset: true }).nullable(),
  createdAt: z.iso.datetime({ offset: true }),
})
export type ReviewCard = z.infer<typeof ReviewCardSchema>

/** Kết quả một lần ôn — chỉ các trường SM-2 được phép đổi. */
export const ReviewResultSchema = ReviewCardSchema.pick({
  easeFactor: true,
  intervalDays: true,
  repetitions: true,
  nextReviewAt: true,
}).extend({ lastReviewedAt: z.iso.datetime({ offset: true }) })
export type ReviewResult = z.infer<typeof ReviewResultSchema>

export const NewReviewCardSchema = z.object({
  subjectId: z.string().nullable(),
  sourceType: CardSourceSchema.default('flashcard'),
  sourceRefId: z.string().nullable().default(null),
  sourcePage: z.number().int().positive().nullable().default(null),
  frontMd: z.string().trim().min(1, 'Mặt trước không được trống').max(5_000),
  backMd: z.string().trim().min(1, 'Mặt sau không được trống').max(10_000),
})
export type NewReviewCard = z.input<typeof NewReviewCardSchema>

/** Thẻ mới tạo: trạng thái SM-2 ban đầu, đến hạn ôn ngay. */
export function freshCardState(now: Date) {
  return {
    easeFactor: SM2_DEFAULT_EASE,
    intervalDays: 0,
    repetitions: 0,
    nextReviewAt: now.toISOString(),
    lastReviewedAt: null,
    createdAt: now.toISOString(),
  }
}
