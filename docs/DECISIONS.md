# Quyết định và câu hỏi mở

> **Dành cho agent:** dòng có trạng thái `Chưa chốt` nghĩa là chưa có quyết định. **Không tự quyết**, hãy hỏi người dùng, rồi ghi kết quả vào đây (lựa chọn, lý do, ngày chốt).

## Bảng quyết định

| Quyết định | Lựa chọn | Lý do và ghi chú | Ngày chốt | Trạng thái |
|---|---|---|---|---|
| Loại app | Trợ lý học tập từ tài liệu | Hợp RAG, hợp Python và AI | 2026-10-29 | Đã chốt |
| Phạm vi bản 1 | Đầy đủ chức năng: gồm flashcard, ôn tập SM-2, trắc nghiệm, tóm tắt theo chương, Word và tài liệu scan; số màn hình tối thiểu khoảng 10 đến 15, không giới hạn trên | Người dùng ưu tiên đầy đủ chức năng; xem docs/SCREENS.md | 2026-10-30 | Đã chốt |
| Tên ứng dụng | FlashCard | Người dùng chọn | 2026-11-07 | Đã chốt |
| Mã định danh ứng dụng (bundle ID, package name) | `com.example.flashcard` (tạm) | Dùng khi chạy thử; đổi một lần nếu sau này cần | 2026-11-07 | Đã chốt (tạm) |
| Phạm vi phát hành | Chỉ bản thử nghiệm: chạy được hoàn chỉnh trên web và mobile (qua Expo Go hoặc development build); **không** phát hành lên App Store, Google Play | Người dùng yêu cầu. Bỏ các việc EAS Submit, hồ sơ store, TestFlight, Play Console | 2026-11-07 | Đã chốt |
| Cách làm việc | Agent của người dùng chạy trên máy người dùng, đọc AGENTS.md và docs/ | Người dùng tự chạy agent trên máy mình | 2026-11-07 | Đã chốt |
| Cấu trúc Không gian | Có. Một không gian chứa nhiều tài liệu, hội thoại, bộ thẻ, trắc nghiệm, tóm tắt. Mỗi tài liệu thuộc đúng một không gian (chuyển được sang không gian khác). Tự tạo không gian mặc định khi tải tài liệu đầu tiên. Không giới hạn số không gian, vẫn giữ giới hạn 10 tài liệu mỗi người | Khớp cách học theo môn; xem docs/BUSINESS_FLOWS.md mục U16 | 2026-11-07 | Đã chốt |
| Cách làm việc | Làm một mình, phần lớn code do agent viết | Agent cần tự kiểm thử, tóm tắt thay đổi và nêu cách kiểm tra cho người dùng duyệt | 2026-10-29 | Đã chốt |
| Backend | Python (FastAPI) | Hệ sinh thái AI, tự sinh OpenAPI | 2026-10-22 | Đã chốt |
| Kiến trúc | Modular monolith | Team nhỏ, ra nhanh, dễ tách sau | 2026-10-22 | Đã chốt |
| Repo | Monorepo; FE và BE tách, giao tiếp qua OpenAPI | Tách rõ nhưng tiện quản lý | 2026-10-22 | Đã chốt |
| Cách viết hợp đồng API | Contract-first: viết `contract/openapi.yaml` trước, backend và frontend làm theo | Người dùng làm một mình nhưng muốn hợp đồng rõ ràng cho agent | 2026-10-29 | Đã chốt |
| Phiên bản công nghệ chính (Python, Node, Expo SDK, PostgreSQL, pgvector) | Chọn bản ổn định (stable hoặc LTS), không cần bản mới nhất | Giảm rủi ro; số phiên bản cụ thể chốt khi khởi tạo và ghi vào file khóa phiên bản | 2026-10-29 | Đã chốt |
| Thư viện hàng đợi | ARQ | Nhẹ, hợp FastAPI bất đồng bộ | 2026-10-29 | Đã chốt |
| ORM | SQLAlchemy | Người dùng đồng ý đề xuất | 2026-10-29 | Đã chốt |
| Trùng tên Không gian | Không cho trùng trong cùng tài khoản, so khớp không phân biệt hoa thường (409 `SPACE_NAME_TAKEN`) | Người dùng chọn (docs/specs/f4b-spaces.md Q1) | 2026-11-10 | Đã chốt |
| Xác nhận xóa Không gian | Hộp xác nhận nêu rõ mọi thứ bên trong bị xóa vĩnh viễn | Người dùng chọn (docs/specs/f4b-spaces.md Q2) | 2026-11-10 | Đã chốt |
| Chia đoạn tài liệu | Theo cấu trúc: tiêu đề chương, mục và sang trang mới thì bắt đầu đoạn mới; trong cùng mạch văn thì gom khoảng 1.200 ký tự, chồng lấn 150 ký tự, không chồng lấn qua chương hay trang | Thử thật: chia theo kích thước thuần làm trích dẫn sai trang; chia theo cấu trúc cho 3/3 câu hỏi trỏ đúng trang. Đổi thông số không phải tạo lại vector | 2026-11-12 | Đã chốt (tự chốt) |
| Đọc PDF, kho file, chọn file | `pypdf`, `boto3` (chạy trong thread), `expo-document-picker` | Thư viện phổ biến, giấy phép mở; boto3 dùng được cho SeaweedFS lẫn S3 thật | 2026-11-12 | Đã chốt (tự chốt) |
| Phân loại lỗi Gemini | Giới hạn theo phút: chờ `retryDelay` (tối đa 60 giây) rồi thử lại; hết hạn mức ngày, billing, khóa sai: không thử lại, mở circuit breaker, tài liệu `PAUSED_QUOTA`; 5xx: thử tối đa 3 lần | Bản khung coi mọi lỗi 429 là hết hạn mức, sẽ làm tài liệu dừng oan khi chạm giới hạn theo phút của gói miễn phí | 2026-11-12 | Đã chốt |
| CI/CD | Tạm hoãn: workflow GitHub Actions chỉ chạy tay (`workflow_dispatch`); mọi kiểm tra chạy ở máy local trước khi commit | Người dùng yêu cầu bỏ qua; tài khoản GitHub đang bị khóa thanh toán nên Actions không chạy được. Bật lại bằng cách khôi phục trigger trong ci.yml | 2026-11-10 | Hoãn |
| Nơi triển khai | **Máy ảo Oracle Cloud Always Free** (2 OCPU, 12 GB), cả bộ chạy bằng Docker Compose (`infra/deploy/`), Caddy lo HTTPS và chuyển `/v1` vào API cùng một địa chỉ; trước đó dự kiến Railway | Người dùng muốn miễn phí; Railway không có gói miễn phí lâu dài, ghép dịch vụ miễn phí thì app ngủ và giới hạn Redis. Một máy giữ nguyên kiến trúc, cookie cùng nguồn | 2026-11-26 | Đã chốt (người dùng chọn) |
| Ngân sách hosting hằng tháng | 0 đồng (Always Free); địa chỉ `<ip>.sslip.io` thay tên miền; email qua Resend gói miễn phí | Người dùng yêu cầu miễn phí | 2026-11-26 | Đã chốt |
| Kho lưu file gốc | SeaweedFS (giao diện S3) khi chạy local, cổng 9000 | Thay MinIO vì image `minio/minio` không còn tải được từ Docker Hub và quay.io; cùng giao diện S3 nên code không đổi | 2026-11-08 | Đã chốt |
| Mô hình chat Gemini | `gemini-3.5-flash-lite` | Bản ổn định, miễn phí, rẻ (0,30/2,50 USD mỗi 1M token vào/ra nếu trả phí); là mô hình Google chọn thay cho `gemini-2.5-flash`. Nếu chất lượng không đủ cho hỏi đáp thì nâng lên `gemini-3.6-flash` chỉ bằng đổi cấu hình | 2026-11-08 | Đã chốt (người dùng nhờ chọn) |
| Mô hình embedding Gemini | `gemini-embedding-2`, 768 chiều (`outputDimensionality`) | Bản ổn định, miễn phí, nhận tới 8192 token, mới hơn nên ít rủi ro bị ngừng (đổi mô hình phải tạo lại toàn bộ vector). Phương án dự phòng: `gemini-embedding-001` (rẻ hơn, chỉ văn bản, 2048 token). Thử trên tài liệu tiếng Việt thật ở lát F5 | 2026-11-08 | Đã chốt (người dùng nhờ chọn), chờ thử nghiệm |
| Dịch vụ gửi email (xác minh email, quên mật khẩu, cảnh báo) | Mailpit khi chạy local | Không cần dịch vụ thật khi chạy thử | 2026-11-07 | Đã chốt (mặc định) |
| Xác thực | Tự xây: email và mật khẩu, Google (không có Apple) | Không phát hành lên App Store/Google Play nên không bị ràng buộc Sign in with Apple | 2026-11-07 | Đã chốt |
| Rủi ro App Store 4.8 | Không áp dụng | Dự án chỉ là bản thử nghiệm, không phát hành lên store (xem dòng Phạm vi phát hành) | 2026-11-07 | Đã chốt |
| Xác minh email và quên mật khẩu | Có cả hai (chỉ cho tài khoản email và mật khẩu) |  | 2026-10-29 | Đã chốt |
| Đăng ký bằng email đã có tài khoản | Trả 409 `EMAIL_UNAVAILABLE` với thông báo chung (đăng nhập hoặc đặt lại mật khẩu); người mới đăng ký vào app ngay, chưa cần xác minh | Người dùng chọn phương án A trong docs/specs/f2-email-auth.md; giảm rủi ro dò email bằng giới hạn 5 lần đăng ký mỗi giờ mỗi IP | 2026-11-09 | Đã chốt |
| Quy tắc mật khẩu | 8 đến 128 ký tự, không bắt buộc ký tự đặc biệt, chặn mật khẩu phổ biến và trùng email | Theo NIST; người dùng đồng ý | 2026-11-09 | Đã chốt |
| Giới hạn số lần thử khi đăng nhập, đăng ký | Sai 5 lần/15 phút theo email, 20 lần/15 phút theo IP; đăng ký 5 lần/giờ theo IP | Người dùng đồng ý; đổi được trong cấu hình | 2026-11-09 | Đã chốt |
| Thời hạn phiên | Access token 15 phút; refresh token 30 ngày, xoay vòng; tối đa 90 ngày từ lần đăng nhập | Người dùng đồng ý; đổi được trong cấu hình | 2026-11-09 | Đã chốt |
| Quy tắc liên kết tài khoản khi cùng email ở nhiều cách đăng nhập | Tự liên kết nếu email từ Google đã được xác minh; nếu không thì phải đăng nhập bằng cách cũ trước | Mặc định đề xuất, người dùng đồng ý dùng mặc định | 2026-11-07 | Đã chốt (mặc định) |
| Tài khoản chưa xác minh email bị giới hạn gì | Chưa cho tải tài liệu | Mặc định đề xuất | 2026-11-07 | Đã chốt (mặc định) |
| Thanh toán | Không có; không có tính năng thu phí | Bản 1 không thu phí | 2026-10-29 | Đã chốt |
| Ngôn ngữ | Giao diện tiếng Việt và tiếng Anh; hỗ trợ tài liệu tiếng Việt và tiếng Anh | Dùng i18n; thử embedding trên cả hai ngôn ngữ | 2026-10-29 | Đã chốt |
| Giới hạn tải lên | Khoảng 20 MB mỗi file, ~~200~~ → 250 trang, 10 tài liệu mỗi người | Điều chỉnh theo thực tế và giới hạn của gói AI miễn phí | 2026-10-29 | Đã chốt |
| Phạm vi một lần hỏi đáp | Nhiều tài liệu | Người dùng chọn; kéo theo quy tắc cân bằng đoạn giữa các tài liệu | 2026-10-29 | Đã chốt |
| Mặc định chọn tập tài liệu khi hỏi | Mặc định hỏi trên mọi tài liệu sẵn sàng của không gian đang mở, cho phép chọn bớt | Gắn với cấu trúc Không gian | 2026-11-07 | Đã chốt (mặc định) |
| Hạn mức hỏi đáp mỗi người mỗi ngày | Khoảng 30 câu, cấu hình được, tùy hạn mức AI còn lại | Cách hạ hạn mức khi AI còn ít chưa chốt | 2026-10-29 | Đã chốt |
| Lịch sử hội thoại khi tài liệu bị xóa | Giữ lịch sử; trích dẫn hiện "tài liệu đã xóa" |  | 2026-10-29 | Đã chốt |
| Thời gian giữ bản sao lưu sau khi xóa tài khoản | 30 ngày | Ghi rõ trong chính sách quyền riêng tư | 2026-10-29 | Đã chốt |
| Chỉ số tải mục tiêu | 100 người dùng, 10 đồng thời; API p95 dưới 500 ms; chữ đầu tiên của câu trả lời trong khoảng 3 giây |  | 2026-10-29 | Đã chốt |
| Nhà cung cấp AI | Gemini API, dùng gói miễn phí; thiết kế để chuyển gói trả phí bất kỳ lúc nào chỉ bằng đổi khóa và cấu hình | Không tốn chi phí AI; chấp nhận rủi ro dữ liệu của gói miễn phí và giảm thiểu bằng thông báo, xin đồng ý | 2026-10-29 | Đã chốt |
| Ngân sách AI | 0 đồng (gói miễn phí) | Hạn mức hệ thống bằng giới hạn miễn phí; cảnh báo ở 50%, 80%, 100% | 2026-10-29 | Đã chốt |
| Chiều vector embedding | 768 | Tiết kiệm lưu trữ, nằm trong giới hạn index của pgvector; thử lại trên tài liệu thật trước khi nạp nhiều | 2026-10-29 | Đã chốt |
| Giao diện quản trị | Có; tách luồng người dùng và luồng quản trị | Xem docs/BUSINESS_FLOWS.md phần 2 | 2026-10-29 | Đã chốt |
| Hình thức giao diện quản trị | Chỉ web, nhóm route riêng trong cùng codebase, API `/v1/admin/` | Mặc định đề xuất | 2026-11-07 | Đã chốt (mặc định) |
| Quyền của quản trị viên với nội dung người dùng | Không xem nội dung tài liệu và hội thoại, chỉ siêu dữ liệu và thống kê; ghi nhật ký kiểm toán | Mặc định đề xuất | 2026-11-07 | Đã chốt (mặc định) |
| Xác thực hai bước cho tài khoản quản trị | Có, **hoãn** tới trước khi đưa lên mạng (F16 làm khi chỉ chạy thử) | Mặc định đề xuất | 2026-11-16 | Đã chốt, đang hoãn |
| Kênh nhận cảnh báo của quản trị viên | Email (Mailpit khi chạy local) | Mặc định đề xuất | 2026-11-07 | Đã chốt (mặc định) |
| Thuật toán lập lịch ôn tập | SM-2 | | 2026-10-29 | Đã chốt |
| Định dạng trả lời dần (F7) | Server-Sent Events trên `POST /v1/conversations/{id}/messages` (start, citations, delta, done, error); lỗi trước khi bắt đầu luồng là JSON `ErrorResponse`. Mobile đọc luồng bằng `expo/fetch`, web bằng `fetch` | Không cần WebSocket; chạy qua HTTP thường, dễ test | 2026-11-13 | Đã chốt (tự quyết theo quyền người dùng cấp) |
| Hỏi đáp khi AI ngừng (F7) | Chuyển sang chỉ tìm đoạn; nếu không tạo được embedding cho câu hỏi thì tìm theo từ khóa (full-text PostgreSQL), không trừ lượt | Người học vẫn có kết quả khi hết hạn mức (U8) | 2026-11-13 | Đã chốt (tự quyết) |
| Trích dẫn sau khi xóa tài liệu (F7) | Lưu bản ghi nhanh (tên, trang, đoạn trích) cùng tin nhắn; khi đọc lại, `document_id` thành rỗng nếu tài liệu không còn | Lịch sử hội thoại vẫn đọc được | 2026-11-13 | Đã chốt (tự quyết) |
| Xem trang được trích dẫn (F8) | Hiện văn bản của trang, đọc lại từ PDF gốc (pypdf), cache Redis 1 giờ theo người dùng; không nhúng trình xem PDF | Chạy được trên Expo Go và web mà không thêm thư viện gốc | 2026-11-13 | Đã chốt (tự quyết) |
| Ngôn ngữ câu trả lời (F7) | Backend nhận diện câu hỏi tiếng Việt (chữ có dấu) hay tiếng Anh và ghi rõ ngôn ngữ cạnh câu hỏi | Thử thật: chỉ dặn trong system prompt thì mô hình trả lời theo ngôn ngữ của tài liệu 2/3 lần | 2026-11-13 | Đã chốt (tự quyết) |
| Hạn mức tạo thẻ bằng AI (F9) | 10 lần đề xuất mỗi ngày, mỗi lần tối đa 20 thẻ, tính riêng với 30 câu hỏi; lỗi AI hoàn lượt | Tạo thẻ tốn nhiều token hơn một câu hỏi; tách để hỏi đáp không bị ảnh hưởng | 2026-11-13 | Đã chốt (tự quyết) |
| Tổ chức module học tập | `study/` chia gói con theo tính năng: `flashcards/` (F9), `reviews/` (F10), `quizzes/` (F11) | Giữ đúng docs/ARCHITECTURE.md mà mỗi file vẫn nhỏ, dễ đọc | 2026-11-13 | Đã chốt (tự quyết) |
| Mức chấm và lịch ôn (F10) | Bốn mức Quên, Khó, Được, Dễ quy về chất lượng SM-2 1, 3, 4, 5; Quên đến hạn lại sau 10 phút; Dễ nhân khoảng cách 1,3 | Dễ dùng trên điện thoại, vẫn đúng công thức SM-2 | 2026-11-13 | Đã chốt (tự quyết) |
| Lưu tạm khi mất mạng (F10) | Hàng đợi kết quả ôn trong AsyncStorage (thêm thư viện `@react-native-async-storage/async-storage`); mỗi lượt có mã do app tạo nên gửi lại không ghi trùng | Chạy được trên Expo Go (MMKV cần bản dev build); kết quả ôn không phải bí mật (R12 chỉ áp dụng cho token) | 2026-11-13 | Đã chốt (tự quyết) |
| Hình thức xác minh email và đặt lại mật khẩu (F4) | Mã 6 chữ số gửi qua email (15 phút, một lần, sai 5 lần thì hủy, lưu HMAC) thay cho liên kết | Dùng được trên app và web mà không cần cấu hình mở liên kết vào app | 2026-11-13 | Đã chốt (tự quyết) |
| Tài khoản chỉ có Google quên mật khẩu (U3) | Không thêm mật khẩu; email hướng dẫn đăng nhập bằng Google | Giữ một cách đăng nhập rõ ràng, tránh chiếm tài khoản | 2026-11-13 | Đã chốt (tự quyết) |
| Xóa tài khoản (U9, F15) | Xóa người dùng, mọi dữ liệu xóa theo khóa ngoại, file dọn bằng job nền có thử lại; `ai_usage` giữ ẩn danh; xác nhận bằng mật khẩu, tài khoản chỉ có Google nhập lại email | Đủ quyền riêng tư mà vẫn giữ thống kê chi phí AI không gắn với ai | 2026-11-14 | Đã chốt (tự quyết) |
| Đổi mật khẩu khi đang đăng nhập (F15) | Cần mật khẩu hiện tại; thu hồi mọi phiên, cấp phiên mới cho thiết bị đang dùng; gửi email báo | Phiên bị lộ trên máy khác bị cắt ngay, người dùng không phải đăng nhập lại | 2026-11-14 | Đã chốt (tự quyết) |
| Trắc nghiệm (F11) | 4 lựa chọn một đáp án; code xáo lựa chọn và chấm điểm, không nhờ AI chấm; 5 lần tạo mỗi ngày, tối đa 20 câu; bài làm dở lưu trên máy | Chấm minh bạch, không tốn AI; đáp án không dồn vào một vị trí | 2026-11-14 | Đã chốt (tự quyết) |
| Chia chương cho tóm tắt (F12) | Tìm tiêu đề trong văn bản PDF bằng bộ nhận diện tiêu đề của bước chia đoạn, lưu lại; không có tiêu đề (hoặc hơn 40) thì chia 10 trang; 10 lượt tóm tắt mỗi ngày | Chạy được với tài liệu đã tải trước đó, không phải xử lý lại; dễ đoán với người học | 2026-11-14 | Đã chốt (tự quyết) |
| Cấu hình chạy và công tắc tắt AI (F16) | Lưu trong `app_settings`, mỗi tiến trình đọc lại sau tối đa 15 giây; công tắc tắt AI đặt trong cổng gọi AI và dùng chung cách suy giảm với cầu dao mở | Không cần triển khai lại; mọi tính năng suy giảm thống nhất | 2026-11-16 | Đã chốt (tự quyết) |
| Xác thực ID token Google (F3) | Dùng PyJWT và cryptography sẵn có, tải khóa công khai của Google và lưu tạm; không thêm thư viện Google. Frontend dùng `expo-auth-session`; Expo Go không hỗ trợ, cần bản dev build trên điện thoại | Ít phụ thuộc, đủ kiểm tra theo R15 | 2026-11-16 | Đã chốt (tự quyết) |
| Xác minh email trước khi dùng app | Bắt buộc với tài khoản đăng ký bằng email: chưa nhập mã thì chỉ vào được màn xác minh (API trả 403 `EMAIL_NOT_VERIFIED` cho không gian, tài liệu, hỏi đáp, học tập, hạn mức). Bỏ cờ `REQUIRE_VERIFIED_EMAIL_FOR_UPLOAD` | Người dùng thấy email ảo vẫn vào dùng được. Email đã gửi được qua Gmail nên người khác nhận được mã; đăng nhập Google được coi là đã xác minh | 2026-12-09 | Đã chốt |
| Cách đưa lên mạng hiện tại | **Chạy trên máy người dùng + Cloudflare quick tunnel** (`run/1. Bat app.cmd`, gọi `infra/deploy/tunnel.ps1`), dùng chung bộ Docker Compose với bản máy ảo; web gọi API cùng địa chỉ (`API_URL=same-origin`), CSRF chấp nhận Origin trùng Host (`CSRF_ALLOW_SAME_ORIGIN`) vì địa chỉ đổi mỗi lần bật | Đăng ký Oracle khó; người dùng muốn miễn phí, không cần thẻ. Đổi lại: chỉ chạy khi máy bật, địa chỉ đổi mỗi lần bật. Bản máy ảo (docs/DEPLOY_ORACLE.md) vẫn dùng được khi cần 24/7 | 2026-11-30 | Đã chốt (người dùng chọn) |
| Tài khoản quản trị | **Chỉ dùng Trang quản trị**: đăng nhập vào thẳng `/admin`, không có không gian, tài liệu, hỏi đáp, thẻ, trắc nghiệm. Máy chủ trả 403 `ADMIN_ACCOUNT` cho các API học tập (`require_learner`); admin vẫn đổi mật khẩu, đăng xuất được ngay trên trang quản trị | Người dùng muốn admin là màn riêng chỉ để thống kê và chỉnh cấu hình. Muốn học thì dùng một tài khoản thường khác | 2026-12-01 | Đã chốt (người dùng yêu cầu) |
| Thời điểm commit phiên database | Mọi endpoint dùng `Depends(get_db, scope="function")`: commit xong mới gửi phản hồi | FastAPI mặc định chạy phần dọn dẹp sau khi gửi phản hồi, gây lỗi đọc ngay sau ghi (thấy khi thử thật F7) | 2026-11-13 | Đã chốt |
| Cách sinh code frontend từ contract | `openapi-typescript` sinh kiểu vào `frontend/src/api/generated/schema.ts`; gọi mạng vẫn qua `src/api/client.ts` duy nhất. File sinh ra được commit, CI chạy lại và báo lỗi nếu lệch contract | Không cần Java như openapi-generator; giữ một API client duy nhất (token, retry, refresh) | 2026-11-08 | Đã chốt |
| Ngưỡng coverage bắt buộc | Bỏ ngưỡng cứng 80% trong pytest, vẫn in báo cáo coverage | Theo docs/TESTING.md: không đặt mục tiêu coverage máy móc; phần lớn code khung chưa có tính năng để test. Xem lại khi xong các lát lõi | 2026-11-08 | Đã chốt |
| Endpoint kiểm tra hệ thống | `GET /health` (chỉ tiến trình, không chạm database) và `GET /v1/system/status` (database có pgvector, Redis; luôn trả 200 kèm `ok`/`degraded`, chỉ trả mã lỗi ổn định, không lộ chuỗi kết nối) | Màn hình trạng thái hiển thị được phần nào hỏng; dùng cho kiểm tra sức khỏe khi triển khai | 2026-11-08 | Đã chốt |
| Tóm tắt theo chương: tạo tự động hay theo yêu cầu | Tạo theo yêu cầu | Tiết kiệm hạn mức AI | 2026-11-07 | Đã chốt (mặc định) |
| Cách tính số trang cho file Word (giới hạn số trang) | ~~Quy đổi sau khi chuyển đổi sang PDF~~ → theo dấu ngắt trang Word lưu trong file, không có thì 3.000 ký tự mỗi trang | Chuyển sang PDF cần LibreOffice (lớn, chưa có trong môi trường); cách mới không thêm phụ thuộc, lệch đôi chút so với bản in. Thêm LibreOffice sau nếu cần khớp tuyệt đối | 2026-11-14 | Đã đổi (tự quyết, F13) |
| Xử lý tài liệu scan | Gemini đọc trực tiếp từng trang (đã làm ở F14, tối đa 50 trang scan mỗi tài liệu); Tesseract dự phòng **hoãn** vì môi trường chưa có chương trình Tesseract, khi AI ngừng thì tài liệu chờ `PAUSED_QUOTA` rồi tự chạy lại | Cả hai đều miễn phí trong điều kiện nhất định; cần thử trên tài liệu scan tiếng Việt thật. Xem docs/AI_PIPELINE.md, docs/specs/f14-scans.md | 2026-11-15 | Đã chốt phần Gemini, chờ thử scan thật; Tesseract hoãn |
| Nâng giới hạn số trang mỗi tài liệu | 200 → 250 trang (giữ 20 MB; tài liệu scan vẫn tối đa 50 trang); thời gian tối đa của job xử lý 900 → 1200 giây | Người dùng thấy 200 trang hơi ít. Admin vẫn chỉnh được trong trang Cấu hình | 2026-12-01 | Đã đổi (người dùng yêu cầu) |
| Phân loại lỗi 429 của Gemini | Theo mã hạn mức Gemini gửi kèm (quotaId): có "PerDay" mới là hết hạn mức ngày (tạm dừng tài liệu); còn lại là giới hạn mỗi phút (đợi rồi chạy tiếp). Chữ "billing" chỉ dùng khi không có mã | Câu báo lỗi 429 của Gemini luôn có chữ "billing", nên trước đây giới hạn mỗi phút bị hiểu là hết hạn mức ngày: tài liệu 238 trang bị tạm dừng mãi | 2026-12-01 | Đã sửa (lỗi người dùng báo) |

## Rủi ro & câu hỏi mở

| Mục | Mô tả | Người phụ trách | Trạng thái |
|---|---|---|---|
| Chất lượng embedding và OCR với tiếng Việt | Thử trên 3 đến 5 tài liệu thật trước khi chốt mô hình. 2026-11-12: thử nhanh `gemini-embedding-2` bằng khóa thật: trả 768 chiều, vector đã chuẩn hóa, nhận `taskType`; câu hỏi tiếng Việt gần đoạn đúng (0,77) hơn đoạn sai (0,57 và 0,49). Còn phải thử trên giáo trình thật | | Đang làm |
| Bản quyền tài liệu người dùng tải lên | Soạn điều khoản, không chia sẻ công khai ở bản đầu | | Chưa làm |
| Chi phí AI mỗi người dùng | Đặt hạn mức, đo trong giai đoạn beta | | Chưa làm |
| Đổi mô hình embedding phải tạo lại toàn bộ vector | Chọn mô hình cẩn thận từ đầu; lưu tên và số chiều mô hình cùng dữ liệu | | Chưa làm |
| Hết hạn mức AI làm gián đoạn tính năng | Circuit breaker, chế độ suy giảm, job `PAUSED_QUOTA` (docs/QUOTA_AND_RESILIENCE.md) | | Chưa làm |
| Chi phí AI tăng đột biến do lạm dụng hoặc lỗi lặp vòng | Hạn mức ba tầng, cảnh báo bất thường, trần chi tiêu tại nhà cung cấp | | Chưa làm |
| Dữ liệu qua gói AI miễn phí có thể bị nhà cung cấp dùng cải thiện sản phẩm | Thông báo rõ và xin đồng ý của người dùng, khuyến cáo không tải tài liệu nhạy cảm, thiết kế để chuyển gói trả phí bất kỳ lúc nào (docs/AI_PIPELINE.md) | | Chưa làm |
| Giới hạn chiều index của pgvector không khớp chiều embedding mặc định | Chọn 768 hoặc 1536 chiều hoặc kiểu `halfvec`, kiểm tra trước khi nạp dữ liệu (docs/AI_PIPELINE.md) | | Chưa làm |
| Railway không có gói miễn phí vĩnh viễn nên chi phí hosting phát sinh | Chốt ngân sách hosting, theo dõi mức dùng tài nguyên, đặt cảnh báo chi phí | | Chưa làm |
| PostgreSQL trên Railway là dịch vụ tự vận hành bằng template, dữ liệu mất nếu volume mất | Sao lưu định kỳ ra nơi khác và thử khôi phục; sao lưu file gốc riêng với sao lưu database | | Chưa làm |
| Gộp tài khoản sai giữa Google và email (nguy cơ chiếm tài khoản) | Chỉ tự liên kết khi email đã xác minh; kiểm thử kỹ các tình huống liên kết | | Đã làm (F3, có test) |
| Chất lượng OCR tiếng Việt chưa có số liệu riêng | Thử trên 3 đến 5 tài liệu scan thật trước khi chốt | | Chưa làm |

| Dữ liệu qua gói Gemini miễn phí có thể được Google dùng cải thiện sản phẩm | Chỉ dùng dữ liệu thử nghiệm; hiện thông báo và xin đồng ý như đã thiết kế | | Chưa làm |
