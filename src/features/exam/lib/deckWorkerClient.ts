/** Gọi deck.worker.ts dạng Promise. Worker tạo lười và dùng lại cho các lần nhập sau. */
import type { Subject } from '@/types/domain'
import type { DeckParseResult } from './portableDeck'

let worker: Worker | null = null
let seq = 0
const pending = new Map<number, (r: DeckParseResult) => void>()

function getWorker(): Worker {
  if (worker) return worker
  worker = new Worker(new URL('../deck.worker.ts', import.meta.url), { type: 'module' })
  worker.onmessage = (e: MessageEvent<{ id: number; result: DeckParseResult }>) => {
    pending.get(e.data.id)?.(e.data.result)
    pending.delete(e.data.id)
  }
  worker.onerror = () => {
    for (const resolve of pending.values()) resolve({ ok: false, errors: ['Worker gặp lỗi khi đọc file.'] })
    pending.clear()
    worker?.terminate()
    worker = null
  }
  return worker
}

export function parseDeckInWorker(text: string, subjects: Pick<Subject, 'id' | 'code'>[]): Promise<DeckParseResult> {
  const id = ++seq
  return new Promise((resolve) => {
    pending.set(id, resolve)
    getWorker().postMessage({ id, text, subjects: subjects.map((s) => ({ id: s.id, code: s.code })) })
  })
}
