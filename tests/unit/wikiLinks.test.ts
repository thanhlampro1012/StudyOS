import { describe, expect, it } from 'vitest'
import { extractWikiLinks } from '@/lib/wikiLinks'

describe('extractWikiLinks', () => {
  it('lấy các liên kết theo thứ tự xuất hiện, bỏ trùng (không phân biệt hoa thường)', () => {
    const md = 'Xem [[Dijkstra]] và [[OSPF]], nhắc lại [[dijkstra]].'
    expect(extractWikiLinks(md)).toEqual(['Dijkstra', 'OSPF'])
  })

  it('hỗ trợ bí danh [[Tên|hiển thị]] và cắt khoảng trắng', () => {
    expect(extractWikiLinks('[[  Mạng máy tính | MMT ]]')).toEqual(['Mạng máy tính'])
  })

  it('bỏ qua liên kết trong code block và inline code', () => {
    const md = 'Thật: [[A]]\n```md\n[[B]]\n```\nVí dụ cú pháp `[[C]]` và ~~~\n[[D]]\n~~~'
    expect(extractWikiLinks(md)).toEqual(['A'])
  })

  it('bỏ qua cú pháp hỏng hoặc rỗng', () => {
    expect(extractWikiLinks('[[]] [[ ]] [[a\nb]] [single] [[x]')).toEqual([])
  })

  it('khớp dữ liệu demo', () => {
    expect(extractWikiLinks('Liên kết liên quan: [[Định tuyến OSPF trong Mạng máy tính]]')).toEqual([
      'Định tuyến OSPF trong Mạng máy tính',
    ])
  })
})
