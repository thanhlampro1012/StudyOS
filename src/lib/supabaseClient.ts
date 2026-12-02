/**
 * Supabase client dùng chung — tạo lười (lazy) để Guest Mode không tải/khởi tạo gì liên quan backend.
 * Trả về null khi `.env.local` chưa cấu hình.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { supabaseConfig } from './env'

let client: SupabaseClient | null = null

export function getSupabase(): SupabaseClient | null {
  if (!supabaseConfig) return null
  client ??= createClient(supabaseConfig.url, supabaseConfig.anonKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  })
  return client
}
