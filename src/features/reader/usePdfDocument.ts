/**
 * Mở PDF bằng pdf.js. Việc parse PDF chạy trên Web Worker riêng của pdf.js
 * (pdf.worker.min.mjs) -> trang 300 trang cũng không làm giật UI hay rè âm thanh Focus Dock.
 */
import { useEffect, useState } from 'react'
import { GlobalWorkerOptions, getDocument, type PDFDocumentProxy } from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

GlobalWorkerOptions.workerSrc = workerUrl

type PdfState =
  | { status: 'loading' }
  | { status: 'ready'; pdf: PDFDocumentProxy }
  | { status: 'error'; message: string }

export function usePdfDocument(data: ArrayBuffer | null): PdfState {
  const [state, setState] = useState<PdfState>({ status: 'loading' })

  useEffect(() => {
    if (!data) return
    setState({ status: 'loading' })
    // pdf.js chuyển (transfer) buffer sang worker -> buffer gốc bị "detach"; truyền bản sao
    const task = getDocument({ data: new Uint8Array(data.slice(0)) })
    let cancelled = false
    task.promise.then(
      (pdf) => !cancelled && setState({ status: 'ready', pdf }),
      (error: unknown) =>
        !cancelled &&
        setState({ status: 'error', message: error instanceof Error ? error.message : 'Không mở được PDF' }),
    )
    return () => {
      cancelled = true
      void task.destroy() // giải phóng worker + bộ nhớ khi đổi tài liệu
    }
  }, [data])

  return data ? state : { status: 'loading' }
}
