import { describe, expect, it } from 'vitest'
import {
  MAX_INTERVAL_DAYS,
  formatInterval,
  isDue,
  nextEase,
  nextSchedule,
  reviewCard,
  type Sm2Grade,
  type Sm2State,
} from '@/lib/sm2'

const fresh: Sm2State = { easeFactor: 2.5, intervalDays: 0, repetitions: 0 }
const now = new Date('2027-01-10T08:00:00.000Z')

describe('nextEase', () => {
  it('q=5 tăng 0.1, q=4 giữ nguyên, q=3 giảm 0.14', () => {
    expect(nextEase(2.5, 5)).toBe(2.6)
    expect(nextEase(2.5, 4)).toBe(2.5)
    expect(nextEase(2.5, 3)).toBe(2.36)
  })
  it('q=1 giảm 0.54, q=0 giảm 0.8', () => {
    expect(nextEase(2.5, 1)).toBe(1.96)
    expect(nextEase(2.5, 0)).toBe(1.7)
  })
  it('không bao giờ thấp hơn 1.3', () => {
    expect(nextEase(1.3, 0)).toBe(1.3)
    expect(nextEase(1.4, 1)).toBe(1.3)
  })
  it('làm tròn 2 chữ số (khớp NUMERIC(4,2)), không có lỗi số thực', () => {
    expect(nextEase(2.36, 3)).toBe(2.22)
    let ef = 2.5
    for (let i = 0; i < 20; i++) ef = nextEase(ef, 3)
    expect(Math.round(ef * 100) / 100).toBe(ef)
    expect(ef).toBe(1.3)
  })
})

describe('nextSchedule', () => {
  it('chuỗi chuẩn: 1 -> 6 -> round(6*EF)', () => {
    expect(nextSchedule(fresh, 4)).toEqual({ intervalDays: 1, repetitions: 1 })
    expect(nextSchedule({ easeFactor: 2.5, intervalDays: 1, repetitions: 1 }, 4)).toEqual({ intervalDays: 6, repetitions: 2 })
    expect(nextSchedule({ easeFactor: 2.5, intervalDays: 6, repetitions: 2 }, 4)).toEqual({ intervalDays: 15, repetitions: 3 })
  })
  it.each([0, 1, 2] as Sm2Grade[])('q=%i (< 3): reset repetitions, ôn lại sau 1 ngày', (q) => {
    expect(nextSchedule({ easeFactor: 2.8, intervalDays: 40, repetitions: 6 }, q)).toEqual({ intervalDays: 1, repetitions: 0 })
  })
  it('q=3 vẫn tính là nhớ (tăng repetitions)', () => {
    expect(nextSchedule({ easeFactor: 2.5, intervalDays: 6, repetitions: 2 }, 3).repetitions).toBe(3)
  })
  it('dữ liệu lạ (repetitions >= 2 nhưng interval 0) vẫn ra ít nhất 1 ngày', () => {
    expect(nextSchedule({ easeFactor: 1.3, intervalDays: 0, repetitions: 3 }, 4).intervalDays).toBe(1)
  })
  it('chặn trần khoảng cách', () => {
    expect(nextSchedule({ easeFactor: 2.5, intervalDays: 3000, repetitions: 10 }, 5).intervalDays).toBe(MAX_INTERVAL_DAYS)
  })
})

describe('reviewCard', () => {
  it('thẻ mới chấm Tốt: ôn lại sau 1 ngày, ghi lastReviewedAt', () => {
    expect(reviewCard(fresh, 4, now)).toEqual({
      easeFactor: 2.5,
      intervalDays: 1,
      repetitions: 1,
      nextReviewAt: '2027-01-11T08:00:00.000Z',
      lastReviewedAt: '2027-01-10T08:00:00.000Z',
    })
  })
  it('khoảng cách dùng EF cũ, EF mới chỉ áp cho lần sau', () => {
    const r = reviewCard({ easeFactor: 2.5, intervalDays: 6, repetitions: 2 }, 3, now)
    expect(r.intervalDays).toBe(15) // round(6 * 2.5), không phải 6 * 2.36
    expect(r.easeFactor).toBe(2.36)
  })
  it('mô phỏng chuỗi ôn: Tốt, Tốt, Quá dễ, Quên, Tốt', () => {
    let state: Sm2State = fresh
    const intervals: number[] = []
    for (const q of [4, 4, 5, 1, 4] as Sm2Grade[]) {
      state = reviewCard(state, q, now)
      intervals.push(state.intervalDays)
    }
    expect(intervals).toEqual([1, 6, 15, 1, 1])
    expect(state).toMatchObject({ repetitions: 1, easeFactor: 2.06 })
  })
  it('không làm thay đổi object đầu vào', () => {
    const input = { ...fresh }
    reviewCard(input, 5, now)
    expect(input).toEqual(fresh)
  })
})

describe('helpers', () => {
  it('formatInterval', () => {
    expect(formatInterval(1)).toBe('1 ngày')
    expect(formatInterval(29)).toBe('29 ngày')
    expect(formatInterval(60)).toBe('2 tháng')
    expect(formatInterval(438)).toBe('1,2 năm')
  })
  it('isDue: đúng thời điểm hẹn là đến hạn', () => {
    expect(isDue({ nextReviewAt: now.toISOString() }, now)).toBe(true)
    expect(isDue({ nextReviewAt: '2027-01-10T08:00:01.000Z' }, now)).toBe(false)
  })
})
