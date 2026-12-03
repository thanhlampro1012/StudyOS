/** Hook dữ liệu cho màn hình ôn thẻ SM-2 (qua Repository -> Guest & Cloud). */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRepository } from '@/app/RepositoryProvider'
import type { ReviewCard } from '@/types/cards'

/** Tối đa số thẻ một buổi — buổi ôn quá dài làm giảm chất lượng ghi nhớ. */
export const SESSION_LIMIT = 50

/** Số thẻ đến hạn (badge ở sidebar). Tự làm mới mỗi phút vì thẻ "đến hạn" theo thời gian. */
export function useDueCount() {
  const repo = useRepository()
  return useQuery({
    queryKey: [repo.mode, 'cards', 'due-count'],
    queryFn: () => repo.cards.countDue(new Date()),
    refetchInterval: 60_000,
  })
}

/**
 * Danh sách thẻ cho MỘT buổi ôn: chụp một lần lúc mở (staleTime vô hạn) để hàng đợi không
 * bị xáo trộn giữa chừng khi cache được làm mới.
 */
export function useDueCards(subjectId: string | null, sessionKey: number) {
  const repo = useRepository()
  return useQuery({
    queryKey: [repo.mode, 'cards', 'due-session', subjectId ?? 'all', sessionKey],
    queryFn: () => repo.cards.listDue({ at: new Date(), limit: SESSION_LIMIT, subjectId: subjectId ?? undefined }),
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: 0,
  })
}

export function useSaveReview() {
  const repo = useRepository()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (card: ReviewCard) =>
      repo.cards.saveReview(card.id, {
        easeFactor: card.easeFactor,
        intervalDays: card.intervalDays,
        repetitions: card.repetitions,
        nextReviewAt: card.nextReviewAt,
        lastReviewedAt: card.lastReviewedAt ?? new Date().toISOString(),
      }),
    retry: 2,
    // Chỉ làm mới badge + danh sách thẻ theo tài liệu, KHÔNG đụng hàng đợi đang ôn
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: [repo.mode, 'cards'],
        predicate: (q) => q.queryKey[2] !== 'due-session',
      }),
  })
}
