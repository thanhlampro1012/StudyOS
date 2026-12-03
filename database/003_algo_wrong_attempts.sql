-- ============================================================================
-- 003: Algo Tracker — đếm số lần nộp sai trước khi AC (đồng bộ từ Codeforces)
-- Chạy SAU 001_initial_schema.sql và 002_auto_create_profile.sql.
-- An toàn khi chạy lại nhiều lần (IF NOT EXISTS).
-- ============================================================================

ALTER TABLE public.algo_problems
  ADD COLUMN IF NOT EXISTS wrong_attempts INT NOT NULL DEFAULT 0 CHECK (wrong_attempts >= 0);

COMMENT ON COLUMN public.algo_problems.wrong_attempts IS
  'Số lần nộp sai trước khi AC. Bài AC sau >= 2 lần sai được gợi ý giải lại bằng SM-2.';

-- RLS của algo_problems (policy "algo_owner" trong 001) vẫn áp dụng cho cột mới, không cần thêm policy.
