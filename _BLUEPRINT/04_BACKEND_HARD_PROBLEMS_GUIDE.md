# 04. CẨM NANG GIẢI QUYẾT 8 BÀI TOÁN BACKEND & SYSTEM KHÓ NHẤT

Đây là tài liệu kỹ thuật chuyên sâu mô tả rõ từng phần khó để bạn cùng **Claude Opus 5.5** triển khai chuẩn bài bản (và đủ chiều sâu để giải thích rành mạch khi phỏng vấn thực tập / Fresher).

---

## Bài toán 1: Google Drive OAuth 2.0 Server-Side Refresh Flow (Không bắt đăng nhập lại mỗi giờ)

### Vấn đề
Nếu dùng Google Identity Services thuần ở Frontend (Implicit Flow), `access_token` sẽ hết hạn sau đúng 3600 giây (1 giờ). Đang ngồi học khuya bấm mở file PDF lại hiện popup bắt đăng nhập Google gây cực kỳ khó chịu.

### Kiến trúc giải pháp chuẩn
1. **Authorization Code Flow với `access_type=offline&prompt=consent`** và scope tối thiểu **`https://www.googleapis.com/auth/drive.file`**.
2. Frontend nhận `authorization_code` -> gửi lên Edge Function / Backend `/google-oauth-exchange` kèm Supabase JWT của user.
3. Server dùng `GOOGLE_CLIENT_SECRET` đổi lấy `access_token` + `refresh_token`.
4. Server mã hóa `refresh_token` bằng **AES-256-GCM** (dùng `TOKEN_ENCRYPTION_KEY` chỉ lưu trên server + IV ngẫu nhiên 12 byte) rồi lưu vào bảng `user_oauth_tokens`.
5. Khi client cần mở/tải file từ Drive mà token cục bộ sắp hết hạn (< 5 phút): gọi `/google-drive-token` -> Server giải mã `refresh_token`, xin `access_token` mới từ Google và trả **duy nhất `access_token` ngắn hạn** về bộ nhớ RAM của client.

---

## Bài toán 2: Google Drive Delta Sync (`changes.list` & `pageToken`)

### Vấn đề
Mỗi lần mở app mà quét lại toàn bộ thư mục Google Drive của 8 môn học sẽ vừa chậm vừa dễ đụng giới hạn API.

### Giải pháp
1. Lần đầu liên kết: gọi `drive.changes.getStartPageToken()` lưu `startPageToken` vào `user_oauth_tokens.drive_start_page_token`.
2. Những lần đồng bộ sau (hoặc bấm nút Sync): Backend gọi `drive.changes.list(pageToken=savedToken, fields="nextPageToken,newStartPageToken,changes(fileId,removed,file(name,mimeType,modifiedTime,parents,trashed))")`.
3. Chỉ `UPSERT` các file mới/đã đổi tên và đánh dấu xóa các file bị `removed`/`trashed` trong bảng `drive_resources`, sau đó cập nhật `newStartPageToken`.
4. Kết quả: Thời gian đồng bộ giảm từ vài giây xuống còn ~150ms bất kể bạn có hàng trăm tài liệu.

---

## Bài toán 3: Kiến trúc Offline-First Sync Queue & Conflict Resolution

### Vấn đề
Khi bạn mang laptop ra thư viện hay quán cà phê mạng chập chờn, bấm lưu ghi chú, đánh dấu câu sai hay kết thúc phiên Pomodoro không được phép mất dữ liệu hoặc xoay vòng chờ mãi.

### Thiết kế Sync Engine (`src/sync/`)
1. **IndexedDB Mirror (Dexie.js):** Lưu bản sao cục bộ các bảng cốt lõi + 1 bảng đặc biệt `mutation_queue`:
   ```ts
   interface QueuedMutation {
     id: string;                 // UUID client tạo (dùng làm Idempotency Key)
     entity: 'notes' | 'focus_sessions' | 'sm2_cards' | 'mistake_vault';
     operation: 'UPSERT' | 'DELETE';
     recordId: string;
     payload: Record<string, unknown>;
     clientUpdatedAt: string;    // ISO timestamp
     retryCount: number;
     status: 'pending' | 'syncing' | 'failed';
   }
   ```
2. **Optimistic UI:** Mọi thao tác ghi lập tức cập nhật Dexie + TanStack Query Cache (UI phản hồi 0ms) và đẩy 1 mục vào `mutation_queue`.
3. **Background Flusher:** Lắng nghe sự kiện `window.addEventListener('online', ...)` và chạy định kỳ khi có mạng; gửi từng batch có **Exponential Backoff** (2s -> 4s -> 8s -> tối đa 60s) nếu server lỗi mạng.
4. **Xử lý xung đột (Conflict Resolution):**
   - Áp dụng **Field-level / Timestamp Last-Write-Wins (LWW)** kèm kiểm tra `updated_at` trên PostgreSQL: chỉ ghi đè nếu `clientUpdatedAt >= server.updated_at`.
   - Riêng với `notes` (nội dung dài): nếu phát hiện server có bản mới hơn từ thiết bị khác (ví dụ vừa sửa trên điện thoại), KHÔNG âm thầm ghi đè — giữ bản mới hơn và tạo 1 bản sao có hậu tố `(Conflict Copy)` kèm thông báo để người học tự so sánh chọn giữ.

---

## Bài toán 4: Đồng bộ Pomodoro & Trạng thái Học Realtime (WebSockets)

### Vấn đề
Bạn bật đồng hồ Pomodoro 50 phút trên máy tính, đứng dậy lấy nước mang theo điện thoại vẫn thấy đồng hồ chạy khớp đúng giây và không bị sai lệch khi tab trình duyệt ngủ đông (Background Tab Throttling).

### Giải pháp
1. **Không bao giờ dùng `setInterval` trừ đi 1 giây** (trình duyệt bóp timer nền khi ẩn tab). Luôn tính bằng hiệu mốc thời gian thật:
   `remainingMs = Math.max(0, endTimestamp - Date.now())`.
2. Phát sự kiện trạng thái phiên (`started_at`, `duration_ms`, `status: running|paused`) qua **Supabase Realtime Broadcast / Presence**.
3. Khi 1 thiết bị bấm Pause hoặc kết thúc phiên, tất cả thiết bị khác nhận gói tin qua WebSocket và đồng bộ lại mốc `endTimestamp` tức thì.

---

## Bài toán 5: Server-Side Caching & Rate-Limit Protection cho Codeforces API

### Vấn đề
Codeforces API giới hạn tần suất gọi (tối đa 1 request / 2 giây) và hay chập chờn giờ thi đấu. Nếu mỗi lần mở tab Thuật toán lại gọi thẳng từ trình duyệt sẽ dễ bị chặn hoặc dính lỗi CORS.

### Giải pháp
1. Tạo Backend Endpoint / Edge Function `/codeforces-sync`.
2. Kiểm tra bảng `sync_checkpoints`: nếu dữ liệu của `handle` này mới được kéo trong vòng 30 phút (`CODEFORCES_CACHE_TTL_SECONDS = 1800`) thì trả thẳng từ PostgreSQL, không gọi ra ngoài.
3. Nếu quá TTL: gọi `user.status?handle=...`, chuẩn hóa danh sách bài đã AC / còn WA, `UPSERT` vào bảng `algo_problems`, tự động đẩy các bài từng WA nhiều lần vào gợi ý `sm2_cards`.
4. Nếu Codeforces đang bảo trì (HTTP 503/Timeout): trả về dữ liệu cache gần nhất kèm cờ `stale: true` để app không bao giờ bị trắng trang.

---

## Bài toán 6: Tách Tác vụ Nặng sang Web Workers & Offline PDF Pinning

### Vấn đề
Phân tích (parse) file PDF 200 trang để trích xuất mục lục/tìm kiếm văn bản, hoặc import bộ đề 500 câu hỏi + validate Zod sẽ làm giật khung hình và làm rè âm thanh Web Audio nếu chạy trên Main Thread.

### Giải pháp
1. Cấu hình `pdfjs-dist` chạy hoàn toàn trên Worker riêng; viết `src/workers/deckValidator.worker.ts` nhận file JSON/Markdown, kiểm tra schema Zod và chuẩn hóa dữ liệu rồi gửi kết quả về qua `postMessage`.
2. **Offline PDF Pinning:** Dùng **Cache Storage API** (`caches.open('studyos-pinned-pdfs-v1')`) lưu nhị phân file PDF đã tải từ Drive, đồng thời đánh dấu `is_pinned_offline = true` trong Dexie/PostgreSQL. Hiển thị dung lượng bộ nhớ đã dùng qua `navigator.storage.estimate()` và có nút *"Dọn bộ nhớ đệm"* gọn gàng.

---

## Bài toán 7: Thuật toán Lặp Ngắt quãng (SM-2) & Điểm Sẵn sàng Đi thi (Readiness)

### Công thức SM-2 chuẩn hóa (Viết hàm thuần trong `src/lib/sm2.ts` để test 100%)
- Người học tự đánh giá mức độ nhớ `q ∈ {0, 1, 2, 3, 4, 5}` (trên UI rút gọn thành 4 nút dễ bấm: **Quên (1) / Khó (3) / Tốt (4) / Quá dễ (5)**):
  - Nếu `q < 3`: đặt lại `repetitions = 0`, `interval_days = 1`.
  - Nếu `q >= 3`:
    - `repetitions == 0` -> `interval = 1`
    - `repetitions == 1` -> `interval = 6`
    - `repetitions >= 2` -> `interval = round(interval * ease_factor)`
    - Tăng `repetitions += 1`.
  - Cập nhật hệ số dễ nhớ:
    `ease_factor = max(1.3, ease_factor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)))`.

### Công thức Readiness Score (`src/lib/readiness.ts`)
- **Độ phủ tài liệu (35%):** `số tài liệu đã đọc >= 80% số trang / tổng tài liệu môn`.
- **Điểm thi thử trọng số mới nhất (40%):** Trung bình điểm 3 lần thi gần nhất (lần mới nhất trọng số 0.5, lần trước 0.3, lần trước nữa 0.2).
- **Độ ổn định SM-2 (25%):** Tỉ lệ thẻ của môn đó có `interval_days >= 7` và chưa quá hạn ôn.

---

## Bài toán 8: Tổng hợp Âm thanh Tập trung Web Audio API (Zero-Asset DSP)

Thay vì tải hàng chục MB file `.mp3` tốn băng thông, tạo trực tiếp bằng toán học trong `src/lib/audioEngine.ts`:
- **Binaural Beats:** 2 `OscillatorNode` sóng sin phát qua `StereoPannerNode` (-1 bên trái: `200 Hz`, +1 bên phải: `200 + beatHz`, ví dụ `240 Hz` tạo sóng Gamma 40Hz; yêu cầu đeo tai nghe có ghi chú nhỏ trên UI).
- **Brown / Pink Noise:** Dùng `AudioBufferSourceNode` lặp mượt sinh bằng bộ lọc tích phân nhiễu trắng + `BiquadFilterNode` kiểu `lowpass` (400–800 Hz) tạo âm thanh ấm sâu kiểu mưa rơi / tiếng ồn trầm thư viện.
- **Anti-Click Ramp:** Mọi thao tác bật/tắt hoặc kéo thanh trượt âm lượng PHẢI dùng `gain.linearRampToValueAtTime(target, ctx.currentTime + 0.08)` để tuyệt đối không phát ra tiếng *tách* khó chịu vào tai nghe.
