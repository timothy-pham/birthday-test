import { useEffect, useRef, useState } from "react";
import { Music, Pause, X, ChevronLeft, ChevronRight } from "lucide-react";
import { Scenery } from "./Scenery";
import { motion } from "motion/react";
import { mime } from "./vault";
import type { Session } from "./Story";
function useFile(book: Session, id: string) {
  const [url, set] = useState(""),
    [retry, again] = useState(0);
  useEffect(() => {
    let active = true,
      blob = "";
    set("");
    if (id)
      book
        .load(id)
        .then((b) => {
          if (active) {
            blob = URL.createObjectURL(new Blob([b], { type: mime(b) }));
            set(blob);
          }
        })
        .catch(() => {
          if (active) set("!");
        });
    return () => {
      active = false;
      if (blob) URL.revokeObjectURL(blob);
    };
  }, [book, id, retry]);
  return { url, reload: () => again((x) => x + 1) };
}
export function AudioBar({
  book,
  voice = false,
}: {
  book: Session;
  voice?: boolean;
}) {
  const id = voice ? book.data.letter.voice : book.data.settings.music;
  const [started, start] = useState(false),
    [on, toggle] = useState(false),
    [volume, change] = useState(0.45),
    [failed, fail] = useState(false);
  const { url, reload } = useFile(book, started ? id : ""),
    audio = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    const a = audio.current!;
    if (!on || (!url && id) || url === "!") return;
    let active = true;
    a.volume = 0;
    a.play().catch(() => {
      if (active) {
        fail(true);
        toggle(false);
      }
    });
    return () => {
      active = false;
      a.pause();
    };
  }, [url, on, id]);
  useEffect(() => {
    const a = audio.current!,
      timer = setInterval(() => {
        a.volume += (volume - a.volume) * 0.25;
        if (Math.abs(volume - a.volume) < 0.01) {
          a.volume = volume;
          clearInterval(timer);
        }
      }, 40);
    return () => clearInterval(timer);
  }, [volume, on, url]);
  return (
    <span className="music">
      <audio
        ref={audio}
        preload="none"
        loop={!voice}
        onEnded={() => toggle(false)}
        src={
          url === "!"
            ? undefined
            : url || (!id ? import.meta.env.BASE_URL + "melody.mp3" : undefined)
        }
      />
      <button
        aria-label={
          voice ? "Lời nhắn thoại" : on ? "Tạm dừng nhạc" : "Phát nhạc"
        }
        onClick={() => {
          start(true);
          if (url === "!") {
            reload();
            return;
          }
          fail(false);
          toggle(!on);
        }}
      >
        {on && url !== "!" ? <Pause /> : <Music />}
        {voice && "Nghe lời nhắn"}
      </button>
      {on && (
        <input
          aria-label="Âm lượng"
          type="range"
          min="0"
          max="1"
          step=".01"
          value={volume}
          onChange={(e) => change(+e.target.value)}
        />
      )}
      {(failed || url === "!") && <small>Chưa phát được. Thử lại nhé.</small>}
    </span>
  );
}
export function Photo({
  book,
  id,
  i,
  title,
}: {
  book: Session;
  id: string;
  i: number;
  title: string;
}) {
  const ref = useRef<HTMLSpanElement>(null),
    [near, set] = useState(false);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => set(e.isIntersecting), {
      rootMargin: "300px",
    });
    o.observe(ref.current!);
    return () => o.disconnect();
  }, []);
  const { url } = useFile(book, near ? id : "");
  return (
    <span ref={ref} className="photo">
      {id ? (
        url && url !== "!" ? (
          <img draggable={false} alt={title} src={url} />
        ) : url === "!" ? (
          "Không tải được ảnh"
        ) : (
          "Đang mở ảnh…"
        )
      ) : (
        <Scenery index={i} title={title} />
      )}
    </span>
  );
}
export function Gallery({
  book,
  egg,
}: {
  book: Session;
  egg: (k: "photo", m: string) => void;
}) {
  const [mode, set] = useState(0),
    [pos, select] = useState(-1),
    dialog = useRef<HTMLDialogElement>(null),
    [zoom, toggle] = useState(false);
  const list = [...book.data.memories];
  if (mode === 1) list.sort((a, b) => a.date.localeCompare(b.date));
  const current = list[pos];
  const scene = (i: number) => mode * 3 + (i % 3);
  const [hint, showHint] = useState(false);
  const hinted = useRef(false);
  function openPhoto(i: number) {
    if (!hinted.current && list.length > 1) {
      hinted.current = true;
      showHint(true);
    }
    move(i);
  }
  function move(i: number) {
    select((i + list.length) % list.length);
    toggle(false);
  }
  useEffect(() => {
    if (current) {
      dialog.current?.showModal();
      if (current.secret) egg("photo", current.secret);
    } else dialog.current?.close();
  }, [current, egg]);
  return (
    <>
      <h1>Ký ức đôi mình</h1>
      <div className="row">
        {["Ảnh lấy liền", "Dòng thời gian", "Thước phim"].map((v, i) => (
          <button key={i} aria-pressed={mode === i} onClick={() => set(i)}>
            {v}
          </button>
        ))}
      </div>
      {!list.length && <p>Trang này đang chờ những bức ảnh đầu tiên.</p>}
      <div className={"album mode" + mode}>
        {list.map((m, i) => (
          <motion.button
            key={m.id}
            className="print"
            style={{ rotate: mode ? 0 : ((i * 73 + 1) % 11) - 5 }}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.04, rotate: 0 }}
            drag={mode === 0}
            dragConstraints={{ top: -20, left: -20, right: 20, bottom: 20 }}
            dragSnapToOrigin
            onClick={() => openPhoto(i)}
          >
            <Photo
              book={book}
              id={m.thumb || m.image}
              i={scene(i)}
              title={m.title}
            />
            <span>
              <b>{m.title}</b>
              {m.caption}
              {mode === 1 && (
                <>
                  <br />
                  {m.date.split("-").reverse().join("/")}
                  <br />
                  {m.description}
                </>
              )}
            </span>
          </motion.button>
        ))}
      </div>
      <dialog
        ref={dialog}
        onClose={() => {
          select(-1);
          showHint(false);
        }}
        onPointerDown={() => showHint(false)}
        onKeyDown={(e) => {
          showHint(false);
          if (e.key === "ArrowRight") move(pos + 1);
          if (e.key === "ArrowLeft") move(pos - 1);
        }}
      >
        {current && (
          <>
            <button aria-label="Đóng ảnh" onClick={() => select(-1)}>
              <X />
            </button>
            <motion.div
              className={hint ? "swipe-demo" : ""}
              key={current.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              drag="x"
              dragSnapToOrigin
              onDragEnd={(_, info) => {
                if (Math.abs(info.offset.x) > 45)
                  move(pos - Math.sign(info.offset.x));
              }}
            >
              <button
                className={zoom ? "zoom" : "full"}
                aria-label="Phóng to hoặc thu nhỏ"
                onClick={() => toggle(!zoom)}
              >
                <Photo
                  book={book}
                  id={current.image}
                  title={current.title}
                  i={scene(pos)}
                />
              </button>
            </motion.div>
            {list.length > 1 && (
              <p className="swipe-caption">
                ‹　Vuốt để xem ảnh　›　{pos + 1}/{list.length}
              </p>
            )}
            <h2>{current.title}</h2>
            {current.caption}
            <p>{current.description}</p>
            {current.secret && <p>♡ {current.secret}</p>}
            <button aria-label="Ảnh trước" onClick={() => move(pos - 1)}>
              <ChevronLeft />
            </button>
            <button aria-label="Ảnh sau" onClick={() => move(pos + 1)}>
              <ChevronRight />
            </button>
          </>
        )}
      </dialog>
    </>
  );
}
