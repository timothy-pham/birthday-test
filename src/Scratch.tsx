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
  const [hint, mark] = useState(-1);
  const [progress, update] = useState(0);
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
    const ctx = c.getContext("2d", { willReadFrequently: true });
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
    ctx.lineWidth = 88;
    ctx.lineCap = "round";
  }, []);
  function erase(e: React.PointerEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    stroke(
      ((e.clientX - rect.left) * 600) / rect.width,
      ((e.clientY - rect.top) * 150) / rect.height,
    );
  }
  function stroke(x: number, y: number) {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    ctx.beginPath();
    ctx.moveTo(last.current[0] ?? x, last.current[1] ?? y);
    ctx.lineTo(x + 0.01, y);
    ctx.stroke();
    last.current = [x, y];
    const data = ctx.getImageData(0, 0, 600, 150).data;
    let remaining = 0,
      first = -1;
    for (let i = 3; i < data.length; i += 4)
      if (data[i]) {
        if (first === -1) first = (i - 3) / 4;
        remaining++;
      }
    if (!remaining) reveal();
    else {
      update(Math.floor((90000 - remaining) / 900));
      mark(remaining < 1800 ? first : -1);
    }
  }
  return (
    <div className="scratch">
      {done ? (
        <div className="revealed" tabIndex={-1} ref={revealed}>
          {children}
        </div>
      ) : (
        <>
          <div style={{ position: "relative" }}>
            <canvas
              ref={ref}
              tabIndex={0}
              onKeyDown={(e) => {
                const step: Record<string, number[]> = {
                  ArrowLeft: [-36, 0],
                  ArrowRight: [36, 0],
                  ArrowUp: [0, -36],
                  ArrowDown: [0, 36],
                };
                const dir = step[e.key];
                if (!dir) return;
                e.preventDefault();
                e.stopPropagation();
                stroke(
                  Math.max(0, Math.min(600, (last.current[0] ?? 0) + dir[0])),
                  Math.max(0, Math.min(150, (last.current[1] ?? 0) + dir[1])),
                );
              }}
              width="600"
              height="150"
              aria-label="Cào hết lớp nhũ bằng tay, chuột hoặc phím mũi tên"
              onPointerDown={(e) => {
                last.current = [];
                e.currentTarget.setPointerCapture(e.pointerId);
                erase(e);
              }}
              onPointerMove={(e) => {
                if (e.currentTarget.hasPointerCapture(e.pointerId)) erase(e);
              }}
            />
            {hint >= 0 && (
              <i
                aria-hidden
                style={{
                  position: "absolute",
                  pointerEvents: "none",
                  left: (hint % 600) / 6 + "%",
                  top: Math.floor(hint / 600) / 1.5 + "%",
                  border: "2px solid #a03250",
                  width: 16,
                  height: 16,
                  borderRadius: "50%",
                  transform: "translate(-50%,-50%)",
                }}
              />
            )}
          </div>
          <small>Cào hết lớp nhũ · {progress}%</small>
        </>
      )}
    </div>
  );
}
