import { useMusic } from "./useMusic";
import "./style.css";
import { touch } from "./sound";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { Eye, EyeOff, LockKeyhole, ArrowRight } from "lucide-react";
import { Bunny, Sky, Sticker } from "./Art";
import { reader, unlock } from "./vault";
import { validate } from "./schema";
import { Story, type Session } from "./Story";

declare const __DEMO__: boolean;
class Boundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <main>
        Cuốn sổ gặp trục trặc.{" "}
        <button onClick={() => location.reload()}>Mở lại từ đầu</button>
      </main>
    ) : (
      this.props.children
    );
  }
}
function App() {
  const [book, set] = useState<Session>(),
    [visible, show] = useState(false),
    [busy, wait] = useState(false),
    [error, warn] = useState("");
  const job = useRef<AbortController | null>(null);
  function lock() {
    job.current?.abort();
    wait(false);
    set(undefined);
    show(false);
    warn("");
  }
  useEffect(() => {
    // A page restored from the back/forward cache must start locked too.
    function leave() {
      const input =
        document.querySelector<HTMLInputElement>('input[name="pass"]');
      if (input) input.value = "";
      flushSync(lock);
    }
    window.addEventListener("pagehide", leave);
    return () => window.removeEventListener("pagehide", leave);
  }, []);
  const music = useMusic(book);
  return (
    <>
      {music.element}
      {book ? (
        <Story book={book} music={music.controls} lock={lock} />
      ) : (
        <div className="gate">
          <Sky />
          <header>
            <span className="brand">
              <Sticker name="planet" /> Our Little Universe
            </span>
            {__DEMO__ && <small>Bản minh họa</small>}
            {music.controls}
          </header>
          <main>
            <div className="gateInner">
              <Bunny open={busy} />
              <h1>
                Có thư cho <em>chị!</em>
              </h1>
              <p>
                {__DEMO__
                  ? "Chị nhập mật khẩu bất kỳ để xem bản mẫu nhé."
                  : "Nhập mật khẩu bí mật của chúng mình nhé."}
              </p>
              <form
                noValidate
                onSubmit={async (e) => {
                  e.preventDefault();
                  music.start();
                  const input = e.currentTarget.elements.namedItem(
                    "pass",
                  ) as HTMLInputElement;
                  if (busy) return;
                  if (!input.value) {
                    warn("Chị nhập mật khẩu trước nhé.");
                    input.focus();
                    return;
                  }
                  const c = (job.current = new AbortController());
                  wait(true);
                  warn("");
                  try {
                    if (
                      !window.isSecureContext ||
                      !crypto.subtle ||
                      !AbortSignal.any
                    )
                      throw Error(
                        "Hãy mở bằng HTTPS trên trình duyệt mới nhé.",
                      );
                    const result: Session = __DEMO__
                      ? {
                          data: validate(
                            (await import("../tools/sample.json")).default,
                          ),
                          version: "sample",
                          demo: true,
                          load: async () => {
                            throw Error();
                          },
                        }
                      : await unlock(input.value, reader(c.signal));
                    input.value = "";
                    await new Promise((r) => setTimeout(r, 600));
                    if (!c.signal.aborted) {
                      touch(14);
                      set(result);
                    }
                  } catch (err) {
                    if (!c.signal.aborted) {
                      warn(
                        err instanceof Error &&
                          /^(Không tải|Hãy mở)/.test(err.message)
                          ? err.message
                          : "Chưa mở được thư. Kiểm tra mật khẩu hoặc gói quà nhé.",
                      );
                      wait(false);
                    }
                  }
                }}
              >
                <label>
                  <Sticker name="key" />
                  <input
                    name="pass"
                    aria-label="Mật khẩu"
                    type={visible ? "text" : "password"}
                    placeholder="Mật khẩu bí mật"
                    autoComplete="off"
                    required
                    disabled={busy}
                    maxLength={1024}
                  />
                  <button
                    type="button"
                    aria-label={visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                    onClick={() => show(!visible)}
                  >
                    {visible ? <EyeOff /> : <Eye />}
                  </button>
                </label>
                {error && <p role="alert">{error}</p>}
                {busy ? (
                  <button key="cancel" type="button" onClick={lock}>
                    Đang mở khóa… Hủy
                  </button>
                ) : (
                  <button className="primary">
                    <LockKeyhole size={18} />
                    Mở khóa món quà
                    <ArrowRight size={19} />
                  </button>
                )}
              </form>
            </div>
          </main>
          <footer>
            <Sticker name="twinkle" />
            <Sticker name="heart" />
            <Sticker name="twinkle" />
          </footer>
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  <Boundary>
    <App />
  </Boundary>,
);
