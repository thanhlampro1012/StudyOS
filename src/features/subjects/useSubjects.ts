/**
 * Server state của môn học qua TanStack Query. queryKey luôn bắt đầu bằng `repo.mode`
 * để cache Guest và Cloud tách biệt hoàn toàn.
 */
import { useQuery } from '@tanstack/react-query'
import { useRepository } from '@/app/RepositoryProvider'

export function useSubjects() {
  const repo = useRepository()
  return useQuery({
    queryKey: [repo.mode, 'subjects'],
    queryFn: () => repo.subjects.list(),
  })
}

export function useProfile() {
  const repo = useRepository()
  return useQuery({
    queryKey: [repo.mode, 'profile'],
    queryFn: () => repo.profile.get(),
  })
}
