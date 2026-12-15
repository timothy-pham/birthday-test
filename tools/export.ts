import { readFile, mkdir, writeFile, rename, stat } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { createInterface } from "node:readline/promises";
import sharp from "sharp";
import { restore, zip, unpack } from "./archive.ts";
import { random, pack, mime, type Files } from "../src/vault.ts";
import { validate } from "../src/schema.ts";
async function ask(label: string) {
  if (!process.stdin.isTTY) throw Error();
  const rl = createInterface({
    input: process.stdin,
    output: process.stdout,
    terminal: false,
  });
  process.stdout.write(label);
  try {
    execFileSync("stty", ["-echo"], { stdio: "inherit" });
    return await rl.question("");
  } finally {
    execFileSync("stty", ["echo"], { stdio: "inherit" });
    rl.close();
    console.log();
  }
}
async function main() {
  const dir = "private-content/",
    source = process.argv[2] || "plain.zip";
  if (!/^[\w-]+\.(json|zip)$/.test(source)) throw Error();
  if ((await stat(dir + source)).size > 110 * 1024 ** 2) throw Error();
  const bytes = new Uint8Array(await readFile(dir + source));
  if (process.argv[3] === "--install") {
    const encrypted = unpack(bytes);
    if (
      !encrypted["v1.json"] ||
      !encrypted["book.bin"] ||
      Object.keys(encrypted).some(
        (k) => !/^(v1\.json|book\.bin|[0-9a-f]{32}\.bin)$/.test(k),
      )
    )
      throw Error();
    const draft = await restore(bytes, await ask("Mật khẩu kiểm tra gói "));
    if (Object.keys(draft.files).length + 2 !== Object.keys(encrypted).length)
      throw Error();
    const tmp = dir + "moi-" + random(),
      old = dir + "cu-" + random();
    await mkdir(tmp);
    for (const [key, b] of Object.entries(encrypted))
      await writeFile(tmp + "/" + key, b);
    await mkdir("public/encrypted", { recursive: true });
    await rename("public/encrypted", old);
    try {
      await rename(tmp, "public/encrypted");
    } catch (e) {
      await rename(old, "public/encrypted");
      throw e;
    }
    console.log("Đã kiểm tra và thay gói trên máy. Bản trước ở " + old);
    return;
  }
  const files: Files = {};
  const data = source.endsWith(".json")
    ? validate(JSON.parse(new TextDecoder().decode(bytes)))
    : await (async () => {
        const draft = await restore(
          bytes,
          source === "plain.zip"
            ? ""
            : await ask("Mật khẩu bản sao (bỏ trống nếu không mã hóa) "),
        );
        Object.assign(files, draft.files);
        return draft.data;
      })();
  if (source.endsWith(".json")) {
    async function photo(name: string, small = false) {
      if (!/^[\w-]+\.(webp|jpe?g|png)$/i.test(name)) throw Error();
      const id = random();
      files[id] = new Uint8Array(
        await sharp(dir + name, { limitInputPixels: 32000000 })
          .rotate()
          .resize({
            width: small ? 480 : 1800,
            height: small ? 480 : 1800,
            fit: "inside",
            withoutEnlargement: true,
          })
          .webp({ quality: 84 })
          .toBuffer(),
      );
      return id;
    }
    for (const m of data.memories)
      if (m.image) {
        m.thumb = await photo(m.image, true);
        m.image = await photo(m.image);
      }
    for (const l of data.bonus.letters)
      if (l.image) l.image = await photo(l.image);
    async function audio(name: string) {
      if (!name) return "";
      if (!/^[\w-]+\.(mp3|wav)$/i.test(name)) throw Error();
      const id = random();
      files[id] = new Uint8Array(await readFile(dir + name));
      mime(files[id]);
      return id;
    }
    data.settings.music = await audio(data.settings.music);
    for (const m of data.memories) m.voice = await audio(m.voice);
    data.letter.voice = await audio(data.letter.voice);
  }
  const password = await ask("Mật khẩu mới (từ 16 ký tự) ");
  if (password !== (await ask("Nhập lại mật khẩu "))) throw Error();
  const result = await pack(data, files, password),
    target = dir + "goi-" + random().slice(0, 8);
  await mkdir(target);
  for (const [key, b] of Object.entries(result))
    await writeFile(target + "/" + key, b);
  await writeFile(target + ".zip", zip(result));
  console.log("Đã mã hóa tại " + target);
}
main().catch(() => {
  console.error("Không xuất được. Kiểm tra tệp, nội dung và mật khẩu.");
  process.exitCode = 1;
});
