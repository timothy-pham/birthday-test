import { mkdir, writeFile, readFile, stat } from "node:fs/promises";
import { unpack } from "./archive.ts";
import { header, parse } from "../src/vault.ts";

// Only the already encrypted archive is supplied to CI. No decryption key.
const source = process.env.OLU_ENCRYPTED_ZIP;
if (!source) throw Error("Chưa có gói quà mã hóa. Dừng phát hành.");
const bytes =
  source === "release"
    ? await (async () => {
        const path = "encrypted.zip";
        if ((await stat(path)).size > 110 * 1024 ** 2)
          throw Error("Gói vượt quá giới hạn.");
        return readFile(path);
      })()
    : Buffer.from(source, "base64");
const files = unpack(new Uint8Array(bytes));
if (
  !files["book.bin"] ||
  !files["v1.json"] ||
  Object.keys(files).some(
    (name) => !/^(v1\.json|book\.bin|[a-f0-9]{32}\.bin)$/.test(name),
  )
)
  throw Error("Gói phát hành không hợp lệ.");
header.parse(parse(files["v1.json"]));
await mkdir("public/encrypted", { recursive: true });
for (const [name, bytes] of Object.entries(files))
  await writeFile("public/encrypted/" + name, bytes, { flag: "wx" });
