/**
 * Logic thuần cho Exam Countdown — không phụ thuộc React, test được bằng Vitest.
 * Đếm theo NGÀY LỊCH địa phương chứ không theo mốc 24h, để 23:00 tối trước hôm thi
 * vẫn hiện "Còn 1 ngày" thay vì "Còn 0 ngày".
 */

const MS_PER_DAY = 86_400_000

/** Chuyển 'YYYY-MM-DD' thành số ngày tuyệt đối (UTC) — tránh lệch múi giờ khi so sánh. */
function isoDateToDayNumber(isoDate: string): number {
  const [y, m, d] = isoDate.split('-').map(Number)
  if (!y || !m || !d) throw new Error(`Ngày không hợp lệ: ${isoDate}`)
  return Date.UTC(y, m - 1, d) / MS_PER_DAY
}

/** Ngày lịch địa phương của `now` dưới dạng số ngày tuyệt đối. */
function localDayNumber(now: Date): number {
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / MS_PER_DAY
}

/** Số ngày còn lại tới kỳ thi (âm nếu đã qua). */
export function daysUntilExam(examDate: string, now: Date): number {
  return isoDateToDayNumber(examDate) - localDayNumber(now)
}

export type ExamUrgency = 'none' | 'calm' | 'soon' | 'critical' | 'today' | 'past'

/** Mức độ khẩn cấp để UI tô màu: ≤7 ngày = critical, ≤21 ngày = soon. */
export function examUrgency(examDate: string | null, now: Date): ExamUrgency {
  if (examDate === null) return 'none'
  const days = daysUntilExam(examDate, now)
  if (days < 0) return 'past'
  if (days === 0) return 'today'
  if (days <= 7) return 'critical'
  if (days <= 21) return 'soon'
  return 'calm'
}

export function examCountdownLabel(examDate: string | null, now: Date): string {
  if (examDate === null) return 'Chưa có lịch thi'
  const days = daysUntilExam(examDate, now)
  if (days < 0) return 'Đã thi xong'
  if (days === 0) return 'Thi hôm nay!'
  return `Còn ${days} ngày`
}

/** % chương đã học, kẹp trong [0, 100] kể cả khi dữ liệu nhập sai (completed > target). */
export function chapterProgressPct(completed: number, target: number): number {
  if (target <= 0) return 0
  return Math.min(100, Math.max(0, Math.round((completed / target) * 100)))
}
