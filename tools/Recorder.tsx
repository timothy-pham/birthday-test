import { useEffect, useRef, useState } from "react";
import type { Bytes } from "../src/vault";

// Convert browser-specific recording formats into a portable mono PCM file.
async function wav(blob: Blob) {
  const ctx = new AudioContext();
  try {
    const src = await ctx.decodeAudioData(await blob.arrayBuffer());
    const offline = new OfflineAudioContext(
      1,
      Math.ceil(24000 * src.duration),
      24000,
    );
    const node = offline.createBufferSource();
    node.buffer = src;
    node.connect(offline.destination);
    node.start();
    const samples = (await offline.startRendering()).getChannelData(0);
    const b = new Uint8Array(44 + samples.length * 2),
      v = new DataView(b.buffer);
    const tag = new TextEncoder();
    b.set(tag.encode("RIFF"));
    b.set(tag.encode("WAVEfmt "), 8);
    b.set(tag.encode("data"), 36);
    for (const [i, x] of [
      [4, b.length - 8],
      [16, 16],
      [24, 24000],
      [28, 48000],
      [40, b.length - 44],
    ])
      v.setUint32(i, x, true);
    for (const [i, x] of [
      [20, 1],
      [22, 1],
      [32, 2],
      [34, 16],
    ])
      v.setUint16(i, x, true);
    samples.forEach((x, i) =>
      v.setInt16(44 + i * 2, 32767 * Math.min(1, Math.max(-1, x)), true),
    );
    return b;
  } finally {
    await ctx.close();
  }
}
export function Recorder({ save }: { save: (b: Bytes) => void }) {
  const latest = useRef(save);
  latest.current = save;
  const [status, set] = useState(""),
    [active, record] = useState(false);
  const recorder = useRef<MediaRecorder | null>(null),
    live = useRef(true),
    timer = useRef(0);
  useEffect(
    () => () => {
      live.current = false;
      clearTimeout(timer.current);
      recorder.current?.stream.getTracks().forEach((t) => t.stop());
    },
    [],
  );
  async function start() {
    if (active) {
      recorder.current?.stop();
      return;
    }
    let stream: MediaStream | undefined;
    try {
      set("Đang xin quyền dùng micrô…");
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!live.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const r = (recorder.current = new MediaRecorder(stream)),
        chunks: Blob[] = [];
      r.ondataavailable = (e) => chunks.push(e.data);
      r.onstop = async () => {
        clearTimeout(timer.current);
        r.stream.getTracks().forEach((t) => t.stop());
        if (!live.current) return;
        record(false);
        set("Đang xử lý…");
        try {
          const data = await wav(new Blob(chunks, { type: r.mimeType }));
          if (live.current) {
            latest.current(data);
            set("Đã ghi xong.");
          }
        } catch {
          set("Chưa ghi được. Thử lại hoặc chọn tệp âm thanh.");
        }
      };
      r.start();
      record(true);
      set("Đang ghi trên máy, tối đa 60 giây.");
      timer.current = window.setTimeout(() => {
        if (r.state === "recording") r.stop();
      }, 60000);
    } catch {
      stream?.getTracks().forEach((t) => t.stop());
      set("Không dùng được micrô. Chị có thể chọn tệp MP3 hoặc WAV.");
    }
  }
  return (
    <>
      <button
        type="button"
        disabled={!active && status.startsWith("Đang")}
        onClick={start}
      >
        {active ? "Dừng ghi" : "Ghi âm trên máy"}
      </button>
      <p aria-live="polite">{status}</p>
    </>
  );
}
