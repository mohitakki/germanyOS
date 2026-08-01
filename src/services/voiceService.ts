/**
 * German TTS via ElevenLabs (backend proxy) with browser speechSynthesis fallback.
 * The API key stays on the server — never call ElevenLabs from the browser.
 */

const BACKEND_API_URL =
  import.meta.env.VITE_BACKEND_API_URL ||
  (import.meta.env.PROD ? '/api' : 'http://localhost:8000/api');

let currentAudio: HTMLAudioElement | null = null;
let cachedStatus: { configured: boolean } | null = null;

export async function fetchTtsStatus(): Promise<{ configured: boolean; provider?: string }> {
  try {
    const res = await fetch(`${BACKEND_API_URL}/tts/status`);
    if (!res.ok) return { configured: false };
    const data = (await res.json()) as { configured: boolean; provider?: string };
    cachedStatus = { configured: Boolean(data.configured) };
    return data;
  } catch {
    cachedStatus = { configured: false };
    return { configured: false };
  }
}

function stopCurrentAudio() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.src = '';
    currentAudio = null;
  }
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

function speakWithBrowser(text: string) {
  if (!('speechSynthesis' in window)) return;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'de-DE';
  utterance.rate = 0.92;
  window.speechSynthesis.speak(utterance);
}

async function speakWithElevenLabs(text: string): Promise<boolean> {
  const res = await fetch(`${BACKEND_API_URL}/tts/speak`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
  if (!res.ok) return false;

  const blob = await res.blob();
  if (!blob.size) return false;

  const url = URL.createObjectURL(blob);
  stopCurrentAudio();
  const audio = new Audio(url);
  currentAudio = audio;
  audio.onended = () => {
    URL.revokeObjectURL(url);
    if (currentAudio === audio) currentAudio = null;
  };
  audio.onerror = () => {
    URL.revokeObjectURL(url);
    if (currentAudio === audio) currentAudio = null;
  };
  await audio.play();
  return true;
}

/** Speak German text — ElevenLabs when available, else browser TTS. */
export async function speakGerman(text: string): Promise<'elevenlabs' | 'browser' | 'none'> {
  const clean = text.trim();
  if (!clean) return 'none';

  stopCurrentAudio();

  // Prefer cached status; refresh opportunistically if unknown.
  if (cachedStatus === null) {
    await fetchTtsStatus();
  }

  if (cachedStatus?.configured !== false) {
    try {
      const ok = await speakWithElevenLabs(clean);
      if (ok) return 'elevenlabs';
    } catch (err) {
      console.warn('ElevenLabs TTS failed, falling back to browser:', err);
    }
  }

  speakWithBrowser(clean);
  return 'browser';
}

export function stopSpeaking() {
  stopCurrentAudio();
}
