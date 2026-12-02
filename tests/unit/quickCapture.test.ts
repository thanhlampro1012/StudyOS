import { describe, expect, it } from 'vitest'
import {
  MAX_CAPTURE_CHARS,
  buildCaptureDraft,
  cleanSelection,
  isQuickCaptureShortcut,
  type ShortcutLike,
} from '@/features/reader/lib/quickCapture'

const key = (over: Partial<ShortcutLike>): ShortcutLike => ({
  altKey: false,
  ctrlKey: false,
  metaKey: false,
  shiftKey: false,
  key: 'n',
  code: 'KeyN',
  ...over,
})

describe('isQuickCaptureShortcut', () => {
  it('nhận Alt+N', () => expect(isQuickCaptureShortcut(key({ altKey: true }))).toBe(true))
  it('nhận Alt+N khi bố cục phím làm key thành ký tự lạ (dựa vào code)', () =>
    expect(isQuickCaptureShortcut(key({ altKey: true, key: 'Dead' }))).toBe(true))
  it('bỏ qua N thường, Ctrl+Alt+N, Alt+Shift+N, Alt+M', () => {
    expect(isQuickCaptureShortcut(key({}))).toBe(false)
    expect(isQuickCaptureShortcut(key({ altKey: true, ctrlKey: true }))).toBe(false)
    expect(isQuickCaptureShortcut(key({ altKey: true, shiftKey: true }))).toBe(false)
    expect(isQuickCaptureShortcut(key({ altKey: true, key: 'm', code: 'KeyM' }))).toBe(false)
  })
})

describe('cleanSelection', () => {
  it('gộp khoảng trắng / xuống dòng từ text layer PDF', () =>
    expect(cleanSelection('  Subnet   mask\n /26 \t= 255.255.255.192\n')).toBe('Subnet mask /26 = 255.255.255.192'))
  it('nối chữ bị gạch nối cắt ở cuối dòng (cả tiếng Việt)', () => {
    expect(cleanSelection('algo-\nrithm Dijk-\n  stra')).toBe('algorithm Dijkstra')
    expect(cleanSelection('định tuy-\nến')).toBe('định tuyến')
  })
  it('giữ gạch nối thật trên cùng dòng và trước chữ hoa', () => {
    expect(cleanSelection('client-server')).toBe('client-server')
    expect(cleanSelection('TCP-\nIP')).toBe('TCP- IP')
  })
  it('cắt đoạn quá dài kèm dấu …', () => {
    const out = cleanSelection('a'.repeat(MAX_CAPTURE_CHARS + 50))
    expect(out).toHaveLength(MAX_CAPTURE_CHARS)
    expect(out.endsWith('…')).toBe(true)
  })
})

describe('buildCaptureDraft', () => {
  it('không bôi đen -> thẻ trống để tự viết', () => expect(buildCaptureDraft('  \n ')).toEqual({ frontMd: '', backMd: '' }))
  it('thuật ngữ ngắn -> mặt trước', () => expect(buildCaptureDraft('VLSM')).toEqual({ frontMd: 'VLSM', backMd: '' }))
  it('đoạn dài -> trích dẫn ở mặt sau, mặt trước để người học tự đặt câu hỏi', () => {
    const text = 'Dijkstra tìm đường đi ngắn nhất từ một đỉnh nguồn với trọng số không âm, độ phức tạp O((V+E) log V)'
    expect(buildCaptureDraft(text)).toEqual({ frontMd: '', backMd: `> ${text}` })
  })
})
