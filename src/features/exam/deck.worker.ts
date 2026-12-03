/// <reference lib="webworker" />
/**
 * Web Worker: parse + validate Portable Deck ngoài Main Thread (file đề vài MB với hàng trăm câu
 * không làm đơ giao diện hay rè âm thanh Focus Dock). Logic nằm ở parseDeckText (đã có test).
 */
import { parseDeckText } from './lib/portableDeck'

interface DeckRequest {
  id: number
  text: string
  subjects: Array<{ id: string; code: string | null }>
}

declare const self: DedicatedWorkerGlobalScope

self.onmessage = (e: MessageEvent<DeckRequest>) => {
  const { id, text, subjects } = e.data
  try {
    self.postMessage({ id, result: parseDeckText(text, subjects) })
  } catch (error) {
    self.postMessage({ id, result: { ok: false, errors: [error instanceof Error ? error.message : 'Lỗi không xác định khi đọc file'] } })
  }
}
