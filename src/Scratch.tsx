import { useEffect, useRef, useState, type ReactNode } from "react";
import { play, touch } from "./sound";
export function Scratch({
  children,
  onReveal,
}: {
  children: ReactNode;
  onReveal?: () => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null),
    [done, set] = useState(false);
  const last = useRef<number[]>([]);
  const revealed = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (done) revealed.current?.focus({ preventScroll: true });
  }, [done]);
  function reveal() {
    if (done) return;
    set(true);
    touch();
    play("pop");
    onReveal?.();
  }
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const g = ctx.createLinearGradient(0, 0, 600, 150);
    ["#de9c7f", "#ffdfae", "#f7bea8", "#ffe8b7", "#df957e"].forEach(
      (color, i) => g.addColorStop(i / 4, color),
    );
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 600, 150);
    for (let i = 0; i < 4700; i++) {
      ctx.fillStyle = i % 2 ? "#fff9c881" : "#ab512b35";
      ctx.fillRect(
        Math.random() * 600,
        Math.random() * 150,
        Math.random() * 4,
        Math.random() * 4,
      );
    }
    ctx.fillStyle = "#743e42";
    ctx.font = "bold 29px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("✧  Cào để mở bí mật  ✧", 300, 86);
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineWidth = 66;
    ctx.lineCap = "round";
  }, []);
  function erase(e: React.PointerEvent<HTMLCanvasElement>) {
    const c = e.currentTarget,
      ctx = c.getContext("2d");
    if (!ctx) return;
    const rect = c.getBoundingClientRect(),
      x = ((e.clientX - rect.left) * 600) / rect.width,
      y = ((e.clientY - rect.top) * 150) / rect.height;
    ctx.beginPath();
    ctx.moveTo(last.current[0] ?? x, last.current[1] ?? y);
    ctx.lineTo(x + 0.01, y);
    ctx.stroke();
    last.current = [x, y];
    const data = ctx.getImageData(0, 0, 600, 150).data;
    let holes = 0;
    for (let i = 3; i < data.length; i += 148) if (data[i] < 80) holes++;
    if (holes > (data.length / 148) * 0.41) reveal();
  }
  return (
    <div className="scratch">
      {done ? (
        <div className="revealed" tabIndex={-1} ref={revealed}>
          {children}
        </div>
      ) : (
        <>
          <canvas
            ref={ref}
            width="600"
            height="150"
            aria-label="Cào lớp nhũ để mở quà"
            onPointerDown={(e) => {
              last.current = [];
              e.currentTarget.setPointerCapture(e.pointerId);
              erase(e);
            }}
            onPointerMove={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) erase(e);
            }}
          />
          <button onClick={reveal}>Mở không cần cào</button>
        </>
      )}
    </div>
  );
}
