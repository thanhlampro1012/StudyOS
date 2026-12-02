/**
 * Auth Context cho Cloud Mode (Supabase Auth + Google OAuth).
 * Guest Mode không cần đăng nhập nên provider này không gọi gì tới Supabase khi chưa cấu hình.
 *
 * Lưu ý bảo mật: đây chỉ là phiên đăng nhập Supabase (JWT ngắn hạn do supabase-js quản lý).
 * Refresh Token của Google Drive KHÔNG đi qua đây — Chặng 2 sẽ đổi code lấy token ở Edge Function.
 */
import { createContext, use, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { getSupabase } from '@/lib/supabaseClient'

type AuthStatus = 'loading' | 'signed-in' | 'signed-out' | 'unavailable'

interface AuthContextValue {
  status: AuthStatus
  email: string | null
  signInWithGoogle: () => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const supabase = getSupabase()
  const [session, setSession] = useState<Session | null>(null)
  const [status, setStatus] = useState<AuthStatus>(supabase ? 'loading' : 'unavailable')

  useEffect(() => {
    if (!supabase) return
    let active = true
    void supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      setSession(data.session)
      setStatus(data.session ? 'signed-in' : 'signed-out')
    })
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next)
      setStatus(next ? 'signed-in' : 'signed-out')
    })
    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [supabase])

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      email: session?.user.email ?? null,
      signInWithGoogle: async () => {
        if (!supabase) throw new Error('Cloud Mode chưa được cấu hình')
        const { error } = await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: { redirectTo: window.location.origin },
        })
        if (error) throw error
      },
      signOut: async () => {
        if (!supabase) return
        const { error } = await supabase.auth.signOut()
        if (error) throw error
      },
    }),
    [status, session, supabase],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}

export function useAuth(): AuthContextValue {
  const ctx = use(AuthContext)
  if (!ctx) throw new Error('useAuth phải được dùng bên trong <AuthProvider>')
  return ctx
}
