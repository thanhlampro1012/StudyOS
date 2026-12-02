# StudyOS — Personal Learning Operating System (Full-Stack Blueprint & AI Workspace)

Bộ khung thiết kế toàn diện cho **StudyOS**: một ứng dụng web học tập cá nhân (cài đặt trực tiếp lên thanh Taskbar Windows qua **PWA**, có lộ trình nâng cấp lên **Tauri Desktop**), kết hợp quản lý môn học & kho tài liệu Google Drive, phòng luyện thi thử + kho lỗi sai, theo dõi thuật toán theo lặp ngắt quãng (SM-2), và không gian tập trung chạy nền bằng **Web Audio API**.

Dự án được thiết kế để:
1. **Dùng thật hằng ngày** từ cuối tuần 1–2 (gắn lên Taskbar, mở máy là vào học ngay).
2. **Làm việc mượt mà cùng Claude Opus 5.5** (cả Claude Code trong VS Code lẫn Claude Web) nhờ bộ tài liệu chuẩn hóa trong `_BLUEPRINT/` và `CLAUDE.md`.
3. **Đạt chuẩn Production-Grade cho GitHub & CV**: phủ trọn từ v1.0 tinh gọn (React + TypeScript + Supabase + PWA) tới v2.0 nâng cao (Server-side Google OAuth Refresh Token, Offline-First Sync Queue, PostgreSQL Full-Text Search tiếng Việt không dấu, Drive Delta Sync, Web Workers, Vitest + Playwright + GitHub Actions CI/CD).

---

## Cấu trúc thư mục trong gói này

```text
StudyOS/
├── CLAUDE.md                                   # Luật làm việc & kiến trúc cốt lõi cho Claude Opus 5.5
├── README.md                                   # Tài liệu khởi động nhanh
├── .gitignore                                  # Chuẩn Node/Vite/TypeScript/Supabase/Tauri
├── .env.example                                # Mẫu biến môi trường (Frontend + Backend/Edge)
├── _BLUEPRINT/
│   ├── 01_PRODUCT_VISION_AND_FEATURES.md       # Đầy đủ tính năng lõi + 6 tính năng "gây nghiện & ăn điểm CV"
│   ├── 02_SYSTEM_ARCHITECTURE_AND_TECH_STACK.md# Kiến trúc toàn hệ thống v1.0 -> v2.0 + cấu trúc thư mục code
│   ├── 03_DATABASE_SCHEMA_AND_RLS.md           # Giải thích 13 bảng PostgreSQL, Index, RLS, FTS & SQL Views
│   ├── 04_BACKEND_HARD_PROBLEMS_GUIDE.md       # Giải pháp chi tiết 8 bài toán Backend/System khó nhất
│   ├── 05_MASTER_ROADMAP_PHASED.md             # Lộ trình 6 chặng (v1.0 -> v2.0) + Fast-Track + Lộ trình học đệm
│   ├── 06_CV_AND_RECRUITER_SHOWCASE.md         # Chiến lược Guest Mode, Recruiter Tour 30s, Testing & CI/CD
│   └── 07_CURRENT_STATE.md                     # File bàn giao trạng thái giữa các phiên với Claude Opus 5.5
├── database/
│   └── 001_initial_schema.sql                  # Script PostgreSQL/Supabase hoàn chỉnh (bảng, index, RLS, RPC)
├── contracts/
│   ├── portable_deck.schema.json               # JSON Schema cho xuất/nhập bộ đề & Flashcard (validate bằng Zod)
│   ├── sample_deck_networks.json               # Bộ đề mẫu Mạng máy tính (VLSM & TCP/IP)
│   └── demo_seed_data.json                     # Dữ liệu mẫu cho Guest/Demo Mode (4 môn học CNTT)
└── prompts/
    └── CLAUDE_OPUS_PROMPT_PACK.md              # Bộ câu lệnh chuẩn copy-paste theo từng chặng cho Claude Opus 5.5
```

---

## Cách bắt đầu ngay trong 5 phút
1. Giải nén `StudyOS/` vào thư mục làm việc của bạn.
2. Khởi tạo Git: `git init` và mở thư mục `StudyOS/` bằng **VS Code**.
3. Mở **Claude Code** (Claude Opus 5.5) và gõ:
   > `"Đọc CLAUDE.md và _BLUEPRINT/07_CURRENT_STATE.md, sau đó hướng dẫn tôi kiểm tra môi trường và bắt đầu Chặng 0."`
4. Khi cần bàn thiết kế sâu trước khi code (ví dụ Sync Engine hay OAuth Refresh Flow), kéo thả file tương ứng trong `_BLUEPRINT/` vào **Claude Web (Opus 5.5)** để chốt Spec, rồi đưa về Claude Code thực thi.
