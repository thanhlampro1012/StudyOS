-- ==========================================================
-- 002. Tu dong tao ho so (profiles) khi nguoi dung dang ky lan dau
-- Chay SAU 001_initial_schema.sql trong Supabase SQL Editor.
-- ==========================================================
-- TAI SAO: bang profiles co khoa chinh = auth.users.id. Neu de client tu INSERT
-- thi phai mo them policy INSERT va xu ly race condition (2 tab cung tao). Trigger
-- chay ngay trong transaction tao user -> moi user luon co dung 1 profile.
--
-- SECURITY DEFINER: ham chay voi quyen chu so huu (postgres), vi luc trigger chay
-- chua co JWT cua user nen RLS se chan INSERT. `SET search_path = ''` bat buoc
-- di kem SECURITY DEFINER de tranh tan cong chiem search_path.

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (
    NEW.id,
    COALESCE(
      NULLIF(NEW.raw_user_meta_data ->> 'full_name', ''),
      NULLIF(NEW.raw_user_meta_data ->> 'name', ''),
      split_part(NEW.email, '@', 1),
      'Learner'
    )
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Bo sung profile cho user da dang ky TRUOC khi co trigger nay (chay lai nhieu lan van an toan)
INSERT INTO public.profiles (id, display_name)
SELECT u.id,
       COALESCE(NULLIF(u.raw_user_meta_data ->> 'full_name', ''), split_part(u.email, '@', 1), 'Learner')
FROM auth.users u
ON CONFLICT (id) DO NOTHING;
