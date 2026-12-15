import { readdir, readFile, lstat } from "node:fs/promises";
import { createHash } from "node:crypto";
import { header, limit } from "../src/vault.ts";
async function audit(dir: string) {
  const demo = dir === "dist-demo";
  const built = dir === "dist" || demo;
  const files = await readdir(dir, { recursive: true });
  for (const name of files) {
    if (demo && name.startsWith("encrypted")) throw Error();
    const path = dir + "/" + name,
      stat = await lstat(path);
    if (stat.isSymbolicLink()) throw Error();
    if (
      stat.isDirectory() &&
      (name === "encrypted" || (built && name === "assets"))
    )
      continue;
    const b = await readFile(path);
    if (
      name === "melody.mp3" &&
      createHash("sha256").update(b).digest("hex") ===
        "6c9d80df65fb4b0f9c5dd823f2370c15e1424e79db9c6e2a8d0ecefa2e3b2cc1"
    )
      continue;
    if (
      built &&
      /^assets\/foley-[\w-]+\.mp3$/.test(name) &&
      createHash("sha256").update(b).digest("hex") ===
        "b193de50ef70b701912d87a2ae64dfbfb67b4afeacb934775fb9aa0672f7eba0"
    )
      continue;
    const artwork =
      /^assets\/(album|cake|bunny|night|sheet)-[\w-]+\.webp$/.exec(name);
    if (
      built &&
      artwork &&
      b.equals(await readFile("src/assets/" + artwork[1] + ".webp"))
    )
      continue;
    if (name === "encrypted/v1.json" && b.length < 200) {
      header.parse(JSON.parse(b.toString()));
      continue;
    }
    if (
      /^encrypted\/(book|[a-f0-9]{32})\.bin$/.test(name) &&
      b.length >= 29 &&
      b.length <= (name.endsWith("/book.bin") ? 2000000 : limit) + 28
    ) {
      if (!b.toString("utf8", 0, 1024).includes("�")) throw Error();
      if (
        ["RIFF", "ID3", "OggS", "\x89PNG", "\xff\xd8"].some(
          (m) => b.toString("latin1", 0, m.length) === m,
        )
      )
        throw Error();
      continue;
    }
    if (
      built &&
      (name === "index.html" || /^assets\/[\w.-]+\.(css|js|woff2)$/.test(name))
    ) {
      if (
        !name.endsWith("woff2") &&
        ((!demo && b.toString().includes("Thêm câu chuyện của hai đứa")) ||
          /Xưởng quà nhỏ|Thả hoặc chọn nhiều ảnh|OLU_PRIVATE_CANARY|private-content\//.test(
            b.toString(),
          ))
      )
        throw Error();
      continue;
    }
    throw Error();
  }
  if (
    files.some((n) => n.startsWith("encrypted/")) &&
    (!files.includes("encrypted/book.bin") ||
      !files.includes("encrypted/v1.json"))
  )
    throw Error();
}
audit(process.argv[2]).catch(() => {
  console.error("Có tệp ngoài danh sách cho phép hoặc gói không hợp lệ.");
  process.exitCode = 1;
});
