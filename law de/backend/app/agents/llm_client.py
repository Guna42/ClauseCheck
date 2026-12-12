import logging
import os
from typing import Optional, Tuple

from openai import OpenAI

logger = logging.getLogger(__name__)

GROQ_BASE_URL = "https://api.groq.com/openai/v1"
DEFAULT_GROQ_MODEL = "openai/gpt-oss-120b"
OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1"


def create_chat_client(
    model_env_var: Optional[str] = None,
    default_openai_model: str = "gpt-4o-mini",
    default_openrouter_model: str = "openai/gpt-4o-mini",
) -> Tuple[Optional[OpenAI], Optional[str], str]:
    """Create an OpenAI-compatible client preferring Groq, then OpenRouter/OpenAI.

    Returns:
        Tuple of (client, model_name, provider_label). Client is None if no key is configured.
    """
    groq_key = (os.getenv("GROQ_API_KEY") or "").strip()
    if groq_key:
        model = (
            (os.getenv(model_env_var) if model_env_var else None)
            or os.getenv("GROQ_MODEL_NAME")
            or DEFAULT_GROQ_MODEL
        ).strip()
        return OpenAI(api_key=groq_key, base_url=GROQ_BASE_URL), model, "Groq"

    openai_key = (os.getenv("OPENAI_API_KEY") or "").strip()
    if openai_key.startswith("gsk_"):
        model = (
            (os.getenv(model_env_var) if model_env_var else None)
            or os.getenv("GROQ_MODEL_NAME")
            or DEFAULT_GROQ_MODEL
        ).strip()
        return OpenAI(api_key=openai_key, base_url=GROQ_BASE_URL), model, "Groq"

    openrouter_key = (os.getenv("OPENROUTER_API_KEY") or "").strip()
    if openai_key.startswith("sk-or-") or (
        not openai_key and openrouter_key and openrouter_key != "your_openrouter_api_key_here"
    ):
        key = openai_key if openai_key.startswith("sk-or-") else openrouter_key
        model = (
            (os.getenv(model_env_var) if model_env_var else None)
            or default_openrouter_model
        ).strip()
        return OpenAI(api_key=key, base_url=OPENROUTER_BASE_URL), model, "OpenRouter"

    if openai_key and openai_key != "your_openai_api_key_here":
        model = (
            (os.getenv(model_env_var) if model_env_var else None)
            or default_openai_model
        ).strip()
        return OpenAI(api_key=openai_key), model, "OpenAI"

    return None, None, "none"


def complete_chat(
    client: OpenAI,
    model: str,
    messages: list,
    temperature: Optional[float] = None,
) -> str:
    """Execute chat completion with Groq gpt-oss reasoning defaults when applicable."""
    kwargs = {"model": model, "messages": messages}
    if temperature is not None:
        kwargs["temperature"] = temperature
    if "gpt-oss" in model:
        kwargs["max_completion_tokens"] = 4096
        kwargs["reasoning_effort"] = "low"
        kwargs["extra_body"] = {"include_reasoning": False}
    try:
        completion = client.chat.completions.create(**kwargs)
    except Exception as exc:
        if "reasoning_effort" in kwargs or "extra_body" in kwargs:
            logger.warning("Retrying chat completion without reasoning kwargs (%s)", exc)
            kwargs.pop("reasoning_effort", None)
            kwargs.pop("extra_body", None)
            completion = client.chat.completions.create(**kwargs)
        else:
            raise
    return (completion.choices[0].message.content or "").strip()
