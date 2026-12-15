import { mime, limit, type Bytes } from "../src/vault";
export async function image(
  file: Blob,
  angle: number,
  crop: boolean,
  width: number,
  quality: number,
) {
  if (
    !["image/png", "image/webp", "image/jpeg"].includes(file.type) ||
    file.size > limit
  )
    throw Error("Chọn ảnh PNG, JPEG hoặc WebP dưới 20 MiB.");
  const img = await createImageBitmap(file);
  try {
    if (img.width * img.height > 32000000)
      throw Error("Ảnh vượt quá 32 triệu điểm ảnh.");
    const w = crop ? Math.min(img.width, img.height) : img.width,
      h = crop ? w : img.height;
    async function resize(max: number) {
      const scale = Math.min(1, max / Math.max(w, h)),
        c = document.createElement("canvas");
      c.width = Math.max(1, Math.round((angle % 180 ? h : w) * scale));
      c.height = Math.max(1, Math.round((angle % 180 ? w : h) * scale));
      const ctx = c.getContext("2d")!;
      ctx.translate(c.width / 2, c.height / 2);
      ctx.rotate((angle * Math.PI) / 180);
      ctx.drawImage(
        img,
        (img.width - w) / 2,
        (img.height - h) / 2,
        w,
        h,
        (-w * scale) / 2,
        (-h * scale) / 2,
        w * scale,
        h * scale,
      );
      let blob = await new Promise<Blob | null>((r) =>
        c.toBlob(r, "image/webp", quality),
      );
      if (blob?.type !== "image/webp")
        blob = await new Promise<Blob | null>((r) =>
          c.toBlob(r, "image/jpeg", quality),
        );
      if (!blob) throw Error();
      return new Uint8Array(await blob.arrayBuffer());
    }
    return [await resize(width), await resize(480)];
  } finally {
    img.close();
  }
}
export async function decode(b: Bytes) {
  const type = mime(b);
  if (type.startsWith("image")) {
    const pic = await createImageBitmap(new Blob([b], { type }));
    pic.close();
  } else {
    const ctx = new AudioContext();
    try {
      await ctx.decodeAudioData(b.slice().buffer);
    } finally {
      await ctx.close();
    }
  }
}
