<div align="center">

<img src="docs/assets/banner.svg" alt="FlashCard: học từ chính tài liệu của bạn" width="100%" />

<p>
  <img src="https://img.shields.io/badge/Expo-SDK%2052-000020?logo=expo&logoColor=white" alt="Expo SDK 52" />
  <img src="https://img.shields.io/badge/React%20Native-0.76-61DAFB?logo=react&logoColor=black" alt="React Native" />
  <img src="https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/FastAPI-Python%203.11-009688?logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/PostgreSQL-pgvector-4169E1?logo=postgresql&logoColor=white" alt="PostgreSQL + pgvector" />
  <img src="https://img.shields.io/badge/Gemini-RAG-8E75B2?logo=googlegemini&logoColor=white" alt="Google Gemini" />
  <img src="https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white" alt="Docker Compose" />
</p>

<p>
  <img src="https://img.shields.io/badge/Ng%C3%B4n%20ng%E1%BB%AF-Ti%E1%BA%BFng%20Vi%E1%BB%87t%20%7C%20English-0F5F73" alt="Tiếng Việt và English" />
  <img src="https://img.shields.io/badge/N%E1%BB%81n%20t%E1%BA%A3ng-Web%20%7C%20Android%20(s%E1%BA%AFp%20c%C3%B3)-0F5F73" alt="Web, Android sắp có" />
</p>

</div>

**FlashCard** là trợ lý học tập từ chính tài liệu của bạn. Tải giáo trình lên (PDF, Word, kể cả PDF scan), FlashCard giúp bạn:

- 💬 **hỏi đáp** có trích dẫn đúng trang;
- 🃏 **tạo thẻ ghi nhớ** và 🔁 **ôn tập theo lịch**;
- 📝 **làm trắc nghiệm** và 📖 **đọc tóm tắt** theo chương.

Một bộ mã giao diện (Expo / React Native) dùng cho web và điện thoại; hiện app chạy bản web. Giao diện có tiếng Việt và tiếng Anh.

## Mục lục

- [Tính năng](#tính-năng)
- [Công nghệ](#công-nghệ)
- [Kiến trúc](#kiến-trúc)
- [Luồng hoạt động chính](#luồng-hoạt-động-chính)
- [Cây cấu trúc](#cây-cấu-trúc)
- [Dữ liệu](#dữ-liệu)
- [Cài đặt và chạy](#cài-đặt-và-chạy)
- [Biến môi trường](#biến-môi-trường)
- [Kiểm thử](#kiểm-thử)
- [Bảo mật và quyền riêng tư](#bảo-mật-và-quyền-riêng-tư)
- [Giới hạn mặc định](#giới-hạn-mặc-định)
- [Tài liệu chi tiết](#tài-liệu-chi-tiết)

## Tính năng

| Nhóm | Mô tả |
|---|---|
| 🔐 Tài khoản | Đăng ký bằng email, đăng nhập Google (khi đã cấu hình), xác minh email, quên mật khẩu, đổi mật khẩu, xóa tài khoản kèm dữ liệu |
| 🗂️ Không gian | Gom tài liệu, hội thoại, thẻ và trắc nghiệm theo môn học |
| 📄 Tài liệu | Tải PDF và Word, xử lý ở nền, theo dõi trạng thái, đọc PDF scan bằng AI |
| 💬 Hỏi đáp | Câu trả lời hiện dần, dựa trên tài liệu đã chọn, kèm trích dẫn mở được đúng trang |
| 🃏 Thẻ ghi nhớ | Tự soạn hoặc để AI đề xuất; người dùng duyệt rồi mới lưu |
| 🔁 Ôn tập | Lặp lại ngắt quãng theo thuật toán SM-2; lượt chấm khi mất mạng được giữ lại và gửi sau |
| 📝 Trắc nghiệm | AI soạn đề từ tài liệu hoặc khoảng trang; điểm do mã nguồn chấm, không do AI |
| 📖 Tóm tắt | Tóm tắt theo chương khi được yêu cầu, lưu lại để dùng lần sau |
| 🛡️ Quản trị (web) | Tổng quan, người dùng, tài liệu và job, cấu hình, nhật ký. Tài khoản admin chỉ dùng trang quản trị |

## Công nghệ

<p align="center">
  <img src="https://skillicons.dev/icons?i=react,ts,jest&perline=12" alt="React, TypeScript, Jest" />
  &nbsp;&nbsp;
  <img src="https://skillicons.dev/icons?i=python,fastapi,postgres,redis&perline=12" alt="Python, FastAPI, PostgreSQL, Redis" />
  &nbsp;&nbsp;
  <img src="https://skillicons.dev/icons?i=docker,cloudflare,githubactions,gcp&perline=12" alt="Docker, Cloudflare, GitHub Actions, Google Cloud" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Expo%20Router-000020?logo=expo&logoColor=white" alt="Expo Router" />
  <img src="https://img.shields.io/badge/TanStack%20Query-FF4154?logo=reactquery&logoColor=white" alt="TanStack Query" />
  <img src="https://img.shields.io/badge/Zustand-443E38" alt="Zustand" />
  <img src="https://img.shields.io/badge/i18next-26A69A?logo=i18next&logoColor=white" alt="i18next" />
  <img src="https://img.shields.io/badge/ARQ%20worker-DC382D?logo=redis&logoColor=white" alt="ARQ" />
  <img src="https://img.shields.io/badge/SeaweedFS-S3-569A31" alt="SeaweedFS" />
  <img src="https://img.shields.io/badge/Caddy-HTTPS-1F88C0?logo=caddy&logoColor=white" alt="Caddy" />
  <img src="https://img.shields.io/badge/Google%20Gemini-8E75B2?logo=googlegemini&logoColor=white" alt="Google Gemini" />
</p>

### Frontend

| Công nghệ | Vai trò |
|---|---|
| Expo SDK 52, React Native 0.76, React 18 | Nền tảng giao diện |
| React Native Web | Chạy cùng mã nguồn trên trình duyệt |
| TypeScript | Kiểm tra kiểu dữ liệu |
| Expo Router | Điều hướng theo cấu trúc file |
| TanStack Query | Lấy, nhớ tạm và làm mới dữ liệu từ máy chủ |
| Zustand | Trạng thái đăng nhập |
| i18next | Đa ngôn ngữ |
| react-native-svg | Biểu tượng và logo |
| Expo SecureStore, AsyncStorage | Lưu token trên điện thoại; lưu dữ liệu không bí mật |

Thành phần giao diện được tự viết trong `frontend/src/components/ui`, không dùng thư viện UI dựng sẵn.

### Backend

| Công nghệ | Vai trò |
|---|---|
| Python 3.11, FastAPI, Uvicorn | API HTTP |
| Pydantic | Kiểm tra dữ liệu và cấu hình |
| SQLAlchemy (async), asyncpg, Alembic | Truy cập và nâng cấp database |
| ARQ | Hàng đợi và worker chạy nền |
| pypdf | Đọc PDF. Word (.docx) đọc bằng thư viện chuẩn của Python |
| boto3 | Giao tiếp với kho file theo chuẩn S3 |
| Argon2, PyJWT | Băm mật khẩu và token đăng nhập |
| Google Gemini | Sinh nội dung, tạo vector, đọc trang scan |

### Hạ tầng

| Công nghệ | Vai trò |
|---|---|
| Docker Compose | Dựng và chạy toàn bộ dịch vụ |
| PostgreSQL 16, pgvector | Dữ liệu chính và tìm kiếm theo vector |
| Redis 7 | Hàng đợi, bộ đếm hạn mức, chống dò mật khẩu, nhớ tạm chữ của trang |
| SeaweedFS | Kho file tương thích S3 |
| Caddy | Phục vụ web, chuyển `/v1` tới API, HTTPS khi chạy trên máy chủ |
| Cloudflare Tunnel | Đưa app đang chạy trên máy cá nhân lên Internet |
| GitHub Actions | Lint, kiểm tra kiểu, test và kiểm tra hợp đồng API |

## Kiến trúc

```mermaid
flowchart LR
    U[Trình duyệt] --> T[Cloudflare Tunnel] --> C[Caddy]
    C -->|file giao diện| W[Web Expo đã build]
    C -->|/v1| A[API FastAPI]
    A --> P[(PostgreSQL + pgvector)]
    A --> R[(Redis)]
    A --> S[(SeaweedFS)]
    A -->|llm_gateway| G[Gemini]
    R -->|hàng đợi ARQ| K[Worker]
    K --> P
    K --> S
    K -->|llm_gateway| G
```

- **Frontend:** `app/` định nghĩa đường dẫn, `src/features/` chứa từng chức năng. Luồng dữ liệu thường gặp: màn hình → `hooks.ts` → `api.ts` → `src/api/client.ts` → API.
- **Backend:** chia theo module. Luồng thường gặp: `router` → `service` → `repository` → database; `schemas` mô tả dữ liệu vào ra và `models` mô tả bảng.
- **Hợp đồng API:** `contract/openapi.yaml` là nguồn chuẩn. Frontend sinh kiểu TypeScript từ file này, test của backend đối chiếu đường dẫn và dữ liệu trả về với nó. Hợp đồng không được đọc khi app đang chạy.
- **AI:** mọi lời gọi đi qua `llm_gateway`, nơi xử lý công tắc AI, thử lại, cầu dao (circuit breaker) và ghi nhận mức dùng.

## Luồng hoạt động chính

> Bản đầy đủ, có bảng đối chiếu **chức năng → thư mục frontend → module backend → API** và sơ đồ từng luồng: [docs/LUONG_HOAT_DONG.md](docs/LUONG_HOAT_DONG.md).

### Tải và xử lý tài liệu

```mermaid
sequenceDiagram
    participant F as Frontend
    participant A as API
    participant S as SeaweedFS
    participant P as PostgreSQL
    participant R as Redis
    participant K as Worker
    participant G as Gemini
    F->>A: POST /v1/documents (file, Idempotency-Key)
    A->>A: Kiểm tra quyền, định dạng, giới hạn
    A->>P: Ghi tài liệu
    A->>S: Cất file
    A->>P: Chuyển sang QUEUED
    A->>R: Đẩy việc vào hàng đợi
    A-->>F: Trả lời ngay
    R->>K: Giao việc
    K->>P: PROCESSING
    K->>S: Lấy file, đọc chữ, cắt đoạn
    K->>G: Tạo vector
    K->>P: Lưu đoạn và vector, READY
    F->>A: Hỏi lại trạng thái mỗi 3 giây
```

Trạng thái: `UPLOADED` → `QUEUED` → `PROCESSING` → `READY`. Nhánh khác: `FAILED` (lỗi), `PAUSED_QUOTA` (AI hết hạn mức hoặc đang ngắt) và `DELETING`.

### Hỏi đáp (RAG)

1. Câu hỏi được đổi thành vector.
2. pgvector tìm các đoạn gần nghĩa nhất. Chủ sở hữu, không gian, trạng thái `READY` và tài liệu đã chọn được lọc ngay trong câu truy vấn.
3. Các đoạn được đánh số và đưa vào lời nhắn cho Gemini dưới dạng dữ liệu không đáng tin.
4. Câu trả lời được gửi dần qua Server-Sent Events, kèm trích dẫn tới trang gốc.

## Cây cấu trúc

```text
FlashCard/
├── README.md
├── AGENTS.md, CLAUDE.md           # Quy tắc khi làm việc trong dự án
├── Makefile                       # Lệnh phát triển
├── versions.txt                   # Phiên bản công nghệ
├── .env.example                   # Mẫu cấu hình (không chứa bí mật)
├── .github/workflows/ci.yml       # CI
├── contract/
│   └── openapi.yaml               # Hợp đồng API
├── frontend/
│   ├── app/                       # Đường dẫn và chuyển hướng (Expo Router)
│   │   ├── _layout.tsx            # Khung gốc, QueryClient
│   │   ├── index.tsx              # Chuyển hướng theo trạng thái đăng nhập
│   │   ├── (auth)/                # Đăng nhập, quên mật khẩu
│   │   ├── (tabs)/                # Không gian, hồ sơ và các màn học
│   │   ├── admin/                 # Trang quản trị
│   │   └── system.tsx             # Trạng thái hệ thống
│   ├── src/
│   │   ├── api/                   # HTTP client, lỗi, SSE, kiểu sinh từ contract
│   │   ├── components/
│   │   │   ├── ui/                # Nút, ô nhập, thẻ, nhãn, biểu tượng
│   │   │   └── feedback/          # Hộp thoại, màn chờ
│   │   ├── config/                # Địa chỉ API
│   │   ├── features/
│   │   │   ├── admin/             # Quản trị
│   │   │   ├── auth/              # Đăng nhập, phiên làm việc
│   │   │   ├── chat/              # Hỏi đáp
│   │   │   ├── documents/         # Tài liệu
│   │   │   ├── flashcards/        # Bộ thẻ
│   │   │   ├── profile/           # Hồ sơ
│   │   │   ├── quizzes/           # Trắc nghiệm
│   │   │   ├── reviews/           # Ôn tập
│   │   │   ├── spaces/            # Không gian
│   │   │   ├── study/             # Lỗi dùng chung của chức năng AI
│   │   │   ├── summaries/         # Tóm tắt
│   │   │   ├── system/            # Trạng thái hệ thống
│   │   │   └── usage/             # Hạn mức AI
│   │   ├── i18n/                  # Từ điển vi, en
│   │   ├── storage/               # Phiên đăng nhập, bản nháp
│   │   ├── theme/                 # Màu, font, khoảng cách
│   │   └── utils/
│   └── tests/                     # unit/, components/, fixtures/
├── backend/
│   ├── Dockerfile
│   ├── pyproject.toml
│   ├── app/
│   │   ├── main.py                # Khởi động FastAPI
│   │   ├── api/                   # Router gốc, middleware, xử lý lỗi
│   │   ├── core/                  # Cấu hình, bảo mật, Redis, giới hạn tần suất
│   │   ├── db/                    # Kết nối, migration Alembic
│   │   ├── integrations/
│   │   │   ├── llm_gateway/       # Cổng gọi AI, cầu dao
│   │   │   ├── object_storage.py  # Kho file S3
│   │   │   └── email.py           # SMTP
│   │   ├── modules/
│   │   │   ├── admin/             # Quản trị, cấu hình, nhật ký
│   │   │   ├── ai/                # Nhà cung cấp AI, ghi mức dùng
│   │   │   ├── auth/              # Xác thực
│   │   │   ├── chat/              # Hỏi đáp, trích dẫn, SSE
│   │   │   ├── documents/         # Tải lên, xử lý, tìm kiếm vector
│   │   │   ├── spaces/            # Không gian
│   │   │   ├── study/             # flashcards/, quizzes/, reviews/, summaries/
│   │   │   ├── usage/             # Hạn mức mỗi ngày
│   │   │   └── users/             # Tài khoản
│   │   ├── scripts/               # Cấp quyền admin, chuẩn bị kho file
│   │   └── workers/               # Worker ARQ
│   └── tests/                     # unit/, api/, integration/, security/
├── infra/
│   ├── deploy/                    # Chạy thật: máy chủ hoặc Cloudflare Tunnel
│   ├── docker/                    # Dịch vụ nền để phát triển và test
│   └── windows/                   # Script phát triển trên Windows
├── run/                           # File bấm đúp để bật, tắt app trên Windows
└── docs/                          # Tài liệu và đặc tả (specs/)
```

## Dữ liệu

| Nhóm | Bảng |
|---|---|
| Tài khoản | `users`, `auth_identities`, `refresh_tokens`, `auth_codes`, `user_consents` |
| Tài liệu | `spaces`, `documents`, `document_chunks`, `document_jobs`, `document_sections`, `document_summaries` |
| Hỏi đáp | `conversations`, `messages` |
| Học tập | `flashcard_decks`, `flashcards`, `review_logs`, `quizzes`, `quiz_questions`, `quiz_attempts` |
| Vận hành | `ai_usage`, `app_settings`, `user_quota_overrides`, `admin_audit_logs` |

File gốc nằm trong SeaweedFS; PostgreSQL chỉ lưu đường dẫn tới file.

## Cài đặt và chạy

### Chạy app trên Windows

Cần Docker Desktop đang chạy và một [khóa Gemini](https://aistudio.google.com/).

1. Tải mã nguồn:
   ```bash
   git clone https://github.com/sadnessFoxy/FlashCard.git
   ```
2. Bấm đúp `run/1. Bat app.cmd`. Lần đầu mất khoảng 5 đến 15 phút.
3. Mở link `https://...trycloudflare.com` hiện ra. Link đổi sau mỗi lần tắt và bật lại.
4. Muốn tắt, bấm đúp `run/5. Tat app.cmd`. Dữ liệu vẫn được giữ.

| File trong `run/` | Công dụng |
|---|---|
| `1. Bat app.cmd` | Bật app |
| `2. Xem link.cmd` | Xem trạng thái và link |
| `3. Cap quyen admin.cmd` | Cấp quyền quản trị cho tài khoản đã đăng ký |
| `4. Dung Gmail gui email.cmd` | Cấu hình gửi email |
| `5. Tat app.cmd` | Tắt app |

### Môi trường phát triển

Cần Python 3.11, Node.js 20 và Docker.

```bash
make setup      # Cài thư viện, tạo backend/.env, bật dịch vụ nền
                # Sau đó điền GEMINI_API_KEY vào backend/.env
make migrate    # Nâng cấp database
make dev        # Chạy API, worker và giao diện
```

Trên Windows có thể dùng PowerShell:

```powershell
infra\windows\dev.ps1 start
```

### Triển khai lên máy chủ

Xem [docs/DEPLOY_ORACLE.md](docs/DEPLOY_ORACLE.md) cho máy chủ Ubuntu và [docs/DEPLOY_TUNNEL.md](docs/DEPLOY_TUNNEL.md) cho cách dùng tunnel.

## Biến môi trường

Mẫu nằm ở [.env.example](.env.example). **Không đưa file `.env` lên Git.**

| Biến | Ý nghĩa |
|---|---|
| `DATABASE_URL`, `REDIS_URL` | Kết nối PostgreSQL và Redis |
| `SECRET_KEY` | Khóa ký token |
| `GEMINI_API_KEY`, `GEMINI_CHAT_MODEL`, `GEMINI_EMBEDDING_MODEL` | Cấu hình AI |
| `EMBEDDING_DIMENSIONS` | Số chiều vector; đổi thì phải tạo lại vector |
| `GOOGLE_CLIENT_IDS` | Đăng nhập Google |
| `S3_*` | Kho file |
| `SMTP_*` | Gửi email |
| `CORS_ORIGINS` | Địa chỉ web được phép gọi API |

## Kiểm thử

```bash
make test        # Backend (pytest) và frontend (Jest)
make lint        # Ruff và ESLint
make typecheck   # mypy và TypeScript
make gen-api     # Sinh lại kiểu TypeScript từ contract
```

Test backend cần các dịch vụ trong `infra/docker`, dùng database riêng và không gọi AI thật. CI chạy lint, kiểm tra kiểu, test và so sánh thay đổi của hợp đồng API.

## Bảo mật và quyền riêng tư

- Trên web, token nằm trong cookie httpOnly; trên điện thoại, token nằm trong SecureStore.
- Mật khẩu được băm bằng Argon2; số lần đăng nhập sai và gửi mã bị giới hạn.
- Dữ liệu người dùng luôn được truy vấn theo chủ sở hữu.
- Người dùng phải đồng ý trước khi nội dung tài liệu được gửi tới Google Gemini.
- Nội dung tài liệu được xem là dữ liệu không đáng tin khi đưa vào lời nhắn AI.
- Lời nhắn AI không chứa thông tin định danh người dùng.
- Admin chỉ thấy thông tin mô tả, không đọc được nội dung tài liệu hay hội thoại; thay đổi của admin được ghi nhật ký.

Chi tiết: [docs/SECURITY.md](docs/SECURITY.md).

## Giới hạn mặc định

| Giới hạn | Giá trị |
|---|---|
| Dung lượng mỗi file | 20 MB |
| Số trang mỗi tài liệu | 250 (PDF scan: 50) |
| Số tài liệu mỗi người | 10 |
| Câu hỏi mỗi người mỗi ngày | 30 |
| Lượt đề xuất thẻ mỗi ngày | 10 |
| Lượt tạo trắc nghiệm mỗi ngày | 5 |
| Lượt tóm tắt mỗi ngày | 10 |

Hạn mức ngày đặt lại lúc nửa đêm giờ Việt Nam. Admin đổi được dung lượng file, số trang, số tài liệu và số câu hỏi.

## Tài liệu chi tiết

| Tài liệu | Nội dung |
|---|---|
| [TONG_QUAN_DU_AN.md](docs/TONG_QUAN_DU_AN.md) | Tổng quan |
| [LUONG_HOAT_DONG.md](docs/LUONG_HOAT_DONG.md) | Luồng hoạt động, bản đồ thư mục |
| [HUONG_PHAT_TRIEN.md](docs/HUONG_PHAT_TRIEN.md) | Hướng phát triển tiếp |
| [ARCHITECTURE.md](docs/ARCHITECTURE.md) | Kiến trúc |
| [DATA_MODEL.md](docs/DATA_MODEL.md) | Mô hình dữ liệu |
| [AI_PIPELINE.md](docs/AI_PIPELINE.md) | Xử lý AI |
| [QUOTA_AND_RESILIENCE.md](docs/QUOTA_AND_RESILIENCE.md) | Hạn mức và chịu lỗi |
| [SCREENS.md](docs/SCREENS.md) | Danh sách màn hình |
| [RUN_APP.md](docs/RUN_APP.md) | Chạy app |
| [OPERATIONS.md](docs/OPERATIONS.md) | Vận hành |
| [TESTING.md](docs/TESTING.md) | Kiểm thử |
| [DECISIONS.md](docs/DECISIONS.md) | Các quyết định |
| [specs/](docs/specs) | Đặc tả từng chức năng |
