import { z } from "zod";
const required = z.string().trim().min(1).max(20000),
  str = z.string().max(20000),
  id = z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/);
const date = z.union([z.literal(""), z.iso.date()]);
const item = z.object({ id }),
  note = item.extend({ text: required }),
  notes = z.array(note);
export const greetingLimit = 1000;
export const addressLimit = 60;
export const schema = z
  .strictObject({
    version: z.literal(1),
    birthday: z.object({
      recipient: required,
      sender: required,
      birth: date,
      since: date,
      invitation: required,
      greeting: required,
      wish: required,
      final: required,
      stars: notes,
    }),
    memories: z.array(
      item.extend({
        image: str,
        thumb: str,
        place: str.default(""),
        voice: str.default(""),
        date,
        title: required,
        caption: str,
        description: str,
        secret: str,
      }),
    ),
    letter: z.object({ body: required, signature: required, voice: str }),
    games: z.object({
      choices: notes,
      cute: required,
      threshold: z.number().int().min(0),
      low: required,
      high: required,
      quiz: z.array(
        item.extend({ question: required, answers: notes, result: required }),
      ),
      buttons: notes,
      surprise: required,
      award: required,
    }),
    secrets: z.object({
      heart: required,
      joke: required,
      code: required,
      compliments: notes,
    }),
    settings: z.object({
      timezone: required.refine((v) => {
        try {
          new Intl.DateTimeFormat("vi", { timeZone: v });
          return true;
        } catch {
          return false;
        }
      }),
      theme: z.enum(["Hồng", "Tím"]),
      music: str,
      senderPronoun: z.string().trim().max(addressLimit).default(""),
      recipientPronoun: z.string().trim().max(addressLimit).default(""),
      motion: z.boolean(),
      sky: z
        .object({
          label: required,
          stars: z
            .array(z.tuple([z.number(), z.number(), z.number()]))
            .max(5000),
          lines: z
            .array(z.tuple([z.number(), z.number(), z.number(), z.number()]))
            .max(1500),
        })
        .optional(),
    }),
    bonus: z.object({
      room: z.boolean(),
      clock: z.boolean(),
      collect: z.boolean(),
      certificate: str,
      reasons: notes,
      letters: z.array(note.extend({ title: required, image: str })),
      coupons: z.array(
        note.extend({ title: required, color: z.enum(["Hồng", "Tím"]) }),
      ),
    }),
  })
  .superRefine((v, c) => {
    const ids = new Set<string>();
    JSON.stringify(v, (k, x) => {
      if (k === "id") {
        if (ids.has(x)) c.addIssue({ code: "custom", message: "Mã bị trùng" });
        ids.add(x);
      }
      return x;
    });
  });
export type Data = z.infer<typeof schema>;
export function refs(d: Data) {
  return [
    ...new Set(
      [
        ...d.memories.flatMap((m) => [m.image, m.thumb, m.voice]),
        d.settings.music,
        d.letter.voice,
        ...d.bonus.letters.map((x) => x.image),
      ].filter(Boolean),
    ),
  ];
}
export const validate = (v: unknown) => {
  const r = schema.safeParse(v);
  if (!r.success)
    throw Error("Kiểm tra trường bắt buộc, mã trùng, múi giờ và ngày tháng.");
  return r.data;
};
