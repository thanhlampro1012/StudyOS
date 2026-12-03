/**
 * Kết quả NỘI DUNG trong Ctrl+K: ghi chú (tiêu đề + thân bài) và tài liệu PDF trên máy.
 * Chỉ tìm khi gõ >= 2 ký tự để danh sách lệnh không bị ngập khi chưa gõ gì.
 * Guest/Offline: tìm phía client (không dấu). Chặng 4: Cloud Mode chuyển sang RPC FTS PostgreSQL.
 */
import { useNavigate } from 'react-router'
import { FileText, NotebookPen } from 'lucide-react'
import { useLocalDocuments, useNotes } from '@/features/reader/useReaderData'
import { findSnippet, normalizeVi } from '@/lib/search'
import type { CommandItem } from './useCommands'

export const MIN_CONTENT_QUERY = 2

export function useContentCommands(query: string): CommandItem[] {
  const navigate = useNavigate()
  const notes = useNotes(null)
  const docs = useLocalDocuments()
  if (normalizeVi(query).length < MIN_CONTENT_QUERY) return []

  const items: CommandItem[] = []
  for (const n of notes.data ?? []) {
    const snippet = findSnippet(query, n.contentMd)
    items.push({
      id: `note-${n.id}`,
      group: 'Ghi chú',
      label: n.title,
      hint: snippet ?? undefined,
      // Thân bài chỉ đưa vào từ khóa khi thực sự chứa từ đang gõ -> tránh khớp viết tắt nhầm
      keywords: snippet ? [...n.tags, n.contentMd] : n.tags,
      icon: NotebookPen,
      run: () => void navigate(`/reader?note=${encodeURIComponent(n.id)}`),
    })
  }
  for (const d of docs.data ?? []) {
    items.push({
      id: `doc-${d.id}`,
      group: 'Tài liệu',
      label: d.name,
      hint: d.totalPages ? `Đang ở trang ${d.lastPage}/${d.totalPages}` : undefined,
      keywords: ['pdf'],
      icon: FileText,
      run: () => void navigate(`/reader?doc=${encodeURIComponent(d.id)}`),
    })
  }
  return items
}
