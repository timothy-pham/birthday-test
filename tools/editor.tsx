import "../src/style.css";
import { Recorder } from "./Recorder";
import { useEffect, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { Story } from "../src/Story";
import {
  addressLimit,
  greetingLimit,
  refs,
  validate,
  type Data,
} from "../src/schema";
import {
  random,
  encode,
  parse,
  check,
  limit,
  mime,
  type Files,
  type Bytes,
} from "../src/vault";
import { archive, restore } from "./archive";
import { image, decode } from "./media";
import { address, addressText } from "../src/address";
import sample from "./sample.json";

import "./studio.css";
const labels: Record<string, string> = {
  birthday: "Sinh nhật",
  recipient: "Người nhận",
  sender: "Người gửi",
  birth: "Ngày sinh",
  since: "Ngày bên nhau",
  invitation: "Lời mời",
  greeting: "Lời chúc mừng",
  wish: "Sau khi thổi nến",
  final: "Lời cuối",
  stars: "Các ngôi sao",
  text: "Nội dung",
  memories: "Kỷ niệm",
  place: "Địa điểm",
  image: "Ảnh",
  date: "Ngày",
  title: "Tiêu đề",
  caption: "Chú thích",
  description: "Câu chuyện",
  secret: "Bí mật khi mở ảnh",
  letter: "Thư tình",
  body: "Nội dung thư",
  signature: "Chữ ký",
  voice: "Lời nhắn thoại",
  games: "Trò chơi",
  choices: "Lựa chọn",
  cute: "Kết quả đáng yêu",
  threshold: "Mốc điểm",
  low: "Dưới mốc",
  high: "Đạt mốc",
  quiz: "Đố vui",
  question: "Câu hỏi",
  answers: "Đáp án",
  result: "Kết quả",
  buttons: "Nút tinh nghịch",
  surprise: "Bất ngờ",
  award: "Danh hiệu",
  secrets: "Bí mật",
  heart: "Trái tim",
  joke: "Nhãn thỏ",
  code: "Mật mã",
  compliments: "Lời khen",
  settings: "Cài đặt",
  timezone: "Múi giờ",
  theme: "Tông màu",
  motion: "Chuyển động",
  music: "Nhạc nền",
  senderPronoun: "Cách người gửi tự xưng",
  recipientPronoun: "Cách người gửi gọi người nhận",
  bonus: "Quà thêm",
  room: "Phòng quà",
  clock: "Đếm thời gian",
  collect: "Bộ sưu tập",
  certificate: "Lời trên chứng nhận (để trống để tắt)",
  reasons: "Lý do yêu",
  letters: "Thư theo dịp",
  coupons: "Phiếu quà",
  color: "Màu",
};
type Draft = { data: Data; files: Files };
function blank(k: string): any {
  const id = random(),
    text = "Nội dung mẫu",
    title = "Tiêu đề mẫu";
  if (k === "memories")
    return {
      ...sample.memories[0],
      place: "",
      voice: "",
      id,
      title,
      secret: "",
      caption: "",
      description: "",
    };
  if (k === "quiz")
    return {
      id,
      question: "Câu hỏi mẫu",
      answers: [blank("answers"), blank("answers")],
      result: text,
    };
  if (k === "letters") return { id, title, text, image: "" };
  if (k === "coupons") return { id, title, text, color: "Hồng" };
  return { id, text };
}
function download(name: string, b: Bytes) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([b]));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
function Preview({ bytes }: { bytes: Bytes }) {
  const [url, set] = useState("");
  useEffect(() => {
    const src = URL.createObjectURL(new Blob([bytes], { type: mime(bytes) }));
    set(src);
    return () => URL.revokeObjectURL(src);
  }, [bytes]);
  return mime(bytes).startsWith("image") ? (
    <img src={url} alt="Ảnh xem trước" />
  ) : (
    <audio controls src={url} />
  );
}
function Studio() {
  const [draft, set] = useState<Draft>({ data: validate(sample), files: {} }),
    [past, back] = useState<Draft[]>([]),
    [future, forward] = useState<Draft[]>([]);
  const { data: d, files } = draft,
    [section, tab] = useState("birthday"),
    [pass, pw] = useState(""),
    [msg, say] = useState(
      "Đang dùng dữ liệu mẫu. Chỉ lưu trong bộ nhớ đến khi đóng trang.",
    ),
    [busy, wait] = useState(false),
    [preview, view] = useState(false);
  const [quality, qualitySet] = useState(0.84),
    [width, widthSet] = useState(1800);
  function update(data: Data, all = files) {
    back([...past.slice(-24), draft]);
    forward([]);
    set({
      data,
      files: Object.fromEntries(
        refs(data)
          .filter((id) => all[id])
          .map((id) => [id, all[id]]),
      ),
    });
    say("Thay đổi chưa xuất. Trang đã đăng vẫn giữ nguyên.");
  }
  async function run(fn: () => Promise<void>) {
    if (busy) return;
    wait(true);
    say("Đang xử lý trên máy…");
    try {
      await fn();
    } catch (e) {
      say(
        e instanceof Error &&
          /^(Thiếu|Loại|Kiểm tra|Gói|Chọn|Tối đa|Tệp|Hãy|Ảnh|Văn bản|Trình duyệt)/.test(
            e.message,
          )
          ? e.message
          : "Không thể xử lý. Kiểm tra mật khẩu, dữ liệu và định dạng tệp.",
      );
    } finally {
      wait(false);
    }
  }
  function edit(path: string[], value: any, extra: Files = {}) {
    const next = structuredClone(d),
      parent = path.slice(0, -1).reduce((o: any, k) => o[k], next);
    parent[path.at(-1)!] = value;
    update(next, { ...files, ...extra });
  }
  async function photos(
    list: File[],
    path?: string[],
    angle = 0,
    crop = false,
  ) {
    const all = { ...files },
      next = structuredClone(d);
    for (const file of list) {
      const [full, small] = await image(file, angle, crop, width, quality);
      const id = random(),
        thumb = random();
      all[id] = full;
      const item = path
        ? path.slice(0, -1).reduce((o: any, k) => o[k], next)
        : blank("memories");
      item.image = id;
      if ("thumb" in item) {
        all[thumb] = small;
        item.thumb = thumb;
      }
      if (!path) next.memories.push(item);
      if (
        Object.values(all).reduce((n, b) => n + b.length, 0) >
        105 * 1024 ** 2
      )
        throw Error("Tối đa 100 MiB.");
    }
    update(next, all);
  }
  function field(v: any, path: string[]): ReactNode {
    const k = path.at(-1)!,
      label = labels[k],
      change = (x: any) => edit(path, x);
    if (k === "sky") return <p key={k}>Bản đồ sao · {v.label}</p>;
    if (k === "id" || k === "thumb") return null;
    if (Array.isArray(v))
      return (
        <fieldset key={k}>
          <legend>{label}</legend>
          {v.map((a, i) => {
            function move(j: number) {
              const copy = [...v];
              copy.splice(i, 1);
              copy.splice(j, 0, a);
              change(copy);
            }
            return (
              <details key={a.id}>
                <summary>
                  {i + 1}. {a.title || a.question || a.text || label}
                </summary>
                <button disabled={!i} onClick={() => move(i - 1)}>
                  Lên
                </button>
                <button
                  disabled={i === v.length - 1}
                  onClick={() => move(i + 1)}
                >
                  Xuống
                </button>
                <button
                  onClick={() =>
                    confirm("Xóa mục này?") && change(v.filter((x) => x !== a))
                  }
                >
                  Xóa
                </button>
                {field(a, [...path, String(i)])}
              </details>
            );
          })}
          <button onClick={() => change([...v, blank(k)])}>
            ＋ Thêm {label.toLowerCase()}
          </button>
        </fieldset>
      );
    if (typeof v === "object")
      return (
        <div key={k}>
          {Object.entries(v).map(([name, x]) =>
            k === "settings" &&
            ["senderPronoun", "recipientPronoun"].includes(name)
              ? null
              : field(x, [...path, name]),
          )}
        </div>
      );
    if (["image", "voice", "music"].includes(k)) {
      const pic = k === "image";
      return (
        <fieldset key={k}>
          <legend>{label}</legend>
          <input
            type="file"
            aria-label={label}
            accept={pic ? "image/jpeg,image/png,image/webp" : ".mp3,.wav"}
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f && (!v || confirm("Thay tệp hiện tại?")))
                run(async () => {
                  if (pic) return photos([f], path);
                  if (f.size > limit) throw Error("Tệp quá lớn.");
                  const b = new Uint8Array(await f.arrayBuffer());
                  if (!mime(b).startsWith("audio")) throw Error();
                  await decode(b);
                  const id = random();
                  edit(path, id, { [id]: b });
                });
            }}
          />
          {k === "music" && (
            <p>
              Chọn MP3 hoặc WAV tối đa 20 MiB. Nhạc được mã hóa cùng quà. MP3
              128 kbps giúp giảm thời gian tải.
            </p>
          )}
          {k === "voice" && (
            <Recorder
              save={(bytes) => {
                if (v && !confirm("Thay lời nhắn đang có?")) return;
                const id = random();
                edit(path, id, { [id]: bytes });
              }}
            />
          )}
          {files[v] && (
            <>
              <Preview bytes={files[v]} />
              {pic &&
                ["Xoay 90°", "Cắt vuông giữa ảnh"].map((t, i) => (
                  <button
                    key={t}
                    onClick={() =>
                      run(() =>
                        photos(
                          [
                            new File([files[v]], "anh.webp", {
                              type: mime(files[v]),
                            }),
                          ],
                          path,
                          i ? 0 : 90,
                          !!i,
                        ),
                      )
                    }
                  >
                    {t}
                  </button>
                ))}
              <button
                onClick={() => {
                  if (confirm("Gỡ tệp này?")) {
                    if (pic && path[0] === "memories")
                      edit(path.slice(0, -1), {
                        ...d.memories[+path[1]],
                        image: "",
                        thumb: "",
                      });
                    else change("");
                  }
                }}
              >
                Gỡ tệp
              </button>
            </>
          )}
        </fieldset>
      );
    }
    return (
      <label key={k}>
        {label}
        {typeof v === "boolean" ? (
          <input type="checkbox" checked={v} onChange={() => change(!v)} />
        ) : ["theme", "color"].includes(k) ? (
          <select value={v} onChange={(e) => change(e.target.value)}>
            <option>Hồng</option>
            <option>Tím</option>
          </select>
        ) : ["birth", "since", "date"].includes(k) ? (
          <input
            type="date"
            value={v}
            onChange={(e) => change(e.target.value)}
          />
        ) : typeof v === "number" ? (
          <input
            type="number"
            min={0}
            value={v}
            onChange={(e) => change(+e.target.value)}
          />
        ) : (
          <textarea
            value={v}
            aria-label={label}
            rows={k === "body" ? 15 : k === "greeting" ? 7 : 2}
            maxLength={
              k === "greeting"
                ? Math.max(greetingLimit, v.length)
                : ["senderPronoun", "recipientPronoun"].includes(k)
                  ? addressLimit
                  : undefined
            }
            onChange={(e) => change(e.target.value)}
          />
        )}
        {k === "greeting" && (
          <span className="greeting-help">
            <span>
              {v.length} / {greetingLimit} ký tự
            </span>
            <span>{"Dùng {{xưng}} và {{gọi}} theo Cài đặt."}</span>
            {v && (
              <span className="greeting-preview">
                {addressText(v, address(d))}
              </span>
            )}
          </span>
        )}
      </label>
    );
  }
  async function load(f: File) {
    if (f.size > 110 * 1024 ** 2) throw Error("Tệp quá lớn.");
    const bytes = new Uint8Array(await f.arrayBuffer());
    const a = f.name.endsWith(".json")
      ? { data: check(parse(bytes), files), files }
      : await restore(bytes, pass);
    for (const b of Object.values(a.files)) await decode(b);
    if (confirm("Thay nội dung đang soạn bằng bản nhập?")) {
      update(a.data, a.files);
      say("Đã nhập thành công.");
    } else say("Đã hủy nhập.");
  }
  function output(kind: string) {
    run(async () => {
      check(d, files);
      if (
        ["json", "plain"].includes(kind) &&
        !confirm(
          "Bản này không mã hóa. Chỉ lưu ở nơi riêng tư, ngoài kho Git. Tiếp tục?",
        )
      ) {
        say("Đã hủy xuất.");
        return;
      }
      if (kind === "json")
        download("content.json", encode(JSON.stringify(d, null, 2)));
      else
        download(
          kind + ".zip",
          await archive(d, files, kind === "plain" ? undefined : pass),
        );
      say("Đã xuất tệp trên máy. Chưa đăng lên mạng.");
    });
  }
  const valid = (() => {
    try {
      return check(d, files);
    } catch {
      return null;
    }
  })();
  return (
    <div className={"studio " + (preview ? "split" : "")}>
      <section>
        <h1>Xưởng quà nhỏ</h1>
        <p role="status">{msg}</p>
        <fieldset disabled={busy}>
          <button
            disabled={!past.length}
            onClick={() => {
              set(past.at(-1)!);
              back(past.slice(0, -1));
              forward([draft, ...future]);
            }}
          >
            Hoàn tác
          </button>
          <button
            disabled={!future.length}
            onClick={() => {
              set(future[0]);
              back([...past, draft]);
              forward(future.slice(1));
            }}
          >
            Làm lại
          </button>
          <button
            className="primary"
            disabled={!valid}
            onClick={() => view(!preview)}
          >
            {preview ? "Đóng xem trước" : "Xem trước"}
          </button>
          <div>
            {Object.keys(d)
              .slice(1)
              .map((k) => (
                <button
                  key={k}
                  aria-pressed={section === k}
                  onClick={() => tab(k)}
                >
                  {labels[k]}
                </button>
              ))}
          </div>
          {section === "memories" && (
            <div
              className="drop"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const list = Array.from(e.dataTransfer.files);
                run(() => photos(list));
              }}
            >
              <label>
                Cạnh dài tối đa (px)
                <select
                  value={width}
                  onChange={(e) => widthSet(+e.target.value)}
                >
                  {[960, 1440, 1800, 2400].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
              <label>
                Chất lượng ảnh {Math.round(quality * 100)}%
                <input
                  type="range"
                  min=".5"
                  max=".98"
                  step=".01"
                  value={quality}
                  onChange={(e) => qualitySet(+e.target.value)}
                />
              </label>
              <label>
                Thả hoặc chọn nhiều ảnh
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  multiple
                  onChange={(e) => {
                    const list = Array.from(e.target.files || []);
                    e.target.value = "";
                    run(() => photos(list));
                  }}
                />
              </label>
            </div>
          )}
          {section === "settings" && (
            <fieldset>
              <legend>Danh xưng</legend>
              {field(d.settings.senderPronoun, ["settings", "senderPronoun"])}
              {field(d.settings.recipientPronoun, [
                "settings",
                "recipientPronoun",
              ])}
              <p>
                Ví dụ:{" "}
                {addressText(
                  "{{Xưng}} chúc {{gọi}} một ngày thật vui!",
                  address(d),
                )}
              </p>
              <p>
                Dùng <code>{"{{xưng}}"}</code> và <code>{"{{gọi}}"}</code> trong
                lời nhắn để chèn danh xưng. Nếu để trống, trang dùng tên người
                gửi hoặc người nhận tương ứng. Bạn có thể viết hoa chữ đầu bằng{" "}
                <code>{"{{Xưng}}"}</code> và <code>{"{{Gọi}}"}</code>.
              </p>
            </fieldset>
          )}
          {field(d[section as keyof Data], [section])}
          <h2>Lưu và xuất</h2>
          <p>
            {valid ? "Dữ liệu hợp lệ" : "Kiểm tra lại nội dung"} · Khoảng{" "}
            {(
              (Object.values(files).reduce((n, b) => n + b.length, 0) +
                encode(JSON.stringify(d)).length) /
              1048576
            ).toFixed(2)}{" "}
            MiB
          </p>
          <label>
            Mật khẩu mở hoặc xuất gói
            <input
              type="password"
              autoComplete="off"
              value={pass}
              onChange={(e) => pw(e.target.value)}
            />
          </label>
          <label>
            Nhập JSON hoặc khôi phục ZIP
            <input
              type="file"
              accept=".zip,.json"
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (f) run(() => load(f));
              }}
            />
          </label>
          <button onClick={() => output("json")}>Xuất JSON</button>
          <button onClick={() => output("plain")}>Sao lưu không mã hóa</button>
          <button onClick={() => output("draft")}>Lưu nháp mã hóa</button>
          <button className="primary" onClick={() => output("encrypted")}>
            Xuất ZIP để đăng
          </button>
          <p>
            Kiểm tra tên, ngày, ảnh, âm thanh và bản xem trước. Giữ bản nháp
            riêng trước khi thay gói đã đăng.
          </p>
        </fieldset>
      </section>
      {preview && valid && (
        <div className="preview">
          <Story
            book={{
              data: valid,
              version: "preview",
              load: async (id) => files[id],
            }}
            lock={() => view(false)}
          />
        </div>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<Studio />);
