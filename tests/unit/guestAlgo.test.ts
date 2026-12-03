import { afterEach, describe, expect, it } from 'vitest'
import Dexie from 'dexie'
import rawSeed from '@contracts/demo_seed_data.json'
import rawDeck from '@contracts/sample_deck_networks.json'
import { mergeStatus, mergeSyncFields } from '@/lib/algo/mergeSync'
import { StudyOSGuestDb } from '@/lib/dexieDb'
import { EntityNotFoundError } from '@/repositories/IRepository'
import { LocalGuestRepository } from '@/repositories/LocalGuestRepository'
import { buildDemoSeed } from '@/repositories/guest/demoSeed'
import { AlgoProblemSchema, type AlgoProblem } from '@/types/domain'
import type { DemoSeed } from '@/types/seed'

const dbs: Dexie[] = []
let counter = 0
afterEach(async () => {
  await Promise.all(dbs.splice(0).map((db) => db.delete()))
})

const fullSeed = () => buildDemoSeed(rawSeed, rawDeck)

function setup(loadSeed: () => Promise<DemoSeed> = async () => fullSeed(), name = `algo-test-${++counter}`) {
  const db = new StudyOSGuestDb(name)
  dbs.push(db)
  let t = Date.UTC(2027, 0, 1, 8)
  let n = 0
  const repo = new LocalGuestRepository({ db, loadSeed, generateId: () => `id_${++n}`, now: () => new Date((t += 60_000)) })
  return { db, repo }
}

const problem = (over: Partial<AlgoProblem> = {}): AlgoProblem =>
  AlgoProblemSchema.parse({
    id: 'p1', platform: 'codeforces', externalId: 'CF-1A', title: 'Theatre Square', url: null, rating: 1000, status: 'attempted',
    tags: ['math'], timeComplexity: 'O(1)', spaceComplexity: null, snippetCode: 'code của tôi', notesMd: 'ghi chú', wrongAttempts: 1,
    solvedAt: null, createdAt: '2027-01-01T00:00:00.000Z', ...over,
  })

describe('mergeSync', () => {
  it('trạng thái không bao giờ bị hạ cấp; "cần ôn lại" người học đặt được giữ khi AC lại', () => {
    expect(mergeStatus('solved', 'attempted')).toBe('solved')
    expect(mergeStatus('todo', 'attempted')).toBe('attempted')
    expect(mergeStatus('needs_review', 'solved')).toBe('needs_review')
    expect(mergeStatus('attempted', 'needs_review')).toBe('needs_review')
  })

  it('gộp tag, giữ số lần sai lớn nhất và ngày AC sớm nhất', () => {
    const merged = mergeSyncFields(problem({ solvedAt: '2027-01-05T00:00:00.000Z', wrongAttempts: 3 }), {
      title: 'Theatre Square', tags: ['math', 'implementation'], status: 'solved', wrongAttempts: 1, solvedAt: '2027-01-02T00:00:00.000Z',
    })
    expect(merged).toMatchObject({ tags: ['math', 'implementation'], wrongAttempts: 3, solvedAt: '2027-01-02T00:00:00.000Z', status: 'solved' })
  })
})

describe('Guest algo repository', () => {
  it('Demo có 7 bài, mới thêm gần nhất trước, có snippet mẫu', async () => {
    const { repo } = setup()
    const list = await repo.algoProblems.list()
    expect(list).toHaveLength(7)
    expect(list[0]?.id).toBe('algo_07')
    expect(list.find((p) => p.id === 'algo_01')?.snippetCode).toContain('priority_queue')
  })

  it('tạo / sửa (patch một trường không xóa snippet) / xóa', async () => {
    const { repo } = setup()
    const created = await repo.algoProblems.create({ title: '  Two Sum ', platform: 'leetcode', url: '', snippetCode: 'int main(){}' })
    expect(created).toMatchObject({ title: 'Two Sum', url: null, status: 'todo', wrongAttempts: 0 })

    const updated = await repo.algoProblems.update(created.id, { status: 'solved' })
    expect(updated).toMatchObject({ status: 'solved', snippetCode: 'int main(){}', platform: 'leetcode' })

    await repo.algoProblems.remove(created.id)
    expect((await repo.algoProblems.list()).some((p) => p.id === created.id)).toBe(false)
    await expect(repo.algoProblems.update('khong_co', { title: 'x' })).rejects.toBeInstanceOf(EntityNotFoundError)
  })

  it('upsertMany: bài mới được thêm, bài cũ được gộp mà KHÔNG mất snippet/ghi chú', async () => {
    const { repo } = setup()
    const result = await repo.algoProblems.upsertMany([
      // CF-1899C đã có trong demo ("cần ôn lại", có snippet)
      { platform: 'codeforces', externalId: 'CF-1899C', title: 'Yarik and Array', status: 'solved', tags: ['math'], wrongAttempts: 1 },
      { platform: 'codeforces', externalId: 'CF-1A', title: 'Theatre Square', status: 'solved', rating: 1000 },
    ])
    expect(result).toEqual({ added: 1, updated: 1 })

    const list = await repo.algoProblems.list()
    const yarik = list.find((p) => p.externalId === 'CF-1899C')
    expect(yarik).toMatchObject({ status: 'needs_review', wrongAttempts: 3 })
    expect(yarik?.snippetCode).toContain('sameParity')
    expect(yarik?.tags).toEqual(expect.arrayContaining(['dp', 'greedy', 'math']))
    expect(list.filter((p) => p.externalId === 'CF-1A')).toHaveLength(1)
  })

  it('upsertMany chạy lại nhiều lần không tạo bản trùng', async () => {
    const { repo } = setup()
    const batch = [{ platform: 'codeforces' as const, externalId: 'CF-2B', title: 'The least round way', status: 'attempted' as const }]
    await repo.algoProblems.upsertMany(batch)
    expect(await repo.algoProblems.upsertMany(batch)).toEqual({ added: 0, updated: 1 })
    expect((await repo.algoProblems.list()).filter((p) => p.externalId === 'CF-2B')).toHaveLength(1)
  })
})

describe('Seed bổ sung algo-v1 (máy đã dùng Demo từ bản cũ)', () => {
  it('thêm bài demo còn thiếu, không ghi đè bài người dùng đã sửa', async () => {
    const full = fullSeed()
    const name = `algo-additive-${++counter}`
    const old = setup(async () => ({ ...full, algoProblems: full.algoProblems.slice(0, 2) }), name)
    await old.repo.algoProblems.update('algo_01', { notesMd: 'ghi chú riêng của tôi' })
    await old.db.meta.delete('seedAddition:algo-v1') // giả lập máy cài bản cũ
    old.db.close()

    const db = new StudyOSGuestDb(name)
    dbs.push(db)
    const repo = new LocalGuestRepository({ db, loadSeed: async () => full })
    const list = await repo.algoProblems.list()
    expect(list).toHaveLength(7)
    expect(list.find((p) => p.id === 'algo_01')?.notesMd).toBe('ghi chú riêng của tôi')
  })
})
