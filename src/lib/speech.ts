import type { SpeechSpeed } from "../domain/types.ts";

export interface SpeechResult {
  readonly spoken: boolean;
  readonly reason?: string;
}

export function isSpeechSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof SpeechSynthesisUtterance !== "undefined"
  );
}

function selectJapaneseVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const jaVoices = voices.filter((voice) => voice.lang.toLowerCase().startsWith("ja"));
  if (jaVoices.length === 0) return null;

  const preferred = jaVoices.find((voice) =>
    /google|kyoko|otoya|nanami|keita|haruka|o-ren/i.test(voice.name)
  );
  return preferred ?? jaVoices[0] ?? null;
}

/**
 * Pronounces Japanese text via Web Speech API with clean interruption handling.
 * Cancels any pending utterance first so rapid study clicks never build a stale queue.
 */
export function speakJapanese(text: string, speed: SpeechSpeed = 1): SpeechResult {
  const cleaned = text.trim();
  if (!cleaned) {
    return { spoken: false, reason: "Nothing to pronounce" };
  }

  if (!isSpeechSupported()) {
    return {
      spoken: false,
      reason: "Browser speech synthesis is unavailable in this environment",
    };
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(cleaned);
    utterance.lang = "ja-JP";
    utterance.rate = speed;
    utterance.pitch = 1;

    const voice = selectJapaneseVoice(window.speechSynthesis.getVoices());
    if (voice) {
      utterance.voice = voice;
    }

    window.speechSynthesis.speak(utterance);
    return { spoken: true };
  } catch {
    return {
      spoken: false,
      reason: "Audio playback was blocked by browser autoplay rules",
    };
  }
}

export function stopJapaneseSpeech(): void {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore cleanup errors when speech engine is torn down
  }
}
