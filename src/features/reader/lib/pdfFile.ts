/** Kiểm tra & tiện ích thuần cho file PDF (test được, không phụ thuộc DOM). */

export const MAX_PDF_BYTES = 150 * 1024 * 1024 // 150 MB — đủ cho giáo trình scan dày

/** File PDF thật luôn bắt đầu bằng "%PDF-" (không tin phần mở rộng hay MIME do trình duyệt đoán). */
export function hasPdfSignature(bytes: Uint8Array): boolean {
  const signature = [0x25, 0x50, 0x44, 0x46, 0x2d] // %PDF-
  // Một số file có vài byte rác trước header -> chuẩn PDF cho phép tìm trong 1024 byte đầu
  const limit = Math.min(bytes.length - signature.length, 1024)
  for (let start = 0; start <= limit; start++) {
    if (signature.every((b, i) => bytes[start + i] === b)) return true
  }
  return false
}

export type PdfCheck = { ok: true } | { ok: false; reason: string }

export function checkPdf(name: string, size: number, head: Uint8Array): PdfCheck {
  if (size === 0) return { ok: false, reason: `"${name}" là file rỗng` }
  if (size > MAX_PDF_BYTES) return { ok: false, reason: `"${name}" lớn hơn 150 MB` }
  if (!hasPdfSignature(head)) return { ok: false, reason: `"${name}" không phải file PDF hợp lệ` }
  return { ok: true }
}

/** % đọc: trang đang ở / tổng số trang, kẹp [0, 100]. */
export function readingProgressPct(lastPage: number, totalPages: number | null): number {
  if (!totalPages || totalPages <= 0) return 0
  return Math.min(100, Math.max(0, Math.round((lastPage / totalPages) * 100)))
}

/** Kẹp số trang trong [1, total]. */
export function clampPage(page: number, totalPages: number): number {
  if (!Number.isFinite(page)) return 1
  return Math.min(Math.max(1, Math.round(page)), Math.max(1, totalPages))
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

/** Tên hiển thị: bỏ đuôi .pdf, đổi _ thành khoảng trắng. */
export function displayNameFromFile(fileName: string): string {
  const base = fileName.replace(/\.pdf$/i, '').replace(/[_]+/g, ' ').trim()
  return base || 'Tài liệu không tên'
}
