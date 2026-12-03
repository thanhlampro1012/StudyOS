# StudyOS — Tiến độ & Tính năng hiện có

> Cập nhật: **03/12/2026** · Phiên bản: `0.3.0` · Commit mới nhất: `f353545`
>
> File này dành cho người muốn biết nhanh **app đang dùng được gì**. Chi tiết kỹ thuật bàn giao giữa các phiên làm việc nằm ở [`_BLUEPRINT/07_CURRENT_STATE.md`](_BLUEPRINT/07_CURRENT_STATE.md); lộ trình đầy đủ ở [`_BLUEPRINT/05_MASTER_ROADMAP_PHASED.md`](_BLUEPRINT/05_MASTER_ROADMAP_PHASED.md).

---

## 1. Tiến độ theo lộ trình 6 chặng

| Chặng | Nội dung | Trạng thái |
| :--- | :--- | :--- |
| **0** | Móng dự án, Database, PWA, Guest/Cloud Mode | 🟡 **Code xong** — còn chạy schema trên Supabase thật + ghim Taskbar |
| **1** | Focus Dock bất tử, Web Audio, Micro-Log, `Ctrl + K` | 🟢 **Code xong** — chờ dùng thật vài buổi để tinh chỉnh |
| **2** | Môn học + Daily Pacer, Split Reader PDF/Markdown/LaTeX, `Alt+N`, Google Drive | 🟡 **~70%** — phần chạy trên máy đã xong; còn Google Drive (cần Supabase) |
| **3** | Ôn thẻ SM-2, Kho lỗi sai, Thi thử Boss Fight, Algo Tracker → **mốc v1.0** | 🟢 **Code xong** — chạy đầy đủ ở Demo; Cloud Mode + đồng bộ Codeforces qua server chờ Supabase |
| **4** | Offline Sync, tìm kiếm FTS tiếng Việt, Drive Delta, Realtime → **v2.0** | ⚪ Chưa bắt đầu |
| **5** | Knowledge Graph, Analytics, Recruiter Tour, E2E + CI/CD | ⚪ Chưa bắt đầu |

**Ước lượng tổng thể:** ~3,6/6 chặng (≈ 60% khối lượng tới v2.0). Phần còn thiếu của chặng 0–3 đều cần **Supabase** — chủ dự án sẽ tạo sau khi các phần chạy trên máy xong.

---

## 2. App đã làm được gì (góc nhìn người dùng)

### 🚪 Vào app

- **Trải nghiệm Demo không cần đăng nhập:** bấm 1 nút là vào ngay với dữ liệu mẫu (4 môn CNTT, ghi chú, 8 thẻ ôn, đề thi thử, lỗi sai, 7 bài thuật toán) — hiện đầy đủ trong ~0,13 giây.
- **Dữ liệu Demo lưu ngay trên trình duyệt** (IndexedDB): tắt mạng vẫn dùng được; nút **"Đặt lại demo"** khôi phục dữ liệu gốc. Bản cập nhật mới chỉ **thêm** dữ liệu mẫu mới, không xóa dữ liệu bạn đã nhập.
- **Cloud Mode (đăng nhập Google qua Supabase):** đã có sẵn luồng đăng nhập và lưu dữ liệu lên PostgreSQL — *chỉ hoạt động khi đã cấu hình Supabase trong `.env.local`*, nếu chưa thì nút được làm mờ kèm hướng dẫn.
- App **nhớ chế độ đã chọn**: lần sau mở là vào thẳng, không hỏi lại.

### 📚 Trang Môn học

- **Thêm / sửa / lưu trữ môn**: mã môn, tên, màu, ngày thi, số chương. Bấm là thấy ngay, lỗi thì tự hoàn tác.
- **Đếm ngược ngày thi** đổi màu theo độ gấp. **Daily Pacer** chia số chương còn lại theo số ngày tới thi (chừa 2 ngày ôn) → "Hôm nay cần 1 chương", nút **"+1 chương"**.
- Thanh tiến độ chương, XP, **chuỗi ngày học** và **lượt đóng băng streak**.

### 📖 Split Reader — đọc PDF + ghi chú chia đôi màn hình

- **Mở PDF từ máy** (tối đa 150 MB/file), file **lưu ngay trong app**, lần sau mở không cần chọn lại, **không cần mạng**. Tự nhớ trang đang đọc, hiện % đã đọc.
- Đọc mượt: vừa khung, zoom, phím ← →, gõ số trang. **Bôi đen / copy được chữ** trên PDF.
- **Ghi chú Markdown** tự lưu: **LaTeX** `$2^{32-26}$`, **code tô màu** như VS Code, **liên kết `[[Tên ghi chú]]`**.
- **`Alt + N` — Quick Capture:** bôi đen chữ trên PDF → tạo **thẻ ôn** điền sẵn, nhớ **tài liệu + số trang**.

### 🃏 Ôn thẻ theo lịch SM-2 (`/review`)

- Mỗi ngày app tự đưa ra **các thẻ đến hạn** (badge số thẻ ở sidebar). `Space` để lật, phím `1`–`4` chấm **Quên / Khó / Tốt / Quá dễ** — mỗi nút hiện trước lần ôn kế tiếp (VD "6 ngày").
- Thẻ **"Quên"** quay lại cuối phiên tới khi nhớ. Hết phiên hiện tỷ lệ nhớ.
- Thẻ tạo từ PDF có nút **"Mở tài liệu · trang N"** → mở đúng trang trong Split Reader.

### ⚠️ Kho lỗi sai (`/mistakes`)

- Ghi lại từng lỗi: đề, **mình đã làm sai thế nào**, cách đúng, và **nguyên nhân gốc** (hổng kiến thức, đọc sai đề, tính toán, áp sai công thức, quá giờ…).
- Thống kê **"Điểm yếu lớn nhất hiện tại"** kèm mẹo khắc phục; bấm nguyên nhân để lọc, tìm không dấu.
- **"Tạo thẻ ôn"** đưa lỗi vào lịch SM-2; **"Đã khắc phục"** để gạch khỏi danh sách.

### ⚔️ Thi thử (`/exam`)

- 4 loại câu: **một đáp án, nhiều đáp án, điền đáp án ngắn, tự luận** (tự chấm sau khi xem đáp án mẫu).
- **Boss Fight:** toàn màn hình + Zen, đồng hồ đếm ngược, **ghi lại số lần rời tab**. Phím `←/→` chuyển câu, `A`–`H` chọn đáp án, `F` cắm cờ.
- **Phân tích sau thi:** điểm, câu **chậm mà sai**, **vội mà sai**, **cắm cờ mà sai**, bỏ trống, điểm theo chương.
- Câu sai **tự vào Kho lỗi sai** (nguyên nhân đoán từ thời gian làm); nút **"Đề diệt lỗi sai"** tạo đề 15 phút từ các lỗi chưa khắc phục.
- **Nhập / xuất bộ đề** dạng file JSON (Portable Deck) để chia sẻ với bạn bè — đọc file trên **Web Worker** nên không giật.

### 💻 Thuật toán (`/algo`)

- **Đồng bộ Codeforces:** nhập handle → kéo về các bài đã nộp (tên, link, rating, tag, ngày AC). Bài **AC sau ≥ 2 lần sai** được đánh **"Cần ôn lại"**. Giới hạn 1 lần / 30 phút để không bị Codeforces chặn.
- **Thống kê:** số bài theo trạng thái (bấm để lọc), **biểu đồ bài đã AC theo rating**, **dạng bài hay gặp** (bấm tag để lọc), gợi ý **"Nên giải lại"**.
- **Snippet Vault:** lưu template code lời giải (tô màu), ý tưởng, độ phức tạp thời gian/bộ nhớ. Đồng bộ lại **không bao giờ ghi đè** những gì bạn tự viết.
- **"Lên lịch giải lại"** tạo thẻ SM-2 để app nhắc giải lại đúng lúc. Thêm bài thủ công từ LeetCode, AtCoder, SPOJ…

### 🎧 Focus Dock + bộ trộn âm thanh

- **Pomodoro** 25/5 · 50/10 · 90/20 hoặc **Flowtime**; **3 preset** 🌙 Học khuya · ⚡ Cày thuật toán · 🔥 Nước rút trước thi.
- **Không bao giờ bị ngắt** khi chuyển trang hay đổi chế độ; đóng app giữa chừng mở lại vẫn chạy đúng giờ. Tiêu đề cửa sổ hiện `🎯 24:13`.
- Âm thanh **tự tổng hợp bằng Web Audio**: Binaural Alpha/Beta/Gamma, Brown/Pink noise, mưa — chuyển mượt không tiếng "tách".
- **Micro-Log 15 giây** cuối phiên: "Vừa hoàn thành gì?" / "Phiên sau làm tiếp từ đâu?" → lần sau app nhắc lại.

### ⌨️ Bảng lệnh `Ctrl + K`

- Chuyển mọi trang, điều khiển Focus Dock, preset, sóng não — **hoàn toàn bằng bàn phím**. Tìm **không dấu, viết tắt** (`mmt` → *Mạng máy tính*), hiểu `pomodoro 50p`.
- **Tìm trong nội dung ghi chú và tên tài liệu PDF**, hiện đoạn trích quanh chỗ khớp; chọn là mở thẳng trong Split Reader.

### 💻 Cài như app desktop

- **PWA**: cài từ Edge/Chrome, **ghim Taskbar Windows**, giao diện **Warm Dark**, **chạy offline** sau lần mở đầu.

---

## 3. Chưa làm được (để khỏi kỳ vọng nhầm)

| Tính năng | Dự kiến |
| :--- | :--- |
| Cloud Mode chạy thật (đăng nhập Google, dữ liệu trên PostgreSQL) — code đã có, chưa thử | Khi tạo Supabase |
| Đồng bộ Codeforces qua server (cache dùng chung mọi thiết bị) — hiện Demo gọi thẳng Codeforces | Khi tạo Supabase |
| Kết nối Google Drive (chọn giáo trình trên Drive, không bị văng đăng nhập) | Chặng 2 — cần Supabase |
| Ghi dữ liệu khi mất mạng ở Cloud Mode rồi tự đồng bộ; tìm kiếm FTS trên PostgreSQL | Chặng 4 |
| Biểu đồ nhiệt, Readiness Score, Knowledge Graph, tour cho nhà tuyển dụng | Chặng 5 |
| Bản online (Vercel/Netlify) — hiện chỉ chạy trên máy (`localhost`) | Sau khi có Supabase |
| Thông báo hệ thống (Windows notification) khi hết phiên | Khi cần |

---

## 4. Điểm kỹ thuật nổi bật (cho CV / phỏng vấn)

- **Repository Pattern + Dual-Mode:** UI chỉ biết `IRepository`; Guest chạy trên IndexedDB (Dexie), Cloud chạy trên PostgreSQL (Supabase). Môn học, ghi chú, phiên tập trung, thẻ, lỗi sai, đề thi, bài thuật toán đều đi qua đây.
- **SM-2 viết tay, thuần và có test:** EF sàn 1.3, chuỗi khoảng 1 → 6 → I·EF, trần 10 năm; phiên ôn là reducer thuần (thẻ quên quay lại cuối phiên).
- **Exam engine:** câu hỏi là discriminated union (Zod), lượt thi lưu **snapshot bất biến** (sửa/xóa đề không làm sai lịch sử), thời gian từng câu đo theo mốc thời gian, post-mortem phát hiện "chậm mà sai / vội mà sai" so với trung vị.
- **Đồng bộ Codeforces chống rate limit:** throttle 30 phút ở client + Edge Function cache phía server (`sync_checkpoints`), trả `stale` khi Codeforces bảo trì; upsert theo khóa UNIQUE, **gộp không hạ cấp trạng thái và không ghi đè snippet** người dùng viết. Edge Function dùng JWT của người dùng nên **RLS vẫn có hiệu lực** (không dùng `service_role`).
- **Validate mọi dữ liệu vào/ra bằng Zod:** seed JSON, dòng PostgreSQL (kể cả `NUMERIC` dạng chuỗi), phản hồi Codeforces, localStorage, form, file deck, file PDF (chữ ký `%PDF-`).
- **Migration IndexedDB có test:** Dexie v1 → v7, kèm "seed bổ sung" cho máy đã dùng bản cũ — test giả lập đúng máy người dùng cũ.
- **Hiệu năng:** pdf.js và parse bộ đề chạy trên **Web Worker**; Reader, Ôn thẻ, Thi thử, Kho lỗi sai, Thuật toán đều **lazy-load**; tô màu code tải từng ngôn ngữ khi cần.
- **Bug thật được test bắt:** Zod 4 `.partial()` vẫn điền giá trị mặc định → sửa tiêu đề ghi chú từng xóa sạch nội dung (đã sửa + test hồi quy); class lỗi tên `NotFoundError` bị Dexie đổi thành lỗi nội bộ.
- **Bảo mật:** RLS bật trên mọi bảng; client chỉ dùng anon key; trigger tạo hồ sơ dùng `SECURITY DEFINER` + `search_path = ''`; Refresh Token Google sẽ chỉ nằm phía server (AES-256-GCM).

---

## 5. Chất lượng mã nguồn

| Chỉ số | Hiện tại |
| :--- | :--- |
| TypeScript | `strict` + `noUncheckedIndexedAccess`, **0 lỗi**, không dùng `any` |
| Unit test (Vitest) | **265/265 pass** trong 31 file |
| Build production | ✅ gói chính ~247 KB gzip, các trang nặng lazy-load · `npm audit`: 0 lỗ hổng |
| Smoke test giao diện | ✅ Tự động trên Edge headless cho mọi tính năng: Demo, Môn học, Focus, offline, Reader, Quick Capture, Ôn thẻ, tìm ghi chú, Kho lỗi sai, Boss Fight, nhập deck, Algo + đồng bộ Codeforces (dữ liệu giả, không gọi mạng thật) — 0 lỗi console |
| Quy mô | ~9.600 dòng TypeScript/TSX trong 108 file (`src/`) |

**Phân bổ test:**

| File test | Kiểm tra gì | Số test |
| :--- | :--- | ---: |
| `demoSeedLatex.test.ts` | LaTeX trong dữ liệu mẫu không bị hỏng ký tự `\` | 19 |
| `search.test.ts` | Bỏ dấu tiếng Việt, xếp hạng, viết tắt, lệnh "pomodoro 50p" | 18 |
| `sm2.test.ts` | Thuật toán SM-2: EF, khoảng ôn, trần, định dạng | 17 |
| `codeforces.test.ts` | Parser Codeforces, đếm lần sai, throttle 30 phút, lỗi mạng | 15 |
| `timer.test.ts` | Pomodoro/Flowtime, pause/resume, tab ngủ quá giờ | 14 |
| `dailyPacer.test.ts` | Chia chương theo ngày thi, cảnh báo quá tải | 11 |
| `guestCards.test.ts` | Thẻ: đến hạn, lưu kết quả ôn, mapper PostgreSQL | 11 |
| `mistakes.test.ts` | Thống kê nguyên nhân gốc, lọc, lỗi → thẻ | 11 |
| `portableDeck.test.ts` | Nhập/xuất bộ đề, validate, tên file | 11 |
| `quickCapture.test.ts` | Alt+N, làm sạch chữ PDF, chữ vào mặt nào | 10 |
| `algoStats.test.ts` | Thống kê rating/tag, lọc, gợi ý giải lại, bài → thẻ | 9 |
| `examCountdown.test.ts` | Đếm ngày thi, mức độ gấp | 9 |
| `examGrader.test.ts` | Chấm 4 loại câu, post-mortem | 9 |
| `noise.test.ts` | Bộ sinh nhiễu, vòng lặp liền mạch, Binaural | 8 |
| `findSnippet.test.ts` | Trích đoạn kết quả tìm kiếm (cả emoji, tiếng Việt) | 7 |
| `guestAlgo.test.ts` | CRUD bài, upsert không trùng/không mất snippet, seed bổ sung | 7 |
| `highlighter.test.ts` | Tô màu code, alias ngôn ngữ | 7 |
| `localGuestRepository.test.ts` | Nạp demo 1 lần, tạo/sửa môn, đặt lại demo | 7 |
| `focusStore.test.ts` · `guestExams.test.ts` · `guestNotes.test.ts` · `localDocuments.test.ts` · `supabaseMappers.test.ts` | Focus Dock, đề thi + seed bổ sung, ghi chú + migration, thư viện PDF, mapper PostgreSQL | 6 mỗi file |
| `examLinks.test.ts` · `examSession.test.ts` · `reviewSession.test.ts` · `subjectForm.test.ts` · `wikiLinks.test.ts` | Câu sai → lỗi sai, phiên thi, phiên ôn, form môn, wiki-link | 5 mỗi file |
| `demoSeed.test.ts` · `wikiMarkdown.test.ts` · `patchSchemas.test.ts` | Hợp đồng dữ liệu mẫu, wiki-link trong Markdown, patch Zod không điền mặc định | 4 · 4 · 2 |

---

## 6. Lịch sử commit

| Commit | Nội dung |
| :--- | :--- |
| `f353545` | Chặng 3 — Algo Tracker, Snippet Vault, đồng bộ Codeforces (+ Edge Function, migration 003) |
| `3e48d21` | Chặng 3 — Phòng thi Boss Fight, kết quả + phân tích, nhập/xuất bộ đề |
| `4f4e6cd` | Chặng 3 — Lõi chấm thi, Portable Deck, repository đề thi |
| `f7b4fec` | Chặng 3 — Kho lỗi sai + thống kê nguyên nhân gốc |
| `2f16d99` | Sửa lỗi: sửa tiêu đề ghi chú từng xóa nội dung (Zod partial) |
| `78504be` | Tìm ghi chú và PDF trong `Ctrl+K` |
| `3d11231` | Chặng 3 — Thuật toán SM-2 + màn hình ôn thẻ |
| `40f9dfa` · `a6f5084` · `e38d3f9` · `0e704eb` | Chặng 2 — Quick Capture, Split Reader, ghi chú/PDF, môn học + Daily Pacer |
| `ab5514a` | Chặng 1 — Focus Dock, Web Audio DSP, Micro-Log, Command Palette |
| `318e913` | Chặng 0 — Khung PWA, Repository Pattern Dual-Mode, Guest Demo |
| `cf048cb` | Nhập bộ thiết kế (blueprint), schema PostgreSQL, contracts |

> Mã nguồn công khai tại **https://github.com/thanhlampro1012/StudyOS** — mỗi commit mới đều được push ngay.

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

Người xem lần đầu chỉ cần bấm **"Trải nghiệm Demo"**, không cần cấu hình gì thêm. Muốn dùng Cloud Mode: tạo project Supabase, chạy lần lượt `database/001_initial_schema.sql` → `002_auto_create_profile.sql` → `003_algo_wrong_attempts.sql`, rồi tạo `.env.local` từ `.env.example` (chỉ `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` — không bao giờ đưa `service_role` vào app). Chi tiết ở `_BLUEPRINT/07_CURRENT_STATE.md`.
