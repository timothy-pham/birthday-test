import { Sticker } from "./Art";
import { play as effect, touch } from "./sound";
import { useEffect, useRef, useState } from "react";
import type { Data } from "./schema";
function Catch({ finish }: { finish: (n: number) => void }) {
  const basket = useRef(50),
    points = useRef(0),
    [tick, set] = useState(0);
  const [drops] = useState(() =>
    Array.from({ length: 30 }, () => 8 + Math.random() * 84),
  );
  const finished = useRef(finish);
  finished.current = finish;
  useEffect(() => {
    const t = performance.now(),
      seen = new Set<number>();
    const timer = setInterval(() => {
      const ms = performance.now() - t;
      if (ms >= 15000) {
        clearInterval(timer);
        finished.current(points.current);
        return;
      }
      drops.forEach((x, i) => {
        const y = (ms - 470 * i) / 20;
        if (y > 78 && y < 94 && Math.abs(basket.current - x) < 12) seen.add(i);
      });
      if (seen.size > points.current) {
        effect("pop");
        touch(8);
      }
      points.current = seen.size;
      set(ms);
    }, 33);
    return () => clearInterval(timer);
  }, [drops]);
  function slide(x: number) {
    basket.current = Math.max(7, Math.min(93, x));
  }
  return (
    <>
      <p>Hứng tim bằng cách kéo giỏ hoặc dùng phím mũi tên.</p>
      <b>
        {15 - Math.floor(tick / 1000)} giây · {points.current} ♥
      </b>
      <div
        className="catch"
        role="application"
        aria-label="Giỏ hứng tim"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") slide(basket.current - 7);
          if (e.key === "ArrowRight") slide(basket.current + 7);
        }}
        onPointerDown={(e) => {
          e.currentTarget.focus();
          slide((e.nativeEvent.offsetX / e.currentTarget.clientWidth) * 100);
        }}
        onPointerMove={(e) =>
          slide(
            ((e.clientX - e.currentTarget.getBoundingClientRect().left) /
              e.currentTarget.clientWidth) *
              100,
          )
        }
      >
        {drops.map((x, i) => {
          const y = (tick - i * 470) / 20;
          return (
            y >= 0 &&
            y < 96 && (
              <span key={i} style={{ left: x + "%", top: y + "%" }}>
                <Sticker name="heart" />
              </span>
            )
          );
        })}
        <span style={{ left: basket.current + "%", top: "85%" }}>
          <Sticker name="basket" />
        </span>
      </div>
    </>
  );
}
export const games = ["Ai đáng yêu nhất?", "Hứng tim", "Đố vui", "Đừng bấm"];
export function Games({
  d,
  done,
  win,
}: {
  d: Data;
  done: number[];
  win: (i: number) => void;
}) {
  const [error, warn] = useState(false);
  const g = d.games,
    [game, set] = useState(-1),
    [step, next] = useState(0),
    [result, end] = useState(""),
    [answer, reply] = useState("");
  const q = g.quiz[step];
  function play(i: number) {
    if (game === 1 && !result && !confirm("Dừng lượt hứng tim này nhé?"))
      return;
    set(i);
    next(0);
    end("");
    reply("");
  }
  function finish(text: string) {
    end(text);
    win(game);
  }
  return (
    <>
      <h1>Góc nghịch ngợm</h1>
      <div className="row">
        {games.map((x, i) => (
          <button aria-pressed={i === game} key={i} onClick={() => play(i)}>
            {done.includes(i) ? "✓ " : ""}
            {x}
          </button>
        ))}
      </div>
      <section
        className="note"
        onClick={(e) => {
          if ((e.target as Element).closest("button")) effect("pop");
        }}
      >
        {game < 0 ? (
          <>
            <Sticker name="gift" extra="game-gift" />
            <p>Chọn một trò để bắt đầu nhé!</p>
          </>
        ) : result ? (
          <>
            <h2>{result}</h2>
            <button onClick={() => play(game)}>Chơi lại</button>
          </>
        ) : game === 0 ? (
          <>
            <h2>{games[0]}</h2>
            {(g.choices.length
              ? g.choices
              : [{ id: "x", text: d.birthday.recipient }]
            ).map((c) => (
              <button
                key={c.id}
                onClick={() => finish(d.birthday.recipient + " ♡ " + g.cute)}
              >
                {c.text}
              </button>
            ))}
          </>
        ) : game === 1 ? (
          <Catch
            finish={(n) =>
              finish(n + " ♥ " + (n >= g.threshold ? g.high : g.low))
            }
          />
        ) : game === 2 ? (
          q ? (
            <>
              <h2>{q.question}</h2>
              {answer ? (
                <>
                  <p>{answer}</p>
                  <button
                    onClick={() => {
                      next(step + 1);
                      reply("");
                    }}
                  >
                    Câu tiếp
                  </button>
                </>
              ) : (
                (q.answers.length
                  ? q.answers
                  : [{ id: "x", text: "Xem đáp án" }]
                ).map((a) => (
                  <button
                    key={a.id}
                    onClick={() =>
                      step + 1 === g.quiz.length
                        ? finish(q.result)
                        : reply(q.result)
                    }
                  >
                    {a.text}
                  </button>
                ))
              )}
            </>
          ) : (
            <button onClick={() => finish(g.surprise)}>
              Mở quà thay câu đố
            </button>
          )
        ) : (
          <button
            style={{
              transform:
                "translate(" +
                [0, 32, -32][step % 3] +
                "px," +
                (step % 2) * 28 +
                "px)",
            }}
            className="primary"
            onClick={() =>
              step + 1 >= g.buttons.length ? finish(g.surprise) : next(step + 1)
            }
          >
            {g.buttons[step]?.text || games[3]}
          </button>
        )}
      </section>
      {done.length === 4 && (
        <>
          <h2>
            <Sticker name="bow" /> {g.award}
          </h2>
          {d.bonus.certificate && (
            <button
              onClick={async () => {
                try {
                  await (await import("./certificate")).certificate(d);
                } catch {
                  warn(true);
                }
              }}
            >
              Tải chứng nhận PNG
            </button>
          )}
          {error && <p>Chưa tạo được ảnh. Thử rút ngắn lời chúc nhé.</p>}
        </>
      )}
    </>
  );
}
