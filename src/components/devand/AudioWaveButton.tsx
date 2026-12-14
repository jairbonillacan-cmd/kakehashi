import { useEffect, useRef, useState } from "react";
import { DevandIcon } from "../DevandIcon.tsx";

interface AudioWaveButtonProps {
  readonly textToSpeak: string;
  readonly label?: string;
  readonly speakingLabel?: string;
  readonly ariaLabel: string;
  readonly iconOnly?: boolean;
  readonly kbd?: string;
  readonly className?: string;
  readonly onSpeak: (text: string) => void;
}

/**
 * Tactile Japanese audio trigger with live 3-bar animated acoustic equalizer
 * while the utterance plays (pure CSS compositor transform scaleY).
 */
export function AudioWaveButton({
  textToSpeak,
  label,
  speakingLabel,
  ariaLabel,
  iconOnly = false,
  kbd,
  className = "style-7 slim rounded anim-ripple",
  onSpeak,
}: AudioWaveButtonProps) {
  const [playing, setPlaying] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handlePress = () => {
    onSpeak(textToSpeak);
    setPlaying(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    const estMs = Math.max(950, Math.min(2800, textToSpeak.length * 165));
    timerRef.current = window.setTimeout(() => {
      setPlaying(false);
      timerRef.current = null;
    }, estMs);
  };

  return (
    <button
      type="button"
      className={`${className} ${playing ? "kh-audio-playing" : ""}`.trim()}
      aria-label={ariaLabel}
      data-playing={playing ? "true" : "false"}
      onClick={handlePress}
    >
      {playing ? (
        <span className="kh-eq-bars" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      ) : (
        <DevandIcon name="volume" size={iconOnly ? 15 : 15} />
      )}
      {!iconOnly && label && <span>{playing && speakingLabel ? speakingLabel : label}</span>}
      {kbd && <kbd className="kh-kbd">{kbd}</kbd>}
    </button>
  );
}
