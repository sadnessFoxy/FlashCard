# Chạy app bằng cách bấm đúp

Mọi file nằm trong thư mục **`run`** (`C:\Learning Documents\app project\flashcard\run`). Mỗi file mở một cửa sổ đen; đọc xong thì nhấn phím bất kỳ để đóng.

| File | Việc |
|---|---|
| `1. Bat app.cmd` | Bật app. Hiện link `https://...trycloudflare.com` (đã chép sẵn, chỉ cần Ctrl+V). Lần đầu mất 5 đến 15 phút |
| `2. Xem link.cmd` | Xem app có đang chạy không và link hiện tại |
| `3. Cap quyen admin.cmd` | Hỏi email rồi cấp quyền quản trị cho tài khoản đó (phải đăng ký trước) |
| `4. Dung Gmail gui email.cmd` | Cho app gửi email (mã xác minh, quên mật khẩu) bằng một tài khoản Gmail. Làm một lần |
| `5. Tat app.cmd` | Tắt app. Dữ liệu vẫn giữ |

Cần nhớ:
- Máy phải bật và không ngủ trong lúc mọi người dùng app.
- Mỗi lần tắt rồi bật lại, link đổi. Dùng `2. Xem link.cmd` để lấy link mới.
- Chi tiết và lỗi thường gặp: docs/DEPLOY_TUNNEL.md.

## Gửi email bằng Gmail (miễn phí, gửi được cho mọi người)
1. Bật xác minh 2 bước cho Gmail đó: https://myaccount.google.com/signinoptions/twosv
2. Tạo mật khẩu ứng dụng: https://myaccount.google.com/apppasswords. Đặt tên `FlashCard`, bấm **Create**, chép 16 chữ hiện ra.
3. Bấm đúp `4. Dung Gmail gui email.cmd`. Nhập địa chỉ Gmail, rồi bấm chuột phải để dán mật khẩu ứng dụng (không hiện trên màn hình), nhấn Enter.
4. Lệnh gửi thử một thư tới chính Gmail đó. Thành công thì app dùng Gmail ngay; thất bại thì không thay đổi gì.

Người nhận thấy thư đến từ địa chỉ Gmail này, nên dùng một Gmail riêng cho app. Gmail cho gửi khoảng 500 thư mỗi ngày. Muốn dừng: xóa mật khẩu ứng dụng ở trang của bước 2.

**Bắt buộc làm bước này** nếu muốn người khác đăng ký bằng email: tài khoản mới phải nhập mã xác minh gửi qua email rồi mới dùng được app (chặn email ảo). Đăng nhập bằng Google thì không cần mã.

## Dành cho lập trình
Bản chạy để sửa code (có hộp thư giả http://localhost:8025): `infra\windows\dev.ps1 start | stop | admin | test`.
