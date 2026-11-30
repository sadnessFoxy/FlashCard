# Chạy app bằng cách bấm đúp

Mọi file để bấm đúp nằm trong thư mục **`run`** ở gốc dự án (`C:\Learning Documents\app project\flashcard\run`). Mỗi file mở một cửa sổ đen; đọc xong thì nhấn phím bất kỳ để đóng.

Có hai bản app, dữ liệu tách riêng nhau (tài khoản tạo ở bản này không có ở bản kia):

| Bản | Dùng khi | Email gửi đi đâu |
|---|---|---|
| **Online** | Muốn dùng thật hoặc cho người khác vào qua mạng | Email thật qua Resend (nếu đã nhập khóa) |
| **Dev** | Thử tính năng hoặc sửa code trên máy | **Hộp thư giả** http://localhost:8025, không tới Gmail |

## Bản Online (qua Cloudflare Tunnel)

| File | Việc |
|---|---|
| `Online - Bat app.cmd` | Bật app, hiện địa chỉ `https://...trycloudflare.com` (đã chép vào clipboard). Lần đầu mất 5 đến 15 phút |
| `Online - Xem dia chi.cmd` | Xem app có đang chạy không và địa chỉ hiện tại |
| `Online - Cap quyen admin.cmd` | Hỏi email rồi cấp quyền quản trị cho tài khoản đó (phải đăng ký trước) |
| `Online - Nhap khoa Resend.cmd` | Dán khóa Resend (dạng `re_...`) để app gửi được email. App tự áp dụng, link không đổi |
| `Online - Tat app.cmd` | Tắt app (dữ liệu vẫn giữ) |

Chi tiết và lỗi thường gặp: docs/DEPLOY_TUNNEL.md.

## Bản Dev (trên máy)

| File | Việc |
|---|---|
| `Dev - Bat.cmd` | Bật database và các dịch vụ, cập nhật database, rồi mở 3 cửa sổ (API, Worker, Web). Trình duyệt tự mở app. **Để nguyên 3 cửa sổ đó** |
| `Dev - Cap quyen admin.cmd` | Hỏi email rồi cấp quyền quản trị |
| `Dev - Chay test.cmd` | Chạy toàn bộ test (vài phút) |
| `Dev - Tat.cmd` | Đóng 3 cửa sổ và tắt các dịch vụ (dữ liệu vẫn giữ) |

Địa chỉ khi bản Dev đang chạy:
- App: http://localhost:8081
- Hộp thư giả: http://localhost:8025. **Mã xác minh email và mã quên mật khẩu nằm ở đây.**
- Danh sách API: http://localhost:8000/docs

Lần đầu trên máy mới, `Dev - Bat.cmd` tự cài thư viện (mất vài phút) và tạo `backend\.env`; bạn cần điền khóa Gemini vào file đó.

## Không nhận được mã xác minh email?

- **Bản Dev:** mã không gửi tới Gmail. Mở http://localhost:8025 để xem. Nếu hộp thư trống (ví dụ vì vừa tắt rồi bật lại bản Dev), bấm **Gửi lại mã** trong app.
- **Bản Online:**
  - Nếu chưa nhập khóa Resend thì không gửi được email.
  - Nếu đã nhập nhưng chưa có tên miền riêng, Resend chỉ gửi tới email của chính tài khoản Resend.
  - Bản Online không bắt xác minh email mới cho tải tài liệu, nên vẫn dùng được.
