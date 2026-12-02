/**
 * Bộ sinh nhiễu thuần (không phụ thuộc Web Audio) — test được trong Node.
 * `rng` được inject để test xác định (deterministic); runtime dùng Math.random.
 *
 * - White: phổ phẳng, chói.
 * - Pink (-3 dB/octave): bộ lọc Paul Kellet "refined" — tự nhiên như mưa/thác.
 * - Brown (-6 dB/octave): tích phân nhiễu trắng có rò (leaky) — trầm ấm, dễ tập trung.
 */

export type Rng = () => number

const white = (rng: Rng) => rng() * 2 - 1

export function whiteNoise(length: number, rng: Rng = Math.random): Float32Array {
  const out = new Float32Array(length)
  for (let i = 0; i < length; i++) out[i] = white(rng)
  return out
}

export function pinkNoise(length: number, rng: Rng = Math.random): Float32Array {
  const out = new Float32Array(length)
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0
  for (let i = 0; i < length; i++) {
    const w = white(rng)
    b0 = 0.99886 * b0 + w * 0.0555179
    b1 = 0.99332 * b1 + w * 0.0750759
    b2 = 0.969 * b2 + w * 0.153852
    b3 = 0.8665 * b3 + w * 0.3104856
    b4 = 0.55 * b4 + w * 0.5329522
    b5 = -0.7616 * b5 - w * 0.016898
    out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11 // chuẩn hóa ~[-1, 1]
    b6 = w * 0.115926
  }
  return clampInPlace(out)
}

export function brownNoise(length: number, rng: Rng = Math.random): Float32Array {
  const out = new Float32Array(length)
  let last = 0
  for (let i = 0; i < length; i++) {
    last = (last + 0.02 * white(rng)) / 1.02 // hệ số rò giữ tín hiệu không trôi khỏi 0
    out[i] = last * 3.5 // bù biên độ
  }
  return clampInPlace(out)
}

/**
 * Buffer phát lặp (loop) sẽ "tách" một tiếng ở điểm nối nếu mẫu cuối lệch mẫu đầu.
 * Trộn chéo (crossfade) `fade` mẫu cuối với `fade` mẫu đầu rồi cắt bỏ phần đầu đã trộn,
 * để mẫu cuối chảy liền mạch vào mẫu đầu của vòng lặp sau.
 */
export function makeSeamlessLoop(data: Float32Array, fade: number): Float32Array {
  const n = Math.min(Math.max(0, Math.floor(fade)), Math.floor(data.length / 2))
  if (n === 0) return data.slice()
  const body = data.slice(n) // vòng lặp mới bắt đầu ở data[n]
  const tailStart = body.length - n
  for (let i = 0; i < n; i++) {
    // equal-power crossfade: giữ âm lượng cảm nhận không bị hụt ở giữa đoạn trộn
    const t = (i + 1) / (n + 1)
    const fadeOut = Math.cos((t * Math.PI) / 2)
    const fadeIn = Math.sin((t * Math.PI) / 2)
    body[tailStart + i] = (body[tailStart + i] ?? 0) * fadeOut + (data[i] ?? 0) * fadeIn
  }
  return body
}

function clampInPlace(data: Float32Array): Float32Array {
  for (let i = 0; i < data.length; i++) {
    const v = data[i] ?? 0
    data[i] = v > 1 ? 1 : v < -1 ? -1 : v
  }
  return data
}

/** Tần số 2 tai cho Binaural Beat: não "nghe" ra hiệu số = beatHz. */
export function binauralFrequencies(beatHz: number, carrierHz = 200): { left: number; right: number } {
  return { left: carrierHz, right: carrierHz + Math.max(0, beatHz) }
}
