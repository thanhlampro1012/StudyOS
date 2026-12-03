/**
 * Thuật toán lặp ngắt quãng SM-2 (SuperMemo 2) — hàm THUẦN, không đụng DB hay đồng hồ hệ thống.
 *
 * TẠI SAO: não quên theo đường cong mũ; ôn đúng lúc sắp quên thì nhớ lâu nhất với ít công nhất.
 * Mỗi thẻ có "hệ số dễ nhớ" EF: nhớ tốt -> khoảng cách nhân EF (1 -> 6 -> 15 -> 38 ngày...),
 * quên -> quay về 1 ngày. EF tự điều chỉnh theo từng thẻ nên thẻ khó được ôn dày hơn thẻ dễ.
 * Hàm nhận trạng thái + điểm, trả trạng thái mới -> test 100%, dùng chung Guest/Cloud/Offline Sync.
 */
import { SM2_MIN_EASE, type ReviewCard } from '@/types/cards'

/** Điểm tự đánh giá q ∈ 0..5. UI rút gọn 4 nút: Quên (1) / Khó (3) / Tốt (4) / Quá dễ (5). */
export type Sm2Grade = 0 | 1 | 2 | 3 | 4 | 5

export const REVIEW_BUTTONS = [
  { grade: 1, label: 'Quên', key: '1' },
  { grade: 3, label: 'Khó', key: '2' },
  { grade: 4, label: 'Tốt', key: '3' },
  { grade: 5, label: 'Quá dễ', key: '4' },
] as const satisfies ReadonlyArray<{ grade: Sm2Grade; label: string; key: string }>

const DAY_MS = 86_400_000
/** Giới hạn trên để thẻ "quá dễ" lâu năm không nhảy ra ngoài phạm vi ngày hợp lệ. */
export const MAX_INTERVAL_DAYS = 3650

export type Sm2State = Pick<ReviewCard, 'easeFactor' | 'intervalDays' | 'repetitions'>

export interface Sm2Result extends Sm2State {
  nextReviewAt: string
  lastReviewedAt: string
}

/** EF mới theo công thức gốc, làm tròn 2 chữ số (khớp cột NUMERIC(4,2)), không dưới 1.3. */
export function nextEase(ease: number, grade: Sm2Grade): number {
  const d = 5 - grade
  const raw = ease + (0.1 - d * (0.08 + d * 0.02))
  return Math.max(SM2_MIN_EASE, Math.round(raw * 100) / 100)
}

/** Khoảng cách (ngày) + số lần nhớ liên tiếp sau khi chấm điểm. */
export function nextSchedule(state: Sm2State, grade: Sm2Grade): Pick<Sm2State, 'intervalDays' | 'repetitions'> {
  if (grade < 3) return { intervalDays: 1, repetitions: 0 }
  let intervalDays: number
  if (state.repetitions === 0) intervalDays = 1
  else if (state.repetitions === 1) intervalDays = 6
  else intervalDays = Math.round(Math.max(1, state.intervalDays) * state.easeFactor)
  return { intervalDays: Math.min(intervalDays, MAX_INTERVAL_DAYS), repetitions: state.repetitions + 1 }
}

/**
 * Chấm một lần ôn. Khoảng cách tính bằng EF CŨ (trước khi cập nhật) như SM-2 gốc;
 * EF mới chỉ ảnh hưởng tới lần ôn sau.
 */
export function reviewCard(state: Sm2State, grade: Sm2Grade, now: Date): Sm2Result {
  const schedule = nextSchedule(state, grade)
  return {
    ...schedule,
    easeFactor: nextEase(state.easeFactor, grade),
    nextReviewAt: new Date(now.getTime() + schedule.intervalDays * DAY_MS).toISOString(),
    lastReviewedAt: now.toISOString(),
  }
}

/** Nhãn ngắn cho nút: "1 ngày", "6 ngày", "2 tháng", "1,2 năm". */
export function formatInterval(days: number): string {
  if (days < 30) return `${days} ngày`
  if (days < 365) return `${Math.round(days / 30)} tháng`
  return `${(Math.round((days / 365) * 10) / 10).toLocaleString('vi-VN')} năm`
}

/** Thẻ đã đến hạn ôn tại thời điểm `now`? */
export function isDue(card: Pick<ReviewCard, 'nextReviewAt'>, now: Date): boolean {
  return Date.parse(card.nextReviewAt) <= now.getTime()
}
