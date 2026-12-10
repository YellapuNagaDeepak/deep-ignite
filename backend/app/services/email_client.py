"""Sends email through Brevo's HTTP API (free Render services can't use SMTP)."""
import logging
from html import escape

import httpx

from app.config import settings

logger = logging.getLogger(__name__)

BREVO_URL = "https://api.brevo.com/v3/smtp/email"


def is_configured() -> bool:
    return bool(settings.BREVO_API_KEY and settings.EMAIL_FROM)


def send_password_reset(to: str, username: str, link: str, minutes: int) -> None:
    """Runs after the response is sent, so failures are logged, not raised."""
    intro = f"Hi {username}, use this link to choose a new Deep Ignite password:"
    outro = (
        f"It works once and expires in {minutes} minutes. Your username is {username}. "
        "If you didn't ask for this, you can ignore this email."
    )
    try:
        response = httpx.post(
            BREVO_URL,
            headers={"api-key": settings.BREVO_API_KEY},
            json={
                "sender": {"name": "Deep Ignite", "email": settings.EMAIL_FROM},
                "to": [{"email": to}],
                "subject": "Reset your Deep Ignite password",
                "textContent": f"{intro}\n\n{link}\n\n{outro}",
                "htmlContent": (
                    f"<p>{escape(intro)}</p>"
                    f'<p><a href="{escape(link)}">Reset my password</a></p>'
                    f"<p>{escape(outro)}</p>"
                ),
            },
            timeout=15,
        )
    except httpx.HTTPError as e:
        logger.error("Could not reach Brevo: %s", type(e).__name__)
        return
    if response.is_error:
        logger.error("Brevo rejected the email (%s): %s", response.status_code, response.text)
