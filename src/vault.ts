import { z } from "zod";
import { refs, validate, type Data } from "./schema.ts";
export type Bytes = Uint8Array<ArrayBuffer>;
export type Files = Record<string, Bytes>;
export const encode = (s: string) => new TextEncoder().encode(s);
export const parse = (b: Bytes) =>
  JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(b));
export const random = () => crypto.randomUUID().replaceAll("-", "");
const hex = z.string().regex(/^[a-f0-9]{32}$/);
export const header = z.strictObject({
  version: z.literal(1),
  salt: hex,
  iterations: z.literal(600000),
});
const manifest = z.strictObject({
  data: z.unknown(),
  assets: z.record(hex, hex),
});
export const limit = 20 * 1024 ** 2;
export function mime(b: Bytes) {
  if (b.length > limit) throw Error("Tệp vượt quá 20 MiB.");
  const s = String.fromCharCode(...b.slice(0, 16));
  if (s.startsWith("RIFF") && s.slice(8, 12) === "WEBP") return "image/webp";
  if (b[0] === 255 && b[1] === 216 && b[2] === 255) return "image/jpeg";
  if (s.startsWith("ID3") || (b[0] === 255 && (b[1] & 224) === 224))
    return "audio/mpeg";
  if (s.startsWith("RIFF") && s.slice(8, 12) === "WAVE") return "audio/wav";
  throw Error("Cần ảnh WebP hoặc âm thanh MP3, WAV.");
}
export function check(data: unknown, files: Files) {
  const d = validate(data);
  let total = 0;
  for (const id of refs(d)) {
    const b = files[id];
    if (!hex.safeParse(id).success || !b)
      throw Error("Thiếu tệp đa phương tiện.");
    if (
      mime(b).startsWith("audio") !==
      [
        d.settings.music,
        d.letter.voice,
        ...d.memories.map((m) => m.voice),
      ].includes(id)
    )
      throw Error("Loại tệp không phù hợp.");
    total += b.length;
  }
  if (total > 100 * 1024 ** 2 || refs(d).length > 500)
    throw Error("Tối đa 500 tệp và 100 MiB.");
  return d;
}
async function derive(password: string, h: z.infer<typeof header>) {
  const base = await crypto.subtle.importKey(
    "raw",
    encode(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      iterations: h.iterations,
      salt: encode(h.salt),
    },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}
const params = (name: string, iv: Bytes) => ({
  name: "AES-GCM",
  iv,
  tagLength: 128,
  additionalData: encode("olu/v1/" + name),
});
export async function pack(data: Data, files: Files, password: string) {
  if (password.length > 1024) throw Error("Hãy dùng tối đa 1024 ký tự.");
  if (!password.trim()) throw Error("Hãy nhập mật khẩu.");
  const d = check(data, files),
    h = {
      version: 1,
      iterations: 600000,
      salt: Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) =>
        n.toString(16).padStart(2, "0"),
      ).join(""),
    } as const;
  const key = await derive(password, h),
    out: Files = { "v1.json": encode(JSON.stringify(h)) },
    assets: Record<string, string> = {},
    used = new Set<string>();
  async function seal(name: string, b: Bytes) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    if (used.has(iv.join())) throw Error("Vui lòng xuất lại.");
    used.add(iv.join());
    const cipher = await crypto.subtle.encrypt(params(name, iv), key, b);
    const blob = new Uint8Array(cipher.byteLength + 12);
    blob.set(iv);
    blob.set(new Uint8Array(cipher), 12);
    out[name] = blob;
  }
  for (const id of refs(d)) {
    assets[id] = random();
    await seal(assets[id] + ".bin", files[id]);
  }
  const body = encode(JSON.stringify({ data: d, assets }));
  if (body.length > 2000000) throw Error("Văn bản vượt quá 2 MB.");
  await seal("book.bin", body);
  return out;
}
export async function unlock(
  password: string,
  read: (name: string, music?: boolean) => Promise<Bytes>,
) {
  const h = header.parse(parse(await read("v1.json")));
  const key = await derive(password, h);
  async function open(name: string, music = false) {
    const b = await read(name, music);
    if (
      b.length < 29 ||
      b.length > (name === "book.bin" ? 2000000 : limit) + 28
    )
      throw Error();
    return new Uint8Array(
      await crypto.subtle.decrypt(
        params(name, b.slice(0, 12)),
        key,
        b.subarray(12),
      ),
    );
  }
  const { data, assets } = manifest.parse(parse(await open("book.bin")));
  const d = validate(data);
  const ids = refs(d);
  if (
    ids.length > 500 ||
    ids.length !== Object.keys(assets).length ||
    new Set(Object.values(assets)).size !== ids.length ||
    ids.some((id) => !Object.hasOwn(assets, id))
  )
    throw Error();
  return {
    data: d,
    version: h.salt,
    load: (id: string) => open(assets[id] + ".bin", id === d.settings.music),
  };
}
export function reader(signal: AbortSignal) {
  return async (name: string, music = false) => {
    for (let i = 0; ; i++) {
      try {
        const res = await fetch(
          import.meta.env.BASE_URL + "encrypted/" + name,
          {
            signal: AbortSignal.any([
              signal,
              AbortSignal.timeout(music ? 60000 : 12000),
            ]),
            cache: "no-store",
          },
        );
        const max =
          name === "v1.json" ? 200 : name === "book.bin" ? 2000028 : limit + 28;
        if (
          !res.ok ||
          !res.body ||
          Number(res.headers.get("content-length")) > max
        )
          throw Error();
        const stream = res.body.getReader(),
          chunks: Bytes[] = [];
        let size = 0;
        for (;;) {
          const { value, done } = await stream.read();
          if (done) break;
          size += value.length;
          if (size > max) {
            await stream.cancel();
            throw Error();
          }
          chunks.push(new Uint8Array(value));
        }
        return new Uint8Array(await new Blob(chunks).arrayBuffer());
      } catch {
        if (signal.aborted || i)
          throw Error(
            "Không tải được quà. Kiểm tra kết nối hoặc gói quà rồi thử lại.",
          );
      }
    }
  };
}
