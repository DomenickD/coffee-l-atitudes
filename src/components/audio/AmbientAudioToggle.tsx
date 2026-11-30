"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

interface AmbientAudioToggleProps {
  compact?: boolean;
}

const AUDIO_STORAGE_KEY = "coffee-latitudes-ambient-sound-v1";

/**
 * Generates a short seamless, warm low-passed pink-noise + soft room-tone WAV Blob URL
 * so a genuine HTML <audio> element plays pleasant café ambiance even when no external
 * /media/ambient-cafe.mp3 file is uploaded.
 */
function createAmbientCafeWavUrl(): string | null {
  if (typeof window === "undefined" || typeof Blob === "undefined") return null;

  const sampleRate = 22050;
  const durationSec = 4;
  const numSamples = sampleRate * durationSec;
  const bytesPerSample = 2;
  const dataSize = numSamples * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true); // PCM
  view.setUint16(20, 1, true); // Linear PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * bytesPerSample, true);
  view.setUint16(32, bytesPerSample, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, dataSize, true);

  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let prevOut = 0;
  const fadeSamples = Math.floor(sampleRate * 0.25);

  for (let i = 0; i < numSamples; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.997 * b0 + white * 0.029;
    b1 = 0.985 * b1 + white * 0.032;
    b2 = 0.95 * b2 + white * 0.048;
    const pink = b0 + b1 + b2 + white * 0.012;
    // Gentle single-pole lowpass for warm café steam / rain character
    const filtered = prevOut * 0.82 + pink * 0.18;
    prevOut = filtered;

    // Subtle warm harmonic room hum (D3 = 146.83 Hz, A3 = 220 Hz)
    const t = i / sampleRate;
    const hum =
      Math.sin(2 * Math.PI * 146.83 * t) * 0.02 +
      Math.sin(2 * Math.PI * 220 * t) * 0.01;

    // Cross-fade ends for a click-free loop
    let env = 1;
    if (i < fadeSamples) {
      env = i / fadeSamples;
    } else if (i > numSamples - fadeSamples) {
      env = (numSamples - i) / fadeSamples;
    }

    const sample = Math.max(-0.85, Math.min(0.85, (filtered * 1.4 + hum) * env));
    view.setInt16(44 + i * 2, Math.floor(sample * 32767), true);
  }

  const blob = new Blob([buffer], { type: "audio/wav" });
  return URL.createObjectURL(blob);
}

export function AmbientAudioToggle({
  compact = false,
}: AmbientAudioToggleProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [mode, setMode] = useState<"idle" | "mp3" | "generated">("idle");

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const generatedUrlRef = useRef<string | null>(null);

  const persistPreference = useCallback((enabled: boolean) => {
    try {
      window.localStorage.setItem(AUDIO_STORAGE_KEY, enabled ? "on" : "off");
    } catch {
      // Ignore storage errors
    }
  }, []);

  const ensureAudioSource = useCallback(async (): Promise<"mp3" | "generated"> => {
    const el = audioElRef.current;
    if (!el) return "generated";

    if (el.src && el.src.length > 0) {
      return el.src.includes("ambient-cafe.mp3") ? "mp3" : "generated";
    }

    try {
      const check = await fetch("/media/ambient-cafe.mp3", { method: "HEAD" });
      if (check.ok) {
        el.src = "/media/ambient-cafe.mp3";
        el.volume = 0.35;
        return "mp3";
      }
    } catch {
      // Fall through to generated WAV
    }

    if (!generatedUrlRef.current) {
      generatedUrlRef.current = createAmbientCafeWavUrl();
    }
    if (generatedUrlRef.current) {
      el.src = generatedUrlRef.current;
      el.volume = 0.32;
    }
    return "generated";
  }, []);

  const startPlayback = useCallback(async () => {
    const el = audioElRef.current;
    if (!el) return false;
    const resolvedMode = await ensureAudioSource();
    try {
      await el.play();
      setMode(resolvedMode);
      setIsPlaying(true);
      return true;
    } catch {
      // Browser autoplay policy blocked play prior to gesture
      setIsPlaying(false);
      return false;
    }
  }, [ensureAudioSource]);

  const stopPlayback = useCallback(() => {
    const el = audioElRef.current;
    if (el) {
      el.pause();
    }
    setIsPlaying(false);
    setMode("idle");
  }, []);

  // Restore saved on/off state across page reloads/navigations
  useEffect(() => {
    let savedOn = false;
    try {
      savedOn = window.localStorage.getItem(AUDIO_STORAGE_KEY) === "on";
    } catch {
      savedOn = false;
    }

    if (!savedOn) return;

    let cancelled = false;
    const resumeOnFirstInteraction = () => {
      if (cancelled) return;
      void startPlayback();
      window.removeEventListener("pointerdown", resumeOnFirstInteraction);
      window.removeEventListener("keydown", resumeOnFirstInteraction);
    };

    void startPlayback().then((ok) => {
      if (!ok && !cancelled) {
        window.addEventListener("pointerdown", resumeOnFirstInteraction, {
          once: true,
        });
        window.addEventListener("keydown", resumeOnFirstInteraction, {
          once: true,
        });
      }
    });

    return () => {
      cancelled = true;
      window.removeEventListener("pointerdown", resumeOnFirstInteraction);
      window.removeEventListener("keydown", resumeOnFirstInteraction);
    };
  }, [startPlayback]);

  // Cleanup generated Blob URL only on unmount
  useEffect(() => {
    const audioEl = audioElRef.current;
    return () => {
      if (audioEl) {
        audioEl.pause();
      }
      if (generatedUrlRef.current) {
        URL.revokeObjectURL(generatedUrlRef.current);
        generatedUrlRef.current = null;
      }
    };
  }, []);

  async function toggleAudio() {
    if (isPlaying) {
      stopPlayback();
      persistPreference(false);
      return;
    }

    persistPreference(true);
    const ok = await startPlayback();
    if (!ok) {
      // Keep UI clear if playback fails
      persistPreference(false);
    }
  }

  return (
    <>
      <audio
        ref={audioElRef}
        loop
        preload="none"
        aria-hidden="true"
        data-testid="ambient-audio-element"
      />
      <button
        type="button"
        onClick={toggleAudio}
        aria-pressed={isPlaying}
        aria-label={
          isPlaying ? "Mute ambient café audio" : "Play ambient café audio"
        }
        data-testid="ambient-audio-toggle"
        data-audio-mode={mode}
        className={`inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 text-xs font-medium tracking-wider text-crema-50 transition hover:border-crema-300 hover:bg-white/20 ${
          compact ? "px-2.5 py-1.5" : "px-3.5 py-2"
        }`}
      >
        {isPlaying ? (
          <Volume2 className="h-3.5 w-3.5 text-crema-300" />
        ) : (
          <VolumeX className="h-3.5 w-3.5 text-crema-200" />
        )}
        {!compact && (
          <span className="hidden uppercase sm:inline">
            {isPlaying ? "Sound On" : "Café Sound"}
          </span>
        )}
      </button>
    </>
  );
}
