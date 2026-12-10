"""Calls the configured AI provider for dietician replies."""
import logging

from app.config import settings

logger = logging.getLogger(__name__)

GEMINI_MODEL = "gemini-3.5-flash"
CLAUDE_MODEL = "claude-opus-5-5"


class AIProviderError(Exception):
    """Every configured provider failed."""


def is_configured() -> bool:
    return bool(settings.GEMINI_API_KEY or settings.ANTHROPIC_API_KEY)


def _ask_gemini(system_prompt: str, messages: list[dict]) -> str:
    from google import genai
    from google.genai import types

    client = genai.Client(api_key=settings.GEMINI_API_KEY)
    response = client.models.generate_content(
        model=GEMINI_MODEL,
        contents=[
            types.Content(
                role="user" if m["role"] == "user" else "model",
                parts=[types.Part.from_text(text=m["content"])],
            )
            for m in messages
        ],
        config=types.GenerateContentConfig(
            system_instruction=system_prompt,
            temperature=0.7,
        ),
    )
    return response.text or ""


def _ask_claude(system_prompt: str, messages: list[dict]) -> str:
    import anthropic

    client = anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY)
    response = client.beta.messages.create(
        model=CLAUDE_MODEL,
        max_tokens=16000,
        system=system_prompt,
        messages=messages,
        output_config={"effort": "low"},
        # If a safety classifier declines, retry on a fallback model
        betas=["server-side-fallback-2026-07-01"],
        fallbacks="default",
    )
    if response.stop_reason == "refusal":
        return "Sorry, I can't help with that one. Try asking another nutrition question."
    return "".join(b.text for b in response.content if b.type == "text")


def generate_reply(system_prompt: str, messages: list[dict]) -> str:
    """Try Gemini, then Claude, using whichever keys are set."""
    providers = []
    if settings.GEMINI_API_KEY:
        providers.append(("Gemini", _ask_gemini))
    if settings.ANTHROPIC_API_KEY:
        providers.append(("Claude", _ask_claude))

    for name, ask in providers:
        # Providers raise many unrelated exception types (HTTP, auth, network);
        # each one means the same thing here: log it and try the next provider.
        try:
            reply = ask(system_prompt, messages)
        except Exception:
            logger.exception("%s request failed", name)
            continue
        if reply.strip():
            return reply
        logger.error("%s returned an empty reply", name)

    raise AIProviderError("No AI provider returned a reply")
