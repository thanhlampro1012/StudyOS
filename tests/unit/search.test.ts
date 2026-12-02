import { describe, expect, it } from 'vitest'
import { matchScore, normalizeVi, parseQuickCommand, rankItems } from '@/lib/search'

describe('normalizeVi', () => {
  it('bỏ dấu tiếng Việt, đ -> d, chữ thường, gộp khoảng trắng', () => {
    expect(normalizeVi('  Mạng   Máy Tính ')).toBe('mang may tinh')
    expect(normalizeVi('Đường đi ngắn nhất')).toBe('duong di ngan nhat')
    expect(normalizeVi('Xác suất & Thống kê')).toBe('xac suat & thong ke')
  })
})

describe('matchScore', () => {
  it('gõ không dấu vẫn khớp', () => {
    expect(matchScore('mang may tinh', 'Mạng máy tính')).toBe(100)
    expect(matchScore('may tinh', 'Mạng máy tính')).toBeGreaterThan(0)
  })

  it('khớp theo đầu từ, thứ tự từ bất kỳ', () => {
    expect(matchScore('tinh mang', 'Mạng máy tính')).toBeGreaterThan(0)
    expect(matchScore('giai thuat', 'Cấu trúc dữ liệu & Giải thuật')).toBeGreaterThan(0)
  })

  it('chữ viết tắt các chữ cái đầu', () => {
    expect(matchScore('mmt', 'Mạng máy tính')).toBeGreaterThan(0)
    expect(matchScore('ctdl', 'Cấu trúc dữ liệu & Giải thuật')).toBeGreaterThan(0)
  })

  it('không khớp khi có từ không xuất hiện', () => {
    expect(matchScore('mang xa hoi', 'Mạng máy tính')).toBe(0)
    expect(matchScore('x', 'Mạng máy tính')).toBe(0)
  })

  it('khớp chính xác > tiền tố > rời rạc', () => {
    const exact = matchScore('ospf', 'OSPF')
    const prefix = matchScore('ospf', 'OSPF trong mạng')
    const middle = matchScore('ospf', 'Định tuyến OSPF')
    expect(exact).toBeGreaterThan(prefix)
    expect(prefix).toBeGreaterThan(middle)
  })
})

describe('rankItems', () => {
  const items = ['Định tuyến OSPF', 'Mạng máy tính', 'Xác suất', 'Mạng nơ-ron']
  it('lọc và xếp hạng, query rỗng giữ nguyên danh sách', () => {
    expect(rankItems(items, 'mang', (s) => [s])).toEqual(['Mạng máy tính', 'Mạng nơ-ron'])
    expect(rankItems(items, '  ', (s) => [s])).toBe(items)
  })
})

describe('parseQuickCommand', () => {
  it.each([
    ['pomodoro 50p', { type: 'pomodoro', minutes: 50 }],
    ['bắt đầu 45 phút', { type: 'pomodoro', minutes: 45 }],
    ['pomo 90', { type: 'pomodoro', minutes: 90 }],
    ['25p', { type: 'pomodoro', minutes: 25 }],
    ['học 30 phút', { type: 'pomodoro', minutes: 30 }],
    ['flowtime', { type: 'flowtime' }],
  ])('"%s"', (input, expected) => {
    expect(parseQuickCommand(input)).toEqual(expected)
  })

  it.each(['mang may tinh', '50', 'pomodoro 0', 'pomodoro 999p', 'chuong 4'])('"%s" -> null', (input) => {
    expect(parseQuickCommand(input)).toBeNull()
  })
})
