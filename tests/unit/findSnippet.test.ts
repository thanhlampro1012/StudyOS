import { describe, expect, it } from 'vitest'
import { findSnippet } from '@/lib/search'

describe('findSnippet', () => {
  it('tìm không dấu, cắt đúng chỗ trên chuỗi gốc có dấu', () => {
    expect(findSnippet('dinh tuyen', 'OSPF là giao thức Định tuyến trạng thái liên kết', 10)).toBe('…giao thức Định tuyến trạng thá…') // [at-10, at+20)
  })

  it('văn bản ngắn: trả cả đoạn, không thêm …', () => {
    expect(findSnippet('vlsm', 'Chia mạng VLSM')).toBe('Chia mạng VLSM')
  })

  it('gộp xuống dòng / khoảng trắng thừa', () => {
    expect(findSnippet('dijkstra', '## Tóm tắt\n\n- **Dijkstra**:   đồ thị')).toBe('## Tóm tắt - **Dijkstra**: đồ thị')
  })

  it('emoji phía trước không làm lệch vị trí cắt', () => {
    expect(findSnippet('heap', '🎯🎯🎯 dùng heap nhị phân', 4)).toBe('…ùng heap nhị…') // đúng 4 ký tự trước 'heap' dù có 3 emoji
  })

  it('từ trong query không có trong văn bản vẫn tìm theo từ còn lại', () => {
    expect(findSnippet('zzz tcp', 'abc TCP def', 2)).toBe('…c TCP d…')
  })

  it('ưu tiên nguyên cụm, không bắt từ ngắn nằm giữa chữ khác', () => {
    const text = 'Giao thức định tuyến OSPF tìm đường đi ngắn nhất'
    expect(findSnippet('duong di ngan nhat', text, 5)).toBe('…tìm đường đi ngắn nhất') // trọn cụm, không bị cắt
    expect(findSnippet('nhat di', text, 3)).toBe('…ắn nhất') // không cụm -> từ dài nhất
  })

  it('không khớp hoặc query quá ngắn -> null', () => {
    expect(findSnippet('ospf', 'Dijkstra')).toBeNull()
    expect(findSnippet('a', 'abc')).toBeNull()
    expect(findSnippet('   ', 'abc')).toBeNull()
  })
})
