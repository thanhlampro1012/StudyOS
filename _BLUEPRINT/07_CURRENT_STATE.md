# 07. TRẠNG THÁI HIỆN TẠI (BÀN GIAO GIỮA CÁC PHIÊN VỚI CLAUDE OPUS 5.5)

- **Cập nhật lần cuối:** 2026-12-02
- **Nhánh Git hiện tại:** `main` (commit mới nhất `40f9dfa`). Quy ước: push lên GitHub ngay sau mỗi commit — **hiện CHƯA có remote**: `gh` chưa đăng nhập, repo public `StudyOS` sẽ được tạo khi chủ dự án đăng nhập (`gh auth login --web`), sau đó push toàn bộ.
- **Chặng đang thực hiện:** CHẶNG 2 — phần chạy cục bộ đã xong (Môn học CRUD + Daily Pacer, Split Reader, `Alt+N` Quick Capture). Còn Google Drive Picker + Edge Functions OAuth Refresh, **chờ Supabase**. Chặng 0 còn phần Supabase + ghim Taskbar do chủ dự án tự làm.

## Môi trường

- Node.js 26.14 LTS + npm 11 (cài qua winget). Nếu terminal báo `node: command not found` -> mở lại VS Code để nhận PATH mới.
- Phiên bản thư viện chính: React 19.3, Vite 8, TypeScript 7, Tailwind 4, TanStack Query 5, Zustand 5, Zod 4, Dexie 4, React Router 8, Vitest 5, vite-plugin-pwa 2.
- Lệnh: `npm run dev` · `npm run typecheck` · `npm test` · `npm run build && npm run preview` (test PWA).

## Đã hoàn thành

- Chốt toàn bộ bản thiết kế sản phẩm, kiến trúc, lược đồ DB, contracts và prompt pack (xem `_BLUEPRINT/`, `database/`, `contracts/`, `prompts/`).
- **Chặng 0 — Frontend skeleton** (commit `318e913`):
  - Vite + React 19 + TS strict (`noUncheckedIndexedAccess`, không có `any`) + Tailwind v4 với theme **Warm Dark** đặt tên biến chuẩn shadcn/ui (`components.json` sẵn sàng cho `npx shadcn add <component>`).
  - PWA: `vite-plugin-pwa` (`display: standalone`, bộ icon sinh từ `public/favicon.svg` bằng `npm run generate-pwa-assets`), Workbox precache App Shell.
  - **Repository Pattern:** `IRepository` + `LocalGuestRepository` (Dexie, seed lười + idempotent theo `meta.version`, `reset()`) + `SupabaseRepository` (PostgREST, mapper snake_case <-> camelCase validate Zod) + factory `createRepository(mode)`.
  - **Dual-Mode:** `sessionStore` (Zustand + localStorage validate Zod), `AuthProvider` (Supabase Google, tự vô hiệu khi thiếu `.env.local`), `RepositoryProvider`; queryKey luôn có `repo.mode`.
  - UI: Màn hình chào, `ModeBanner`, `AppShell`, trang Môn học (Exam Countdown + tiến độ chương).
- **Chặng 1 — Focus Studio & Command Center:**
  - `features/focus-studio/lib/timer.ts`: máy trạng thái Pomodoro/Flowtime thuần, tính theo `endTimestamp` (chống tab bị bóp timer, `endedAt` = đúng mốc hết giờ dù tick trễ).
  - `lib/audio/noise.ts` (White/Pink/Brown noise, `makeSeamlessLoop` crossfade chống tiếng tách ở điểm lặp, `binauralFrequencies`) + `lib/audioEngine.ts` (singleton Web Audio: Binaural sin pan L/R, Brown/Pink loop, Mưa = nhiễu trắng lọc + LFO, ramp 80ms mọi thay đổi gain, `chime()` báo hết phiên).
  - `focusStore.ts` (Zustand persist + validate Zod khi đọc lại): đóng app giữa phiên mở lại vẫn chạy tiếp; phiên hết giờ lúc app đóng -> mở lại hiện Micro-Log đúng số phút. Phiên < 1 phút không ghi.
  - `FocusTicker` gắn ở gốc `App` (trên `ModeGate`) -> đồng hồ chạy cả khi đổi chế độ; tiêu đề cửa sổ hiển thị `🎯 mm:ss`.
  - UI: `FocusDock` (preset 🌙⚡🔥, đồng hồ + progress, Start/Pause/Kết thúc/Hủy, âm thanh + volume, Zen), `MicroLogDialog` (2 câu hỏi, Ctrl+Enter, "Lưu & nghỉ"), trang `/focus` (preset, 25/5 · 50/10 · 90/20 · Flowtime, gắn môn, bộ trộn 4 lớp + chọn Alpha/Beta/Gamma, phiên gần đây, nhắc "Lần trước bạn hẹn làm tiếp").
  - **Zen Mode** ẩn sidebar + banner. **Command Palette `Ctrl+K`**: điều hướng, điều khiển Focus Dock, preset, sóng não, gắn môn; tìm tiếng Việt không dấu + viết tắt (`lib/search.ts`), hiểu lệnh tự nhiên "pomodoro 50p", "bắt đầu 45 phút", "flowtime".
  - Dữ liệu: bảng `focusSessions` (Dexie **version 2**), `focusSessions.create/listRecent` cho cả Guest và Supabase; `AudioMix` thêm `pinkNoiseGain` (mặc định 0, seed cũ vẫn hợp lệ).
  - **Kiểm chứng:** `tsc` sạch · Vitest **70/70** · build OK · smoke test Edge headless toàn luồng (preset -> Zen + 50/10 + audio; Ctrl+K chuyển trang timer vẫn chạy; giả lập hết giờ khi app đóng -> Micro-Log; lưu -> tự nghỉ 10 phút, hiện phiên + lời nhắc), không lỗi console.

- **Chặng 2 (phần cục bộ)** — commit `0e704eb`, `e38d3f9`, `a6f5084`, `40f9dfa`:
  - **Môn học:** `SubjectFormDialog` + `lib/subjectForm.ts` (Zod), `useCreateSubject/useUpdateSubject` optimistic + rollback, lưu trữ môn. `lib/dailyPacer.ts` (`computeDailyPace`: chia chương còn lại cho số ngày tới thi trừ `DEFAULT_REVIEW_DAYS = 2`, cảnh báo khi > 1.5 chương/ngày) + nút "+1 chương".
  - **Ghi chú:** `NoteRepository` (list/getById/create/update/remove) cho Guest (`guest/guestNotes.ts`) và Supabase (`supabase/supabaseNotes.ts`); wiki-links trích lại mỗi lần lưu. Dexie **v3** thêm `notes.updatedAt` + `upgrade()` cho máy cũ (có test migration).
  - **Markdown:** `components/markdown/MarkdownView.tsx` (react-markdown + remark-gfm + remark-math + rehype-katex), `CodeBlock.tsx` + `lib/markdown/highlighter.ts` (shiki core + JS engine, tải lười từng grammar), `lib/markdown/wikiMarkdown.ts` (`[[x]]` -> link `#wiki:`; không đụng code block).
  - **Thư viện PDF trên máy:** `features/reader/lib/localDocuments.ts` — IndexedDB riêng `studyos-files` (tách bảng metadata/blob), kiểm tra chữ ký `%PDF-`, giới hạn 150 MB, nhớ `lastPage/totalPages`, gắn môn. Thuộc về MÁY nên queryKey `['device', ...]`, không theo mode.
  - **Split Reader `/reader`** (lazy route): `PdfViewer` (canvas + `TextLayer` pdf.js trên worker, fit-width qua ResizeObserver, zoom, phím ← →), `NoteEditor` (autosave 800ms, flush khi unmount/blur, Viết/Xem, Tab chèn 2 space), `NotesPanel` (mở/tạo ghi chú theo `[[wiki-link]]`, so khớp không dấu), `DocumentBar`. Tài liệu đang mở nằm trên URL `?doc=`. Lệnh Ctrl+K "Split Reader".
  - **`Alt+N` Quick Capture:** `types/cards.ts` (`ReviewCard`, `NewReviewCard`, `freshCardState` EF 2.5/interval 0/đến hạn ngay), `CardRepository` (list theo môn/`sourceRefId`, `countDue`, create, remove) cho Guest (Dexie **v4** bảng `cards`) và Supabase (`sm2_cards`, `ease_factor` NUMERIC -> number, `source_ref_id` chỉ gửi nếu là UUID). `features/reader/lib/quickCapture.ts` (thuần: nhận Alt+N theo `code`, làm sạch chữ PDF + nối gạch nối cuối dòng, thuật ngữ ≤ 60 ký tự -> mặt trước, đoạn dài -> trích dẫn mặt sau). `QuickCaptureDialog` chỉ lấy chữ bôi đen **trong `.textLayer`**, lưu `sourceType: 'pdf_capture'` + trang.
  - **Database:** `database/002_auto_create_profile.sql` — trigger `handle_new_user` (SECURITY DEFINER, `search_path = ''`) + backfill profile cho user đã tồn tại.
  - **Kiểm chứng:** `tsc` sạch · Vitest **131/131** (17 file) · build OK · smoke test Edge headless: thêm PDF thật 3 trang -> render + text layer, gắn môn, lật trang, ghi chú LaTeX/code/wiki-link, F5 nhớ trang 2; Alt+N với chữ bôi đen -> thẻ lưu, toast, đếm thẻ sau F5; lưu thẻ trống báo lỗi; 0 lỗi console.

## Nhiệm vụ tiếp theo (Ưu tiên số 1)

- [ ] **(Chủ dự án tự làm)** Đăng nhập GitHub CLI (`gh auth login --web`) -> Claude tạo repo public `StudyOS` và push toàn bộ commit.
- [ ] **(Chủ dự án tự làm)** Tạo project Supabase, chạy `database/001_initial_schema.sql` rồi `database/002_auto_create_profile.sql`, bật Google provider, tạo `.env.local` từ `.env.example`. Sau đó thử Cloud Mode (môn học, ghi chú, thẻ, phiên tập trung lên PostgreSQL).
- [ ] **(Chủ dự án tự làm)** `npm run app` -> cài ứng dụng -> ghim Taskbar (hướng dẫn chi tiết ở `PROGRESS.md` mục 7). Dùng thật Split Reader với giáo trình thật, báo lại chỗ vướng.
- [ ] **Chặng 2 còn lại (cần Supabase):** Google Drive Picker (scope `drive.file`) + Edge Functions `/google-oauth-exchange` & `/google-drive-token` (AES-256-GCM).
- [ ] **Có thể làm ngay không cần Supabase:** tìm ghi chú/tài liệu trong Ctrl+K (cục bộ); bắt đầu Chặng 3 với `src/lib/sm2.ts` + màn hình ôn thẻ (dữ liệu thẻ đã có).

## Vấn đề / Quyết định kỹ thuật mới phát sinh

- **Không đặt tên class lỗi là `NotFoundError`:** Dexie tự đổi lỗi mang tên chuẩn IndexedDB thành `Dexie.NotFoundError`, mất `instanceof`. Đã dùng `EntityNotFoundError`.
- **Focus Dock "bất tử" đạt được bằng state ngoài React** (Zustand module + `audioEngine` singleton), không phụ thuộc vị trí component -> remount `AppShell` khi đổi chế độ không ảnh hưởng. `audioOn` cố ý KHÔNG lưu (trình duyệt cấm tự phát tiếng khi chưa có thao tác người dùng); mở lại app phải bấm 🎧.
- Flowtime dùng `endTimestamp: null` (không dùng `Infinity` vì JSON hóa thành `null`, hỏng khi persist).
- Command Palette chưa tìm ghi chú vì chưa có trang đích (Split Reader — Chặng 2). Cloud Mode sẽ đổi sang RPC `search_workspace` ở Chặng 4.
- Tự viết palette thay vì `cmdk`/shadcn `command` để chủ động tìm kiếm không dấu + lệnh tự nhiên; vẫn chưa cài component shadcn nào.
- Bundle chính ~243 KB gzip (cảnh báo > 500 KB chưa nén). Reader đã lazy (~276 KB gzip, pdf.worker 1.27 MB riêng). Còn có thể: lazy-load `@supabase/supabase-js`, bỏ bớt grammar shiki nặng (cpp ~800 KB raw).
- **PDF trên máy là dữ liệu của thiết bị, không phải của Repository:** không đồng bộ lên cloud (file lớn, Drive sẽ là nguồn cloud). Vì vậy `sourceRefId` của thẻ từ PDF cục bộ là UUID của tài liệu trên máy; khi có Drive sẽ trỏ tới `drive_resources`.
- **Lỗi tạo file bằng heredoc trong Bash tool** (báo "unexpected EOF" với nội dung tiếng Việt dài) -> tạo file bằng Write tool.
- pdf.js 6 bỏ tùy chọn `isEvalSupported`; worker nạp qua `pdfjs-dist/build/pdf.worker.min.mjs?url`.
- katex bị ép một phiên bản qua `overrides` trong `package.json` để `npm audit` = 0.
- Chưa có Web Notification khi hết phiên (chỉ có chuông + tiêu đề cửa sổ) — có thể thêm khi dùng thật thấy cần.
