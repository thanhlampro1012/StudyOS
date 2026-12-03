/** Hook TanStack Query cho Kho lỗi sai (qua Repository -> Guest & Cloud). */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRepository } from '@/app/RepositoryProvider'
import type { Mistake, MistakePatch, NewMistake } from '@/types/domain'
import { mistakeToCard } from './lib/mistakes'

export function useMistakes() {
  const repo = useRepository()
  return useQuery({ queryKey: [repo.mode, 'mistakes'], queryFn: () => repo.mistakes.list() })
}

export function useMistakeActions() {
  const repo = useRepository()
  const queryClient = useQueryClient()
  const key = [repo.mode, 'mistakes']
  const refresh = () => queryClient.invalidateQueries({ queryKey: key })

  return {
    create: useMutation({ mutationFn: (input: NewMistake) => repo.mistakes.create(input), onSuccess: refresh }),
    update: useMutation({
      mutationFn: ({ id, patch }: { id: string; patch: MistakePatch }) => repo.mistakes.update(id, patch),
      // Lạc quan: bấm "Đã khắc phục" thấy ngay, lỗi thì hoàn tác
      onMutate: async ({ id, patch }) => {
        await queryClient.cancelQueries({ queryKey: key })
        const previous = queryClient.getQueryData<Mistake[]>(key)
        queryClient.setQueryData<Mistake[]>(key, (list) => list?.map((m) => (m.id === id ? ({ ...m, ...patch } as Mistake) : m)))
        return { previous }
      },
      onError: (_e, _v, ctx) => queryClient.setQueryData(key, ctx?.previous),
      onSettled: refresh,
    }),
    remove: useMutation({ mutationFn: (id: string) => repo.mistakes.remove(id), onSuccess: refresh }),
    /** Đưa lỗi vào lịch ôn SM-2. */
    toCard: useMutation({
      mutationFn: (m: Mistake) => repo.cards.create(mistakeToCard(m)),
      onSuccess: () => queryClient.invalidateQueries({ queryKey: [repo.mode, 'cards'] }),
    }),
  }
}
