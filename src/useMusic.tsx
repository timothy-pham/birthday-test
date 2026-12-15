import { useCallback, useEffect, useRef, useState } from "react";
import { Music, Pause, RotateCw } from "lucide-react";
import { useFile } from "./Media";
import { setSound } from "./sound";
import type { Session } from "./Story";

export function useMusic(book?: Session) {
  const audio = useRef<HTMLAudioElement>(null);
  const [enabled, enable] = useState(true),
    [playing, mark] = useState(false),
    [volume, change] = useState(0.35);
  const enabledRef = useRef(true);
  const pending = useRef(false);
  enabledRef.current = enabled;
  const id = book?.data.settings.music ?? "";
  const { url, reload } = useFile(book, id);
  const loading = !!id && !url;
  const failed = !!id && url === "!";
  const src = id
    ? loading || failed
      ? undefined
      : url
    : import.meta.env.BASE_URL + "melody.mp3";
  useEffect(() => {
    const a = audio.current!;
    a.volume = volume;
    setSound(playing, volume);
  }, [playing, volume]);
  useEffect(() => () => setSound(false, 0), []);
  const start = useCallback(() => {
    const a = audio.current;
    if (
      !a?.getAttribute("src") ||
      !enabledRef.current ||
      !a.paused ||
      pending.current
    )
      return;
    pending.current = true;
    void a
      .play()
      .then(() => {
        pending.current = false;
        if (!enabledRef.current) {
          a.pause();
          mark(false);
        } else {
          mark(true);
        }
      })
      .catch(() => {
        pending.current = false;
        mark(false);
      });
  }, []);
  useEffect(() => {
    const a = audio.current!;
    pending.current = false;
    if (!enabled || !src) {
      a.pause();
      mark(false);
      return;
    }
    start();
    const events = ["pointerdown", "touchstart", "click", "keydown"];
    const retry = (e: Event) => {
      if (e.target instanceof Element && e.target.closest(".music")) return;
      start();
    };
    a.addEventListener("canplay", start);
    events.forEach((k) => document.addEventListener(k, retry, true));
    return () => {
      a.removeEventListener("canplay", start);
      events.forEach((k) => document.removeEventListener(k, retry, true));
    };
  }, [enabled, src, start]);
  return {
    start,
    element: (
      <audio
        autoPlay={enabled}
        loop
        playsInline
        preload="auto"
        ref={audio}
        src={src}
        onPlaying={() => mark(true)}
        onPause={() => mark(false)}
      />
    ),
    controls: (
      <span className="music">
        <button
          disabled={loading}
          aria-label={
            loading
              ? "Đang tải nhạc"
              : failed
                ? "Thử tải lại nhạc"
                : playing
                  ? "Tạm dừng nhạc"
                  : "Phát nhạc"
          }
          onClick={() => {
            if (failed) return reload();
            if (playing) {
              enabledRef.current = false;
              enable(false);
              audio.current?.pause();
              mark(false);
            } else {
              enabledRef.current = true;
              enable(true);
              start();
            }
          }}
        >
          {loading ? (
            "Đang tải…"
          ) : failed ? (
            <RotateCw />
          ) : playing ? (
            <Pause />
          ) : (
            <Music />
          )}
        </button>
        {playing && book && (
          <input
            type="range"
            aria-label="Âm lượng"
            min="0"
            max="1"
            step=".01"
            value={volume}
            onChange={(e) => change(+e.target.value)}
          />
        )}
      </span>
    ),
  };
}
