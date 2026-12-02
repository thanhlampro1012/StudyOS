/**
 * Split-Screen Study Reader: trái = PDF, phải = ghi chú Markdown/LaTeX/code của môn đó.
 * Tài liệu đang mở nằm trên URL (?doc=) -> F5 hay mở từ Ctrl+K đều về đúng chỗ.
 * Trang này được lazy-load: pdf.js (~1.6MB) chỉ tải khi người dùng mở Reader.
 */
import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { BookOpenText } from 'lucide-react'
import { DocumentBar } from './DocumentBar'
import { NotesPanel } from './NotesPanel'
import { PdfViewer } from './PdfViewer'
import { usePdfDocument } from './usePdfDocument'
import { useDocumentActions, useDocumentData, useLocalDocuments } from './useReaderData'
import type { LocalDocument } from './lib/localDocuments'

const SAVE_PAGE_DELAY_MS = 600

export default function ReaderPage() {
  const [params, setParams] = useSearchParams()
  const docs = useLocalDocuments()
  const docId = params.get('doc')
  const current = docs.data?.find((d) => d.id === docId) ?? null

  const select = (id: string | null) => setParams(id ? { doc: id } : {}, { replace: true })

  // Mở Reader lần đầu: tự mở tài liệu đọc gần nhất
  useEffect(() => {
    if (!docId && docs.data?.[0]) setParams({ doc: docs.data[0].id }, { replace: true })
  }, [docs.data, docId, setParams])

  return (
    <div className="flex h-full min-h-0 flex-col">
      <DocumentBar current={current} onSelect={select} />
      <div className="grid min-h-0 flex-1 grid-rows-[minmax(0,3fr)_minmax(0,2fr)] lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:grid-rows-1">
        <section className="min-h-0 border-b border-border lg:border-b-0 lg:border-r" aria-label="Tài liệu PDF">
          {current ? <PdfPane key={current.id} doc={current} /> : <EmptyPdf hasDocs={(docs.data?.length ?? 0) > 0} />}
        </section>
        <section className="min-h-0" aria-label="Ghi chú">
          <NotesPanel subjectId={current?.subjectId ?? null} />
        </section>
      </div>
    </div>
  )
}

function PdfPane({ doc }: { doc: LocalDocument }) {
  const data = useDocumentData(doc.id)
  const pdf = usePdfDocument(data.data ?? null)
  const { saveProgress } = useDocumentActions()
  const [page, setPage] = useState(doc.lastPage)
  const saveTimer = useRef<number | undefined>(undefined)

  const changePage = (next: number) => {
    setPage(next)
    if (pdf.status !== 'ready') return
    window.clearTimeout(saveTimer.current)
    const total = pdf.pdf.numPages
    saveTimer.current = window.setTimeout(() => void saveProgress(doc.id, next, total), SAVE_PAGE_DELAY_MS)
  }

  // Lần đầu mở: ghi tổng số trang (để hiện % tiến độ)
  useEffect(() => {
    if (pdf.status === 'ready' && doc.totalPages !== pdf.pdf.numPages) void saveProgress(doc.id, page, pdf.pdf.numPages)
  }, [pdf.status]) // chỉ chạy khi PDF vừa mở xong

  if (data.isError || pdf.status === 'error') {
    return <p className="p-6 text-sm text-destructive">Không mở được tài liệu: {pdf.status === 'error' ? pdf.message : 'lỗi đọc dữ liệu'}</p>
  }
  if (pdf.status !== 'ready') return <p className="p-6 text-sm text-muted-foreground">Đang mở {doc.name}…</p>
  return <PdfViewer pdf={pdf.pdf} page={Math.min(page, pdf.pdf.numPages)} onPageChange={changePage} />
}

function EmptyPdf({ hasDocs }: { hasDocs: boolean }) {
  return (
    <div className="grid h-full place-items-center p-6 text-center text-sm text-muted-foreground">
      <div className="max-w-sm">
        <BookOpenText className="mx-auto size-10 text-primary/70" aria-hidden />
        <p className="mt-3 font-medium text-foreground">{hasDocs ? 'Chọn một tài liệu ở thanh trên' : 'Chưa có tài liệu nào'}</p>
        <p className="mt-1">
          Bấm <strong>Thêm PDF</strong> để mở giáo trình, slide hay đề cương từ máy. File được lưu ngay trên máy này — mở lại
          không cần mạng và tự nhớ trang đang đọc. (Kết nối Google Drive sẽ có sau khi cấu hình Supabase.)
        </p>
      </div>
    </div>
  )
}
