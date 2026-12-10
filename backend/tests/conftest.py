"""Set before app.config loads, so tests never use the real .env, DB or AI keys."""
import os

os.environ.update({
    "SECRET_KEY": "test-secret-key-for-pytest-only-0123456789",
    "DATABASE_URL": "sqlite://",
    "GEMINI_API_KEY": "",
    "ANTHROPIC_API_KEY": "",
    "SHOW_DEMO_USERS": "true",
})
