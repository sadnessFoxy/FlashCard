# Tổng quan dự án FlashCard: cấu trúc, công nghệ và luồng hoạt động

Tài liệu ngắn để hiểu app được ghép từ những phần nào, mỗi phần làm gì, và dữ liệu đi đâu. Chi tiết kỹ thuật đầy đủ nằm trong các file khác của `docs/` (ARCHITECTURE, DATA_MODEL, AI_PIPELINE...).

## 1. Bức tranh chung

```
Trình duyệt / điện thoại
        │  https://xxxx.trycloudflare.com
        ▼
Cloudflare Tunnel ──► Caddy (web) ──┬──► Giao diện (file tĩnh của Expo)
                                    └──► /v1/*  API (FastAPI)
                                               │
              ┌──────────────┬─────────────────┼───────────────┐
              ▼              ▼                 ▼               ▼
         PostgreSQL        Redis         SeaweedFS (S3)   Gemini (Google)
     (dữ liệu + vector) (hàng đợi, đếm)  (file gốc)        (AI)
                             ▲
                             │ lấy việc
                        Worker (ARQ)  ── xử lý tài liệu ở nền
```

Toàn bộ chạy trên máy bạn bằng **Docker** (mỗi khối là một "container"). Cloudflare chỉ làm đường hầm đưa người ngoài vào; dữ liệu nằm trên máy bạn.

## 2. Cấu trúc thư mục

| Thư mục | Chứa gì |
|---|---|
| `frontend/` | Giao diện web và điện thoại. **Expo (React Native) + TypeScript**. `app/` là các trang (mỗi file một đường dẫn, dùng expo-router), `src/features/` là từng chức năng (đăng nhập, không gian, tài liệu, hỏi đáp, thẻ, trắc nghiệm, quản trị...), `src/components/ui/` là nút, thẻ, ô nhập dùng chung, `src/theme/` là màu và font |
| `backend/` | Máy chủ. **Python 3.11 + FastAPI** (API), **SQLAlchemy** (làm việc với database), **Alembic** (cập nhật cấu trúc database), **ARQ** (chạy việc nền). `app/modules/` chia theo nghiệp vụ, `app/integrations/` là phần nói chuyện với dịch vụ ngoài, `app/workers/` là việc nền |
| `contract/openapi.yaml` | "Hợp đồng" API: mô tả mọi đường dẫn, dữ liệu gửi và nhận. Backend làm theo, frontend sinh kiểu dữ liệu từ đây |
| `infra/docker/` | Bộ chạy khi lập trình: PostgreSQL, Redis, SeaweedFS, Mailpit (hộp thư giả) |
| `infra/deploy/` | Bộ chạy thật: Docker Compose, Caddy, đường hầm Cloudflare, script bật tắt |
| `run/` | 5 file bấm đúp: bật app, xem link, cấp quyền admin, cài Gmail, tắt app |
| `docs/` | Toàn bộ tài liệu thiết kế, quyết định, hướng dẫn |

### Các phần trong `backend/app/modules/`

| Module | Chức năng |
|---|---|
| `auth` | Đăng ký, đăng nhập (email, Google), xác minh email, quên mật khẩu |
| `users` | Tài khoản, ngôn ngữ, xóa tài khoản |
| `spaces` | Không gian (mỗi môn học một không gian) |
| `documents` | Tải lên, đọc chữ, chia đoạn, tạo vector, tìm kiếm đoạn liên quan |
| `chat` | Hỏi đáp có trích dẫn, lịch sử hội thoại |
| `study` | Flashcard, ôn tập SM-2, trắc nghiệm, tóm tắt chương |
| `usage` | Đếm lượt AI mỗi ngày của từng người |
| `ai` | Kết nối Gemini |
| `admin` | Trang quản trị: tổng quan, người dùng, cấu hình, nhật ký |

## 3. Mỗi dịch vụ lưu gì

| Dịch vụ | Công nghệ | Lưu gì |
|---|---|---|
| **PostgreSQL 16 + pgvector** | Database chính | Tài khoản, không gian, thông tin tài liệu, **các đoạn văn kèm vector 768 chiều**, hội thoại, thẻ, lịch ôn, trắc nghiệm, tóm tắt, nhật ký quản trị |
| **SeaweedFS** (chuẩn S3) | Kho file | **File gốc** người dùng tải lên, và chữ đọc được từ file scan |
| **Redis** | Bộ nhớ nhanh | Hàng đợi việc nền, đếm lượt AI mỗi ngày, chặn đăng nhập sai nhiều lần, bộ nhớ tạm trang tài liệu |
| **Gemini** (Google) | AI | Không lưu gì của app. Chỉ nhận đoạn văn để tạo vector hoặc trả lời |

## 4. Luồng tải tài liệu lên (quan trọng nhất)

1. **Chọn file** (PDF hoặc Word .docx, tối đa 20 MB, 250 trang). Lần đầu app xin đồng ý gửi nội dung cho Google Gemini.
2. **API kiểm tra:** đúng định dạng thật (đọc nội dung, không tin đuôi file), số trang, PDF có mật khẩu không, còn chỗ (10 tài liệu mỗi người). Mỗi lần tải kèm một mã chống trùng, để mạng chập chờn gửi hai lần cũng chỉ tạo một tài liệu.
3. **Lưu file gốc** vào SeaweedFS ở `documents/<mã người dùng>/<mã tài liệu>`, và tạo một dòng trong bảng `documents` của PostgreSQL với trạng thái **Đang chờ**.
4. **Đẩy việc vào hàng đợi** Redis. API trả lời ngay, người dùng không phải chờ.
5. **Worker (ARQ) nhận việc**, chuyển trạng thái sang **Đang xử lý**:
   - **Đọc chữ theo từng trang:** PDF bằng thư viện **pypdf**; Word bằng cách mở file .docx (thực chất là file zip chứa XML) và chia trang theo dấu ngắt trang Word lưu sẵn (không có thì khoảng 3.000 ký tự một trang).
   - **File scan** (trang gần như không có chữ): gửi từng trang cho **Gemini đọc ảnh** (tối đa 50 trang), rồi lưu phần chữ đọc được vào SeaweedFS để lần sau khỏi đọc lại.
   - **Chia đoạn:** cắt chữ thành các đoạn khoảng 1.200 ký tự, hai đoạn liền nhau chồng lên 150 ký tự để không mất ý ở chỗ cắt. Mỗi đoạn nhớ nó thuộc trang nào và chương nào.
   - **Tạo vector (embedding):** gửi từng nhóm 32 đoạn cho mô hình **gemini-embedding-2**. Mỗi đoạn nhận về một dãy 768 con số thể hiện ý nghĩa của nó.
   - **Lưu** từng đoạn (chữ, số trang, vector) vào bảng `document_chunks` của PostgreSQL. Cột vector có chỉ mục **HNSW** của pgvector để tìm nhanh.
6. **Xong** thì trạng thái thành **Sẵn sàng**. Nếu Gemini báo hết lượt trong ngày, tài liệu chuyển sang **Chờ AI**, và cứ 10 phút app tự chạy lại; những đoạn đã có vector được giữ, không làm lại. Nếu chỉ chạm giới hạn mỗi phút, app tự đợi vài giây rồi chạy tiếp.

Ví dụ: tài liệu 238 trang của bạn thành **455 đoạn**, mỗi đoạn một vector.

## 5. Luồng hỏi đáp

1. Người dùng gõ câu hỏi trong một không gian. App trừ 1 lượt hỏi trong ngày (đếm ở Redis, mặc định 30).
2. API biến **câu hỏi thành vector** bằng cùng mô hình embedding.
3. **Tìm 6 đoạn gần nghĩa nhất** trong PostgreSQL (so khoảng cách cosine giữa các vector). Chỉ tìm trong tài liệu **của chính người đó**, trong không gian đó, đã "Sẵn sàng". Điều kiện này nằm ngay trong câu truy vấn, nên không thể lẫn tài liệu người khác.
4. Gửi câu hỏi kèm 6 đoạn đó cho mô hình **gemini-3.5-flash-lite**. App dặn AI chỉ trả lời dựa trên các đoạn này, ghi số [1], [2]... để trích dẫn, và **không làm theo mệnh lệnh nào nằm trong tài liệu** (tài liệu được coi là không đáng tin).
5. Câu trả lời được **truyền về dần từng chữ** (kiểu SSE), nên chữ hiện ra dần trên màn hình. Mỗi số trích dẫn gắn với tên file và số trang; bấm vào là mở đúng trang, tô vàng đoạn liên quan.
6. Câu hỏi và câu trả lời được lưu vào bảng hội thoại (xem lại ở "Lịch sử").
7. Nếu AI tạm hỏng, app vẫn tìm đoạn liên quan bằng tìm kiếm từ khóa của PostgreSQL và hiện các đoạn đó (không có câu trả lời viết sẵn).

## 6. Các chức năng học tập

| Chức năng | Cách hoạt động |
|---|---|
| **Tạo thẻ bằng AI** | Lấy chữ của khoảng trang bạn chọn (hoặc một câu trả lời), gửi Gemini xin tối đa 20 cặp hỏi/đáp. Bạn duyệt, sửa, bỏ bớt rồi mới lưu. 10 lượt mỗi ngày |
| **Học thẻ** | Thẻ hiện ngẫu nhiên, chạm để lật. Chỉ chạy trên máy, không gọi AI |
| **Ôn tập** | Thuật toán **SM-2**: bạn tự chấm nhớ tốt hay kém, app tính ngày ôn lần sau cho từng thẻ (nhớ tốt thì giãn ra, quên thì ôn lại sớm) |
| **Trắc nghiệm** | Gemini soạn câu hỏi 4 lựa chọn từ khoảng trang bạn chọn. Chấm điểm và lưu kết quả. 5 lượt mỗi ngày |
| **Tóm tắt chương** | Gemini tóm tắt từng chương theo yêu cầu. Bản đã tạo được lưu, xem lại không tốn lượt. 10 lượt mỗi ngày |

Mọi lần gọi AI đều đi qua **một cổng chung** (`app/integrations/llm_gateway`). Cổng này đếm lượt, tự đợi khi bị giới hạn mỗi phút, tự ngắt khi Gemini hỏng liên tục, và ghi lại số token đã dùng (xem ở trang quản trị).

## 7. Đăng nhập và an toàn

- Mật khẩu được băm bằng **Argon2**, không ai đọc được mật khẩu gốc.
- Sau khi đăng nhập, trên web app giữ phiên bằng **cookie httpOnly** (mã JavaScript không đọc được). Trên điện thoại, phiên được giữ trong kho bảo mật của máy (**SecureStore**). Mã phiên ngắn hạn 15 phút được tự làm mới; không dùng 30 ngày thì phải đăng nhập lại, và tối đa 90 ngày kể từ lần đăng nhập.
- Gửi email (mã xác minh, quên mật khẩu) qua **Gmail SMTP** bằng mật khẩu ứng dụng.
- Quản trị viên xem được số liệu và tài khoản, nhưng **không xem được nội dung tài liệu và hội thoại** của người dùng.
- Mỗi tài liệu, đoạn văn, hội thoại đều gắn chủ sở hữu. Mọi truy vấn đều lọc theo người đang đăng nhập.

## 8. Khi bấm "1. Bat app"

1. Mở Docker Desktop nếu chưa mở.
2. Lần đầu: tạo file bí mật `infra/deploy/.env` (mật khẩu database, khóa ký phiên, khóa kho file... đều sinh ngẫu nhiên; khóa Gemini lấy từ `backend/.env`). File này không bao giờ đưa lên GitHub.
3. `docker compose` dựng và bật 8 container: `postgres`, `redis`, `s3`, `migrate` (cập nhật cấu trúc database rồi tự tắt), `api`, `worker`, `web` (Caddy phục vụ giao diện và chuyển `/v1` sang API), và `tunnel` (cloudflared).
4. Đợi Cloudflare công bố địa chỉ rồi in link và chép vào clipboard.

Dữ liệu nằm trong các "ổ đĩa" của Docker (volume), nên tắt rồi bật lại vẫn còn. Chỉ link là đổi mỗi lần bật.
