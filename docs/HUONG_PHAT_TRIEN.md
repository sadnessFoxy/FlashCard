# Hướng phát triển FlashCard

Đề xuất sau khi hoàn thiện bản 1. Mỗi mục ghi **lợi ích**, **công sức** (S: vài giờ, M: 1–2 ngày, L: vài ngày trở lên) và **có cần tài khoản hay tiền không**. Mục nào bạn chọn thì chuyển vào docs/PLAN.md rồi làm.

## 1. Đang hoàn thiện (nghiệp vụ còn thiếu của bản 1)

| Việc | Lợi ích | Công sức |
|---|---|---|
| ✅ Hỏi đáp khi AI tạm nghỉ hoặc hết lượt (U8): tìm đoạn liên quan bằng từ khóa, hiện kèm trang, không tốn lượt | AI ngừng hoặc người dùng hết lượt hôm nay vẫn tra được tài liệu | Xong |
| ✅ Số tài liệu và số thẻ đến hạn trên từng không gian | Nhìn danh sách là biết nên học gì | Xong |
| ✅ Tự xóa tài khoản chưa xác minh sau 7 ngày | Dọn tài khoản ảo, trả lại email cho chủ thật | Xong |
| Quản trị: lần đăng nhập gần nhất, số phiên đang mở, lọc nhật ký theo người và ngày, biểu đồ câu hỏi theo giờ | Đủ các phần trong bản thiết kế | M |
| Hồ sơ: cách đăng nhập (Email, Google), trang "Dữ liệu và quyền riêng tư", trang "Điều khoản" | Minh bạch việc gửi nội dung cho Google | S |

## 2. Bảo mật

| Đề xuất | Lợi ích | Công sức | Tài khoản/tiền |
|---|---|---|---|
| ✅ Header bảo mật ở Caddy: CSP, HSTS, X-Frame-Options, Referrer-Policy, Permissions-Policy | Chặn nhúng trang, giảm rủi ro XSS | Xong | Không |
| Xác thực hai bước (mã TOTP qua app Authenticator) cho admin, tùy chọn cho người dùng | Lộ mật khẩu admin vẫn chưa vào được | M | Không |
| Danh sách thiết bị đang đăng nhập trong Hồ sơ, đăng xuất từng thiết bị; email báo khi đăng nhập ở thiết bị mới | Người dùng tự phát hiện bị chiếm tài khoản | M | Không |
| Chặn email dùng một lần (mailinator, temp-mail…) khi đăng ký | Bớt tài khoản rác ngay từ đầu | S | Không |
| Cloudflare Turnstile (CAPTCHA vô hình) ở đăng ký và quên mật khẩu, chỉ bật khi bị spam | Chống bot tạo tài khoản | S | Tài khoản Cloudflare (miễn phí) |
| Quét virus file tải lên (ClamAV) | Không lưu file độc hại | M | Không (tốn ~1 GB RAM máy chủ) |
| Sao lưu mã hóa, gửi ra ngoài máy chủ (Oracle Object Storage), tập khôi phục định kỳ | Hỏng máy chủ vẫn còn dữ liệu | M | Oracle (miễn phí trong hạn mức) |
| Dependabot, pip-audit, npm audit, bật Secret scanning của GitHub | Biết sớm thư viện có lỗ hổng, chặn lỡ đẩy khóa | S | Không |
| Sentry (theo dõi lỗi) và UptimeRobot (báo khi app sập) | Biết lỗi trước người dùng | S | Tài khoản miễn phí |
| Row-Level Security của PostgreSQL làm lớp chặn thứ hai | Lỗi code cũng không lộ dữ liệu người khác | L | Không |
| Bản Android: khóa bằng vân tay, che nội dung khi chuyển app | Bảo vệ khi người khác cầm máy | S | Không |

## 3. Giao diện

| Đề xuất | Lợi ích | Công sức |
|---|---|---|
| Màn "Hôm nay": số thẻ cần ôn, chuỗi ngày học, tài liệu gần đây, nút ôn nhanh | Mở app là biết làm gì tiếp | M |
| Thống kê học tập: thẻ đã thuộc, tỉ lệ nhớ, lịch nhiệt (heatmap) theo ngày | Tạo động lực, thấy tiến bộ | M |
| Chế độ tối (dark mode) | Học buổi tối dễ chịu; màu đã gom trong `theme/tokens.ts` nên làm nhanh | S–M |
| Bố cục máy tính và máy tính bảng: hỏi đáp bên trái, trang tài liệu bên phải | Tận dụng màn hình rộng | M |
| Xem trang PDF thật (ảnh trang) thay vì chỉ chữ khi mở trích dẫn | Thấy cả hình, bảng, công thức | M |
| Hướng dẫn lần đầu (3 màn) và hình minh họa cho trạng thái trống | Người mới hiểu app nhanh | S |
| Rà soát trợ năng: chữ phóng to, độ tương phản, nhãn cho trình đọc màn hình | Ai cũng dùng được | S |

## 4. Hiệu ứng

Dùng `react-native-reanimated` (chạy mượt 60 khung hình, có sẵn trong Expo) và `expo-haptics` (rung nhẹ). Mọi hiệu ứng tắt khi máy bật "Giảm chuyển động".

| Hiệu ứng | Ở đâu | Công sức |
|---|---|---|
| ✅ Lật thẻ 3D có độ nảy; thẻ ôn tập trượt vào, đáp án hiện dần | Học và ôn thẻ | Xong |
| Vuốt thẻ để chấm (trái: Quên, phải: Nhớ, lên: Dễ) kèm rung nhẹ | Ôn tập | M |
| Khung xương (skeleton) thay vòng xoay khi tải | Mọi danh sách | S |
| Chữ câu trả lời hiện mượt, chip trích dẫn bật ra | Hỏi đáp | S |
| ✅ Phản hồi khi nhấn (thu nhỏ nhẹ) cho nút và thẻ; danh sách hiện lần lượt; menu tác vụ trượt từ dưới lên; chuyển màn trượt ngang, đổi tab mờ dần | Toàn app | Xong |
| Vòng tiến độ chạy số, pháo giấy khi ôn xong hoặc trắc nghiệm đạt 100% | Kết quả ôn, kết quả trắc nghiệm | S |
| Chuyển màn có phần tử nối tiếp (thẻ bộ thẻ mở rộng thành màn chi tiết) | Danh sách → chi tiết | M |
| Thanh tab có vạch trượt theo tab đang chọn | Không gian, chi tiết bộ thẻ | S |

## 5. Bộ biểu tượng và nhận diện riêng

✅ **Đã làm:** giao diện chuyển sang bộ icon **Phosphor** (một họ nét thống nhất, kiểu tô khi đang chọn), qua `Icon.tsx` nên đổi bộ icon chỉ sửa một file. Tab trong không gian có icon, trạng thái trống có hình minh họa, menu "⋯" thay cho các link Đổi tên/Xóa.

Còn thiếu: biểu tượng app, màn khởi động và favicon, trong khi bản Android **bắt buộc** phải có.

Đề xuất bộ **FlashCard Symbols**:
- **Quy cách:** lưới 24 px, nét 1,75 px, đầu nét bo tròn, góc bo 2 px. Có một chấm tròn màu xanh mòng két lặp lại ở góc, lấy từ logo, để nhận ra ngay là của FlashCard.
- **Khoảng 40 biểu tượng** cho mọi chức năng (tài liệu, thẻ, ôn tập, trắc nghiệm, tóm tắt, trích dẫn, AI, hạn mức…), mỗi cái có 2 kiểu: nét (mặc định) và tô (khi đang chọn).
- **Biểu tượng app** (Android adaptive icon, iOS, favicon, màn khởi động) cùng phong cách.
- **6 hình minh họa** cho trạng thái trống và lỗi (chưa có tài liệu, chưa có thẻ, AI tạm nghỉ, mất mạng…).
- **Linh vật cáo (tùy chọn)**, gợi từ tên `sadnessFoxy`, xuất hiện ở hướng dẫn lần đầu, khi ôn xong, khi chờ AI.
- **Cách làm:** vẽ SVG gốc trong `frontend/assets/symbols/`, sinh component React tự động. Tôi làm một trang xem trước để bạn duyệt trước khi thay vào app.

Công sức: M (bộ biểu tượng + biểu tượng app), thêm M nếu làm linh vật và hình minh họa.

## 6. Tính năng học tập mở rộng

| Đề xuất | Lợi ích | Công sức |
|---|---|---|
| Nhắc ôn bằng thông báo đẩy mỗi ngày (bản Android) | Giữ thói quen học | M |
| Nhập, xuất bộ thẻ (CSV, Anki) | Mang thẻ sang app khác và ngược lại | M |
| Thẻ điền chỗ trống (cloze) | Hợp học định nghĩa, công thức | M |
| Đọc thẻ thành tiếng (text-to-speech) | Học ngoại ngữ, học khi di chuyển | S |
| Chia sẻ bộ thẻ bằng link cho bạn bè | Học nhóm | M |
| Thuật toán ôn FSRS (mới hơn SM-2, nhớ lâu hơn với ít lần ôn hơn) | Hiệu quả học tốt hơn | M |

## Thứ tự đề xuất

1. Hoàn thiện mục 1 (đang làm).
2. Header bảo mật, Dependabot/Secret scanning, chặn email dùng một lần (nhanh, không cần tài khoản).
3. Biểu tượng app và bộ biểu tượng (cần cho bản Android).
4. Hiệu ứng lật thẻ, vuốt để chấm, skeleton.
5. Màn "Hôm nay" và thống kê học tập.
6. Dark mode, rồi các mục còn lại theo nhu cầu.
