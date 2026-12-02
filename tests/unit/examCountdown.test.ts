import { describe, expect, it } from 'vitest'
import {
  chapterProgressPct,
  daysUntilExam,
  examCountdownLabel,
  examUrgency,
} from '@/features/subjects/lib/examCountdown'

// new Date(y, m, d, h) = giờ ĐỊA PHƯƠNG -> test không phụ thuộc múi giờ của máy chạy CI
const at = (y: number, m: number, d: number, h = 9) => new Date(y, m - 1, d, h)

describe('daysUntilExam', () => {
  it('đếm theo ngày lịch, không theo mốc 24 giờ', () => {
    expect(daysUntilExam('2027-01-12', at(2027, 1, 11, 23))).toBe(1)
    expect(daysUntilExam('2027-01-12', at(2027, 1, 12, 0))).toBe(0)
  })

  it('đúng qua ranh giới năm và trả số âm khi đã qua ngày thi', () => {
    expect(daysUntilExam('2027-01-08', at(2026, 12, 2))).toBe(37)
    expect(daysUntilExam('2026-11-30', at(2026, 12, 2))).toBe(-2)
  })
})

describe('examUrgency & examCountdownLabel', () => {
  const now = at(2027, 1, 1)
  it.each([
    [null, 'none', 'Chưa có lịch thi'],
    ['2026-12-31', 'past', 'Đã thi xong'],
    ['2027-01-01', 'today', 'Thi hôm nay!'],
    ['2027-01-08', 'critical', 'Còn 7 ngày'],
    ['2027-01-22', 'soon', 'Còn 21 ngày'],
    ['2027-01-23', 'calm', 'Còn 22 ngày'],
  ] as const)('%s -> %s', (date, urgency, label) => {
    expect(examUrgency(date, now)).toBe(urgency)
    expect(examCountdownLabel(date, now)).toBe(label)
  })
})

describe('chapterProgressPct', () => {
  it('làm tròn và kẹp trong [0, 100]', () => {
    expect(chapterProgressPct(7, 10)).toBe(70)
    expect(chapterProgressPct(1, 3)).toBe(33)
    expect(chapterProgressPct(12, 10)).toBe(100)
    expect(chapterProgressPct(3, 0)).toBe(0)
  })
})
