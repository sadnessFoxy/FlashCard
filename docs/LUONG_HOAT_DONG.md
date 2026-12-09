# Luồng hoạt động của FlashCard

Tài liệu này giúp đọc cấu trúc thư mục **theo luồng**: bấm một nút trên app thì đi qua những file nào, tới dịch vụ nào, rồi quay về ra sao. Sơ đồ dùng Mermaid, GitHub tự vẽ.

## 1. Bức tranh tổng thể

```mermaid
flowchart LR
    U["Người dùng<br/>web / Android"] --> FE["frontend/<br/>Expo + React Native"]
    FE -- "HTTPS /v1/..." --> C["Caddy<br/>infra/deploy"]
    C --> API["backend/app<br/>FastAPI"]
    API --> PG[("PostgreSQL + pgvector<br/>dữ liệu, vector")]
    API --> R[("Redis<br/>hàng đợi, giới hạn tần suất")]
    API --> S3[("SeaweedFS S3<br/>file gốc")]
    R --> W["backend/app/workers<br/>ARQ worker"]
    W --> PG
    W --> S3
    API --> GW["llm_gateway"]
    W --> GW
    GW --> G["Google Gemini"]
```

- **Hợp đồng chung:** `contract/openapi.yaml` mô tả mọi API. Frontend sinh kiểu dữ liệu từ file này (`npm run gen-api` → `frontend/src/api/generated/schema.ts`), backend có test đối chiếu câu trả lời với nó.
- **Việc nặng chạy nền:** đọc PDF, cắt đoạn, tạo vector do worker làm. API chỉ nhận file và xếp hàng.

## 2. Quy tắc đọc cấu trúc

Mỗi chức năng là **một thư mục ở cả hai phía**, cùng tên:

| Chức năng | Màn hình (frontend) | Logic (backend) | Đường dẫn API |
|---|---|---|---|
| Đăng nhập, đăng ký, xác minh email | `src/features/auth` | `modules/auth` | `/v1/auth/...` |
| Tài khoản, hồ sơ | `src/features/profile` | `modules/users` | `/v1/me` |
| Không gian học | `src/features/spaces` | `modules/spaces` | `/v1/spaces` |
| Tài liệu | `src/features/documents` | `modules/documents` | `/v1/documents` |
| Hỏi đáp | `src/features/chat` | `modules/chat` | `/v1/conversations` |
| Bộ thẻ | `src/features/flashcards` | `modules/study/flashcards` | `/v1/decks`, `/v1/flashcards` |
| Ôn tập | `src/features/reviews` | `modules/study/reviews` | `/v1/reviews` |
| Trắc nghiệm | `src/features/quizzes` | `modules/study/quizzes` | `/v1/quizzes` |
| Tóm tắt | `src/features/summaries` | `modules/study/summaries` | `/v1/documents/{id}/sections/{id}/summary` |
| Hạn mức AI | `src/features/usage` | `modules/usage` | `/v1/usage` |
| Quản trị | `src/features/admin` | `modules/admin` | `/v1/admin` |

Trong mỗi thư mục, file đi theo cùng một chuỗi:

```
Frontend                                   Backend
app/...tsx        (đường dẫn màn hình)     router.py      (nhận request, kiểm tra quyền)
  → XxxScreen.tsx (giao diện)                → service.py   (nghiệp vụ)
  → hooks.ts      (TanStack Query, cache)     → repository.py (truy vấn DB, luôn lọc theo chủ sở hữu)
  → api.ts        (gọi HTTP)                  → models.py    (bảng DB)
  → src/api/client.ts (token, refresh, lỗi)   schemas.py     (dữ liệu vào/ra, khớp contract)
```

Phần dùng chung:
- `backend/app/core`: cấu hình, lỗi, bảo mật, giới hạn tần suất.
- `backend/app/integrations`: dịch vụ ngoài (email, kho file, `llm_gateway` cho AI).
- `backend/app/modules/ai`: nhà cung cấp AI (Gemini), đếm lượt dùng.
- `frontend/src/components/ui`: nút, thẻ, ô nhập, biểu tượng.
- `frontend/src/theme`, `src/i18n`: màu sắc, phông chữ, tiếng Việt/Anh.

## 3. Đăng ký và xác minh email

```mermaid
sequenceDiagram
    actor U as Người dùng
    participant FE as auth/LoginScreen.tsx
    participant API as modules/auth/router.py
    participant SV as auth/service.py + verification.py
    participant M as integrations/email.py
    U->>FE: Nhập email, mật khẩu, bấm Đăng ký
    FE->>API: POST /v1/auth/register
    API->>SV: Tạo tài khoản (chưa xác minh)
    SV->>M: Gửi mã 6 số qua email
    API-->>FE: Token đăng nhập
    FE->>FE: home.ts: chưa xác minh → /verify-email
    U->>FE: Nhập mã (VerifyEmailScreen.tsx)
    FE->>API: POST /v1/auth/email-verification/confirm
    API-->>FE: Đã xác minh → vào /spaces
```

- Chưa xác minh thì mọi API học tập trả `403 EMAIL_NOT_VERIFIED` (`modules/admin/dependencies.py`, hàm `require_learner`).
- Đăng nhập Google (`auth/google_sign_in.py`) được coi là đã xác minh.
- Tài khoản không xác minh sau 7 ngày bị worker tự xóa (`users/cleanup.py`).

## 4. Tải tài liệu lên

```mermaid
sequenceDiagram
    actor U as Người dùng
    participant FE as documents/DocumentsTab.tsx
    participant API as documents/router.py + service.py
    participant S3 as Kho file S3
    participant Q as Redis (hàng đợi)
    participant W as workers → documents/ingestion.py
    participant AI as llm_gateway → Gemini
    participant DB as PostgreSQL
    U->>FE: Chọn file PDF/DOCX
    FE->>API: POST /v1/documents
    API->>API: Kiểm tra định dạng, dung lượng, hạn mức
    API->>S3: Lưu file gốc
    API->>DB: Tạo bản ghi, trạng thái QUEUED
    API->>Q: Xếp việc xử lý
    API-->>FE: 202, app tự hỏi lại trạng thái
    Q->>W: process_document
    W->>W: pdf.py / docx.py đọc chữ, chunking.py cắt đoạn
    W->>AI: Trang scan → đọc chữ; mỗi đoạn → vector 768 chiều
    W->>DB: PROCESSING, rồi lưu đoạn + vector, READY
```

Hết hạn mức AI thì tài liệu chuyển `PAUSED_QUOTA` và worker tự chạy lại sau (`resume_stalled_documents`).

## 5. Hỏi đáp (RAG)

```mermaid
sequenceDiagram
    actor U as Người dùng
    participant FE as chat/ChatTab.tsx + useAskQuestion.ts
    participant API as chat/router.py + service.py
    participant RT as documents/retrieval.py
    participant AI as llm_gateway → Gemini
    participant DB as PostgreSQL
    U->>FE: Gõ câu hỏi, chọn tài liệu
    FE->>API: POST /v1/conversations/{id}/messages
    API->>AI: Câu hỏi → vector
    API->>RT: Tìm đoạn gần nghĩa nhất
    RT->>DB: Chỉ trong tài liệu READY của chính người hỏi
    API->>AI: prompts.py ghép đoạn + câu hỏi
    AI-->>API: Trả lời từng phần
    API-->>FE: Truyền dần (streaming.py), kèm trích dẫn
    FE->>U: Hiện chữ dần, chip trích dẫn bấm được
    API->>DB: Lưu tin nhắn, trích dẫn, lượt dùng AI
```

Không dùng LangChain: luồng chỉ có một đường thẳng nên tự viết, dễ kiểm soát quyền và hạn mức.

## 6. Bộ thẻ và ôn tập

```mermaid
flowchart LR
    A["Chọn đoạn tài liệu<br/>GenerateCardsScreen.tsx"] --> B["POST /v1/flashcards/suggestions<br/>study/flashcards/suggestions.py"]
    B --> C["Gemini gợi ý thẻ<br/>người dùng chọn giữ"]
    C --> D["POST /v1/flashcards<br/>lưu vào bộ thẻ"]
    D --> E["GET /v1/reviews/due<br/>thẻ đến hạn"]
    E --> F["ReviewScreen.tsx<br/>lật thẻ, tự chấm"]
    F --> G["POST /v1/reviews<br/>sm2.py tính ngày ôn tiếp"]
    G --> E
```

Ôn tập không cần AI nên vẫn dùng được khi AI tạm nghỉ. Mất mạng thì kết quả chấm được giữ lại và gửi sau (`reviews/reviewQueue.ts`).

## 7. Trắc nghiệm và tóm tắt

Hai chức năng này đi cùng một khuôn mẫu:

1. Người dùng chọn tài liệu hoặc trang.
2. `study/source_material.py` lấy nội dung, chỉ từ tài liệu của chính họ.
3. Gemini tạo câu hỏi hoặc bản tóm tắt, theo `prompts.py` của từng chức năng.
4. Kết quả được lưu để xem lại, không gọi AI lần nữa.

Trắc nghiệm chấm điểm ở máy chủ, nên đáp án không gửi về app trước khi nộp bài.

## 8. Quản trị

`frontend/app/admin` và `src/features/admin` gọi `/v1/admin/...` (`modules/admin`). Admin xem được:
- số liệu, người dùng, nhật ký;
- công tắc tắt AI và chỉnh hạn mức.

Admin **không xem được nội dung** tài liệu và hỏi đáp của người dùng. Mọi thao tác của admin đều được ghi nhật ký.

## 9. Chạy và triển khai

| Mục đích | Ở đâu |
|---|---|
| Bật/tắt app trên máy Windows bằng nút bấm | `run/*.cmd` |
| Docker cho phát triển và test | `infra/docker` |
| Docker cho chạy thật (Caddy, tunnel, máy chủ Oracle) | `infra/deploy` |
| Hướng dẫn chi tiết | `docs/RUN_APP.md`, `docs/DEPLOY_ORACLE.md` |
