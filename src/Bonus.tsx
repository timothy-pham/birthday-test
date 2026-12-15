import { address } from "./address";
import { downloadCoupon } from "./coupon";
import { Sticker } from "./Art";
import { Scratch } from "./Scratch";
import { useEffect, useState } from "react";
import { Temporal } from "@js-temporal/polyfill";
import type { Session } from "./Story";
import { Photo } from "./Media";
export default function Bonus({
  book,
  eggs,
}: {
  book: Session;
  eggs: string[];
}) {
  const { sender, recipient, Recipient } = address(book.data);
  const { birthday: b, settings, bonus } = book.data;
  const [busy, pending] = useState(""),
    [failed, fail] = useState("");
  const [now, tick] = useState(() => Date.now()),
    [used, set] = useState<string[]>([]);
  useEffect(() => {
    if (!bonus.clock) return;
    const timer = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [bonus.clock]);
  const time = Temporal.Instant.fromEpochMilliseconds(now).toZonedDateTimeISO(
    settings.timezone,
  );
  const diff =
    b.since &&
    Temporal.PlainDate.from(b.since)
      .toZonedDateTime(settings.timezone)
      .until(time, { largestUnit: "year" });
  return (
    <>
      <Sticker name="gift" extra="game-gift" />
      <h1>Phòng quà nhỏ</h1>
      {bonus.clock && diff && diff.sign >= 0 && (
        <p>
          Mình đã bên nhau {diff.years} năm, {diff.months} tháng, {diff.days}{" "}
          ngày
          <br />
          {diff.hours} giờ {diff.minutes} phút {diff.seconds} giây
        </p>
      )}
      {bonus.collect && (
        <p>
          Bộ sưu tập của {recipient}　
          {eggs.length
            ? eggs.map((k) => (
                <Sticker
                  key={k}
                  name={
                    (
                      {
                        photo: "letter",
                        heart: "heart",
                        joke: "rabbit",
                        code: "laugh",
                        compliment: "rose",
                      } as const
                    )[k as "photo" | "heart" | "joke" | "code" | "compliment"]
                  }
                />
              ))
            : "…"}
        </p>
      )}
      {bonus.reasons.map((a, i) => (
        <details key={a.id} className="note">
          <summary>
            ♡ Lý do {sender} yêu {recipient} thứ {i + 1}
          </summary>
          {a.text}
        </details>
      ))}
      {bonus.letters.map((a, i) => (
        <details key={a.id} className="note">
          <summary>Mở khi {a.title}</summary>
          {a.image && <Photo book={book} id={a.image} title={a.title} i={i} />}
          {a.text}
        </details>
      ))}
      {bonus.coupons.map((a) => (
        <section
          key={a.id}
          className="note"
          style={{ background: a.color === "Hồng" ? "#ffe2e7" : "#efe1ff" }}
        >
          <h2>{a.title}</h2>
          <Scratch>
            <p>{a.text}</p>
            <button
              disabled={!!busy}
              onClick={async () => {
                pending(a.id);
                fail("");
                try {
                  await downloadCoupon(b, a, recipient);
                  set((prev) => (prev.includes(a.id) ? prev : [...prev, a.id]));
                } catch {
                  fail(a.id);
                } finally {
                  pending("");
                }
              }}
            >
              {busy === a.id
                ? "Đang tạo ảnh…"
                : used.includes(a.id)
                  ? "Tải lại ảnh phiếu"
                  : "Dùng phiếu"}
            </button>
            {failed === a.id && (
              <p role="alert">
                Chưa tạo được ảnh phiếu. {Recipient} thử lại nhé.
              </p>
            )}
            {used.includes(a.id) && (
              <div>
                <small>Đã dùng trong phiên này</small>{" "}
                <button onClick={() => set(used.filter((id) => id !== a.id))}>
                  Hoàn tác
                </button>
              </div>
            )}
          </Scratch>
        </section>
      ))}
      {!bonus.reasons.length &&
        !bonus.letters.length &&
        !bonus.coupons.length &&
        !bonus.collect &&
        !(bonus.clock && diff && diff.sign >= 0) && (
          <p>Hộp quà đang chờ những bất ngờ mới.</p>
        )}
    </>
  );
}
