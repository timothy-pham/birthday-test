import { useRef, useEffect } from "react";
import rabbit from "./assets/bunny.webp";
const motifs = [
  "laugh",
  "dream",
  "bow",
  "lantern",
  "balloons",
  "planet",
  "plane",
  "heart",
  "basket",
  "rabbit",
  "letter",
  "gift",
  "moon",
  "rose",
  "key",
  "twinkle",
] as const;
export function Sticker({
  name,
  extra = "",
}: {
  name: (typeof motifs)[number];
  extra?: string;
}) {
  const slot = motifs.indexOf(name);
  return (
    <i
      aria-hidden="true"
      className={"sticker motif-" + name + " " + extra}
      style={{
        backgroundPosition:
          ((slot % 4) * 100) / 3 +
          "% " +
          (Math.floor(slot / 4) * 100) / 3 +
          "%",
      }}
    />
  );
}
export function Sky() {
  const sky = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (e.pointerType === "mouse")
        sky.current?.style.setProperty(
          "--shift",
          (e.clientX / innerWidth - 0.5) * 18 + "px",
        );
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);
  return (
    <div className="sky" ref={sky} aria-hidden="true">
      <svg className="texture" width="100%" height="100%">
        <filter id="grain">
          <feTurbulence
            baseFrequency=".65"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" opacity=".13" />
      </svg>
      <svg viewBox="0 0 300 190" className="trail">
        <path
          d="M-8 142C105 235 203 80 121 95 C56 111 146 207 232 47"
          fill="none"
          stroke="#b4656b"
          opacity=".65"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="5 10"
        />
      </svg>
      <Sticker name="plane" />
      <Sticker name="planet" />
      <Sticker name="rose" extra="left-rose" />
      <Sticker name="rose" extra="right-rose" />
      {Array.from({ length: 32 }, (_, i) => (
        <span
          className="fleck"
          key={i}
          style={{
            left: ((i * 37.37 + Math.sin(i * 7) * 18 + 104) % 98) + "%",
            top: ((i * 21.67 + Math.cos(i * 3) * 14 + 106) % 95) + "%",
            animationDelay: -i * 0.37 + "s",
            fontSize: 9 + (i % 4) * 5,
          }}
        >
          <Sticker name={i % 4 === 1 ? "heart" : "twinkle"} />
        </span>
      ))}
    </div>
  );
}
export function Bunny({ open = false }: { open?: boolean }) {
  return (
    <span className={"bunny " + (open ? "opened" : "")}>
      <img draggable={false} src={rabbit} alt="" />
      {open && (
        <span className="lifting-paper">
          <Sticker name="heart" />
        </span>
      )}
    </span>
  );
}
export function Stationery({
  open,
  recipient,
}: {
  open: boolean;
  recipient: string;
}) {
  return (
    <span aria-hidden="true" className={"stationery " + (open ? "unfold" : "")}>
      <span className="letter-card">
        Dành riêng cho {recipient}
        <br />♡
      </span>
      <Sticker name="letter" />
    </span>
  );
}
