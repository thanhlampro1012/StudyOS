/**
 * Logic thuần cho Quick Capture (Alt+N): biến đoạn chữ đang bôi đen trên PDF thành bản nháp thẻ SM-2.
 *
 * TẠI SAO tách riêng: chữ lấy từ text layer của pdf.js rất "bẩn" (xuống dòng giữa câu, gạch nối
 * cắt chữ, khoảng trắng thừa). Làm sạch + quyết định chữ nằm mặt nào là logic thuần -> test được
 * bằng Vitest mà không cần trình duyệt hay file PDF thật.
 */

export const MAX_CAPTURE_CHARS = 2_000
/** Đoạn bôi đen ngắn hơn ngưỡng này coi là "thuật ngữ" -> đặt ở mặt trước để hỏi định nghĩa. */
export const TERM_MAX_CHARS = 60

export interface ShortcutLike {
  altKey: boolean
  ctrlKey: boolean
  metaKey: boolean
  shiftKey: boolean
  key: string
  code: string
}

/** Alt+N, kiểm tra cả `code` vì trên một số bố cục bàn phím Alt làm `key` thành ký tự khác (vd. "˜"). */
export function isQuickCaptureShortcut(e: ShortcutLike): boolean {
  if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return false
  return e.code === 'KeyN' || e.key.toLowerCase() === 'n'
}

/** Nối chữ bị gạch nối cắt cuối dòng, gộp khoảng trắng/xuống dòng, cắt độ dài tối đa. */
export function cleanSelection(raw: string): string {
  const text = raw
    .replace(/(\p{L})-\s*\n\s*(\p{Ll})/gu, '$1$2') // "algo-\nrithm" -> "algorithm"
    .replace(/\s+/g, ' ')
    .trim()
  return text.length > MAX_CAPTURE_CHARS ? `${text.slice(0, MAX_CAPTURE_CHARS - 1).trimEnd()}…` : text
}

export interface CaptureDraft {
  frontMd: string
  backMd: string
}

/**
 * Bôi đen thuật ngữ ngắn ("VLSM") -> mặt trước là thuật ngữ, người dùng tự viết định nghĩa.
 * Bôi đen đoạn dài (định nghĩa, công thức) -> đoạn đó làm đáp án mặt sau, người dùng tự đặt câu hỏi.
 * Đó là cách làm thẻ hiệu quả: câu hỏi do chính mình đặt ra (active recall).
 */
export function buildCaptureDraft(selection: string): CaptureDraft {
  const text = cleanSelection(selection)
  if (!text) return { frontMd: '', backMd: '' }
  if (text.length <= TERM_MAX_CHARS) return { frontMd: text, backMd: '' }
  return { frontMd: '', backMd: `> ${text}` }
}
