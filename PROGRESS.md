# StudyOS — Tiến độ & Tính năng hiện có

> Cập nhật: **02/12/2026** · Phiên bản: `0.2.0` · Commit mới nhất: `40f9dfa`
>
> File này dành cho người muốn biết nhanh **app đang dùng được gì**. Chi tiết kỹ thuật bàn giao giữa các phiên làm việc nằm ở [`_BLUEPRINT/07_CURRENT_STATE.md`](_BLUEPRINT/07_CURRENT_STATE.md); lộ trình đầy đủ ở [`_BLUEPRINT/05_MASTER_ROADMAP_PHASED.md`](_BLUEPRINT/05_MASTER_ROADMAP_PHASED.md).

---

## 1. Tiến độ theo lộ trình 6 chặng

| Chặng | Nội dung | Trạng thái |
| :--- | :--- | :--- |
| **0** | Móng dự án, Database, PWA, Guest/Cloud Mode | 🟡 **Code xong** — còn chạy schema trên Supabase thật + ghim Taskbar |
| **1** | Focus Dock bất tử, Web Audio, Micro-Log, `Ctrl + K` | 🟢 **Code xong** — chờ dùng thật vài buổi để tinh chỉnh |
| **2** | Môn học (CRUD) + Daily Pacer, Split Reader PDF/Markdown/LaTeX, `Alt+N`, Google Drive | 🟡 **~70%** — phần chạy trên máy đã xong; còn Google Drive Picker + OAuth Refresh (cần Supabase) |
| **3** | Thi thử Boss Fight, Mistake Vault, SM-2, Algo Tracker → **mốc v1.0** | ⚪ Chưa bắt đầu (bảng thẻ SM-2 đã sẵn) |
| **4** | Offline Sync, tìm kiếm FTS tiếng Việt, Drive Delta, Realtime → **v2.0** | ⚪ Chưa bắt đầu |
| **5** | Knowledge Graph, Analytics, Recruiter Tour, E2E + CI/CD | ⚪ Chưa bắt đầu |

**Ước lượng tổng thể:** ~2,7/6 chặng (≈ 42% khối lượng tới v2.0).

---

## 2. App đã làm được gì (góc nhìn người dùng)

### 🚪 Vào app

- **Trải nghiệm Demo không cần đăng nhập:** bấm 1 nút là vào ngay với dữ liệu mẫu (4 môn CNTT, ghi chú, lỗi sai, bài thuật toán) — hiện đầy đủ trong ~0,13 giây.
- **Dữ liệu Demo lưu ngay trên trình duyệt** (IndexedDB): tắt mạng vẫn dùng được; nút **"Đặt lại demo"** khôi phục dữ liệu gốc.
- **Cloud Mode (đăng nhập Google qua Supabase):** đã có sẵn luồng đăng nhập/đăng xuất và lưu dữ liệu lên PostgreSQL — *chỉ hoạt động khi đã cấu hình Supabase trong `.env.local`*, nếu chưa thì nút được làm mờ kèm hướng dẫn.
- App **nhớ chế độ đã chọn**: lần sau mở là vào thẳng, không hỏi lại.

### 📚 Trang Môn học

- **Thêm / sửa / lưu trữ môn** ngay trên giao diện: mã môn, tên, màu, ngày thi, số chương. Bấm là thấy ngay (cập nhật lạc quan), lỗi thì tự hoàn tác.
- **Đếm ngược ngày thi** tự đổi màu theo độ gấp (≤ 21 ngày vàng, ≤ 7 ngày cam, hôm nay đỏ). Môn sắp thi nhất xếp lên đầu.
- **Daily Pacer:** tự chia số chương còn lại theo số ngày tới thi (chừa 2 ngày ôn cuối) → "Hôm nay cần 1 chương", cảnh báo khi tải quá nặng. Nút **"+1 chương"** khi học xong.
- Thanh tiến độ chương, XP, **chuỗi ngày học** và **lượt đóng băng streak**.

### 📖 Split Reader — đọc PDF + ghi chú chia đôi màn hình

- **Mở PDF từ máy** (giáo trình, slide, đề cương — chọn nhiều file một lúc, tối đa 150 MB/file). File được **lưu ngay trong app**: lần sau mở không cần chọn lại, **không cần mạng**.
- **Tự nhớ trang đang đọc** của từng tài liệu và hiện **% đã đọc** trong danh sách. F5 hay tắt app mở lại vẫn đúng trang.
- Đọc mượt: tự vừa khung, phóng to/thu nhỏ, lật trang bằng phím ← →, gõ số trang để nhảy. **Bôi đen / copy được chữ** trên PDF.
- **Gắn tài liệu vào môn học** → cột bên phải tự hiện ghi chú của môn đó.
- **Ghi chú Markdown** tự lưu sau 0,8 giây ngừng gõ, có tab **Viết / Xem**:
  - **Công thức toán LaTeX:** `$2^{32-26}$`, khối `$$\sum ...$$`.
  - **Code tô màu** C++, Python, Java, JS/TS, SQL… như trong VS Code.
  - **Liên kết ghi chú `[[Tên ghi chú]]`:** bấm để mở; chưa có thì hỏi tạo mới.
- **`Alt + N` — Quick Capture:** bôi đen chữ trên PDF rồi bấm `Alt + N` → hộp tạo **thẻ ôn tập** điền sẵn (thuật ngữ ngắn vào mặt trước, đoạn dài vào mặt sau), tự ghi nhớ **tài liệu + số trang**. `Ctrl + Enter` để lưu. Góc PDF hiện số thẻ đã tạo từ tài liệu.
- *Chưa có:* mở PDF từ **Google Drive** (cần Supabase), màn hình **ôn thẻ** theo lịch SM-2 (Chặng 3).

### 🎧 Focus Dock (thanh tập trung ở đáy màn hình)

- **Pomodoro** 25/5 · 50/10 · 90/20 hoặc **Flowtime** (đếm xuôi, học đến khi hết mạch).
- **3 preset 1 cú bấm:** 🌙 Học khuya (50/10 + Zen + Gamma 40Hz + Brown noise + mưa) · ⚡ Cày thuật toán (45/10 + Beta 16Hz) · 🔥 Nước rút trước thi (35/5 + Zen + Alpha 10Hz).
- **Không bao giờ bị ngắt:** chuyển trang (kể cả khi đang đọc PDF), đổi chế độ Demo/Cloud — đồng hồ và âm thanh vẫn chạy.
- **Đóng app giữa chừng vẫn không mất phiên:** mở lại đồng hồ chạy tiếp đúng giờ; nếu phiên đã hết lúc app đóng, app hỏi chốt phiên với đúng số phút.
- **Tiêu đề cửa sổ hiện giờ còn lại** (`🎯 24:13`) — thấy được cả khi thu nhỏ xuống Taskbar.
- Chuông báo hết phiên, tự chuyển sang giờ nghỉ. **Zen Mode:** ẩn sidebar và banner.

### 🔊 Bộ trộn âm thanh tập trung (trang Focus Studio)

- Âm thanh **tự tổng hợp bằng code (Web Audio API)** — không tải file nhạc nào, bật là phát ngay:
  - **Sóng não Binaural:** Alpha 10Hz (thư giãn) · Beta 16Hz (tập trung) · Gamma 40Hz (học sâu) — cần tai nghe.
  - **Brown Noise** (trầm ấm) · **Pink Noise** (như thác xa) · **Mưa rào** (lúc nặng lúc nhẹ).
- Thanh trượt riêng từng lớp + âm lượng tổng; mọi thay đổi đều chuyển mượt, không có tiếng "tách".
- *Lưu ý:* mỗi lần mở lại app cần bấm 🎧 để bật tiếng (trình duyệt không cho tự phát âm thanh).

### 📝 Chốt phiên 15 giây (Session Micro-Log)

- Hết phiên, app hỏi 2 câu: **"Vừa hoàn thành gì?"** và **"Phiên sau làm tiếp từ đâu?"** (`Ctrl + Enter` để lưu nhanh).
- Lần học sau, trang Focus Studio nhắc: **"Lần trước bạn hẹn làm tiếp: …"**. Danh sách **phiên gần đây**, gắn phiên với môn học.

### ⌨️ Bảng lệnh `Ctrl + K`

- Chuyển trang (cả **Split Reader**), bắt đầu/tạm dừng/kết thúc phiên, bật Zen, bật/tắt âm thanh, chọn preset, chọn sóng não, gắn môn cho phiên — **hoàn toàn bằng bàn phím**.
- **Tìm tiếng Việt không dấu và chữ viết tắt:** `mang may tinh` hay `mmt` đều ra *Mạng máy tính*.
- **Hiểu lệnh gõ tự nhiên:** `pomodoro 50p`, `bắt đầu 45 phút`, `flowtime`.

### 💻 Cài như app desktop

- Là **PWA**: cài từ Edge/Chrome, mở trong cửa sổ riêng, **ghim lên Taskbar Windows**, giao diện **Warm Dark** dịu mắt khi học khuya.
- **Chạy hoàn toàn offline** sau lần mở đầu tiên (đã kiểm chứng: tắt server vẫn mở được app).

---

## 3. Chưa làm được (để khỏi kỳ vọng nhầm)

| Tính năng | Dự kiến |
| :--- | :--- |
| Kết nối Google Drive (chọn file giáo trình trên Drive, không bị văng đăng nhập) | Chặng 2 — cần Supabase |
| Tìm ghi chú / tài liệu trong `Ctrl + K` | Chặng 2 (cục bộ) · Chặng 4 (PostgreSQL) |
| Màn hình ôn thẻ SM-2, Thi thử, Kho lỗi sai, theo dõi Codeforces | Chặng 3 |
| Ghi dữ liệu khi mất mạng ở Cloud Mode rồi tự đồng bộ, đồng bộ đồng hồ giữa máy tính và điện thoại | Chặng 4 |
| Biểu đồ nhiệt, Readiness Score, Knowledge Graph, tour cho nhà tuyển dụng | Chặng 5 |
| Bản online (Vercel/Netlify) — hiện chỉ chạy trên máy (`localhost`) | Chặng 3 |
| Thông báo hệ thống (Windows notification) khi hết phiên | Khi cần |

---

## 4. Điểm kỹ thuật nổi bật (cho CV / phỏng vấn)

- **Repository Pattern + Dual-Mode:** UI chỉ biết `IRepository`; Guest Mode chạy trên IndexedDB (Dexie), Cloud Mode chạy trên PostgreSQL (Supabase) — đổi chế độ không sửa dòng UI nào. Môn học, ghi chú, phiên tập trung, thẻ SM-2 đều đi qua đây.
- **Validate mọi dữ liệu vào/ra bằng Zod:** file seed JSON, dòng trả về từ PostgreSQL (kể cả `NUMERIC` trả về dạng chuỗi), localStorage, form, file PDF (kiểm tra chữ ký `%PDF-` chứ không tin đuôi file).
- **Migration IndexedDB có test:** Dexie v1 → v4; v3 tự bổ sung `updatedAt` cho ghi chú cũ trên máy đã cài bản trước — test giả lập đúng máy người dùng cũ.
- **Optimistic Update có rollback** (TanStack Query) cho môn học; autosave ghi chú có debounce + lưu nốt khi rời trang, không mất chữ.
- **Hiệu năng:** pdf.js render trên **Web Worker**; trang Reader **lazy-load** (~276 KB gzip, chỉ tải khi mở); bộ tô màu code tải từng ngôn ngữ khi cần; file PDF lưu ở IndexedDB riêng, tách metadata khỏi dữ liệu nhị phân để danh sách mở tức thì.
- **Đồng hồ chống trôi:** tính theo mốc kết thúc tuyệt đối (`endTimestamp`) → đúng giờ kể cả khi tab bị bóp timer hoặc máy vừa Sleep.
- **DSP âm thanh thuần:** bộ sinh Pink (Paul Kellet) / Brown noise, vòng lặp crossfade equal-power chống tiếng tách, Binaural pan trái/phải.
- **Bảo mật:** RLS bật trên mọi bảng; client chỉ dùng anon key; trigger tạo hồ sơ dùng `SECURITY DEFINER` + `search_path = ''`; Refresh Token Google sẽ chỉ nằm phía server.
- **Bug thật được test bắt:** class lỗi tên `NotFoundError` bị Dexie âm thầm đổi thành lỗi nội bộ → đổi tên `EntityNotFoundError`.

---

## 5. Chất lượng mã nguồn

| Chỉ số | Hiện tại |
| :--- | :--- |
| TypeScript | `strict` + `noUncheckedIndexedAccess`, **0 lỗi**, không dùng `any` |
| Unit test (Vitest) | **131/131 pass** trong 17 file |
| Build production | ✅ gói chính ~243 KB gzip, Reader lazy ~276 KB gzip · `npm audit`: 0 lỗ hổng |
| Smoke test giao diện | ✅ Tự động trên Edge headless: Demo, Môn học, Focus, offline, Reader (PDF thật, text layer, LaTeX, code, wiki-link, nhớ trang), Quick Capture — 0 lỗi console |
| Quy mô | ~5.500 dòng TypeScript/TSX trong 68 file |

**Phân bổ test:**

| File test | Kiểm tra gì | Số test |
| :--- | :--- | ---: |
| `search.test.ts` | Bỏ dấu tiếng Việt, xếp hạng, viết tắt, lệnh "pomodoro 50p" | 18 |
| `timer.test.ts` | Pomodoro/Flowtime, pause/resume, tab ngủ quá giờ | 14 |
| `dailyPacer.test.ts` | Chia chương theo ngày thi, ngày ôn cuối, cảnh báo quá tải | 11 |
| `quickCapture.test.ts` | Phím Alt+N, làm sạch chữ PDF (nối gạch nối), chữ vào mặt nào | 10 |
| `examCountdown.test.ts` | Đếm ngày thi theo ngày lịch, qua năm, mức độ gấp | 9 |
| `guestCards.test.ts` | Thẻ SM-2: trạng thái ban đầu, lọc, đếm đến hạn, mapper PostgreSQL | 8 |
| `noise.test.ts` | Bộ sinh nhiễu, vòng lặp liền mạch, tần số Binaural | 8 |
| `highlighter.test.ts` | Tô màu code, alias ngôn ngữ, ngôn ngữ lạ | 7 |
| `localGuestRepository.test.ts` | Nạp dữ liệu demo 1 lần, tạo/sửa môn, đặt lại demo | 7 |
| `focusStore.test.ts` | Micro-Log khi hết giờ, preset, lưu/khôi phục trạng thái | 6 |
| `localDocuments.test.ts` | Thư viện PDF trên máy: thêm, nhớ trang, gắn môn, xóa | 6 |
| `guestNotes.test.ts` | CRUD ghi chú, wiki-link, migration Dexie | 5 |
| `subjectForm.test.ts` | Validate form môn học | 5 |
| `wikiLinks.test.ts` | Trích `[[liên kết]]` từ Markdown | 5 |
| `demoSeed.test.ts` | File dữ liệu mẫu đúng hợp đồng | 4 |
| `supabaseMappers.test.ts` | Chuyển dữ liệu PostgreSQL ↔ app, RLS `user_id` | 4 |
| `wikiMarkdown.test.ts` | Hiển thị wiki-link trong Markdown, không lọt vào code | 4 |

---

## 6. Lịch sử commit

| Commit | Nội dung |
| :--- | :--- |
| `40f9dfa` | Chặng 2 — `Alt+N` Quick Capture → thẻ SM-2 |
| `a6f5084` | Chặng 2 — Split Reader (PDF + ghi chú Markdown) |
| `e38d3f9` | Chặng 2 — CRUD ghi chú, Markdown/KaTeX/shiki, thư viện PDF trên máy |
| `0e704eb` | Chặng 2 — CRUD môn học + Daily Pacer |
| `98681fb` · `e04f83b` | Tài liệu: PROGRESS.md + hướng dẫn cài app |
| `ab5514a` | Chặng 1 — Focus Dock, Web Audio DSP, Micro-Log, Command Palette |
| `318e913` | Chặng 0 — Khung PWA, Repository Pattern Dual-Mode, Guest Demo |
| `cf048cb` | Nhập bộ thiết kế (blueprint), schema PostgreSQL, contracts |

> ⏳ Các commit trên **chưa được đẩy lên GitHub** vì máy chưa đăng nhập GitHub CLI. Khi bạn sẵn sàng, nhắn "push đi" — mình sẽ hướng dẫn đăng nhập 1 lần rồi tự đẩy toàn bộ.

---

## 7. Hướng dẫn chạy & biến StudyOS thành app trên máy (Windows)

### 7.1. Chuẩn bị (làm 1 lần)

| Cần có | Kiểm tra | Nếu chưa có |
| :--- | :--- | :--- |
| **Node.js 22+** (máy đang dùng 26 LTS) | Mở terminal, gõ `node -v` | `winget install OpenJS.NodeJS.LTS`, rồi **đóng hẳn và mở lại VS Code** |
| **Edge hoặc Chrome** | — | Edge có sẵn trên Windows |
| **Mã nguồn** | Thư mục `d:\StudyOS\StudyOS` | `git clone <link repo GitHub>` |

Mở terminal trong VS Code (`` Ctrl + ` ``), đứng ở thư mục dự án và cài thư viện (chỉ cần 1 lần, hoặc khi `package.json` thay đổi):

```bash
cd d:/StudyOS/StudyOS
npm install
```

### 7.2. Cài StudyOS thành app (làm 1 lần)

1. Chạy:

   ```bash
   npm run app
   ```

   Lệnh này build bản production rồi mở `http://localhost:4173` trên trình duyệt mặc định. Chờ tới khi terminal hiện `➜  Local: http://localhost:4173/`.
2. Nếu trình duyệt mặc định không phải Edge/Chrome, tự mở **Edge** hoặc **Chrome** và vào `http://localhost:4173`.
3. Chờ trang tải xong **khoảng 3–5 giây**, để Service Worker kịp lưu toàn bộ app vào máy.
4. Bấm biểu tượng **"Cài đặt ứng dụng"** ở cuối thanh địa chỉ (hình màn hình có mũi tên ⊕):
   - **Edge:** nếu không thấy, vào menu `···` → **Ứng dụng** → **Cài đặt trang web này thành ứng dụng**.
   - **Chrome:** nếu không thấy, vào menu `⋮` → **Truyền, lưu và chia sẻ** → **Cài đặt trang dưới dạng ứng dụng**.
5. Bấm **Cài đặt**. StudyOS mở trong cửa sổ riêng, không có thanh địa chỉ.
6. **Ghim lên Taskbar:** chuột phải biểu tượng StudyOS dưới Taskbar → **Ghim vào thanh tác vụ**. *(Tùy chọn: bấm phím Windows, gõ "StudyOS", chuột phải → **Ghim vào Start**.)*
7. Quay lại terminal, bấm `Ctrl + C` để tắt server. **Từ giờ không cần nó nữa.**

### 7.3. Dùng hằng ngày

- Bấm biểu tượng StudyOS trên Taskbar là học, **không cần mở VS Code hay terminal, không cần mạng**.
- Lý do: lần cài đầu, Service Worker đã lưu toàn bộ giao diện vào máy, còn dữ liệu Demo nằm trong IndexedDB của trình duyệt. *(Đã kiểm chứng tự động: tắt server rồi mở lại app, cả trang Môn học và Focus Studio vẫn hiện đầy đủ.)*
- Lần đầu mở trong ngày, bấm 🎧 trên Focus Dock để bật âm thanh (trình duyệt không cho trang tự phát tiếng).

### 7.4. Cập nhật lên phiên bản mới

Sau mỗi lần có code mới (mình commit xong, hoặc bạn `git pull`):

```bash
npm install      # chỉ cần nếu package.json đổi; chạy thừa cũng không sao
npm run app
```

Mở app StudyOS từ Taskbar **trong lúc server đang chạy**, đóng app rồi mở lại 1 lần nữa để Service Worker nạp bản mới. Sau đó tắt server bằng `Ctrl + C`. App đã cài **không cần cài lại**, dữ liệu vẫn giữ nguyên.

### 7.5. Những điều cần biết để không mất dữ liệu

> ⚠️ Dữ liệu Demo/Guest **gắn với đúng địa chỉ `http://localhost:4173`**: đổi cổng là thành một "app" khác, với dữ liệu trống.

- **Luôn dùng `npm run app`.** Lệnh này cố định cổng 4173 và báo lỗi thay vì tự nhảy sang cổng khác nếu 4173 đang bận.
- `npm run dev` (cổng **5173**) chỉ dùng để code. Nó có dữ liệu riêng và **không** phải app đã cài.
- Đừng bấm **Xóa dữ liệu duyệt web → Cookie và dữ liệu trang web** cho `localhost` trong Edge/Chrome: thao tác này xóa sạch phiên học Guest. Khi dùng Cloud Mode (đăng nhập Google), dữ liệu nằm trên Supabase nên không lo mất.
- **File PDF trong Split Reader chỉ nằm trên máy này** (kể cả ở Cloud Mode), không tự đồng bộ sang máy khác. Ghi chú và thẻ ôn tập ở Cloud Mode thì có trên Supabase. Giữ bản gốc PDF trong thư mục của bạn; xóa tài liệu trong app không xóa ghi chú.
- Nếu báo `Port 4173 is in use`: có một server cũ đang chạy. Đóng terminal cũ, hoặc chạy `netstat -ano | findstr :4173` rồi `taskkill /PID <số cuối dòng> /F`.

### 7.6. Gỡ cài đặt

Mở app StudyOS → menu `···` ở góc trên cửa sổ app → **Gỡ cài đặt StudyOS**. Hoặc vào **Settings → Apps → Installed apps** của Windows.

### 7.7. Lệnh cho người phát triển

```bash
npm run dev         # chế độ phát triển, tự tải lại khi sửa code: http://localhost:5173
npm test            # chạy toàn bộ unit test (Vitest)
npm run typecheck   # kiểm tra TypeScript
npm run build       # build production vào thư mục dist/
npm run app         # build + mở bản cài được (PWA) ở http://localhost:4173
```

Người xem lần đầu chỉ cần bấm **"Trải nghiệm Demo"**, không cần cấu hình gì thêm. Muốn dùng Cloud Mode thì cần tạo `.env.local` từ `.env.example` (xem `_BLUEPRINT/07_CURRENT_STATE.md`).
