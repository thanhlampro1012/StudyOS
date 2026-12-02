# 02. KIẾN TRÚC HỆ THỐNG & CÔNG NGHỆ (TỪ V1.0 ĐẾN V2.0 NÂNG CAO)

## 1. Sơ đồ Kiến trúc Tổng thể

```text
┌──────────────────────────────────────────────────────────────────────────┐
│                     CLIENT LAYER (React 19 + Vite + PWA)                 │
│  ┌──────────────┐ ┌──────────────┐ ┌─────────────────┐ ┌──────────────┐  │
│  │ AppShell +   │ │ Command      │ │ Split PDF/MD    │ │ Exam Engine  │  │
│  │ Focus Dock   │ │ Palette ^K   │ │ + Knowledge     │ │ + Mistake    │  │
│  │ (Web Audio)  │ │ + Zen Mode   │ │   Graph + Board │ │   Vault      │  │
│  └──────┬───────┘ └──────┬───────┘ └────────┬────────┘ └──────┬───────┘  │
│         └────────────────┴──────────────────┴─────────────────┘          │
│                                    │                                     │
│                    ┌───────────────▼────────────────┐                    │
│                    │   Repository & Query Layer     │                    │
│                    │  (TanStack Query + Zod +       │                    │
│                    │   Optimistic UI + Zustand)     │                    │
│                    └───────┬────────────────┬───────┘                    │
│            [Guest Mode]    │                │   [Cloud / Offline Mode]   │
│         ┌──────────────────▼──┐          ┌──▼─────────────────────────┐  │
│         │ LocalGuestRepository│          │ Offline-First Sync Engine  │  │
│         │ (Dexie / IndexedDB) │          │ (IndexedDB Queue + Delta)  │  │
│         └─────────────────────┘          └──────────────┬─────────────┘  │
│  ┌──────────────────────────────────────────────────────┼─────────────┐  │
│  │ Web Workers: PDF Parsing / Deck Validation / Analytics Compute     │  │
│  │ Service Worker (Workbox): App Shell Cache + Offline PDF Pinning    │  │
│  └──────────────────────────────────────────────────────┼─────────────┘  │
└─────────────────────────────────────────────────────────┼────────────────┘
                                                          │ HTTPS / WSS (JWT)
┌─────────────────────────────────────────────────────────▼────────────────┐
│              BACKEND & EDGE LAYER (Supabase / Node.js API)               │
│  ┌─────────────────────┐  ┌─────────────────────────┐  ┌──────────────┐  │
│  │ Auth & OAuth Broker │  │ Google Drive Sync Proxy │  │ External API │  │
│  │ - Google OAuth 2.0  │  │ - Delta Sync changes.   │  │   Cacher     │  │
│  │ - AES-256-GCM       │  │   list (pageToken)      │  │ - Codeforces │  │
│  │   Refresh Tokens    │  │ - Token Auto-Refresh    │  │ - Cron Jobs  │  │
│  └──────────┬──────────┘  └────────────┬────────────┘  └──────┬───────┘  │
│             └──────────────────────────┼──────────────────────┘          │
│  ┌─────────────────────────────────────▼──────────────────────────────┐  │
│  │                     PostgreSQL 16 (Supabase)                       │  │
│  │  • 13 Relational Tables + Strict Row Level Security (RLS)          │  │
│  │  • Full-Text Search Tiếng Việt (unaccent + pg_trgm + GIN Index)    │  │
│  │  • SQL RPC / Materialized Views (Heatmap, Streak, Readiness Score) │  │
│  │  • Realtime Channels (WebSockets đồng bộ Pomodoro & Active Task)   │  │
│  └────────────────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Lộ trình tiến hóa Kiến trúc (Không phải đập đi xây lại)

- **Phiên bản v1.0 (Tuần 1–4 — Ra mắt dùng thật ngay):**
  - Frontend: React + Vite + TypeScript + Tailwind + PWA (Pin to Taskbar).
  - Backend: **Supabase** (PostgreSQL + RLS + Google Auth + Supabase Edge Functions cho OAuth Refresh Token).
  - Offline: Guest Mode hoàn chỉnh trên IndexedDB + Caching cơ bản qua Service Worker.
- **Phiên bản v2.0 (Tuần 5–8 — Nâng cấp Full-stack chuẩn Production/CV):**
  - Bổ sung **Offline-First Sync Engine** (hàng đợi mutation trong IndexedDB + Conflict Resolution) và **Realtime Pomodoro Sync** qua WebSockets.
  - Bổ sung **PostgreSQL Full-Text Search tiếng Việt không dấu** (`unaccent` + `pg_trgm`) và **Google Drive Delta Sync** (`changes.list`).
  - Tách tác vụ nặng sang **Web Workers** + **Offline PDF Pinning** (Cache Storage).
  - Bổ sung **Vitest + Playwright E2E + GitHub Actions CI/CD + Sentry**.
  - *(Tùy chọn v2.1)*: Tách thêm 1 Backend Service độc lập bằng **Node.js (Fastify/NestJS) + Prisma/Drizzle** nếu muốn khoe sâu kỹ năng Backend thuần, hoặc bọc thành app desktop native bằng **Tauri**.

---

## 3. Stack Công nghệ Chi tiết & Lý do chọn

| Lớp | Công nghệ | Lý do chọn (Chuẩn CV & Học tốt ở năm hai) |
| :--- | :--- | :--- |
| **Core UI** | React 19 + Vite + TypeScript (Strict) | Nhanh, chuẩn doanh nghiệp, rèn tư duy kiểu tĩnh. |
| **Styling & Components** | Tailwind CSS + Radix UI / shadcn/ui + Lucide Icons | Giao diện đẹp, chuyên nghiệp, hỗ trợ phím tắt & accessibility sẵn. |
| **State & Data** | TanStack Query v5 + Zustand + Zod | Bộ ba chuẩn mực quản lý Server State, UI State và Runtime Validation. |
| **Local DB & Offline** | Dexie.js (IndexedDB) + `vite-plugin-pwa` (Workbox) | Hỗ trợ Guest Mode, Offline Queue và cài đặt PWA ra Taskbar. |
| **Database & Realtime** | PostgreSQL 16 (Supabase) + RLS + Realtime | Học sâu SQL quan hệ, Index, Trigger, View và bảo mật tầng DB. |
| **Backend Logic** | Supabase Edge Functions (TypeScript/Deno) hoặc Node.js API | Xử lý bí mật server-side (Refresh Token, Codeforces Cache, Drive Sync). |
| **Học tập & Trực quan** | `pdfjs-dist`, `react-markdown`, `katex`, `shiki`, `recharts`, `react-force-graph-2d` | Đọc PDF mượt, công thức toán chuẩn, code block đẹp, biểu đồ & Knowledge Graph. |
| **Âm thanh** | **Web Audio API thuần** | Không phụ thuộc thư viện ngoài, tạo sóng não & noise 0 độ trễ. |
| **Testing & DevOps** | Vitest + Testing Library + Playwright + GitHub Actions + Sentry | Bảo chứng chất lượng kỹ thuật khi nhà tuyển dụng đọc GitHub. |

---

## 4. Cấu trúc Thư mục Mã nguồn Đề xuất

```text
StudyOS/
├── src/
│   ├── app/                        # AppShell, Router, Providers, Persistent Focus Dock
│   ├── features/
│   │   ├── subjects/               # Quản lý môn học, Exam Countdown & Pacer
│   │   ├── drive-vault/            # Google Picker, Drive Tree, Offline PDF Pinning
│   │   ├── reader-notes/           # Split PDF.js + Markdown/LaTeX/Code + Quick Capture
│   │   ├── exam-engine/            # Boss Fight Mode, Grader, Post-Mortem, Portable Decks
│   │   ├── mistake-vault/          # Kho lỗi sai, phân loại lỗi, sinh đề ôn lỗi sai
│   │   ├── algo-tracker/           # Codeforces sync, SM-2 scheduler, Snippet Vault
│   │   ├── focus-studio/           # Web Audio DSP Engine, Pomodoro, Study Presets, Micro-Log
│   │   ├── knowledge-graph/        # Đồ thị liên kết tri thức + Quick Scratchpad Canvas
│   │   ├── analytics/              # Heatmap, Weakness Radar, Readiness Score, Weekly Wrap-up
│   │   └── demo-tour/              # Guest Mode banner & Recruiter 30s Guided Tour
│   ├── repositories/               # Interface IRepository + SupabaseRepo + LocalGuestRepo
│   ├── sync/                       # Offline Mutation Queue, Conflict Resolver, Network Monitor
│   ├── workers/                    # pdfParser.worker.ts, deckValidator.worker.ts
│   ├── lib/                        # supabaseClient, dexieDb, sm2.ts, readiness.ts, audioEngine.ts
│   └── types/                      # Zod schemas & TypeScript types sinh từ PostgreSQL
├── supabase/
│   ├── migrations/                 # SQL migrations (bắt đầu từ database/001_initial_schema.sql)
│   └── functions/
│       ├── google-oauth-exchange/  # Đổi auth code -> lưu Refresh Token mã hóa AES-256-GCM
│       ├── google-drive-token/     # Tự động gia hạn Access Token cho client
│       ├── google-drive-delta/     # Đồng bộ Drive bằng changes.list (pageToken)
│       └── codeforces-sync/        # Kéo & cache dữ liệu Codeforces chống Rate Limit
├── tests/
│   ├── unit/                       # Vitest: sm2, readiness, examGrader, syncQueue, zodSchemas
│   └── e2e/                        # Playwright: guest-tour, exam-flow, focus-dock-persistence
└── .github/workflows/ci.yml        # Tự động chạy lint -> typecheck -> unit test -> build
```
