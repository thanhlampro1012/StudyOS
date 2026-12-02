import { CalendarClock, Sparkles } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { Subject } from '@/types/domain'
import {
  chapterProgressPct,
  examCountdownLabel,
  examUrgency,
  type ExamUrgency,
} from './lib/examCountdown'

const urgencyStyle: Record<ExamUrgency, string> = {
  none: 'text-muted-foreground',
  calm: 'text-muted-foreground',
  soon: 'text-amber-300',
  critical: 'text-orange-400 font-semibold',
  today: 'text-red-400 font-semibold',
  past: 'text-muted-foreground line-through',
}

export function SubjectCard({ subject, now }: { subject: Subject; now: Date }) {
  const progress = chapterProgressPct(subject.completedChapters, subject.targetChapters)
  const urgency = examUrgency(subject.examDate, now)

  return (
    <article className="group relative overflow-hidden rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40">
      <span
        aria-hidden
        className="absolute inset-y-0 left-0 w-1"
        style={{ backgroundColor: subject.colorHex }}
      />
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {subject.code && (
            <p className="font-mono text-xs tracking-wide text-muted-foreground">{subject.code}</p>
          )}
          <h3 className="mt-0.5 truncate text-base font-semibold text-card-foreground">
            {subject.name}
          </h3>
        </div>
        <span className="flex shrink-0 items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">
          <Sparkles className="size-3" aria-hidden />
          {subject.xp.toLocaleString('vi-VN')} XP
        </span>
      </header>

      <div className="mt-5">
        <div className="mb-1.5 flex justify-between text-xs text-muted-foreground">
          <span>
            Chương {subject.completedChapters}/{subject.targetChapters}
          </span>
          <span>{progress}%</span>
        </div>
        <div
          className="h-1.5 overflow-hidden rounded-full bg-secondary"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Tiến độ ${subject.name}`}
        >
          <div
            className="h-full rounded-full transition-[width]"
            style={{ width: `${progress}%`, backgroundColor: subject.colorHex }}
          />
        </div>
      </div>

      <p className={cn('mt-4 flex items-center gap-1.5 text-sm', urgencyStyle[urgency])}>
        <CalendarClock className="size-4" aria-hidden />
        {examCountdownLabel(subject.examDate, now)}
        {subject.examDate && (
          <span className="text-xs font-normal text-muted-foreground no-underline">
            · {new Date(`${subject.examDate}T00:00:00`).toLocaleDateString('vi-VN')}
          </span>
        )}
      </p>
    </article>
  )
}
