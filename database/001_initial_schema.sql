-- ============================================================================
-- StudyOS — PostgreSQL / Supabase Initial Schema (v1.0 + v2.0 Ready)
-- Bao gom: 13 bang quan he, RLS bao mat tuyet doi, Full-Text Search tieng Viet
-- khong dau (unaccent + pg_trgm), Triggers va SQL RPC thong ke.
-- ============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "unaccent";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Ham helper IMMUTABLE cho chi muc tim kiem tieng Viet khong dau
CREATE OR REPLACE FUNCTION public.immutable_unaccent(text)
RETURNS text
LANGUAGE sql
IMMUTABLE PARALLEL SAFE STRICT
AS $$
  SELECT public.unaccent('public.unaccent', $1);
$$;

-- Trigger tu dong cap nhat cot updated_at
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- ============================================================================
-- 2. TABLES
-- ============================================================================

-- 2.1. Ho so nguoi dung
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL DEFAULT 'Learner',
  theme_preference TEXT NOT NULL DEFAULT 'warm-dark' CHECK (theme_preference IN ('light', 'dark', 'warm-dark')),
  codeforces_handle TEXT,
  streak_count INT NOT NULL DEFAULT 0,
  streak_freezes INT NOT NULL DEFAULT 1,
  last_study_date DATE,
  study_presets_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.2. OAuth Tokens (CHI SERVER / SERVICE_ROLE DUOC TRUY CAP)
CREATE TABLE public.user_oauth_tokens (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  provider TEXT NOT NULL DEFAULT 'google_drive',
  refresh_token_encrypted TEXT NOT NULL, -- Ma hoa AES-256-GCM (iv:authTag:cipherText)
  scope TEXT NOT NULL,
  drive_start_page_token TEXT,           -- Dung cho Google Drive Delta Sync (changes.list)
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.3. Mon hoc
CREATE TABLE public.subjects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  code TEXT,                             -- Vi du: CSC10004, MTH00003
  name TEXT NOT NULL,
  color_hex TEXT NOT NULL DEFAULT '#3B82F6',
  semester TEXT,                         -- Vi du: 2026-HK1
  exam_date DATE,
  target_chapters INT NOT NULL DEFAULT 10 CHECK (target_chapters > 0),
  completed_chapters INT NOT NULL DEFAULT 0 CHECK (completed_chapters >= 0),
  drive_folder_id TEXT,
  xp INT NOT NULL DEFAULT 0,
  is_archived BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.4. Metadata tai lieu Google Drive
CREATE TABLE public.drive_resources (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  subject_id UUID REFERENCES public.subjects(id) ON DELETE SET NULL,
  drive_file_id TEXT NOT NULL,
  file_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_size_bytes BIGINT,
  total_pages INT,
  last_read_page INT NOT NULL DEFAULT 1,
  read_progress_pct SMALLINT NOT NULL DEFAULT 0 CHECK (read_progress_pct BETWEEN 0 AND 100),
  is_pinned_offline BOOLEAN NOT NULL DEFAULT FALSE,
  tags TEXT[] NOT NULL DEFAULT '{}',
  drive_modified_at TIMESTAMPTZ,
  is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, drive_file_id)
);

-- 2.5. Ghi chu Markdown / LaTeX / Code + Wiki-links cho Knowledge Graph
CREATE TABLE public.notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  subject_id UUID REFERENCES public.subjects(id) ON DELETE SET NULL,
  resource_id UUID REFERENCES public.drive_resources(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  content_md TEXT NOT NULL DEFAULT '',
  tags TEXT[] NOT NULL DEFAULT '{}',
  wiki_links TEXT[] NOT NULL DEFAULT '{}', -- Cac lien ket [[Title]] de ve Knowledge Graph
  is_conflict_copy BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.6. Ngan hang bo de thi thu
CREATE TABLE public.exam_banks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  subject_id UUID REFERENCES public.subjects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  time_limit_minutes INT NOT NULL DEFAULT 45 CHECK (time_limit_minutes > 0),
  source_type TEXT NOT NULL DEFAULT 'manual' CHECK (source_type IN ('manual', 'imported_deck', 'mistake_generated')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.7. Cau hoi trong bo de
CREATE TABLE public.exam_questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  bank_id UUID NOT NULL REFERENCES public.exam_banks(id) ON DELETE CASCADE,
  chapter_tag TEXT NOT NULL DEFAULT 'General',
  question_type TEXT NOT NULL DEFAULT 'single_choice'
    CHECK (question_type IN ('single_choice', 'multi_choice', 'short_answer', 'essay')),
  prompt_md TEXT NOT NULL,
  options_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  correct_answer_json JSONB NOT NULL,
  explanation_md TEXT,
  difficulty SMALLINT NOT NULL DEFAULT 2 CHECK (difficulty BETWEEN 1 AND 5),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.8. Lich su thi thu (Luu Snapshot bat bien + Thoi gian tung cau)
CREATE TABLE public.exam_attempts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  bank_id UUID REFERENCES public.exam_banks(id) ON DELETE SET NULL,
  subject_id UUID REFERENCES public.subjects(id) ON DELETE SET NULL,
  mode TEXT NOT NULL DEFAULT 'normal' CHECK (mode IN ('normal', 'boss_fight')),
  score_pct NUMERIC(5,2) NOT NULL CHECK (score_pct BETWEEN 0 AND 100),
  correct_count INT NOT NULL DEFAULT 0,
  total_questions INT NOT NULL DEFAULT 0,
  duration_seconds INT NOT NULL DEFAULT 0,
  tab_switch_warnings INT NOT NULL DEFAULT 0,
  snapshot_json JSONB NOT NULL,            -- Ban chup bat bien cau hoi + dap an luc thi
  time_per_question_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.9. Kho Loi sai (Mistake Vault)
CREATE TABLE public.mistake_vault (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  subject_id UUID REFERENCES public.subjects(id) ON DELETE SET NULL,
  source_attempt_id UUID REFERENCES public.exam_attempts(id) ON DELETE SET NULL,
  chapter_tag TEXT NOT NULL DEFAULT 'General',
  title TEXT NOT NULL,
  problem_md TEXT NOT NULL,
  wrong_approach_md TEXT,
  correct_solution_md TEXT NOT NULL,
  root_cause TEXT NOT NULL DEFAULT 'concept_gap'
    CHECK (root_cause IN ('concept_gap', 'misread', 'edge_case', 'formula_error', 'time_pressure', 'complexity_tle')),
  scratchpad_image_url TEXT,
  mastered BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.10. Theo doi Bai tap Code & Thuat toan
CREATE TABLE public.algo_problems (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  platform TEXT NOT NULL DEFAULT 'codeforces'
    CHECK (platform IN ('codeforces', 'spoj', 'leetcode', 'atcoder', 'kattis', 'custom')),
  external_id TEXT,                        -- Vi du: CF-1899C
  title TEXT NOT NULL,
  url TEXT,
  rating INT,
  status TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'attempted', 'solved', 'needs_review')),
  tags TEXT[] NOT NULL DEFAULT '{}',
  time_complexity TEXT,                    -- Vi du: O(N log N)
  space_complexity TEXT,                   -- Vi du: O(N)
  snippet_code TEXT,
  notes_md TEXT,
  solved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, platform, external_id)
);

-- 2.11. Hang doi On tap Ngat quang SM-2 (Dung chung cho Flashcard, Mistake, Algo)
CREATE TABLE public.sm2_cards (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  subject_id UUID REFERENCES public.subjects(id) ON DELETE SET NULL,
  source_type TEXT NOT NULL DEFAULT 'flashcard'
    CHECK (source_type IN ('flashcard', 'mistake', 'algo_problem', 'pdf_capture')),
  source_ref_id UUID,                      -- ID cua mistake / algo_problem / drive_resource
  source_page INT,
  front_md TEXT NOT NULL,
  back_md TEXT NOT NULL,
  ease_factor NUMERIC(4,2) NOT NULL DEFAULT 2.50 CHECK (ease_factor >= 1.30),
  interval_days INT NOT NULL DEFAULT 0 CHECK (interval_days >= 0),
  repetitions INT NOT NULL DEFAULT 0 CHECK (repetitions >= 0),
  next_review_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.12. Nhat ky Phien tap trung (Focus Sessions + Micro-Log 15s)
CREATE TABLE public.focus_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  subject_id UUID REFERENCES public.subjects(id) ON DELETE SET NULL,
  mode TEXT NOT NULL DEFAULT 'pomodoro' CHECK (mode IN ('pomodoro', 'flowtime')),
  preset_name TEXT,
  planned_minutes INT NOT NULL DEFAULT 25,
  actual_minutes INT NOT NULL DEFAULT 0 CHECK (actual_minutes >= 0),
  audio_mix_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  micro_log_done TEXT,                     -- Phien vua roi xong viec gi?
  micro_log_next TEXT,                     -- Lan toi mo may lam tiep tu dau?
  started_at TIMESTAMPTZ NOT NULL,
  ended_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.13. Moc dong bo & Cache API ben ngoai (Codeforces TTL, Device Sync)
CREATE TABLE public.sync_checkpoints (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  source_key TEXT NOT NULL,                -- Vi du: codeforces:handle, device:laptop-win
  last_synced_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  metadata_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  UNIQUE (user_id, source_key)
);

-- ============================================================================
-- 3. INDEXES (HIEU NANG TRUY VAN & TIM KIEM TIENG VIET KHONG DAU)
-- ============================================================================

CREATE INDEX idx_subjects_user ON public.subjects(user_id);
CREATE INDEX idx_resources_user_subject ON public.drive_resources(user_id, subject_id) WHERE is_deleted = FALSE;
CREATE INDEX idx_notes_user_subject ON public.notes(user_id, subject_id);
CREATE INDEX idx_attempts_user_subject_date ON public.exam_attempts(user_id, subject_id, completed_at DESC);
CREATE INDEX idx_mistakes_user_mastered ON public.mistake_vault(user_id, subject_id, mastered);
CREATE INDEX idx_sm2_user_due ON public.sm2_cards(user_id, next_review_at ASC);
CREATE INDEX idx_focus_user_started ON public.focus_sessions(user_id, started_at DESC);
CREATE INDEX idx_algo_user_status ON public.algo_problems(user_id, status);

-- GIN Trigram Indexes cho tim kiem mo + tieng Viet khong dau (Ctrl + K)
CREATE INDEX idx_subjects_name_trgm ON public.subjects
  USING gin (public.immutable_unaccent(lower(name)) gin_trgm_ops);
CREATE INDEX idx_resources_name_trgm ON public.drive_resources
  USING gin (public.immutable_unaccent(lower(file_name)) gin_trgm_ops);
CREATE INDEX idx_notes_title_trgm ON public.notes
  USING gin (public.immutable_unaccent(lower(title)) gin_trgm_ops);
CREATE INDEX idx_mistakes_title_trgm ON public.mistake_vault
  USING gin (public.immutable_unaccent(lower(title)) gin_trgm_ops);

-- ============================================================================
-- 4. TRIGGERS UPDATED_AT
-- ============================================================================

CREATE TRIGGER trg_profiles_updated BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_tokens_updated BEFORE UPDATE ON public.user_oauth_tokens FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_subjects_updated BEFORE UPDATE ON public.subjects FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_resources_updated BEFORE UPDATE ON public.drive_resources FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_notes_updated BEFORE UPDATE ON public.notes FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_banks_updated BEFORE UPDATE ON public.exam_banks FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_questions_updated BEFORE UPDATE ON public.exam_questions FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_mistakes_updated BEFORE UPDATE ON public.mistake_vault FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_algo_updated BEFORE UPDATE ON public.algo_problems FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_sm2_updated BEFORE UPDATE ON public.sm2_cards FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- 5. ROW LEVEL SECURITY (RLS) — BAO MAT TANG CO SO DU LIEU
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_oauth_tokens ENABLE ROW LEVEL SECURITY; -- KHONG tao policy cho client!
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.drive_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_banks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mistake_vault ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.algo_problems ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sm2_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.focus_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sync_checkpoints ENABLE ROW LEVEL SECURITY;

CREATE POLICY "profiles_self" ON public.profiles
  FOR ALL USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

CREATE POLICY "subjects_owner" ON public.subjects
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "resources_owner" ON public.drive_resources
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "notes_owner" ON public.notes
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "banks_owner" ON public.exam_banks
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "questions_owner" ON public.exam_questions
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "attempts_owner" ON public.exam_attempts
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "mistakes_owner" ON public.mistake_vault
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "algo_owner" ON public.algo_problems
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "sm2_owner" ON public.sm2_cards
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "focus_owner" ON public.focus_sessions
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "sync_owner" ON public.sync_checkpoints
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- 6. SQL RPC FUNCTIONS (SEARCH KHONG DAU & ANALYTICS HEATMAP)
-- ============================================================================

-- 6.1. Tim kiem toan Workspace cho Command Palette (Ctrl + K)
CREATE OR REPLACE FUNCTION public.search_workspace(p_query TEXT, p_limit INT DEFAULT 15)
RETURNS TABLE (
  entity_type TEXT,
  entity_id UUID,
  title TEXT,
  subject_id UUID,
  rank_score REAL
)
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
DECLARE
  q TEXT := public.immutable_unaccent(lower(trim(p_query)));
BEGIN
  IF q = '' THEN
    RETURN;
  END IF;

  RETURN QUERY
  SELECT * FROM (
    SELECT 'subject'::TEXT, s.id, s.name, s.id,
           similarity(public.immutable_unaccent(lower(s.name)), q) AS score
    FROM public.subjects s
    WHERE s.user_id = auth.uid()
      AND (public.immutable_unaccent(lower(s.name)) % q
           OR public.immutable_unaccent(lower(s.name)) LIKE '%' || q || '%')
    UNION ALL
    SELECT 'resource'::TEXT, r.id, r.file_name, r.subject_id,
           similarity(public.immutable_unaccent(lower(r.file_name)), q) AS score
    FROM public.drive_resources r
    WHERE r.user_id = auth.uid() AND r.is_deleted = FALSE
      AND (public.immutable_unaccent(lower(r.file_name)) % q
           OR public.immutable_unaccent(lower(r.file_name)) LIKE '%' || q || '%')
    UNION ALL
    SELECT 'note'::TEXT, n.id, n.title, n.subject_id,
           similarity(public.immutable_unaccent(lower(n.title)), q) AS score
    FROM public.notes n
    WHERE n.user_id = auth.uid()
      AND (public.immutable_unaccent(lower(n.title)) % q
           OR public.immutable_unaccent(lower(n.title)) LIKE '%' || q || '%')
    UNION ALL
    SELECT 'mistake'::TEXT, m.id, m.title, m.subject_id,
           similarity(public.immutable_unaccent(lower(m.title)), q) AS score
    FROM public.mistake_vault m
    WHERE m.user_id = auth.uid()
      AND (public.immutable_unaccent(lower(m.title)) % q
           OR public.immutable_unaccent(lower(m.title)) LIKE '%' || q || '%')
  ) combined
  ORDER BY rank_score DESC
  LIMIT p_limit;
END;
$$;

-- 6.2. Bieu do nhiet 365 ngay (GitHub-style Study Heatmap)
CREATE OR REPLACE FUNCTION public.get_study_heatmap(p_year INT)
RETURNS TABLE (
  study_date DATE,
  total_minutes INT,
  session_count INT
)
LANGUAGE sql
SECURITY INVOKER
AS $$
  SELECT
    DATE(started_at AT TIME ZONE 'Asia/Ho_Chi_Minh') AS study_date,
    SUM(actual_minutes)::INT AS total_minutes,
    COUNT(*)::INT AS session_count
  FROM public.focus_sessions
  WHERE user_id = auth.uid()
    AND EXTRACT(YEAR FROM (started_at AT TIME ZONE 'Asia/Ho_Chi_Minh')) = p_year
  GROUP BY 1
  ORDER BY 1 ASC;
$$;
