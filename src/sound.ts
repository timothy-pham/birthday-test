import { Howl, Howler } from "howler";
import fx from "./assets/foley.mp3";
// The music button is already a user gesture. Avoid retrying audio unlock
// on every keyboard/touch event when the device has no working audio output.
Howler.autoUnlock = false;
let sound: Howl | undefined;
export function setSound(on: boolean, volume: number) {
  if (!on) {
    sound?.unload();
    sound = undefined;
    return;
  }
  const starting = !sound;
  sound ??= new Howl({
    src: [fx],
    sprite: {
      wax: [0, 930],
      wind: [1000, 880],
      shutter: [2000, 625],
      pen: [3000, 930],
      pop: [4000, 230],
      spark: [5000, 465],
    },
  });
  if (starting && Howler.ctx?.state === "suspended")
    void Howler.ctx.resume().catch(() => {});
  sound.volume(Math.min(1, volume * 1.25));
}
export function play(
  name: "wax" | "wind" | "shutter" | "pen" | "pop" | "spark",
) {
  const current = sound;
  if (!current) return;
  if (Howler.ctx?.state === "suspended") {
    // Web Audio can sleep between chapters. Drop a late cue after muting.
    void Howler.ctx.resume().then(() => {
      if (sound === current) current.play(name);
    }).catch(() => {});
    return;
  }
  current.play(name);
}
export function touch(ms = 10) {
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* Không phải thiết bị nào cũng hỗ trợ rung. */
  }
}
