import { address } from "./address";
import { Sticker } from "./Art";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { X, Send, RotateCcw } from "lucide-react";
import { Photo } from "./Media";
import type { Session } from "./Story";
import type { Data } from "./schema";
import license from "./assets/stars-license.txt?raw";
import { play, touch } from "./sound";
import "./night.css";

type Sky = Data["settings"]["sky"];
export function Dome({ sky, atlas = false }: { sky: Sky; atlas?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!,
      ctx = canvas.getContext("2d");
    if (!ctx) return;
    function draw(c: CanvasRenderingContext2D) {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(devicePixelRatio, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      c.scale(dpr, dpr);
      const radius = atlas ? w * 0.46 : Math.hypot(w, h) * 0.51;
      const cx = w / 2,
        cy = atlas ? h / 2 : h * 0.48;
      // Azimuth from north, east on the left when looking upward.
      function project(az: number, alt: number): [number, number] {
        const a = (az * Math.PI) / 1800,
          r = (1 - alt / 900) * radius;
        return [cx - Math.sin(a) * r, cy - Math.cos(a) * r];
      }
      if (atlas) {
        c.strokeStyle = "#f9d49b55";
        c.lineWidth = 0.8;
        for (const fraction of [1, 0.666, 0.333]) {
          c.beginPath();
          c.arc(cx, cy, radius * fraction, 0, Math.PI * 2);
          c.stroke();
        }
        c.fillStyle = "#ffe3ab";
        c.font = "bold 12px sans-serif";
        c.textAlign = "center";
        for (const [i, label] of ["B", "Đ", "N", "T"].entries()) {
          const [x, y] = project(i * 900, -44);
          c.fillText(label, x, y + 4);
        }
      }
      c.strokeStyle = atlas ? "#9dd4f788" : "#dbceff4f";
      c.lineWidth = atlas ? 0.95 : 0.72;
      for (const [a, b, x, y] of sky?.lines ?? []) {
        c.beginPath();
        c.moveTo(...project(a, b));
        c.lineTo(...project(x, y));
        c.stroke();
      }
      for (const [a, b, m] of sky?.stars ?? []) {
        const [x, y] = project(a, b);
        if (x < 0 || x > w || y < 0 || y > h) continue;
        const size = Math.max(0.48, (62 - m) / 27) * (atlas ? 0.83 : 1);
        if (m < 29) {
          const r = size * 5,
            glow = c.createRadialGradient(x, y, 0, x, y, r);
          glow.addColorStop(0, "#fff7ceaa");
          glow.addColorStop(1, "#b9bdff00");
          c.fillStyle = glow;
          c.fillRect(x - r, y - r, 2 * r, 2 * r);
        }
        c.fillStyle = m < 26 ? "#fff2b9" : m < 40 ? "#fff9ed" : "#d8e4ffb0";
        c.beginPath();
        c.arc(x, y, size, 0, Math.PI * 2);
        c.fill();
        if (m < 18) {
          c.fillRect(x - size * 3, y - 0.4, size * 6, 0.8);
          c.fillRect(x - 0.4, y - size * 3, 0.8, size * 6);
        }
      }
    }
    const resize = new ResizeObserver(() => draw(ctx));
    resize.observe(canvas);
    draw(ctx);
    return () => resize.disconnect();
  }, [sky, atlas]);
  return (
    <canvas
      ref={ref}
      className={atlas ? "atlas" : "dome"}
      aria-hidden={!atlas}
      aria-label={
        atlas
          ? "Bản đồ sao nhìn lên từ vị trí quan sát, hướng Bắc ở trên, Đông bên trái"
          : undefined
      }
    />
  );
}
function Lantern({ hero = false }: { hero?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={"lantern " + (hero ? "hero-light" : "")}
    >
      <Sticker name="lantern" />
    </span>
  );
}
export function Night({ sky }: { sky: Sky }) {
  return (
    <div className="nightscape" aria-hidden="true">
      <Dome sky={sky} />
      {[6, 18, 28, 78, 89, 95, 12, 83, 35, 68].map((x, i) => (
        <span
          key={i}
          className="hover-light"
          style={{
            left: x + "%",
            bottom: [23, 53, 15, 28, 60, 19, 10, 11, 78, 84][i] + "%",
            fontSize: [42, 29, 18, 33, 40, 19, 22, 16, 13, 12][i],
            animationDelay: -i * 2.1 + "s",
          }}
        >
          <Lantern />
        </span>
      ))}
    </div>
  );
}
export function Finale({
  book,
  opened,
  launch,
  restart,
  bonus,
  reduce,
}: {
  book: Session;
  opened: boolean;
  launch: () => void;
  restart: () => void;
  bonus: () => void;
  reduce: boolean;
}) {
  const {
    birthday: b,
    settings: { sky },
    memories,
  } = book.data;
  const { recipient, Recipient } = address(book.data);
  const [message, say] = useState(""),
    [flying, fly] = useState(false),
    [wish, write] = useState("");
  const chart = useRef<HTMLDialogElement>(null);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  function send() {
    if (flying) return;
    play("spark");
    touch();
    fly(true);
    timer.current = window.setTimeout(
      () => {
        write("");
        fly(false);
        launch();
      },
      reduce ? 0 : 2350,
    );
  }
  return (
    <>
      {sky && (
        <button
          className="map-star"
          aria-label="Ngắm bản đồ sao"
          onClick={() => chart.current?.showModal()}
        >
          <Sticker name="moon" />
          {sky.label}
        </button>
      )}
      <h1>{opened ? b.recipient : "Một điều ước cuối"}</h1>
      {opened ? (
        <>
          <h2 className="farewell">{b.final}</h2>
          <div className="floating-prints">
            {memories.slice(0, 3).map((m, i) => (
              <div style={{ "--offset": i - 1 } as CSSProperties} key={m.id}>
                <Photo
                  book={book}
                  id={m.thumb || m.image}
                  title={m.title}
                  i={i}
                />
              </div>
            ))}
          </div>
          {book.data.bonus.room && (
            <button className="primary" onClick={bonus}>
              Phòng quà
            </button>
          )}
          <button onClick={restart}>
            <RotateCcw />
            Xem lại chuyện đôi mình
          </button>
        </>
      ) : (
        <>
          {b.stars.length > 0 && (
            <>
              <div
                className={"row stars " + (b.stars.length === 3 ? "trio" : "")}
              >
                {b.stars.length === 3 && (
                  <svg
                    aria-hidden="true"
                    className="starmap-line"
                    viewBox="0 0 360 125"
                  >
                    <path
                      d="M6 79Q32 94 60 80C109 59 119 27 164 34S236 108 281 83Q316 65 353 79"
                      fill="none"
                      stroke="#ffdeaa"
                      strokeWidth="1.9"
                      strokeDasharray="3 7"
                      strokeLinecap="round"
                    />
                    <path
                      fill="#fff1b3"
                      d="M87 21Q90 36 98 36Q89 39 88 53Q84 38 77 38Q86 34 87 21M241 34Q244 48 253 48Q241 52 242 64Q239 50 228 51Q241 44 241 34M127 90L130 97L137 98L131 100L129 108L126 101L119 99L126 97Z"
                    />
                  </svg>
                )}
                {b.stars.map((a, i) => (
                  <button
                    key={a.id}
                    aria-label={"Ngôi sao " + (i + 1)}
                    aria-pressed={message === a.text}
                    onClick={() => {
                      say(a.text);
                      play("pop");
                    }}
                  >
                    <Sticker
                      name={(["laugh", "dream", "bow"] as const)[i % 3]}
                    />
                  </button>
                ))}
              </div>
              <p aria-live="polite">
                {message || "Chạm vào từng ngôi sao nhé."}
              </p>
            </>
          )}
          <div className={"wish-stage " + (flying ? "flying" : "")}>
            <label className="wish-paper">
              Gửi điều ước lên trời
              <textarea
                aria-label={`Điều ước của ${recipient}`}
                autoComplete="off"
                spellCheck={false}
                maxLength={500}
                value={wish}
                onChange={(e) => write(e.target.value)}
                placeholder={`${Recipient} ước rằng…`}
                disabled={flying}
              />
              <span>
                Chỉ {recipient} biết thôi. Điều ước không được gửi đi.
              </span>
            </label>
            {flying && <Lantern hero />}
          </div>
          <button
            className="primary send-wish"
            disabled={flying}
            onClick={send}
          >
            <Send />
            {flying ? "Đèn đang bay…" : "Ước một điều"}
          </button>
        </>
      )}
      {sky && (
        <dialog className="sky-chart" ref={chart} aria-label="Bản đồ sao">
          <button
            onClick={() => chart.current?.close()}
            aria-label="Đóng bản đồ"
          >
            <X />
          </button>
          <h2>Bầu trời của chúng mình</h2>
          <p>{sky.label}</p>
          <Dome sky={sky} atlas />
          <p>Nhìn lên bầu trời · Bắc ở trên, Đông bên trái</p>
          <a
            download="D3-Celestial-LICENSE.txt"
            href={
              "data:text/plain;charset=utf-8," + encodeURIComponent(license)
            }
          >
            Dữ liệu sao · D3-Celestial
          </a>
        </dialog>
      )}
    </>
  );
}
