"""
ElevenLabs German TTS helper for Germany OS.
Keeps the API key on the server — never expose it to the browser.
"""
from __future__ import annotations

import json
import os
import urllib.error
import urllib.request
from typing import Optional, Tuple

ELEVENLABS_API_BASE = "https://api.elevenlabs.io/v1"
DEFAULT_VOICE_ID = "EXAVITQu4vr4xnSDxMaL"  # Bella — works with multilingual German
DEFAULT_MODEL_ID = "eleven_multilingual_v2"


def elevenlabs_configured() -> bool:
    key = os.getenv("ELEVENLABS_API_KEY", "")
    return bool(key) and not key.startswith("your_")


def synthesize_speech(
    text: str,
    voice_id: Optional[str] = None,
    model_id: Optional[str] = None,
) -> Tuple[bytes, str]:
    """
    Convert text to German speech via ElevenLabs.
    Returns (audio_bytes, content_type).
    """
    api_key = os.getenv("ELEVENLABS_API_KEY", "")
    if not api_key or api_key.startswith("your_"):
        raise RuntimeError("ELEVENLABS_API_KEY is not configured")

    clean = (text or "").strip()
    if not clean:
        raise ValueError("Text is required for speech synthesis")
    if len(clean) > 2500:
        clean = clean[:2500]

    voice = voice_id or os.getenv("ELEVENLABS_VOICE_ID") or DEFAULT_VOICE_ID
    model = model_id or os.getenv("ELEVENLABS_MODEL_ID") or DEFAULT_MODEL_ID

    payload = {
        "text": clean,
        "model_id": model,
        "voice_settings": {
            "stability": 0.45,
            "similarity_boost": 0.75,
            "style": 0.2,
            "use_speaker_boost": True,
        },
    }

    req = urllib.request.Request(
        f"{ELEVENLABS_API_BASE}/text-to-speech/{voice}",
        data=json.dumps(payload).encode("utf-8"),
        method="POST",
        headers={
            "xi-api-key": api_key,
            "Content-Type": "application/json",
            "Accept": "audio/mpeg",
        },
    )

    try:
        with urllib.request.urlopen(req, timeout=45) as resp:
            content_type = resp.headers.get("Content-Type", "audio/mpeg")
            return resp.read(), content_type
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"ElevenLabs HTTP {e.code}: {body}") from e
