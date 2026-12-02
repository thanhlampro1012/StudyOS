# 07. TRẠNG THÁI HIỆN TẠI (BÀN GIAO GIỮA CÁC PHIÊN VỚI CLAUDE OPUS 5.5)

- **Cập nhật lần cuối:** 2026-12-02
- **Nhánh Git hiện tại:** `main` — mỗi commit đều được push ngay lên GitHub (`origin`)
- **Chặng đang thực hiện:** CHẶNG 1 — Focus Studio & Command Center (**code xong, chờ chủ dự án dùng thử thật**). Chặng 0 còn phần Supabase + ghim Taskbar do chủ dự án tự làm.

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

## Nhiệm vụ tiếp theo (Ưu tiên số 1)

- [ ] **(Chủ dự án tự làm)** Tạo project Supabase, chạy `database/001_initial_schema.sql`, bật Google provider, tạo `.env.local` từ `.env.example`. Sau đó thử Cloud Mode (ghi `focus_sessions` lên PostgreSQL).
- [ ] **(Chủ dự án tự làm)** `npm run build && npm run preview` -> mở `http://localhost:4173` -> "Cài đặt ứng dụng" -> ghim Taskbar. Dùng thật Focus Dock vài buổi tối + đeo tai nghe nghe thử Binaural/Noise, báo lại cảm nhận âm lượng mặc định.
- [ ] **Chặng 2:** CRUD Môn học + Exam Countdown & Daily Pacer, Google Drive Picker, Split Reader (PDF + Markdown/KaTeX/shiki), `Alt+N` Quick Capture, Edge Functions OAuth Refresh (cần Supabase đã chạy).

## Vấn đề / Quyết định kỹ thuật mới phát sinh

- **Không đặt tên class lỗi là `NotFoundError`:** Dexie tự đổi lỗi mang tên chuẩn IndexedDB thành `Dexie.NotFoundError`, mất `instanceof`. Đã dùng `EntityNotFoundError`.
- **Focus Dock "bất tử" đạt được bằng state ngoài React** (Zustand module + `audioEngine` singleton), không phụ thuộc vị trí component -> remount `AppShell` khi đổi chế độ không ảnh hưởng. `audioOn` cố ý KHÔNG lưu (trình duyệt cấm tự phát tiếng khi chưa có thao tác người dùng); mở lại app phải bấm 🎧.
- Flowtime dùng `endTimestamp: null` (không dùng `Infinity` vì JSON hóa thành `null`, hỏng khi persist).
- Command Palette chưa tìm ghi chú vì chưa có trang đích (Split Reader — Chặng 2). Cloud Mode sẽ đổi sang RPC `search_workspace` ở Chặng 4.
- Tự viết palette thay vì `cmdk`/shadcn `command` để chủ động tìm kiếm không dấu + lệnh tự nhiên; vẫn chưa cài component shadcn nào.
- Bundle chính ~240 KB gzip (cảnh báo > 500 KB chưa nén). Cân nhắc lazy-load `@supabase/supabase-js` + route-level code splitting ở Chặng 2.
- Chưa có Web Notification khi hết phiên (chỉ có chuông + tiêu đề cửa sổ) — có thể thêm khi dùng thật thấy cần.
