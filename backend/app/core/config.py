"""
Settings from environment variables (R3: no hard-coded secrets).
"""

from __future__ import annotations

import json
from typing import Annotated

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict

# A list read from one env var: a JSON array or comma-separated (see parse_string_list).
# NoDecode hands the raw string to the validator instead of requiring JSON.
StringList = Annotated[list[str], NoDecode]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

    # ------- Database -------
    DATABASE_URL: str = Field(
        description="PostgreSQL connection URL (asyncpg). Example: postgresql+asyncpg://user:pass@host:5432/db"
    )

    # ------- Redis -------
    REDIS_URL: str = Field(
        default="redis://localhost:6379",
        description="Redis connection URL",
    )

    # ------- Security -------
    SECRET_KEY: str = Field(
        min_length=32,
        description="Secret key for JWT signing (32+ chars). Generate with: openssl rand -hex 32",
    )
    ACCESS_TOKEN_EXPIRE_MINUTES: int = Field(
        default=15,
        description="Access token lifetime in minutes",
    )
    REFRESH_TOKEN_EXPIRE_DAYS: int = Field(
        default=30,
        description="Refresh token lifetime in days (sliding: each refresh issues a new one)",
    )
    SESSION_MAX_LIFETIME_DAYS: int = Field(
        default=90,
        description="Absolute session lifetime from sign-in; then the user must sign in again",
    )
    REFRESH_REUSE_GRACE_SECONDS: int = Field(
        default=30,
        description=(
            "A just-rotated refresh token reused within this window is rejected without "
            "revoking the session (concurrent tabs); later reuse revokes it (suspected theft)"
        ),
    )

    # ------- Auth rate limits (docs/specs/f2-email-auth.md) -------
    LOGIN_MAX_FAILURES_PER_EMAIL: int = Field(default=5)
    LOGIN_MAX_FAILURES_PER_IP: int = Field(default=20)
    LOGIN_FAILURE_WINDOW_SECONDS: int = Field(default=15 * 60)
    REGISTER_MAX_PER_IP: int = Field(default=5)
    REGISTER_WINDOW_SECONDS: int = Field(default=60 * 60)

    # ------- Google sign-in (docs/specs/f3-google.md, docs/SETUP_GOOGLE.md) -------
    GOOGLE_CLIENT_IDS: StringList = Field(
        default_factory=list,
        description="OAuth client IDs (web, Android, iOS) tokens may be for; empty = off",
    )
    GOOGLE_JWKS_URL: str = Field(default="https://www.googleapis.com/oauth2/v3/certs")

    # ------- One-time codes: email verification, password reset (docs/specs/f4-email-codes.md)
    AUTH_CODE_TTL_MINUTES: int = Field(default=15)
    AUTH_CODE_MAX_ATTEMPTS: int = Field(default=5, description="Wrong entries before a code dies")
    VERIFY_EMAIL_RESEND_SECONDS: int = Field(default=60)
    VERIFY_EMAIL_MAX_PER_HOUR: int = Field(default=5)
    PASSWORD_RESET_MAX_PER_EMAIL_PER_HOUR: int = Field(default=3)
    PASSWORD_RESET_MAX_PER_IP_PER_HOUR: int = Field(default=20)

    # ------- AI / Gemini -------
    GEMINI_API_KEY: str = Field(
        description="Google Gemini API key (from Google AI Studio). Never commit."
    )
    GEMINI_CHAT_MODEL: str = Field(
        default="gemini-3.5-flash-lite",
        description="Gemini model for chat/generation",
    )
    GEMINI_EMBEDDING_MODEL: str = Field(
        default="gemini-embedding-2",
        description=(
            "Gemini embedding model id (without 'models/' prefix). "
            "Changing it requires re-embedding."
        ),
    )
    EMBEDDING_DIMENSIONS: int = Field(
        default=768,
        description=(
            "Embedding vector dimensions. Changing this requires re-embedding all documents."
        ),
    )

    # ------- Object Storage (S3-compatible / MinIO) -------
    S3_ENDPOINT_URL: str = Field(
        default="http://localhost:9000",
        description="S3-compatible storage endpoint URL",
    )
    S3_BUCKET_NAME: str = Field(
        default="flashcard",
        description="S3 bucket name for document storage",
    )
    S3_ACCESS_KEY: str = Field(
        default="minioadmin",
        description="S3 access key ID",
    )
    S3_SECRET_KEY: str = Field(description="S3 secret access key")

    # ------- Email (Mailpit for local dev) -------
    SMTP_HOST: str = Field(default="localhost")
    SMTP_PORT: int = Field(default=1025)
    SMTP_USERNAME: str = Field(default="")
    SMTP_PASSWORD: str = Field(default="")
    SMTP_FROM_EMAIL: str = Field(default="noreply@flashcard.local")
    SMTP_USE_TLS: bool = Field(default=False)

    # ------- App -------
    SQL_ECHO: bool = Field(
        default=False,
        description="Log SQL with bound parameters. Local debugging only: leaks emails and hashes.",
    )
    ENVIRONMENT: str = Field(
        default="development",
        description="App environment: development | staging | production",
    )
    CORS_ORIGINS: StringList = Field(
        default=["http://localhost:8081", "http://localhost:19006"],
        description="Allowed CORS origins as JSON array string",
    )
    CSRF_ALLOW_SAME_ORIGIN: bool = Field(
        default=False,
        description="Also accept web requests whose Origin host equals the Host header "
        "(Cloudflare quick tunnel: the public address changes on every start)",
    )

    # ------- Business rules -------
    MAX_FILE_SIZE_MB: int = Field(
        default=20,
        description="Maximum upload file size in megabytes",
    )
    MAX_PAGES: int = Field(
        default=250,
        description="Maximum pages per document",
    )
    DOCX_CHARS_PER_PAGE: int = Field(
        default=3000, description="Page size for Word files without recorded page breaks"
    )
    DOCX_MAX_BODY_BYTES: int = Field(
        default=50 * 1024 * 1024, description="Unzipped body size limit (zip bomb guard)"
    )
    MAX_DOCUMENTS_PER_USER: int = Field(
        default=10,
        description="Maximum documents per user",
    )
    AI_DAILY_TOKEN_BUDGET: int = Field(
        default=0, description="Tokens per day shown as a budget in the admin overview; 0 = none"
    )
    USER_DAILY_QUERY_LIMIT: int = Field(
        default=30,
        description="Maximum AI queries per user per day",
    )

    # ------- Document ingestion (docs/specs/f5-document-upload.md) -------
    AI_CONSENT_VERSION: str = Field(
        default="ai-processing-2026-11",
        description="Current version of the AI data-processing notice; bump to re-ask consent",
    )
    CHUNK_TARGET_CHARS: int = Field(default=1200)
    CHUNK_OVERLAP_CHARS: int = Field(default=150)
    CHUNK_MAX_CHARS: int = Field(default=6000)
    SCANNED_MIN_CHARS_PER_PAGE: int = Field(default=20)
    SCAN_MAX_PAGES: int = Field(
        default=50, description="Scanned PDFs are read by the AI page by page; longer ones fail"
    )
    SCAN_MAX_OUTPUT_TOKENS_PER_PAGE: int = Field(default=4096)
    EMBED_BATCH_SIZE: int = Field(default=32)
    INGEST_MAX_ATTEMPTS: int = Field(default=3)
    AI_RATE_LIMIT_MAX_WAIT_SECONDS: int = Field(default=60)
    PAUSED_QUOTA_RESUME_MINUTES: int = Field(default=10)
    # Sign-ups that never entered the emailed code are deleted after this many days.
    UNVERIFIED_ACCOUNT_TTL_DAYS: int = Field(default=7, ge=1)

    # ------- Q&A (docs/specs/f7-qa.md) -------
    QUOTA_UTC_OFFSET_HOURS: int = Field(
        default=7, description="Daily quotas reset at local midnight (Vietnam, no DST)"
    )
    CHAT_MAX_DISTANCE: float = Field(
        default=0.55, description="Cosine distance above which a chunk is not relevant"
    )
    CHAT_TOP_K: int = Field(default=6)
    CHAT_MAX_PER_DOCUMENT: int = Field(default=3)
    CHAT_CANDIDATES: int = Field(default=24)
    CHAT_HISTORY_MESSAGES: int = Field(default=6)
    CHAT_MAX_OUTPUT_TOKENS: int = Field(default=1024)
    CHAT_QUESTION_MAX_CHARS: int = Field(default=2000)

    # ------- Citation page view (docs/specs/f8-citations-history.md) -------
    DOCUMENT_PAGE_CACHE_SECONDS: int = Field(
        default=3600, description="How long extracted page text stays cached in Redis"
    )

    # ------- Flashcards (docs/specs/f9-flashcards.md) -------
    CARD_SUGGESTION_DAILY_LIMIT: int = Field(
        default=10, description="AI card suggestion requests per user per day"
    )
    CARD_SUGGESTION_MAX_CARDS: int = Field(default=20, description="Cards per suggestion request")
    CARD_SUGGESTION_SOURCE_CHARS: int = Field(
        default=12000, description="Source text sent to the AI for one suggestion request"
    )
    CARD_SUGGESTION_MAX_OUTPUT_TOKENS: int = Field(default=4096)
    MAX_CARDS_PER_DECK: int = Field(default=1000)

    # ------- Quizzes (docs/specs/f11-quizzes.md) -------
    QUIZ_DAILY_LIMIT: int = Field(default=5, description="AI-generated quizzes per user per day")
    QUIZ_MAX_QUESTIONS: int = Field(default=20)
    QUIZ_SOURCE_CHARS: int = Field(default=15000)
    QUIZ_MAX_OUTPUT_TOKENS: int = Field(default=6144)

    # ------- Chapter summaries (docs/specs/f12-summaries.md) -------
    SUMMARY_DAILY_LIMIT: int = Field(default=10, description="AI summaries per user per day")
    SUMMARY_SOURCE_CHARS: int = Field(default=20000)
    SUMMARY_MAX_OUTPUT_TOKENS: int = Field(default=2048)
    SUMMARY_PAGES_PER_PART: int = Field(
        default=10, description="Page range per part when a document has no chapter headings"
    )
    SUMMARY_MAX_SECTIONS: int = Field(
        default=40, description="More headings than this: split by page ranges instead"
    )

    @field_validator("CORS_ORIGINS", "GOOGLE_CLIENT_IDS", mode="before")
    @classmethod
    def parse_string_list(cls, v: str | list[str]) -> list[str]:
        """A JSON array or a comma-separated string."""
        if isinstance(v, list):
            return [str(origin) for origin in v]
        # JSON array string
        try:
            parsed = json.loads(v)
        except json.JSONDecodeError:
            parsed = None
        if isinstance(parsed, list):
            return [str(origin) for origin in parsed]
        # Otherwise a comma-separated string
        return [origin.strip() for origin in v.split(",") if origin.strip()]

    @field_validator("ENVIRONMENT")
    @classmethod
    def validate_environment(cls, v: str) -> str:
        allowed = {"development", "staging", "production"}
        if v not in allowed:
            raise ValueError(f"ENVIRONMENT must be one of {allowed}, got: {v!r}")
        return v

    @property
    def is_development(self) -> bool:
        return self.ENVIRONMENT == "development"

    @property
    def is_production(self) -> bool:
        return self.ENVIRONMENT == "production"

    @property
    def cookie_secure(self) -> bool:
        """HTTPS-only cookies except for local http development."""
        return not self.is_development

    @property
    def max_file_size_bytes(self) -> int:
        return self.MAX_FILE_SIZE_MB * 1024 * 1024


def get_settings() -> Settings:
    return Settings()  # type: ignore[call-arg]


settings = get_settings()
