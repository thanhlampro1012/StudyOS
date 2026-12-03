/**
 * Root Layout. Route con render trong <Outlet/>; mọi thứ NGOÀI Outlet (sidebar, banner,
 * Focus Dock) không bị unmount khi chuyển trang. Hơn thế nữa, Focus Dock chỉ là phần hiển thị; state thật nằm trong focusStore + audioEngine (singleton)
 * nên âm thanh và đồng hồ không bao giờ bị ngắt, kể cả khi AppShell remount.
 */
import { NavLink, Outlet, useMatch } from 'react-router'
import {
  BarChart3,
  BookOpenText,
  Code2,
  Headphones,
  Layers,
  LayoutDashboard,
  Swords,
  TriangleAlert,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/cn'
import { CommandPalette } from '@/features/command-palette/CommandPalette'
import { ModeBanner } from '@/features/demo-tour/ModeBanner'
import { FocusDock } from '@/features/focus-studio/FocusDock'
import { useFocusStore } from '@/features/focus-studio/focusStore'
import { MicroLogDialog } from '@/features/focus-studio/MicroLogDialog'
import { useDueCount } from '@/features/review/useReview'

interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  /** Chặng sẽ ra mắt — hiển thị mờ cho tới khi làm xong. */
  comingIn?: number
  /** Hiện số đếm (vd. thẻ đến hạn) bên phải. */
  badge?: 'due-cards'
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Môn học', icon: LayoutDashboard },
  { to: '/focus', label: 'Focus Studio', icon: Headphones },
  { to: '/reader', label: 'Split Reader', icon: BookOpenText },
  { to: '/review', label: 'Ôn thẻ', icon: Layers, badge: 'due-cards' },
  { to: '/exam', label: 'Thi thử', icon: Swords, comingIn: 3 },
  { to: '/mistakes', label: 'Kho lỗi sai', icon: TriangleAlert, comingIn: 3 },
  { to: '/algo', label: 'Thuật toán', icon: Code2, comingIn: 3 },
  { to: '/analytics', label: 'Thống kê', icon: BarChart3, comingIn: 5 },
]

export function AppShell() {
  const zenMode = useFocusStore((s) => s.zenMode)
  const fullBleed = useMatch('/reader') !== null // Reader chiếm trọn vùng nội dung, tự cuộn từng cột
  return (
    <div className="flex h-dvh flex-col bg-background text-foreground">
      {!zenMode && <ModeBanner />}
      <div className="flex min-h-0 flex-1">
        <nav
          aria-label="Điều hướng chính"
          className={cn('hidden w-56 shrink-0 border-r border-border p-3', !zenMode && 'md:block')}
        >
          <p className="mb-4 flex items-center gap-2 px-2 font-semibold">
            <img src="/favicon.svg" alt="" className="size-6" /> StudyOS
          </p>
          <ul className="space-y-0.5">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <SidebarLink item={item} />
              </li>
            ))}
          </ul>
        </nav>
        <main className={cn('min-w-0 flex-1', fullBleed ? 'overflow-hidden' : 'overflow-y-auto p-6')}>
          <Outlet />
        </main>
      </div>
      <FocusDock />
      <MicroLogDialog />
      <CommandPalette />
    </div>
  )
}

function SidebarLink({ item }: { item: NavItem }) {
  const Icon = item.icon
  if (item.comingIn !== undefined) {
    return (
      <span
        className="flex cursor-not-allowed items-center gap-2.5 rounded-md px-2 py-1.5 text-sm text-muted-foreground/60"
        title={`Ra mắt ở Chặng ${item.comingIn}`}
      >
        <Icon className="size-4" aria-hidden />
        {item.label}
        <span className="ml-auto text-[10px] uppercase">C{item.comingIn}</span>
      </span>
    )
  }
  return (
    <NavLink
      to={item.to}
      end
      className={({ isActive }) =>
        cn(
          'flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm transition-colors',
          isActive ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:bg-card hover:text-foreground',
        )
      }
    >
      <Icon className="size-4" aria-hidden />
      {item.label}
      {item.badge === 'due-cards' && <DueBadge />}
    </NavLink>
  )
}

function DueBadge() {
  const due = useDueCount()
  if (!due.data) return null
  return (
    <span className="ml-auto rounded-full bg-primary/15 px-1.5 text-[11px] font-medium tabular-nums text-primary" aria-label={`${due.data} thẻ đến hạn`}>
      {due.data > 99 ? '99+' : due.data}
    </span>
  )
}
