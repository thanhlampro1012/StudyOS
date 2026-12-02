import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRepository } from '@/app/RepositoryProvider'
import type { NewFocusSession } from '@/types/domain'

export function useRecentFocusSessions(limit = 10) {
  const repo = useRepository()
  return useQuery({
    queryKey: [repo.mode, 'focusSessions', limit],
    queryFn: () => repo.focusSessions.listRecent(limit),
  })
}

export function useCreateFocusSession() {
  const repo = useRepository()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: NewFocusSession) => repo.focusSessions.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [repo.mode, 'focusSessions'] }),
  })
}
