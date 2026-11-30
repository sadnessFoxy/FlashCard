# Mở app cho người khác dùng từ máy của bạn (Cloudflare Tunnel, miễn phí)

App chạy ngay trên máy bạn (bằng Docker). Một "đường hầm" của Cloudflare cho người khác vào qua một địa chỉ HTTPS dạng `https://ten-ngau-nhien.trycloudflare.com`. Không cần tài khoản, không cần thẻ, không cần mở cổng nào trên router.

**Phù hợp:** demo, cho bạn bè hoặc giảng viên dùng thử trong một khoảng thời gian.
**Không phù hợp:** cần chạy 24/7 (xem docs/DEPLOY_ORACLE.md).

## Cách dùng

Cách dễ nhất: bấm đúp các file trong thư mục `run` (xem docs/RUN_APP.md). Hoặc dùng lệnh trong thư mục `infra\deploy`:

| Việc | Cách làm |
|---|---|
| **Bật** | Bấm đúp `tunnel.cmd`, hoặc gõ `tunnel.cmd start` |
| **Tắt** | `tunnel.cmd stop` (dữ liệu vẫn giữ, lần sau bật lại còn nguyên) |
| **Xem trạng thái và địa chỉ hiện tại** | `tunnel.cmd status` |
| **Cấp quyền quản trị** cho tài khoản đã đăng ký | `tunnel.cmd admin email-cua-ban@gmail.com` |

Gõ lệnh trong PowerShell hoặc Command Prompt, đứng ở thư mục `infra\deploy`:
```powershell
cd "C:\Learning Documents\app project\flashcard\infra\deploy"
.\tunnel.cmd start
```

**Lần bật đầu tiên:**
- Lệnh tự lấy khóa Gemini trong `backend\.env` và tự tạo mật khẩu nội bộ ngẫu nhiên (lưu ở `infra\deploy\.env`, không đưa lên GitHub).
- Lệnh hỏi khóa Resend để gửi email; chưa có thì nhấn Enter bỏ qua.
- Việc dựng app mất 5 đến 15 phút. Những lần sau chỉ mất vài chục giây.

Khi xong, màn hình hiện địa chỉ, ví dụ `https://river-cat-blue.trycloudflare.com`, và địa chỉ đã được chép sẵn vào clipboard. Gửi địa chỉ này cho người dùng.

## Cần nhớ
- **Máy phải bật và không được ngủ.** Vào *Settings → System → Power* → đặt *Sleep* là **Never** khi đang mở app; laptop nên cắm sạc. Docker Desktop phải đang chạy.
- **Địa chỉ đổi mỗi lần bật lại** (hoặc khi máy khởi động lại). Mỗi lần bật, gửi lại địa chỉ mới cho người dùng. Tài khoản và dữ liệu không mất.
- **Hỏi đáp:** khi thử (2026-11-30), câu trả lời vẫn hiện dần bình thường qua đường hầm. Cloudflare ghi là đường hầm miễn phí không bảo đảm kiểu truyền này, nên nếu có lúc câu trả lời hiện ra một lần ở cuối thì đó là lý do; nội dung vẫn đầy đủ.
- **Tối đa khoảng 200 yêu cầu cùng lúc**, dư sức cho vài chục người dùng thử.
- **Email:** chưa có tên miền thì Resend chỉ gửi tới email của bạn; người khác vẫn dùng app được (không bắt xác minh email trước khi tải tài liệu), chỉ chưa nhận thư quên mật khẩu.
- **Dữ liệu bản này tách riêng** với dữ liệu khi bạn lập trình (`infra\windows\dev.ps1`): tài khoản tạo trên bản mạng chỉ có ở bản mạng.
- **An toàn:** người ngoài chỉ tới được trang web của app. Database, kho file và các file khác trên máy bạn không mở ra ngoài. Cloudflare nói đường hầm miễn phí dành cho thử nghiệm, không cam kết luôn ổn định.

## Lỗi thường gặp
| Hiện tượng | Cách xử lý |
|---|---|
| "Docker Desktop not found" hoặc chờ mãi | Mở Docker Desktop bằng tay, đợi biểu tượng cá voi đứng yên, rồi chạy lại |
| "No address yet" | Đợi 1 phút rồi `tunnel.cmd status`; vẫn không có thì `tunnel.cmd stop` rồi `start` lại |
| Mở địa chỉ báo lỗi 502 hoặc 1033 | App chưa khởi động xong, đợi 30 giây rồi tải lại trang |
| Muốn app gửi được email | Bấm đúp `run\4. Dung Gmail gui email.cmd` (link không đổi, xem docs/RUN_APP.md) |
| Muốn đổi khóa Gemini | Sửa `infra\deploy\.env`, rồi `tunnel.cmd start` lại |
| Muốn xóa sạch dữ liệu bản mạng | Hỏi lại trước khi làm: lệnh này xóa vĩnh viễn mọi tài khoản và tài liệu của bản mạng |

## Sau này muốn chạy 24/7
Cùng bộ cài này chạy được trên máy ảo (Oracle, Azure...) theo docs/DEPLOY_ORACLE.md; chuyển dữ liệu bằng bản sao lưu.
