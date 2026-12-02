# BỘ CÂU LỆNH CHUẨN LÀM VIỆC VỚI CLAUDE OPUS 5.5 (COPY & PASTE)

Sử dụng lần lượt các prompt dưới đây trong **Claude Code** (VS Code) hoặc **Claude Web** để giữ mạch kiến trúc đồng nhất từ đầu đến cuối.

---

## Prompt Chặng 0 — Khởi tạo Móng, PWA & Dual-Mode Repository
> Đọc `CLAUDE.md`, `_BLUEPRINT/02_SYSTEM_ARCHITECTURE_AND_TECH_STACK.md` và `_BLUEPRINT/07_CURRENT_STATE.md`.
> Hãy thực hiện **Chặng 0**:
> 1. Khởi tạo dự án Vite + React 19 + TypeScript (strict) + Tailwind CSS + `vite-plugin-pwa` (cấu hình `display: standalone` để pin lên Taskbar Windows).
> 2. Dựng tầng `Repository Pattern` (`IRepository`, `LocalGuestRepository` dùng Dexie.js nạp sẵn `contracts/demo_seed_data.json`, và khung `SupabaseRepository`).
> 3. Tạo layout `AppShell` có banner chuyển nhanh giữa **Guest/Demo Mode** và **Cloud Mode**, đảm bảo `tsc --noEmit` và `vitest` chạy xanh.
> 4. Giải thích ngắn gọn cách Repository Pattern giúp tách biệt Guest Mode và Cloud Mode, rồi cập nhật `_BLUEPRINT/07_CURRENT_STATE.md`.

---

## Prompt Chặng 1 — Focus Dock Bất tử, Web Audio DSP & Command Palette
> Đọc `_BLUEPRINT/01_PRODUCT_VISION_AND_FEATURES.md` (Mục Focus Dock & Presets) và `_BLUEPRINT/04_BACKEND_HARD_PROBLEMS_GUIDE.md` (Bài toán 4 & 8).
> Hãy xây dựng **Chặng 1**:
> 1. Viết `src/lib/audioEngine.ts` bằng **Web Audio API thuần**: Binaural Beats (10Hz/16Hz/40Hz) + Brown/Pink Noise + anti-click `linearRampToValueAtTime`.
> 2. Xây dựng `FocusDock` gắn cố định trong `AppShell`: Pomodoro/Flowtime tính theo `endTimestamp` chống lag khi ẩn tab, nút chọn nhanh 3 Contextual Presets + Zen Mode, và hộp thoại **Session Micro-Log 15s** khi kết thúc phiên.
> 3. Xây dựng **Command Palette (`Ctrl + K`)** điều hướng trang, tìm môn học/ghi chú và điều khiển Focus Dock hoàn toàn bằng bàn phím.
> 4. Viết Unit Test Vitest cho bộ tính thời gian Pomodoro và cập nhật `07_CURRENT_STATE.md`.

---

## Prompt Chặng 2 — Split Reader (PDF + LaTeX + Code) & Server-Side Google Drive OAuth
> Đọc `_BLUEPRINT/04_BACKEND_HARD_PROBLEMS_GUIDE.md` (Bài toán 1) và `database/001_initial_schema.sql`.
> Hãy xây dựng **Chặng 2**:
> 1. Màn hình quản lý môn học kèm **Exam Countdown & Daily Pacer** tự chia định mức học theo ngày thi.
> 2. **Split-Screen Study Reader**: bên trái `pdfjs-dist` nhớ trang đọc dở, bên phải Markdown hỗ trợ `KaTeX` (toán học) + Code Block (`shiki`) + phím tắt `Alt + N` tạo nhanh thẻ SM-2.
> 3. Viết 2 Supabase Edge Functions (`/google-oauth-exchange` và `/google-drive-token`) mã hóa Refresh Token bằng **AES-256-GCM** lưu vào `user_oauth_tokens` (tuyệt đối không lộ về client), kèm tích hợp Google Picker (`drive.file`).

---

## Prompt Chặng 3 — Boss Fight Exam Engine, Mistake Vault & Algo SM-2
> Đọc `_BLUEPRINT/04_BACKEND_HARD_PROBLEMS_GUIDE.md` (Bài toán 5 & 7) và `contracts/portable_deck.schema.json`.
> Hãy xây dựng **Chặng 3**:
> 1. Viết hàm thuần `src/lib/sm2.ts` và `src/lib/examGrader.ts` kèm bộ Unit Test Vitest phủ 100% trường hợp biên.
> 2. Xây dựng **Exam Engine (Boss Fight Mode)**: toàn màn hình, đếm thời gian từng câu, cảnh báo chuyển tab, lưu **Immutable Snapshot** + báo cáo **Post-Mortem Time Analytics**, tự đẩy câu sai vào **Mistake Vault**.
> 3. Xây dựng **Portable Deck Importer/Exporter** validate bằng Zod trên Web Worker (chạy thử bằng `contracts/sample_deck_networks.json`).
> 4. Xây dựng **Algo Tracker** + Edge Function `/codeforces-sync` có Server Caching (TTL 30 phút) chống Rate Limit.

---

## Prompt Chặng 4 — Backend Nâng cao (Offline Sync Engine, FTS Tiếng Việt, Drive Delta & Realtime)
> Đọc kỹ `_BLUEPRINT/04_BACKEND_HARD_PROBLEMS_GUIDE.md` (Bài toán 2, 3, 4, 6).
> Hãy nâng cấp hệ thống lên **v2.0 Backend Nâng cao**:
> 1. Triển khai `src/sync/` (**Offline-First Sync Engine**): Dexie `mutation_queue`, Optimistic UI, Exponential Backoff khi rớt mạng và cơ chế Conflict Copy cho `notes`.
> 2. Nối `Ctrl + K` vào hàm SQL RPC `search_workspace` (`unaccent` + `pg_trgm`) trên Cloud Mode và fallback sang tìm kiếm không dấu cục bộ trên Guest Mode.
> 3. Viết Edge Function `/google-drive-delta` đồng bộ bằng `changes.list` (`pageToken`) + tính năng **Offline PDF Pinning** dùng Cache Storage API.
> 4. Bật **Supabase Realtime** đồng bộ đồng hồ Pomodoro giữa nhiều tab/thiết bị.

---

## Prompt Chặng 5 — Knowledge Graph, Readiness Analytics, Recruiter Tour & CI/CD
> Đọc `_BLUEPRINT/01_PRODUCT_VISION_AND_FEATURES.md` (Mục 3) và `_BLUEPRINT/06_CV_AND_RECRUITER_SHOWCASE.md`.
> Hãy hoàn thiện **Chặng 5**:
> 1. Xây dựng **Interactive Knowledge Graph** nối Môn học ↔ Ghi chú (`[[wiki-links]]`) ↔ Tài liệu ↔ Lỗi sai ↔ Thuật toán, kèm ngăn kéo **Quick Scratchpad Canvas (`Alt + D`)**.
> 2. Xây dựng **Analytics Dashboard**: Study Heatmap 365 ngày (từ SQL RPC), Weakness Radar Chart, **Predictive Readiness Score**, Subject Mastery XP + Streak Freeze và **Weekly Wrap-up Card** xuất PNG.
> 3. Tạo **Recruiter 30s Guided Tour** cho Guest Mode + xuất **Báo cáo học kỳ PDF**.
> 4. Viết 3 bài **Playwright E2E Tests** và file `.github/workflows/ci.yml` hoàn chỉnh.
