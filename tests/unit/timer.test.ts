import { describe, expect, it } from 'vitest'
import {
  IDLE,
  elapsedMs,
  finishTimer,
  focusedMinutes,
  formatClock,
  pauseTimer,
  remainingMs,
  resumeTimer,
  startTimer,
  tickTimer,
} from '@/features/focus-studio/lib/timer'

const MIN = 60_000
const T0 = 1_800_000_000_000

describe('Pomodoro theo endTimestamp', () => {
  it('tính thời gian còn lại từ mốc tuyệt đối', () => {
    const s = startTimer({ mode: 'pomodoro', minutes: 25 }, T0)
    expect(remainingMs(s, T0)).toBe(25 * MIN)
    expect(remainingMs(s, T0 + 10 * MIN)).toBe(15 * MIN)
  })

  it('tab ngủ quá mốc: tick đánh dấu finished với endedAt = đúng mốc kết thúc', () => {
    const s = startTimer({ mode: 'pomodoro', minutes: 25 }, T0)
    expect(tickTimer(s, T0 + 25 * MIN - 1).status).toBe('running')
    const done = tickTimer(s, T0 + 40 * MIN) // tab bị bóp timer, 40 phút sau mới tick
    expect(done).toMatchObject({ status: 'finished', endedAt: T0 + 25 * MIN, elapsedMs: 25 * MIN })
    expect(focusedMinutes(done, T0 + 40 * MIN)).toBe(25)
  })

  it('pause không tính giờ, resume dời mốc kết thúc', () => {
    let s = startTimer({ mode: 'pomodoro', minutes: 25 }, T0)
    s = pauseTimer(s, T0 + 5 * MIN)
    expect(remainingMs(s, T0 + 60 * MIN)).toBe(20 * MIN) // đứng yên khi pause
    s = resumeTimer(s, T0 + 60 * MIN)
    expect(s.status === 'running' && s.endTimestamp).toBe(T0 + 80 * MIN)
    expect(elapsedMs(s, T0 + 70 * MIN)).toBe(15 * MIN)
    expect(tickTimer(s, T0 + 80 * MIN).status).toBe('finished')
  })

  it('pause/resume/finish là no-op ở trạng thái không hợp lệ', () => {
    expect(pauseTimer(IDLE, T0)).toBe(IDLE)
    expect(resumeTimer(IDLE, T0)).toBe(IDLE)
    expect(finishTimer(IDLE, T0)).toBe(IDLE)
    const running = startTimer({ mode: 'pomodoro', minutes: 1 }, T0)
    expect(resumeTimer(running, T0)).toBe(running)
  })

  it('elapsed không vượt quá thời lượng dự kiến', () => {
    const s = startTimer({ mode: 'pomodoro', minutes: 25 }, T0)
    expect(elapsedMs(s, T0 + 99 * MIN)).toBe(25 * MIN)
    expect(remainingMs(s, T0 + 99 * MIN)).toBe(0)
  })

  it('pha nghỉ (break) có mốc kết thúc riêng', () => {
    const s = startTimer({ mode: 'pomodoro', phase: 'break', minutes: 5 }, T0)
    expect(s).toMatchObject({ phase: 'break', plannedMs: 5 * MIN })
  })
})

describe('Flowtime (đếm xuôi)', () => {
  it('không bao giờ tự kết thúc, remaining = null', () => {
    const s = startTimer({ mode: 'flowtime', minutes: 0 }, T0)
    expect(remainingMs(s, T0 + 5 * 60 * MIN)).toBeNull()
    expect(tickTimer(s, T0 + 5 * 60 * MIN).status).toBe('running')
    expect(elapsedMs(s, T0 + 95 * MIN)).toBe(95 * MIN)
  })

  it('finish thủ công ghi lại thời gian thực đã học, trừ thời gian pause', () => {
    let s = startTimer({ mode: 'flowtime', minutes: 0 }, T0)
    s = pauseTimer(s, T0 + 30 * MIN)
    s = resumeTimer(s, T0 + 45 * MIN)
    s = finishTimer(s, T0 + 75 * MIN)
    expect(s).toMatchObject({ status: 'finished', elapsedMs: 60 * MIN, startedAt: T0 })
  })
})

describe('formatClock', () => {
  it.each([
    [0, '00:00'],
    [400, '00:01'],
    [25 * MIN, '25:00'],
    [59_999, '01:00'],
    [90 * MIN + 5000, '1:30:05'],
    [-5, '00:00'],
  ])('%i ms -> %s', (ms, text) => {
    expect(formatClock(ms)).toBe(text)
  })
})
