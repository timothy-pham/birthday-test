import { zipSync } from "fflate";
import {
  pack,
  unlock,
  encode,
  parse,
  check,
  type Files,
  type Bytes,
} from "../src/vault.ts";
import { refs, type Data } from "../src/schema.ts";
export const zip = (files: Files) =>
  new Uint8Array(zipSync(files, { level: 0 }));
export function unpack(b: Bytes): Files {
  const fail = () => {
    throw Error(
      "Gói ZIP không hợp lệ hoặc quá lớn. Hãy dùng bản sao do trình soạn thảo tạo.",
    );
  };
  if (b.length > 110 * 1024 ** 2 || b.length < 22) fail();
  const v = new DataView(b.buffer, b.byteOffset, b.length),
    u = (i: number) => v.getUint16(i, true),
    w = (i: number) => v.getUint32(i, true);
  const end = b.length - 22,
    files: Files = {};
  if (w(end) !== 0x06054b50 || u(end + 10) > 502 || u(end + 20)) fail();
  let p = w(end + 16),
    start = 0;
  for (let i = 0; i < u(end + 10); i++) {
    const offset = w(p + 42),
      size = w(p + 24),
      len = u(p + 28);
    if (
      offset !== start ||
      w(p) !== 0x02014b50 ||
      w(offset) !== 0x04034b50 ||
      u(p + 10) ||
      u(offset + 8) ||
      size !== w(p + 20) ||
      size !== w(offset + 18) ||
      size !== w(offset + 22) ||
      size > 20971548 ||
      len > 40 ||
      len !== u(offset + 26)
    )
      fail();
    const name = new TextDecoder().decode(b.subarray(p + 46, p + 46 + len));
    if (
      !/^(content\.json|v1\.json|book\.bin|[a-f0-9]{32}(\.bin)?)$/.test(name) ||
      Object.hasOwn(files, name) ||
      name !==
        new TextDecoder().decode(b.subarray(offset + 30, offset + 30 + len))
    )
      fail();
    const at = offset + 30 + len + u(offset + 28);
    start = at + size;
    if (start > w(end + 16)) fail();
    files[name] = b.subarray(at, start);
    p += 46 + len + u(p + 30) + u(p + 32);
  }
  if (p !== end || start !== w(end + 16)) fail();
  return files;
}
export async function archive(d: Data, files: Files, pw?: string) {
  check(d, files);
  if (pw !== undefined) return zip(await pack(d, files, pw));
  return zip({
    "content.json": encode(JSON.stringify(d)),
    ...Object.fromEntries(refs(d).map((id) => [id, files[id]])),
  });
}
export async function restore(bytes: Bytes, password: string) {
  const a = unpack(bytes);
  if (a["content.json"]) {
    const data = check(parse(a["content.json"]), a);
    return {
      data,
      files: Object.fromEntries(refs(data).map((id) => [id, a[id]])),
    };
  }
  const session = await unlock(password, async (id) => a[id]),
    files: Files = {};
  for (const id of refs(session.data)) files[id] = await session.load(id);
  return { data: check(session.data, files), files };
}
