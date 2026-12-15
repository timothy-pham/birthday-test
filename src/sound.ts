import { Howl } from "howler";
import fx from "./assets/foley.mp3";
let sound: Howl | undefined;
export function setSound(on: boolean, volume: number) {
  if (!on) {
    sound?.unload();
    sound = undefined;
    return;
  }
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
  sound.volume(Math.min(1, volume * 1.25));
}
export function play(
  name: "wax" | "wind" | "shutter" | "pen" | "pop" | "spark",
) {
  sound?.play(name);
}
export function touch(ms = 10) {
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* Không phải thiết bị nào cũng hỗ trợ rung. */
  }
}
