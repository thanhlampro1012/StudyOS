/**
 * Tìm kiếm tiếng Việt không dấu phía client (Command Palette, Guest Mode).
 * Gõ "mang may tinh" hoặc "mmt" vẫn khớp "Mạng máy tính".
 *
 * Chặng 4: Cloud Mode chuyển sang RPC `search_workspace` (unaccent + pg_trgm) trên PostgreSQL;
 * hàm này vẫn là fallback cho Guest/Offline.
 */

/** Bỏ dấu (NFD + xóa dấu kết hợp), đ -> d, chữ thường, gộp khoảng trắng. */
export function normalizeVi(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // dấu kết hợp sau khi tách NFD
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Điểm khớp (cao hơn = tốt hơn), 0 = không khớp.
 * Mọi từ trong query phải xuất hiện trong text (hoặc query là chữ viết tắt các chữ đầu).
 */
export function matchScore(query: string, text: string): number {
  const q = normalizeVi(query)
  if (!q) return 1
  const t = normalizeVi(text)
  if (t === q) return 100
  if (t.startsWith(q)) return 80

  const words = t.split(/[\s\-–—/&,.:()]+/).filter(Boolean)
  const tokens = q.split(' ')
  let score = 0
  for (const token of tokens) {
    if (words.some((w) => w.startsWith(token))) score += 10
    else if (t.includes(token)) score += 4
    else return acronymScore(q, words)
  }
  return 20 + score / tokens.length
}

/** "mmt" -> "Mạng máy tính", "ctdl" -> "Cấu trúc dữ liệu & Giải thuật". */
function acronymScore(q: string, words: string[]): number {
  if (q.includes(' ') || q.length < 2) return 0
  const initials = words.map((w) => w[0]).join('')
  return initials.startsWith(q) ? 30 : 0
}

/** Lọc + xếp hạng danh sách theo nhiều trường (lấy điểm cao nhất), giữ thứ tự gốc khi bằng điểm. */
export function rankItems<T>(items: T[], query: string, fields: (item: T) => string[]): T[] {
  if (!normalizeVi(query)) return items
  return items
    .map((item, index) => ({ item, index, score: Math.max(0, ...fields(item).map((f) => matchScore(query, f))) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((x) => x.item)
}

export type QuickCommand = { type: 'pomodoro'; minutes: number } | { type: 'flowtime' }

/**
 * Hiểu lệnh gõ tự nhiên trong Ctrl+K: "pomodoro 50p", "bat dau 45 phut", "pomo 90", "flowtime".
 * Trả về null nếu không phải lệnh điều khiển đồng hồ.
 */
export function parseQuickCommand(input: string): QuickCommand | null {
  const q = normalizeVi(input)
  if (/^(bat dau )?flow(time)?$/.test(q)) return { type: 'flowtime' }
  const m = /^(?:bat dau |start )?(?:pomo(?:doro)?|hoc|focus)?\s*(\d{1,3})\s*(?:p|ph|phut|m|min|minutes?)?$/.exec(q)
  if (!m || !/(pomo|hoc|focus|bat dau|start|\d+\s*(p|ph|phut|m|min))/.test(q)) return null
  const minutes = Number(m[1])
  return minutes >= 1 && minutes <= 240 ? { type: 'pomodoro', minutes } : null
}

/**
 * Trích đoạn ngắn quanh chỗ khớp đầu tiên (tìm không dấu) để hiện dưới kết quả Ctrl+K.
 * Chuẩn hóa TỪNG ký tự để giữ ánh xạ vị trí: "Định tuyến" -> "dinh tuyen" cùng độ dài,
 * nên vị trí tìm được trên chuỗi không dấu cắt đúng chỗ trên chuỗi gốc có dấu.
 */
export function findSnippet(query: string, text: string, radius = 40): string | null {
  const tokens = normalizeVi(query).split(' ').filter((t) => t.length >= 2)
  if (tokens.length === 0) return null
  const flat = text.replace(/\s+/g, ' ')
  const chars = Array.from(flat) // theo code point (emoji = 1 phần tử)
  // Mỗi ký tự gốc -> đúng 1 đơn vị UTF-16 (ký tự lạ/emoji -> ' '), để vị trí hai chuỗi khớp nhau
  const norm = chars.map((ch) => { const n = normalizeVi(ch); return n.length === 1 ? n : ' ' }).join('')
  // Ưu tiên khớp nguyên cụm, rồi tới từ dài nhất (từ ngắn như 'di' dễ khớp nhầm giữa chữ 'định')
  const candidates = [tokens.join(' '), ...[...tokens].sort((x, y) => y.length - x.length)]
  const match = candidates.map((c) => ({ at: norm.indexOf(c), len: c.length })).find((m) => m.at >= 0)
  if (!match) return null
  const { at, len } = match
  const start = Math.max(0, at - radius)
  const end = Math.min(chars.length, at + len + radius) // luôn chứa trọn cụm khớp
  return `${start > 0 ? '…' : ''}${chars.slice(start, end).join('').trim()}${end < chars.length ? '…' : ''}`
}
