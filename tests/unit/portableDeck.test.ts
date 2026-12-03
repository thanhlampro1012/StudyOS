import { describe, expect, it } from 'vitest'
import sampleDeck from '@contracts/sample_deck_networks.json'
import { bankToDeck, deckFileName, parseDeckText } from '@/features/exam/lib/portableDeck'
import { ExamBankSchema } from '@/types/exam'

const subjects = [
  { id: 'sub_net', code: 'NET201' },
  { id: 'sub_dsa', code: 'CS201' },
]

describe('parseDeckText', () => {
  it('nhập được file mẫu contracts/sample_deck_networks.json, gắn môn theo mã', () => {
    const r = parseDeckText(JSON.stringify(sampleDeck), subjects)
    if (!r.ok) throw new Error(r.errors.join('\n'))
    expect(r.bank).toMatchObject({ subjectId: 'sub_net', sourceType: 'imported_deck', timeLimitMinutes: sampleDeck.timeLimitMinutes })
    expect(r.bank.questions.length).toBe(sampleDeck.items.length)
    expect(r.warnings).toEqual([])
  })

  it('mã môn chưa có -> vẫn nhập, kèm cảnh báo', () => {
    const r = parseDeckText(JSON.stringify(sampleDeck), [])
    expect(r.ok && r.bank.subjectId).toBeNull()
    expect(r.ok && r.warnings[0]).toContain('NET201')
  })

  it('flashcard -> câu tự luận tự chấm', () => {
    const deck = { ...sampleDeck, items: [{ id: 'f1', chapterTag: 'C', questionType: 'flashcard', promptMd: 'TCP là gì?', correctAnswer: 'Giao thức tin cậy' }] }
    const r = parseDeckText(JSON.stringify(deck), subjects)
    expect(r.ok && r.bank.questions[0]).toMatchObject({ questionType: 'essay', correctAnswer: 'Giao thức tin cậy', difficulty: 2 })
  })

  it.each([
    ['không phải JSON', '{oops', 'JSON'],
    ['sai schemaVersion', JSON.stringify({ ...sampleDeck, schemaVersion: '2.0' }), 'schemaVersion'],
    ['đáp án trỏ ra ngoài phương án', JSON.stringify({ ...sampleDeck, items: [{ ...sampleDeck.items[0], correctAnswer: 9 }] }), 'không tồn tại'],
    ['trùng id', JSON.stringify({ ...sampleDeck, items: [sampleDeck.items[0], sampleDeck.items[0]] }), 'trùng id'],
    ['single_choice thiếu phương án', JSON.stringify({ ...sampleDeck, items: [{ ...sampleDeck.items[0], options: [] }] }), 'Câu 1'],
  ])('báo lỗi rõ ràng: %s', (_name, text, expected) => {
    const r = parseDeckText(text, subjects)
    expect(r.ok).toBe(false)
    expect(!r.ok && r.errors.join(' | ')).toContain(expected)
  })

  it('chặn file quá lớn', () => {
    const r = parseDeckText('x'.repeat(5 * 1024 * 1024 + 1), subjects)
    expect(!r.ok && r.errors[0]).toContain('quá lớn')
  })
})

describe('bankToDeck (xuất) <-> parseDeckText (nhập): khứ hồi không mất dữ liệu', () => {
  it('round-trip', () => {
    const first = parseDeckText(JSON.stringify(sampleDeck), subjects)
    if (!first.ok) throw new Error('parse failed')
    const bank = ExamBankSchema.parse({ ...first.bank, id: 'b1', createdAt: '2027-01-01T00:00:00.000Z' })
    const again = parseDeckText(JSON.stringify(bankToDeck(bank, 'NET201')), subjects)
    if (!again.ok) throw new Error(again.errors.join('\n'))
    expect(again.bank.questions).toEqual(bank.questions)
    expect(again.bank.title).toBe(bank.title)
  })
  it('tên file an toàn, không dấu', () => {
    expect(deckFileName('Ôn tập Mạng máy tính — VLSM!')).toBe('on-tap-mang-may-tinh-vlsm.studyos-deck.json')
    expect(deckFileName('!!!')).toBe('deck.studyos-deck.json')
  })
})
