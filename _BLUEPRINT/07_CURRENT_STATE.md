# 07. TRẠNG THÁI HIỆN TẠI (BÀN GIAO GIỮA CÁC PHIÊN VỚI CLAUDE OPUS 5.5)

- **Cập nhật lần cuối:** 2026-12-02
- **Nhánh Git hiện tại:** `main` (commit đầu `cf048cb` = blueprint; code Chặng 0 chưa commit)
- **Chặng đang thực hiện:** CHẶNG 0 — Dựng Móng Dự án, Database & PWA Skeleton (**phần Frontend đã xong, còn phần Supabase**)

## Môi trường

- Node.js 26.14 LTS + npm 11 (cài qua winget). Nếu terminal báo `node: command not found` -> mở lại VS Code để nhận PATH mới.
- Phiên bản thư viện chính: React 19.3, Vite 8, TypeScript 7, Tailwind 4, TanStack Query 5, Zustand 5, Zod 4, Dexie 4, React Router 8, Vitest 5, vite-plugin-pwa 2.
- Lệnh: `npm run dev` · `npm run typecheck` · `npm test` · `npm run build && npm run preview` (test PWA).

## Đã hoàn thành

- Chốt toàn bộ bản thiết kế sản phẩm, kiến trúc, lược đồ DB, contracts và prompt pack (xem `_BLUEPRINT/`, `database/`, `contracts/`, `prompts/`).
- **Chặng 0 — Frontend skeleton:**
  - Vite + React 19 + TS strict (`noUncheckedIndexedAccess`, không có `any`) + Tailwind v4 với theme **Warm Dark** đặt tên biến chuẩn shadcn/ui (`components.json` sẵn sàng cho `npx shadcn add <component>`).
  - PWA: `vite-plugin-pwa` (`display: standalone`, bộ icon 64/192/512 + maskable sinh từ `public/favicon.svg` bằng `npm run generate-pwa-assets`), Workbox precache App Shell.
  - **Repository Pattern:** `src/repositories/IRepository.ts` + `LocalGuestRepository` (Dexie, seed lười + idempotent theo `meta.version` của seed, `reset()`) + `SupabaseRepository` (PostgREST, map snake_case <-> camelCase và validate Zod tại `repositories/supabase/mappers.ts`) + factory `createRepository(mode)`.
  - **Dual-Mode:** `sessionStore` (Zustand, nhớ chế độ trong localStorage có validate Zod), `AuthProvider` (Supabase Auth Google, tự vô hiệu khi thiếu `.env.local`), `RepositoryProvider`; queryKey luôn có `repo.mode` để cache Guest/Cloud không lẫn nhau.
  - UI: Màn hình chào (Trải nghiệm Demo / Đăng nhập Google), `ModeBanner` (Đặt lại demo, chuyển chế độ), `AppShell` (sidebar + `FocusDockSlot` ngoài `<Outlet/>`), trang Môn học với Exam Countdown + tiến độ chương.
  - **Kiểm chứng:** `tsc --noEmit` sạch · Vitest 24/24 (seed contract, LocalGuestRepository trên fake-indexeddb, Supabase mappers, examCountdown) · `vite build` OK · smoke test Edge headless: bấm Demo -> 4 môn hiện sau ~130ms, Service Worker active, không lỗi console.

## Nhiệm vụ tiếp theo (Ưu tiên số 1)

- [ ] **(Chủ dự án tự làm)** Tạo project Supabase, chạy `database/001_initial_schema.sql` trong SQL Editor, bật Google provider ở Authentication, copy `.env.example` -> `.env.local` điền `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY`. Sau đó thử luồng Cloud Mode.
- [ ] **(Chủ dự án tự làm)** `npm run build && npm run preview` -> mở `http://localhost:4173` bằng Edge/Chrome -> biểu tượng "Cài đặt ứng dụng" trên thanh địa chỉ -> ghim lên Taskbar (DoD Chặng 0).
- [ ] Commit code Chặng 0.
- [ ] Bắt đầu **Chặng 1** (Focus Dock + Web Audio + Command Palette) — xem `prompts/CLAUDE_OPUS_PROMPT_PACK.md`.

## Vấn đề / Quyết định kỹ thuật mới phát sinh

- Đã chốt làm việc xuyên suốt cùng **Claude Opus 5.5** theo lộ trình cuốn chiếu v1.0 -> v2.0.
- **Không đặt tên class lỗi là `NotFoundError`:** Dexie tự đổi mọi lỗi mang tên chuẩn của IndexedDB thành `Dexie.NotFoundError`, làm mất `instanceof`. Đã dùng `EntityNotFoundError` (test bắt được).
- **Chặng 1 cần lưu ý:** `RepositoryProvider` đang có `key={mode}` -> đổi chế độ Guest/Cloud sẽ remount `AppShell`. Focus Dock (AudioContext + Pomodoro) nên đặt **phía trên** `ModeGate` trong `App.tsx` để đổi chế độ cũng không ngắt âm thanh.
- Bundle chính ~224 KB gzip (cảnh báo > 500 KB chưa nén). Dữ liệu seed đã tách chunk riêng; cân nhắc lazy-load `@supabase/supabase-js` và route-level code splitting khi thêm tính năng ở Chặng 1–2.
- Tạm thời chưa cài component shadcn nào (chưa cần); thêm dần bằng `npx shadcn add button dialog command ...` khi làm Command Palette ở Chặng 1.
