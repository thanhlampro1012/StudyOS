/** Hook TanStack Query cho thẻ SM-2 (qua Repository -> chạy được cả Guest lẫn Cloud). */
import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRepository } from '@/app/RepositoryProvider'
import type { NewReviewCard } from '@/types/cards'
import { buildCaptureDraft, isQuickCaptureShortcut, type CaptureDraft } from './lib/quickCapture'

export function useDocumentCards(docId: string) {
  const repo = useRepository()
  return useQuery({
    queryKey: [repo.mode, 'cards', 'doc', docId],
    queryFn: () => repo.cards.list({ sourceRefId: docId }),
  })
}

export function useCreateCard() {
  const repo = useRepository()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: NewReviewCard) => repo.cards.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [repo.mode, 'cards'] }),
  })
}

/** Chữ đang bôi đen, CHỈ khi nằm trong text layer của PDF (không lấy chữ bôi trong ô ghi chú). */
function pdfSelectionText(): string {
  const selection = window.getSelection()
  const anchor = selection?.anchorNode
  const el = anchor instanceof Element ? anchor : anchor?.parentElement
  return selection && el?.closest('.textLayer') ? selection.toString() : ''
}

/** Lắng nghe Alt+N toàn cửa sổ khi đang mở một tài liệu; trả về bản nháp khi người dùng bấm. */
export function useQuickCaptureShortcut(enabled: boolean) {
  const [draft, setDraft] = useState<CaptureDraft | null>(null)

  useEffect(() => {
    if (!enabled) return
    const onKey = (e: KeyboardEvent) => {
      if (!isQuickCaptureShortcut(e)) return
      e.preventDefault()
      setDraft(buildCaptureDraft(pdfSelectionText()))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [enabled])

  return {
    draft,
    open: () => setDraft(buildCaptureDraft(pdfSelectionText())),
    close: () => setDraft(null),
  }
}
