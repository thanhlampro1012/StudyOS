# 07. TRẠNG THÁI HIỆN TẠI (BÀN GIAO GIỮA CÁC PHIÊN VỚI CLAUDE OPUS 5.5)

- **Cập nhật lần cuối:** 2026-12-03
- **Nhánh Git hiện tại:** `main`, remote `origin` = https://github.com/thanhlampro1012/StudyOS (public). Quy ước: push ngay sau mỗi commit (`gh` đã đăng nhập).
- **Chặng đang thực hiện:** **CHẶNG 3 — code xong toàn bộ** (SM-2 + Ôn thẻ, Mistake Vault, Thi thử Boss Fight, Algo Tracker + Codeforces). Phần cần Supabase (Cloud Mode thật, Edge Function `codeforces-sync`, Google Drive của Chặng 2) **đã viết code nhưng chưa chạy thử được** — chủ dự án chủ động hoãn tạo Supabase tới khi các phần cục bộ xong.

## Môi trường

- Node.js 26.14 LTS + npm 11 (cài qua winget). Nếu terminal báo `node: command not found` -> mở lại VS Code để nhận PATH mới.
- Phiên bản thư viện chính: React 19.3, Vite 8, TypeScript 7, Tailwind 4, TanStack Query 5, Zustand 5, Zod 4, Dexie 4, React Router 8, Vitest 5, vite-plugin-pwa 2, pdfjs-dist 6, shiki 4, katex.
- Lệnh: `npm run dev` · `npm run typecheck` · `npm test` · `npm run app` (build + preview cổng cố định 4173).

## Đã hoàn thành

- **Chặng 0** (`318e913`): Vite + React 19 + TS strict + Tailwind v4 (Warm Dark, biến shadcn), PWA, Repository Pattern Dual-Mode (`LocalGuestRepository` Dexie / `SupabaseRepository` PostgREST, mapper validate Zod), `sessionStore`, `AuthProvider`, `RepositoryProvider` (queryKey luôn có `repo.mode`).
- **Chặng 1** (`ab5514a`): Focus Dock bất tử (`timer.ts` theo `endTimestamp`, `audioEngine` singleton Web Audio, `focusStore` persist), Micro-Log, Zen Mode, Command Palette `Ctrl+K` (tìm không dấu, viết tắt, lệnh tự nhiên).
- **Chặng 2 — phần cục bộ** (`0e704eb` → `40f9dfa`): Môn học CRUD + Daily Pacer, ghi chú (Markdown/KaTeX/shiki/wiki-link), thư viện PDF trên máy (`studyos-files`), Split Reader `/reader`, `Alt+N` Quick Capture → thẻ, `database/002_auto_create_profile.sql`.
- **Chặng 3:**
  - **SM-2 + Ôn thẻ** (`3d11231`): `lib/sm2.ts` (EF sàn 1.3, làm tròn 2 số, q<3 → reps 0/interval 1, 1 → 6 → round(I·EF), trần 3650 ngày), `features/review/lib/reviewSession.ts` (reducer phiên; thẻ "Quên" quay lại cuối phiên), `/review` (Space lật, phím 1–4 chấm Quên/Khó/Tốt/Quá dễ, link "Mở tài liệu · trang N" → `/reader?doc=&page=`), badge số thẻ đến hạn ở sidebar. 8 thẻ demo + seed bổ sung `cards-v1`.
  - **Tìm trong `Ctrl+K`** (`78504be`): nhóm "Ghi chú" / "Tài liệu" (từ 2 ký tự), `findSnippet` trích đoạn quanh chỗ khớp; `/reader?note=` mở thẳng ghi chú.
  - **Mistake Vault** (`f7b4fec`): `/mistakes`, thống kê nguyên nhân gốc (bấm để lọc) + mẹo, tìm không dấu, đánh dấu đã khắc phục (optimistic), "Tạo thẻ ôn". Dexie v5 (`createdAt`, `sourceAttemptId`).
  - **Thi thử** (`4f4e6cd`, `3e48d21`): `types/exam.ts` (discriminated union 4 loại câu, snapshot bất biến), `examGrader.ts` (chấm + post-mortem: chậm mà sai, vội mà sai, cắm cờ mà sai, bỏ trống, theo chương), `examSession.ts` (reducer, thời gian từng câu theo mốc thời gian, `endsAt` tuyệt đối, đếm rời tab), Portable Deck import/export qua **Web Worker** (`deck.worker.ts`), `examLinks.ts` (câu sai → Mistake Vault với nguyên nhân đoán từ thời gian; lỗi sai → "Đề diệt lỗi sai" 15 phút). UI: `/exam`, `/exam/:bankId` (Boss Fight = fullscreen + Zen + cảnh báo rời tab, phím ←/→, A–H, F), `/exam/attempts/:id`. Dexie v6. Đề demo `bank_demo_net` sinh từ `contracts/sample_deck_networks.json` + seed bổ sung `examBanks-v1`.
  - **Algo Tracker** (`f353545`): `AlgoProblemRepository` đủ CRUD + `upsertMany` (Guest: Dexie v7 index `[platform+externalId]`; Supabase: upsert `onConflict user_id,platform,external_id`). `lib/algo/mergeSync.ts` (không hạ cấp trạng thái, giữ snippet/ghi chú người học viết, gộp tag, giữ số lần sai lớn nhất + ngày AC sớm nhất). `lib/algo/codeforces.ts` (parser `user.status` bằng Zod, chuẩn hóa `CF-{contestId}{index}`, AC sau ≥ 2 lần sai → `needs_review`, lỗi biên dịch không tính, throttle 30 phút `CODEFORCES_CACHE_TTL_SECONDS`, trạng thái localStorage validate Zod). `features/algo/lib/codeforcesClient.ts` (Guest gọi thẳng API công khai; Cloud gọi Edge Function, function chưa deploy → rơi về gọi thẳng). `supabase/functions/codeforces-sync/index.ts` (Deno; dùng JWT người dùng nên RLS vẫn áp dụng, KHÔNG cần service_role; cache qua `sync_checkpoints`; Codeforces lỗi → `stale: true`). UI `/algo`: ô thống kê lọc theo trạng thái, biểu đồ rating (khoảng trống điền 0), tag phổ biến, gợi ý giải lại, Snippet Vault (shiki), "Lên lịch giải lại" → thẻ SM-2 `sourceType: 'algo_problem'`. `database/003_algo_wrong_attempts.sql`. Demo 7 bài + seed bổ sung `algo-v1`.
- **Kiểm chứng:** `tsc` sạch · Vitest **265/265** (31 file) · build OK (gói chính ~247 KB gzip; Reader, Review, Exam, Mistakes, Algo đều lazy) · smoke test Edge headless cho từng tính năng Chặng 3 (ôn thẻ 8 → 0 + nhảy trang PDF; tìm ghi chú; Mistake Vault; Boss Fight 7/8 = 88%, rời tab được ghi, câu sai vào kho, nhập deck qua worker, đề diệt lỗi sai; Algo: đồng bộ Codeforces bằng fixture chặn qua CDP → 2 mới/1 cập nhật, throttle chặn lần 2, thẻ "Giải lại" đến hạn, thêm bài thủ công, F5 giữ dữ liệu) — 0 lỗi console.

## Nhiệm vụ tiếp theo (Ưu tiên số 1)

- [ ] **(Chủ dự án tự làm, đã hoãn có chủ đích)** Tạo project Supabase → SQL Editor chạy **theo thứ tự** `database/001_initial_schema.sql` → `002_auto_create_profile.sql` → `003_algo_wrong_attempts.sql` → bật Google provider → tạo `.env.local` chỉ gồm `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` (TUYỆT ĐỐI không đưa `service_role`). Sau đó thử Cloud Mode toàn bộ tính năng; deploy `supabase functions deploy codeforces-sync`.
- [ ] **(Chủ dự án tự làm)** `npm run app` → cài app → ghim Taskbar (`PROGRESS.md` mục 7). Dùng thật, báo lại chỗ vướng.
- [ ] **Không cần Supabase, làm tiếp được ngay:** Chặng 5 phần cục bộ — `src/lib/readiness.ts` (Readiness Score) + test, trang `/analytics` (heatmap phiên tập trung, thống kê ôn thẻ/thi thử), Knowledge Graph từ wiki-link.
- [ ] **Viết code trước, chạy thử khi có Supabase:** Chặng 2 Google Drive Picker (scope `drive.file`) + Edge Functions `/google-oauth-exchange` & `/google-drive-token` (Refresh Token AES-256-GCM chỉ ở `user_oauth_tokens`).

## Vấn đề / Quyết định kỹ thuật mới phát sinh

- **Zod 4: `.partial()` VẪN điền `.default()`** cho key vắng mặt → patch chỉ đổi tiêu đề từng xóa sạch nội dung ghi chú (`2f16d99`). Quy ước: mỗi entity có `xxxInputFields` không default; `NewX` thêm `.default()`; `XPatch = z.object(fields).partial()`. Có test `patchSchemas` + test hồi quy.
- **Seed bổ sung (`SEED_ADDITIONS` trong `LocalGuestRepository`)**: máy đã dùng Demo nhận thêm dữ liệu mẫu mới mà KHÔNG reset (người dùng có thể đang dùng Demo như dữ liệu thật). Mỗi phần chạy 1 lần, đánh dấu bằng khóa `seedAddition:*` trong bảng `meta`. Không tăng `version` của seed trừ khi bắt buộc.
- **Edge Function `codeforces-sync` chỉ là proxy có cache**, trả các lần nộp đã rút gọn; app chuẩn hóa + upsert bằng đúng code đã có unit test → không nhân đôi logic giữa Deno và frontend. Nếu app upsert thất bại sau khi server đã ghi mốc, phải chờ 30 phút mới đồng bộ lại (chấp nhận được ở v1).
- **Thẻ từ PDF cục bộ / dữ liệu demo:** `sourceRefId` chỉ gửi lên Supabase nếu là UUID (id demo như `algo_01` không phải UUID).
- **Không đặt tên class lỗi là `NotFoundError`** (Dexie đổi thành `Dexie.NotFoundError`, mất `instanceof`) → `EntityNotFoundError`.
- **Bash heredoc trong tool** làm `\\` co thành `\` (LaTeX `\frac` từng thành ký tự form-feed) và hay báo "unexpected EOF" với tiếng Việt dài → sửa JSON/LaTeX bằng script `.cjs` dùng `String.raw`, tạo file bằng Write tool. Có test `demoSeedLatex` canh lỗi này.
- **Write tool giải mã `\u0300` (escape dấu huyền)** thành ký tự vô hình trong regex → dùng `normalizeVi` thay vì regex dấu.
- Focus Dock "bất tử" nhờ state ngoài React (Zustand module + `audioEngine` singleton); `audioOn` cố ý không lưu (trình duyệt cấm tự phát tiếng).
- Flowtime dùng `endTimestamp: null` (không dùng `Infinity`, JSON hóa thành `null`).
- PDF trên máy là dữ liệu của thiết bị (queryKey `['device', ...]`), không đồng bộ cloud; Drive sẽ là nguồn cloud.
- pdf.js 6 bỏ `isEvalSupported`; worker nạp qua `pdfjs-dist/build/pdf.worker.min.mjs?url`. katex ép một phiên bản qua `overrides` để `npm audit` = 0.
- Bundle chính ~247 KB gzip; có thể lazy-load `@supabase/supabase-js` và bớt grammar shiki nặng (cpp ~55 KB gzip) nếu cần.
- Smoke test: script CDP trong scratchpad (header `smoke4.mjs` + `smokeN_tail.mjs`), chạy với `vite preview` cổng 4173; request Codeforces được chặn bằng `Fetch.enable` và trả fixture (không gọi mạng thật).
