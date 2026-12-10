from pathlib import Path

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=BASE_DIR / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    PROJECT_NAME: str = "Deep Ignite API"

    SECRET_KEY: str = Field(min_length=16)
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440

    DATABASE_URL: str = f"sqlite:///{(BASE_DIR / 'deep_ignite.db').as_posix()}"

    CORS_ORIGINS: str = "http://localhost:3000,http://127.0.0.1:3000"

    # Pad the leaderboard with sample athletes (flagged is_demo in the API)
    SHOW_DEMO_USERS: bool = True

    GEMINI_API_KEY: str | None = None
    ANTHROPIC_API_KEY: str | None = None

    # Password reset emails, sent through Brevo. Both are needed.
    BREVO_API_KEY: str | None = None
    EMAIL_FROM: str | None = None  # a sender address verified in Brevo

    # Where reset links point. Render sets RENDER_EXTERNAL_URL by itself.
    SITE_URL: str | None = None
    RENDER_EXTERNAL_URL: str | None = None

    @property
    def site_url(self) -> str:
        url = self.SITE_URL or self.RENDER_EXTERNAL_URL or "http://localhost:3000"
        return url.rstrip("/")

    @field_validator("DATABASE_URL")
    @classmethod
    def use_psycopg(cls, url: str) -> str:
        # Hosts hand out postgres:// URLs; SQLAlchemy needs the driver named
        for prefix in ("postgres://", "postgresql://"):
            if url.startswith(prefix):
                return "postgresql+psycopg://" + url[len(prefix):]
        return url

    @property
    def cors_origins(self) -> list[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]


settings = Settings()
