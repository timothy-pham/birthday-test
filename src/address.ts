import type { Data } from "./schema";

const referenceFields = new Set([
  "id",
  "image",
  "thumb",
  "voice",
  "birth",
  "since",
  "date",
  "color",
  "recipient",
  "sender",
  "settings",
]);

export function address(data: Data) {
  const sender = data.settings.senderPronoun || data.birthday.sender;
  const recipient = data.settings.recipientPronoun || data.birthday.recipient;
  return {
    sender,
    recipient,
    Sender: sender.charAt(0).toLocaleUpperCase("vi") + sender.slice(1),
    Recipient: recipient.charAt(0).toLocaleUpperCase("vi") + recipient.slice(1),
  };
}

export function addressText(value: string, words: ReturnType<typeof address>) {
  return value.replace(/\{\{(xưng|Xưng|gọi|Gọi)\}\}/gu, (_, token: string) => {
    const role = token.toLowerCase();
    if (role === "xưng") return role === token ? words.sender : words.Sender;
    return role === token ? words.recipient : words.Recipient;
  });
}

export function resolveAddress(data: Data): Data {
  const words = address(data);
  const { settings, ...content } = data;
  const resolved = JSON.parse(
    JSON.stringify(content, (key, value: unknown) =>
      typeof value === "string" && !referenceFields.has(key)
        ? addressText(value, words)
        : value,
    ),
  );
  return { ...resolved, settings };
}
