import cake from "./assets/cake.webp";
import "./details.css";
import { Night, Finale } from "./Night";
import { play, touch } from "./sound";
import {
  lazy,
  Suspense,
  useState,
  useCallback,
  useEffect,
  useMemo,
  useRef,
} from "react";
import { motion, MotionConfig, useReducedMotion } from "motion/react";
import {
  Map,
  Lock,
  Heart,
  ChevronLeft,
  RotateCcw,
  ArrowRight,
} from "lucide-react";
import confetti from "canvas-confetti";
import { z } from "zod";
import { Sky, Bunny, Stationery, Sticker } from "./Art";
import { Gallery, AudioBar } from "./Media";
import { Games } from "./Games";
import type { Data } from "./schema";
import { address, resolveAddress } from "./address";
import type { Bytes } from "./vault";
export type Session = {
  data: Data;
  version: string;
  demo?: boolean;
  load: (id: string) => Promise<Bytes>;
};
const Bonus = lazy(() => import("./Bonus"));
const names = [
  "",
  "Lời mời",
  "Bữa tiệc",
  "Kỷ niệm",
  "Thư tình",
  "Trò chơi",
  "Điều ước",
  "Phòng quà",
];
const chapter = z.number().int().min(1).max(7);
const progress = z.object({
  page: chapter,
  max: chapter,
  games: z.array(z.number().int().min(0).max(3)).max(4),
  eggs: z
    .array(z.enum(["heart", "photo", "code", "joke", "compliment"]))
    .max(5),
  complete: z.array(chapter).max(7),
});
type Progress = z.infer<typeof progress>;
const fresh: Progress = { page: 1, max: 1, games: [], eggs: [], complete: [] };
function add<T>(list: T[], item: T) {
  return [...new Set([...list, item])];
}
export function Story({
  book: source,
  lock,
  music,
}: {
  music?: React.ReactNode;
  book: Session;
  lock: () => void;
}) {
  const book = useMemo(
    () => ({ ...source, data: resolveAddress(source.data) }),
    [source],
  );
  const { Sender, recipient } = address(book.data);
  const d = book.data,
    b = d.birthday,
    s = d.secrets,
    key = "olu-" + book.version;
  const [p, save] = useState(() => {
    try {
      if (book.version !== "preview")
        return progress.parse(JSON.parse(localStorage.getItem(key) || ""));
    } catch {
      /* Phiên mới */
    }
    return fresh;
  });
  const [smoking, smoke] = useState(false);
  const [opening, fold] = useState(false);
  const [map, show] = useState(false),
    [toast, say] = useState(""),
    [opened, open] = useState(false),
    [replay, repeat] = useState(0);
  const n = p.page === 7 && !d.bonus.room ? 6 : p.page,
    night = n >= 6,
    system = useReducedMotion(),
    reduce = system || !d.settings.motion,
    hits = useRef(0),
    code = useRef(0);
  useEffect(() => {
    if (n === 2 && !opened) play("spark");
    if (n === 4 && opened) {
      play("pen");
      const t = setTimeout(() => play("pen"), 1100);
      return () => clearTimeout(t);
    }
  }, [n, opened]);
  useEffect(() => {
    if (!opening) return;
    play("wax");
    touch(12);
    const t = setTimeout(
      () => {
        open(true);
        fold(false);
      },
      reduce ? 0 : 620,
    );
    return () => clearTimeout(t);
  }, [opening, reduce]);
  const burst = useCallback(
    (x = 0.5, y = 0.65) => {
      if (!reduce)
        void confetti({
          origin: { x, y },
          particleCount: 85,
          spread: 105,
          colors: ["#ff879e", "#fbc653", "#bba4fa", "#fff", "#93d9c7"],
        });
    },
    [reduce],
  );
  useEffect(() => {
    if (!smoking) return;
    const timer = setTimeout(
      () => {
        smoke(false);
        burst();
      },
      reduce ? 0 : 1070,
    );
    return () => clearTimeout(timer);
  }, [smoking, reduce, burst]);
  const egg = useCallback((id: Progress["eggs"][number], m: string) => {
    say(m);
    save((v) => (v.eggs.includes(id) ? v : { ...v, eggs: add(v.eggs, id) }));
  }, []);
  useEffect(() => {
    if (book.version !== "preview")
      try {
        localStorage.setItem(key, JSON.stringify(p));
      } catch {
        /* Chỉ lưu trong bộ nhớ */
      }
  }, [p, key, book.version]);
  useEffect(() => {
    const timer = setTimeout(() => say(""), 4200);
    return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    const seq = [
      "ArrowUp",
      "ArrowUp",
      "ArrowDown",
      "ArrowDown",
      "ArrowLeft",
      "ArrowRight",
      "ArrowLeft",
      "ArrowRight",
      "b",
      "a",
    ];
    function press(e: KeyboardEvent) {
      if (
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLInputElement
      )
        return;
      if (e.key === "Escape") show(false);
      if (e.key === seq[code.current]) code.current++;
      else code.current = 0;
      if (code.current === seq.length) {
        egg("code", s.code);
        burst();
        code.current = 0;
      }
    }
    window.addEventListener("keydown", press);
    const timer = setInterval(
      () => {
        if (s.compliments.length && !document.hidden)
          egg(
            "compliment",
            s.compliments[Math.floor(Math.random() * s.compliments.length)]
              .text,
          );
      },
      38000 + Math.random() * 22000,
    );
    return () => {
      clearInterval(timer);
      window.removeEventListener("keydown", press);
      confetti.reset();
    };
  }, [s, egg, burst]);
  const replayDialog = useRef<HTMLDialogElement>(null);
  function go(page: number, reset = false) {
    if (
      n === 5 &&
      document.querySelector(".catch") &&
      !confirm("Dừng lượt hứng tim này nhé?")
    )
      return;
    save(
      reset
        ? fresh
        : {
            ...p,
            page,
            max: Math.max(page, p.max),
            complete: page > n ? add(p.complete, n) : p.complete,
          },
    );
    smoke(false);
    fold(false);
    open(false);

    show(false);
    repeat((v) => v + 1);
    window.scrollTo(0, 0);
  }
  function wish() {
    open(true);
    if (!reduce)
      for (const x of [0.18, 0.82])
        void confetti({
          origin: { x, y: 0.28 },
          spread: 360,
          startVelocity: 32,
          gravity: 0.65,
          ticks: 95,
          particleCount: 62,
          shapes: ["star"],
          colors: ["#fff0bc", "#f89db6", "#c6c7ff"],
        });
    burst(0.2, 0.4);
    burst(0.8, 0.35);
    burst();
    save({ ...p, complete: add(p.complete, 6) });
  }
  const next = (title: string) => (
    <button className="primary" onClick={() => go(n + 1)}>
      {title}
      <ArrowRight />
    </button>
  );
  return (
    <MotionConfig reducedMotion={reduce ? "always" : "never"}>
      <div
        className={
          "story chapter-" +
          n +
          " " +
          (n === 2 && (!opened || smoking) ? "dim " : "") +
          (night ? "night " : "") +
          (d.settings.theme === "Tím" ? "purple " : "") +
          (reduce ? "still" : "")
        }
      >
        {night ? <Night sky={d.settings.sky} /> : <Sky />}
        <header>
          <button onClick={() => show(!map)} aria-label="Bản đồ hành trình">
            <Map />
            {book.demo ? "Bản mẫu" : n + " / 6"}
          </button>
          <div className="row">
            {music ?? <AudioBar book={book} />}
            <button title="Khóa lại" aria-label="Khóa lại" onClick={lock}>
              <Lock />
            </button>
          </div>
        </header>
        {map && (
          <nav className="note">
            <h2>Hành trình của mình</h2>
            {names.slice(1, d.bonus.room ? 8 : 7).map((x, i) => (
              <button
                key={i}
                disabled={i + 1 > p.max}
                onClick={() => go(i + 1)}
              >
                {i + 1}. {i + 1 > p.max ? "♡" : x}
                {p.complete.includes(i + 1) && " ✓"}
              </button>
            ))}
            <button onClick={() => replayDialog.current?.showModal()}>
              Bắt đầu lại
            </button>
          </nav>
        )}
        <motion.main
          key={n + "-" + replay}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42 }}
        >
          {n === 1 &&
            (!opened ? (
              <>
                <button
                  className="art"
                  aria-label="Mở phong thư"
                  onClick={() => fold(true)}
                >
                  <Bunny open={opening} />
                </button>
                <h1>Suỵt…</h1>
                <p>
                  {Sender} có điều đặc biệt dành riêng cho {recipient}.
                </p>
                <button className="primary" onClick={() => fold(true)}>
                  Mở điều bất ngờ <Heart />
                </button>
              </>
            ) : (
              <>
                <motion.section
                  initial={{ y: 100, rotate: -4 }}
                  animate={{ y: 0, rotate: 1 }}
                  className="note"
                >
                  <h1>Gửi {b.recipient},</h1>
                  <p>{b.invitation}</p>
                  {b.birth && <b>{b.birth.split("-").reverse().join("/")}</b>}
                  <h2>{b.sender}</h2>
                </motion.section>
                {next("Đến bữa tiệc")}
              </>
            ))}
          {n === 2 && (
            <>
              <div className="party" aria-hidden="true">
                <Sticker name="balloons" />
                <Sticker name="balloons" />
              </div>
              {b.greeting.length <= 60 && !b.greeting.includes("\n") ? (
                <h1>
                  {b.greeting}
                  <br />
                  <em>{b.recipient}!</em>
                </h1>
              ) : (
                <div className="birthday-greeting">
                  <h1>
                    <em>{b.recipient}!</em>
                  </h1>
                  <p>{b.greeting}</p>
                </div>
              )}
              <button
                className={"cake " + (opened ? "out" : "")}
                disabled={opened}
                aria-label="Thổi nến"
                onClick={() => {
                  play("wind");
                  touch(18);
                  smoke(true);
                  open(true);
                }}
              >
                <img alt="" draggable={false} src={cake} />
                {[0, 1, 2].map((i) => (
                  <i key={i} className={"wick wick" + i}>
                    <svg
                      viewBox="0 0 32 52"
                      className="flame"
                      aria-hidden="true"
                    >
                      <path
                        fill="#ffa833"
                        stroke="#ffb451"
                        d="M16 50C-5 47 2 24 18 2C15 17 40 35 22 48Q21 50 16 50Z"
                      />
                      <path
                        fill="#fff5ac"
                        d="M15 50Q-1 42 16 16C14 30 32 37 19 49Z"
                      />
                      <path fill="#fffcea" d="M16 48Q8 46 16 29Q26 45 16 48" />
                    </svg>
                    {smoking && (
                      <svg
                        className="smoke"
                        viewBox="0 0 50 118"
                        aria-hidden="true"
                      >
                        <path
                          d={
                            i === 1
                              ? "M25 115C-10 82 59 67 19 44Q-9 18 39 0"
                              : "M25 115C50 80 1 64 20 48S51 29 16 0"
                          }
                        />
                      </svg>
                    )}
                  </i>
                ))}
              </button>
              <p>{opened ? b.wish : "Chạm vào nến để thổi nhé!"}</p>
              {next("Xem kỷ niệm")}
            </>
          )}
          {n === 3 && (
            <>
              <Gallery book={book} egg={egg} />
              {next("Đọc thư tình")}
            </>
          )}
          {n === 4 &&
            (!opened ? (
              <>
                <button
                  className="art"
                  aria-label="Bóc thư"
                  onClick={() => fold(true)}
                >
                  <Stationery open={opening} recipient={recipient} />
                </button>
                <h1>Lá thư cho {recipient}</h1>
                <button className="primary" onClick={() => fold(true)}>
                  Mở thư
                </button>
              </>
            ) : (
              <>
                <section className="note letter">
                  <Sticker name="rose" extra="petal-seal" />
                  {[
                    ...d.letter.body.split("\n"),
                    d.letter.signature,
                    b.sender,
                  ].map((line, i) => (
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: reduce ? 0 : Math.min(i * 0.25, 5) }}
                      key={i}
                    >
                      {line || " "}
                    </motion.div>
                  ))}
                  {d.letter.voice && (
                    <AudioBar book={book} voice={d.letter.voice} />
                  )}
                </section>
                <button onClick={() => open(false)}>Đọc lại</button>
                {next("Chơi một chút")}
              </>
            ))}
          {n === 5 && (
            <>
              <Games
                d={d}
                done={p.games}
                win={(i) => {
                  save((v) => ({ ...v, games: add(v.games, i) }));
                  burst();
                }}
              />
              {next("Đến điều ước cuối")}
            </>
          )}
          {n === 6 && (
            <Finale
              book={book}
              opened={opened}
              launch={wish}
              restart={() => replayDialog.current?.showModal()}
              bonus={() => go(7)}
              reduce={!!reduce}
            />
          )}
          {n === 7 && d.bonus.room && (
            <Suspense fallback={<p>Đang mở hộp quà…</p>}>
              <Bonus book={book} eggs={p.eggs} />
            </Suspense>
          )}
        </motion.main>
        <dialog
          ref={replayDialog}
          className="replay-dialog"
          aria-labelledby="replay-title"
        >
          <form method="dialog">
            <div className="keepsake">
              <Sticker name="twinkle" />
              <Sticker name="heart" />
              <Sticker name="twinkle" />
            </div>
            <h2 id="replay-title">Mình đọc lại từ đầu nhé?</h2>
            <p>
              Chúng mình sẽ trở về lá thư đầu tiên. Tiến trình, điểm trò chơi và
              những bí mật đã tìm thấy sẽ được đặt lại.
            </p>
            <div className="row">
              <button autoFocus>Ở lại đây</button>
              <button
                type="button"
                className="primary"
                onClick={() => {
                  replayDialog.current?.close();
                  go(1, true);
                }}
              >
                <RotateCcw /> Xem từ đầu
              </button>
            </div>
          </form>
        </dialog>
        <footer>
          <button
            disabled={n === 1}
            aria-label="Quay lại"
            onClick={() => go(n - 1)}
          >
            <ChevronLeft />
          </button>
          <button aria-label="Nhãn thỏ" onClick={() => egg("joke", s.joke)}>
            <Sticker name="rabbit" />
          </button>
          <button
            aria-label="Trái tim"
            onClick={() => {
              hits.current++;
              if (hits.current % 3 === 0) egg("heart", s.heart);
              if (hits.current === 7) {
                burst();
                egg("code", s.code);
                hits.current = 0;
              }
            }}
          >
            <Sticker name="heart" />
          </button>
          <button aria-label="Xem lại chương" onClick={() => go(n)}>
            <RotateCcw />
          </button>
          {n < 6 && (
            <button aria-label="Tiếp theo" onClick={() => go(n + 1)}>
              <ArrowRight />
            </button>
          )}
        </footer>
        {toast && (
          <aside role="status" onClick={() => say("")}>
            {toast}
          </aside>
        )}
      </div>
    </MotionConfig>
  );
}
