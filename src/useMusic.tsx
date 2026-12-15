import { useEffect, useRef, useState } from "react";
import { Music, Pause } from "lucide-react";
import { useFile } from "./Media";
import { setSound } from "./sound";
import type { Session } from "./Story";

export function useMusic(book?: Session) {
  const audio = useRef<HTMLAudioElement>(null);
  const [enabled, enable] = useState(true),
    [playing, mark] = useState(false),
    [volume, change] = useState(0.35);
  const id = book?.data.settings.music ?? "";
  const { url } = useFile(book, id);
  const src =
    id && url && url !== "!" ? url : import.meta.env.BASE_URL + "melody.mp3";
  useEffect(() => {
    const a = audio.current!;
    a.volume = volume;
    setSound(playing, volume);
  }, [playing, volume]);
  useEffect(() => () => setSound(false, 0), []);
  useEffect(() => {
    const a = audio.current!;
    if (!enabled) {
      a.pause();
      mark(false);
      return;
    }
    let active = true;
    function begin() {
      if (!a.paused) return;
      void a
        .play()
        .then(() => {
          if (active) mark(true);
        })
        .catch(() => {
          if (active) mark(false);
        });
    }
    begin();
    const events = ["pointerup", "keydown", "touchend", "click"];
    const retry = (e: Event) => {
      if (e.target instanceof Element && e.target.closest(".music")) return;
      begin();
    };
    events.forEach((k) => document.addEventListener(k, retry, true));
    return () => {
      active = false;
      events.forEach((k) => document.removeEventListener(k, retry, true));
    };
  }, [enabled, src]);
  return {
    element: (
      <audio
        loop
        ref={audio}
        src={src}
        onPlaying={() => mark(true)}
        onPause={() => mark(false)}
      />
    ),
    controls: (
      <span className="music">
        <button
          aria-label={playing ? "Tạm dừng nhạc" : "Phát nhạc"}
          onClick={() => {
            if (playing) {
              enable(false);
              audio.current?.pause();
              mark(false);
            } else {
              enable(true);
              void audio.current?.play().catch(() => mark(false));
            }
          }}
        >
          {playing ? <Pause /> : <Music />}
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
