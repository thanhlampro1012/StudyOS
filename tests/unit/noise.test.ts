import { describe, expect, it } from 'vitest'
import {
  binauralFrequencies,
  brownNoise,
  makeSeamlessLoop,
  pinkNoise,
  whiteNoise,
  type Rng,
} from '@/lib/audio/noise'

/** RNG xác định (mulberry32) để test không ngẫu nhiên. */
function seeded(seed: number): Rng {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Trung bình |x[i] - x[i-1]|: càng nhỏ -> càng ít năng lượng tần số cao (âm trầm hơn). */
function roughness(d: Float32Array): number {
  let sum = 0
  for (let i = 1; i < d.length; i++) sum += Math.abs((d[i] ?? 0) - (d[i - 1] ?? 0))
  return sum / (d.length - 1)
}

const N = 48_000

describe('noise generators', () => {
  it.each([
    ['white', whiteNoise],
    ['pink', pinkNoise],
    ['brown', brownNoise],
  ] as const)('%s: đúng độ dài và nằm trong [-1, 1]', (_name, gen) => {
    const d = gen(N, seeded(1))
    expect(d).toHaveLength(N)
    expect(Math.max(...d)).toBeLessThanOrEqual(1)
    expect(Math.min(...d)).toBeGreaterThanOrEqual(-1)
  })

  it('màu nhiễu đúng thứ tự độ "trầm": brown < pink < white', () => {
    const w = roughness(whiteNoise(N, seeded(2)))
    const p = roughness(pinkNoise(N, seeded(2)))
    const b = roughness(brownNoise(N, seeded(2)))
    expect(b).toBeLessThan(p)
    expect(p).toBeLessThan(w)
  })

  it('cùng seed -> cùng kết quả', () => {
    expect(brownNoise(100, seeded(7))).toEqual(brownNoise(100, seeded(7)))
  })
})

describe('makeSeamlessLoop', () => {
  it('điểm nối vòng lặp liền mạch (không có bước nhảy gây tiếng tách)', () => {
    const raw = brownNoise(N, seeded(3))
    const loop = makeSeamlessLoop(raw, 2400)
    expect(loop).toHaveLength(N - 2400)
    const jump = Math.abs((loop.at(-1) ?? 0) - (loop[0] ?? 0))
    expect(jump).toBeLessThan(roughness(loop) * 4)
  })

  it('xử lý biên: fade = 0 hoặc lớn hơn nửa buffer', () => {
    const raw = whiteNoise(10, seeded(4))
    expect(makeSeamlessLoop(raw, 0)).toEqual(raw)
    expect(makeSeamlessLoop(raw, 999)).toHaveLength(5)
  })
})

describe('binauralFrequencies', () => {
  it('tai phải lệch đúng beatHz so với sóng mang', () => {
    expect(binauralFrequencies(40)).toEqual({ left: 200, right: 240 })
    expect(binauralFrequencies(10, 180)).toEqual({ left: 180, right: 190 })
    expect(binauralFrequencies(-5)).toEqual({ left: 200, right: 200 })
  })
})
