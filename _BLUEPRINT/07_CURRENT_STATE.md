# 07. TRẠNG THÁI HIỆN TẠI (BÀN GIAO GIỮA CÁC PHIÊN VỚI CLAUDE OPUS 5.5)

- **Cập nhật lần cuối:** 2026-12-02
- **Nhánh Git hiện tại:** `main`
- **Chặng đang thực hiện:** CHẶNG 0 — Dựng Móng Dự án, Database & PWA Skeleton

## Đã hoàn thành
- Chốt toàn bộ bản thiết kế sản phẩm, kiến trúc Full-stack (v1.0 -> v2.0), 8 bài toán Backend khó và lộ trình 6 chặng trong `_BLUEPRINT/`.
- Tạo sẵn lược đồ PostgreSQL hoàn chỉnh tại `database/001_initial_schema.sql`.
- Tạo sẵn JSON Schema bộ đề (`contracts/portable_deck.schema.json`), bộ đề mẫu Mạng máy tính (`contracts/sample_deck_networks.json`) và dữ liệu hạt giống cho Guest Mode (`contracts/demo_seed_data.json`).
- Chuẩn bị bộ câu lệnh mẫu theo từng chặng tại `prompts/CLAUDE_OPUS_PROMPT_PACK.md`.

## Nhiệm vụ tiếp theo (Ưu tiên số 1)
- [ ] Khởi tạo khung Vite + React 19 + TypeScript (Strict) + Tailwind CSS + shadcn/ui + `vite-plugin-pwa`.
- [ ] Chạy `database/001_initial_schema.sql` trên Supabase và cấu hình `.env.local` từ `.env.example`.
- [ ] Dựng tầng `Repository Pattern` (`IRepository`, `LocalGuestRepository` nạp `demo_seed_data.json`, `SupabaseRepository`) và test cài đặt PWA ra Taskbar Windows.

## Vấn đề / Quyết định kỹ thuật mới phát sinh
- Đã chốt làm việc xuyên suốt cùng **Claude Opus 5.5** theo lộ trình cuốn chiếu v1.0 (dùng thật sau 3–4 tuần) -> v2.0 (nâng cấp đủ các phần Backend khó).
