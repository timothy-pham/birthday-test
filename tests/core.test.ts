import { it, expect } from "vitest";
import { validate } from "../src/schema";
import { pack, random, unlock, encode, check } from "../src/vault";
import { archive, restore, zip, unpack } from "../tools/archive";
import sample from "../tools/sample.json";
const d = validate(sample),
  a = random(),
  b = random(),
  pass = random();
d.memories[0].image = a;
d.memories[0].thumb = b;
const files = {
  [a]: encode("RIFF0000WEBPfixture1"),
  [b]: encode("RIFF0000WEBPfixture2"),
};
it("kiểm tra ngày, mã, múi giờ và tệp", () => {
  expect(() =>
    validate({ ...d, birthday: { ...d.birthday, birth: "2026-02-30" } }),
  ).toThrow();
  expect(() =>
    validate({ ...d, memories: [d.memories[0], d.memories[0]] }),
  ).toThrow();
  expect(() =>
    validate({ ...d, settings: { ...d.settings, timezone: "?" } }),
  ).toThrow();
  expect(() => check(d, {})).toThrow();
  expect(() => unpack(zip({ "../path": encode("x") }))).toThrow();
});
it("khôi phục bản sao và bản nháp", async () => {
  for (const pw of [undefined, pass])
    expect(await restore(await archive(d, files, pw), pass)).toEqual({
      data: d,
      files,
    });
});
it("xác thực văn bản, ảnh và mật khẩu", async () => {
  const encrypted = await pack(d, files, pass),
    read = async (k: string) => encrypted[k];
  const s = await unlock(pass, read);
  expect(s.data).toEqual(d);
  expect(await s.load(a)).toEqual(files[a]);
  expect(
    Object.values(encrypted).some((v) =>
      new TextDecoder().decode(v).includes("WEBPfixture"),
    ),
  ).toBe(false);
  await expect(unlock(random(), read)).rejects.toThrow();
  const keys = Object.keys(encrypted).filter(
    (x) => x.endsWith(".bin") && x !== "book.bin",
  );
  [encrypted[keys[0]], encrypted[keys[1]]] = [
    encrypted[keys[1]],
    encrypted[keys[0]],
  ];
  await expect(s.load(a)).rejects.toThrow();
  encrypted["book.bin"][22] ^= 1;
  await expect(unlock(pass, read)).rejects.toThrow();
  encrypted["v1.json"] = encode("{}");
  await expect(unlock(pass, read)).rejects.toThrow();
  await expect(pack(d, files, "   ")).rejects.toThrow();
  const shortEncrypted = await pack(d, files, "1234");
  const shortSession = await unlock("1234", async (k: string) => shortEncrypted[k]);
  expect(shortSession.data).toEqual(d);
});
it("từ chối gói quá ngắn, tham số sai và tệp không có quyền đưa lên mạng", async () => {
  const { execFileSync } = await import("node:child_process");
  const fs = await import("node:fs/promises");
  const dir = await fs.mkdtemp((await import("node:os")).tmpdir() + "/olu-");
  try {
    await fs.writeFile(dir + "/content.json", JSON.stringify(d));
    expect(() =>
      execFileSync(
        process.execPath,
        ["--import", "tsx", "tools/audit.ts", dir],
        { stdio: "pipe" },
      ),
    ).toThrow();
  } finally {
    await fs.unlink(dir + "/content.json");
    await fs.rmdir(dir);
  }
  expect(() => unpack(encode("x"))).toThrow();
});
