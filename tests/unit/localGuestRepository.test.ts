import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import rawSeed from '@contracts/demo_seed_data.json'
import { StudyOSGuestDb } from '@/lib/dexieDb'
import { LocalGuestRepository } from '@/repositories/LocalGuestRepository'
import { EntityNotFoundError } from '@/repositories/IRepository'
import { parseDemoSeed, type DemoSeed } from '@/types/seed'

let db: StudyOSGuestDb
let dbCounter = 0

function makeRepo(seed: DemoSeed = parseDemoSeed(rawSeed)) {
  const loadSeed = vi.fn(async () => seed)
  let n = 0
  const repo = new LocalGuestRepository({ db, loadSeed, generateId: () => `new_${++n}` })
  return { repo, loadSeed }
}

beforeEach(() => {
  db = new StudyOSGuestDb(`test-guest-${++dbCounter}`) // DB riêng cho mỗi test -> không rò dữ liệu
})

afterEach(async () => {
  await db.delete()
})

describe('LocalGuestRepository', () => {
  it('tự nạp dữ liệu demo ở lần truy cập đầu và trả về 4 môn sắp theo ngày thi', async () => {
    const { repo } = makeRepo()
    const subjects = await repo.subjects.list()
    expect(subjects.map((s) => s.id)).toEqual(['sub_net', 'sub_dsa', 'sub_calc', 'sub_eng'])
  })

  it('seed idempotent: gọi đồng thời nhiều lần vẫn chỉ seed một lần, không trùng dữ liệu', async () => {
    const { repo, loadSeed } = makeRepo()
    await Promise.all([repo.subjects.list(), repo.notes.list(), repo.profile.get()])
    expect(loadSeed).toHaveBeenCalledTimes(1)
    expect(await db.subjects.count()).toBe(4)

    // Repo mới trên cùng DB (giống mở lại app) không ghi đè dữ liệu người dùng
    const { repo: reopened } = makeRepo()
    await repo.subjects.update('sub_dsa', { completedChapters: 9 })
    expect((await reopened.subjects.getById('sub_dsa'))?.completedChapters).toBe(9)
  })

  it('nạp lại khi file seed đổi version', async () => {
    const seed = parseDemoSeed(rawSeed)
    await makeRepo(seed).repo.subjects.update('sub_dsa', { xp: 1 })
    const { repo } = makeRepo({ ...seed, version: '9.9.9' })
    expect((await repo.subjects.getById('sub_dsa'))?.xp).toBe(1850)
  })

  it('tạo môn mới với id/xp mặc định và validate input', async () => {
    const { repo } = makeRepo()
    const created = await repo.subjects.create({
      code: 'CS300',
      name: 'Hệ điều hành',
      colorHex: '#EF4444',
      examDate: '2027-01-02',
      targetChapters: 9,
    })
    expect(created).toMatchObject({ id: 'new_1', xp: 0, completedChapters: 0, isArchived: false })
    expect((await repo.subjects.list())[0]?.id).toBe('new_1')

    await expect(
      repo.subjects.create({ code: null, name: '', colorHex: '#000000', examDate: null, targetChapters: 1 }),
    ).rejects.toThrow()
  })

  it('ẩn môn đã lưu trữ khỏi danh sách và báo NotFound khi sửa môn không tồn tại', async () => {
    const { repo } = makeRepo()
    await repo.subjects.update('sub_eng', { isArchived: true })
    expect((await repo.subjects.list()).map((s) => s.id)).not.toContain('sub_eng')
    // Lỗi ném trong transaction Dexie phải giữ nguyên class (xem ghi chú ở EntityNotFoundError)
    await expect(repo.subjects.update('khong_co', { xp: 1 })).rejects.toBeInstanceOf(EntityNotFoundError)
  })

  it('lọc ghi chú và lỗi sai theo môn', async () => {
    const { repo } = makeRepo()
    expect((await repo.notes.list({ subjectId: 'sub_net' })).map((n) => n.id)).toEqual(['note_ospf'])
    expect(await repo.mistakes.list({ subjectId: 'sub_calc' })).toEqual([])
    expect(await repo.algoProblems.list()).toHaveLength(2)
  })

  it('reset() xóa thay đổi của khách và khôi phục dữ liệu gốc', async () => {
    const { repo } = makeRepo()
    await repo.subjects.create({ code: null, name: 'Môn tạm', colorHex: '#123456', examDate: null, targetChapters: 3 })
    await repo.reset()
    expect(await db.subjects.count()).toBe(4)
    expect((await repo.profile.get())?.displayName).toBe('Demo Learner')
  })
})
