# StudyOS — Tiến độ & Tính năng hiện có

> Cập nhật: **02/12/2026** · Phiên bản: `0.1.0` · Commit mới nhất: `ab5514a`
>
> File này dành cho người muốn biết nhanh **app đang dùng được gì**. Chi tiết kỹ thuật bàn giao giữa các phiên làm việc nằm ở [`_BLUEPRINT/07_CURRENT_STATE.md`](_BLUEPRINT/07_CURRENT_STATE.md); lộ trình đầy đủ ở [`_BLUEPRINT/05_MASTER_ROADMAP_PHASED.md`](_BLUEPRINT/05_MASTER_ROADMAP_PHASED.md).

---

## 1. Tiến độ theo lộ trình 6 chặng

| Chặng | Nội dung | Trạng thái |
| :--- | :--- | :--- |
| **0** | Móng dự án, Database, PWA, Guest/Cloud Mode | 🟡 **Code xong** — còn chạy schema trên Supabase thật + ghim Taskbar |
| **1** | Focus Dock bất tử, Web Audio, Micro-Log, `Ctrl + K` | 🟢 **Code xong** — chờ dùng thật vài buổi để tinh chỉnh |
| **2** | Môn học (CRUD) + Daily Pacer, Google Drive, Split Reader PDF/Markdown/LaTeX | ⚪ Chưa bắt đầu (cần Supabase chạy trước) |
| **3** | Thi thử Boss Fight, Mistake Vault, SM-2, Algo Tracker → **mốc v1.0** | ⚪ Chưa bắt đầu |
| **4** | Offline Sync, tìm kiếm FTS tiếng Việt, Drive Delta, Realtime → **v2.0** | ⚪ Chưa bắt đầu |
| **5** | Knowledge Graph, Analytics, Recruiter Tour, E2E + CI/CD | ⚪ Chưa bắt đầu |

**Ước lượng tổng thể:** ~2/6 chặng (≈ 30% khối lượng tới v2.0).

---

## 2. App đã làm được gì (góc nhìn người dùng)

### 🚪 Vào app
- **Trải nghiệm Demo không cần đăng nhập:** bấm 1 nút là vào ngay với dữ liệu mẫu (4 môn CNTT, ghi chú, lỗi sai, bài thuật toán) — hiện đầy đủ trong ~0,13 giây.
- **Dữ liệu Demo lưu ngay trên trình duyệt** (IndexedDB): tắt mạng vẫn dùng được; nút **"Đặt lại demo"** khôi phục dữ liệu gốc.
- **Cloud Mode (đăng nhập Google qua Supabase):** đã có sẵn luồng đăng nhập/đăng xuất và lưu dữ liệu lên PostgreSQL — *chỉ hoạt động khi đã cấu hình Supabase trong `.env.local`*, nếu chưa thì nút được làm mờ kèm hướng dẫn.
- App **nhớ chế độ đã chọn**: lần sau mở là vào thẳng, không hỏi lại.

### 📚 Trang Môn học
- Thẻ từng môn: mã môn, màu riêng, XP, **thanh tiến độ chương** (vd: Chương 7/10 — 70%).
- **Đếm ngược ngày thi** tự đổi màu theo độ gấp (≤ 21 ngày vàng, ≤ 7 ngày cam, hôm nay đỏ). Môn sắp thi nhất xếp lên đầu.
- Hiển thị **chuỗi ngày học liên tiếp** và **số lượt đóng băng streak**.
- *Chưa có:* thêm/sửa/xóa môn trên giao diện (Chặng 2).

### 🎧 Focus Dock (thanh tập trung ở đáy màn hình)
- **Pomodoro** 25/5 · 50/10 · 90/20 hoặc **Flowtime** (đếm xuôi, học đến khi hết mạch).
- **3 preset 1 cú bấm:** 🌙 Học khuya (50/10 + Zen + Gamma 40Hz + Brown noise + mưa) · ⚡ Cày thuật toán (45/10 + Beta 16Hz) · 🔥 Nước rút trước thi (35/5 + Zen + Alpha 10Hz).
- **Không bao giờ bị ngắt:** chuyển trang, đổi chế độ Demo/Cloud — đồng hồ và âm thanh vẫn chạy.
- **Đóng app giữa chừng vẫn không mất phiên:** mở lại đồng hồ chạy tiếp đúng giờ; nếu phiên đã hết lúc app đóng, app hỏi chốt phiên với đúng số phút.
- **Tiêu đề cửa sổ hiện giờ còn lại** (`🎯 24:13`) — thấy được cả khi thu nhỏ xuống Taskbar.
- Chuông báo hết phiên, tự chuyển sang giờ nghỉ.
- **Zen Mode:** ẩn sidebar và banner, chỉ còn nội dung + đồng hồ.

### 🔊 Bộ trộn âm thanh tập trung (trang Focus Studio)
- Âm thanh **tự tổng hợp bằng code (Web Audio API)** — không tải file nhạc nào, bật là phát ngay:
  - **Sóng não Binaural:** Alpha 10Hz (thư giãn) · Beta 16Hz (tập trung) · Gamma 40Hz (học sâu) — cần tai nghe.
  - **Brown Noise** (trầm ấm) · **Pink Noise** (như thác xa) · **Mưa rào** (lúc nặng lúc nhẹ).
- Thanh trượt riêng từng lớp + âm lượng tổng; mọi thay đổi đều chuyển mượt, không có tiếng "tách".
- *Lưu ý:* mỗi lần mở lại app cần bấm 🎧 để bật tiếng (trình duyệt không cho tự phát âm thanh).

### 📝 Chốt phiên 15 giây (Session Micro-Log)
- Hết phiên, app hỏi 2 câu: **"Vừa hoàn thành gì?"** và **"Phiên sau làm tiếp từ đâu?"** (`Ctrl + Enter` để lưu nhanh).
- Lần học sau, trang Focus Studio nhắc: **"Lần trước bạn hẹn làm tiếp: …"**.
- Danh sách **phiên gần đây** (số phút, môn, ghi chú). Có thể gắn phiên với một môn học.

### ⌨️ Bảng lệnh `Ctrl + K`
- Chuyển trang, bắt đầu/tạm dừng/kết thúc phiên, bật Zen, bật/tắt âm thanh, chọn preset, chọn sóng não, gắn môn cho phiên — **hoàn toàn bằng bàn phím**.
- **Tìm tiếng Việt không dấu và chữ viết tắt:** `mang may tinh` hay `mmt` đều ra *Mạng máy tính*.
- **Hiểu lệnh gõ tự nhiên:** `pomodoro 50p`, `bắt đầu 45 phút`, `flowtime`.

### 💻 Cài như app desktop
- Là **PWA**: cài từ Edge/Chrome, mở trong cửa sổ riêng, **ghim lên Taskbar Windows**, giao diện **Warm Dark** dịu mắt khi học khuya.
- Giao diện app đã được lưu đệm (Service Worker) — mở lại không cần tải lại từ mạng.

---

## 3. Chưa làm được (để khỏi kỳ vọng nhầm)

| Tính năng | Dự kiến |
| :--- | :--- |
| Thêm/sửa môn học, Daily Pacer chia việc theo ngày thi | Chặng 2 |
| Kết nối Google Drive, đọc PDF chia đôi màn hình, ghi chú Markdown + công thức toán | Chặng 2 |
| Tìm kiếm ghi chú/tài liệu trong `Ctrl + K` | Chặng 2 (cục bộ) · Chặng 4 (PostgreSQL) |
| Thi thử, Kho lỗi sai, Flashcard SM-2, theo dõi Codeforces | Chặng 3 |
| Ghi dữ liệu khi mất mạng ở Cloud Mode rồi tự đồng bộ, đồng bộ đồng hồ giữa máy tính và điện thoại | Chặng 4 |
| Biểu đồ nhiệt, Readiness Score, Knowledge Graph, tour cho nhà tuyển dụng | Chặng 5 |
| Bản online (Vercel/Netlify) — hiện chỉ chạy trên máy (`localhost`) | Chặng 3 |
| Thông báo hệ thống (Windows notification) khi hết phiên | Khi cần |

---

## 4. Điểm kỹ thuật nổi bật (cho CV / phỏng vấn)

- **Repository Pattern + Dual-Mode:** UI chỉ biết `IRepository`; Guest Mode chạy trên IndexedDB (Dexie), Cloud Mode chạy trên PostgreSQL (Supabase) — đổi chế độ không sửa dòng UI nào.
- **Validate mọi dữ liệu vào/ra bằng Zod:** file seed JSON, dòng trả về từ PostgreSQL, dữ liệu đọc lại từ localStorage, form Micro-Log.
- **Đồng hồ chống trôi:** tính theo mốc kết thúc tuyệt đối (`endTimestamp`) thay vì `setInterval` trừ 1 giây → đúng giờ kể cả khi trình duyệt bóp timer của tab ẩn hoặc máy vừa Sleep.
- **DSP âm thanh thuần:** bộ sinh Pink (Paul Kellet) / Brown noise, vòng lặp crossfade equal-power chống tiếng tách, Binaural pan trái/phải, ramp 80ms mọi thay đổi gain.
- **State "bất tử" ngoài React:** Zustand store + audio engine singleton nên remount component không ảnh hưởng.
- **Bảo mật:** RLS bật trên mọi bảng; client chỉ dùng anon key; Refresh Token Google sẽ chỉ nằm phía server (Chặng 2).
- **Một bug thật được test bắt:** class lỗi tên `NotFoundError` bị Dexie âm thầm đổi thành lỗi nội bộ (trùng tên lỗi chuẩn IndexedDB) → đổi tên thành `EntityNotFoundError`.

---

## 5. Chất lượng mã nguồn

| Chỉ số | Hiện tại |
| :--- | :--- |
| TypeScript | `strict` + `noUncheckedIndexedAccess`, **0 lỗi**, không dùng `any` |
| Unit test (Vitest) | **70/70 pass** trong 8 file |
| Build production | ✅ (~240 KB gzip) |
| Smoke test giao diện | ✅ Chạy tự động trên Edge headless, 0 lỗi console |
| Quy mô | ~3.300 dòng TypeScript/TSX trong 42 file |

**Phân bổ test:**

| File test | Kiểm tra gì | Số test |
| :--- | :--- | ---: |
| `search.test.ts` | Bỏ dấu tiếng Việt, xếp hạng, viết tắt, lệnh "pomodoro 50p" | 18 |
| `timer.test.ts` | Pomodoro/Flowtime, pause/resume, tab ngủ quá giờ | 14 |
| `examCountdown.test.ts` | Đếm ngày thi theo ngày lịch, qua năm, mức độ gấp | 9 |
| `noise.test.ts` | Bộ sinh nhiễu, vòng lặp liền mạch, tần số Binaural | 8 |
| `localGuestRepository.test.ts` | Nạp dữ liệu demo 1 lần, tạo/sửa môn, đặt lại demo | 7 |
| `focusStore.test.ts` | Micro-Log khi hết giờ, preset, lưu/khôi phục trạng thái | 6 |
| `demoSeed.test.ts` | File dữ liệu mẫu đúng hợp đồng | 4 |
| `supabaseMappers.test.ts` | Chuyển dữ liệu PostgreSQL ↔ app, RLS `user_id` | 4 |

---

## 6. Lịch sử commit

| Commit | Nội dung |
| :--- | :--- |
| `ab5514a` | Chặng 1 — Focus Dock, Web Audio DSP, Micro-Log, Command Palette |
| `318e913` | Chặng 0 — Khung PWA, Repository Pattern Dual-Mode, Guest Demo |
| `cf048cb` | Nhập bộ thiết kế (blueprint), schema PostgreSQL, contracts |

---

## 7. Chạy thử trên máy

```bash
npm install
npm run dev          # phát triển: http://localhost:5173
npm test             # chạy 70 unit test
npm run build && npm run preview   # bản production + PWA: http://localhost:4173
```

Bấm **"Trải nghiệm Demo"** để dùng ngay, không cần cấu hình gì thêm.
