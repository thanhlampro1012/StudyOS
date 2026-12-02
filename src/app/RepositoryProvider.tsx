/**
 * Cấp `IRepository` cho cây component theo chế độ hiện tại.
 * Hook dữ liệu (TanStack Query) lấy repo qua `useRepository()` và đưa `repo.mode` vào queryKey,
 * nên cache của Guest Mode và Cloud Mode không bao giờ lẫn vào nhau khi chuyển chế độ.
 */
import { createContext, use, useMemo, type ReactNode } from 'react'
import { createRepository, type DataMode, type IRepository } from '@/repositories'

const RepositoryContext = createContext<IRepository | null>(null)

export function RepositoryProvider({ mode, children }: { mode: DataMode; children: ReactNode }) {
  const repository = useMemo(() => createRepository(mode), [mode])
  return <RepositoryContext value={repository}>{children}</RepositoryContext>
}

export function useRepository(): IRepository {
  const repo = use(RepositoryContext)
  if (!repo) throw new Error('useRepository phải được dùng bên trong <RepositoryProvider>')
  return repo
}
