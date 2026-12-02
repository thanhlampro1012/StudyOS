import { Flame, Snowflake } from 'lucide-react'
import { SubjectCard } from './SubjectCard'
import { useProfile, useSubjects } from './useSubjects'

export function SubjectsPage() {
  const subjects = useSubjects()
  const profile = useProfile()
  const now = new Date()

  return (
    <section className="mx-auto max-w-5xl">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">
            Chào {profile.data?.displayName ?? 'bạn'} 👋
          </p>
          <h1 className="text-2xl font-semibold tracking-tight">Môn học học kỳ này</h1>
        </div>
        {profile.data && (
          <div className="flex gap-3 text-sm">
            <span className="flex items-center gap-1.5 rounded-lg bg-card px-3 py-1.5">
              <Flame className="size-4 text-orange-400" aria-hidden />
              {profile.data.streakCount} ngày liên tiếp
            </span>
            <span className="flex items-center gap-1.5 rounded-lg bg-card px-3 py-1.5">
              <Snowflake className="size-4 text-sky-300" aria-hidden />
              {profile.data.streakFreezes} lượt đóng băng
            </span>
          </div>
        )}
      </header>

      {subjects.isPending && (
        <div className="grid gap-4 sm:grid-cols-2" aria-busy>
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="h-40 animate-pulse rounded-xl bg-card" />
          ))}
        </div>
      )}

      {subjects.isError && (
        <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm">
          Không tải được môn học: {subjects.error.message}
        </p>
      )}

      {subjects.isSuccess && subjects.data.length === 0 && (
        <p className="rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">
          Chưa có môn học nào. Tính năng thêm môn sẽ có ở Chặng 2.
        </p>
      )}

      {subjects.isSuccess && subjects.data.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          {subjects.data.map((subject) => (
            <SubjectCard key={subject.id} subject={subject} now={now} />
          ))}
        </div>
      )}
    </section>
  )
}
