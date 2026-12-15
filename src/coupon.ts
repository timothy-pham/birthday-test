import type { Data } from "./schema";
import bunny from "./assets/bunny.webp";
import sheet from "./assets/sheet.webp";

async function artwork(url: string) {
  const img = new Image();
  img.src = url;
  await img.decode();
  return img;
}
export async function downloadCoupon(
  b: Data["birthday"],
  gift: Data["bonus"]["coupons"][number],
  recipient: string,
) {
  const [rabbit, stickers] = await Promise.all([
    artwork(bunny),
    artwork(sheet),
    ...[
      "Nunito Variable",
      "Playfair Display Variable",
      "Dancing Script Variable",
    ].map((font) =>
      document.fonts.load(
        'bold 48px "' + font + '"',
        gift.title + gift.text + b.recipient + b.sender,
      ),
    ),
  ]);
  const c = document.createElement("canvas"),
    g = c.getContext("2d")!;
  const pink = gift.color === "Hồng",
    accent = pink ? "#a03250" : "#703f82",
    edge = pink ? "#df8993" : "#bc93ca";
  const body = '600 46px "Nunito Variable", sans-serif',
    title = 'bold 76px "Playfair Display Variable", serif',
    script = 'bold 60px "Dancing Script Variable", cursive';
  function wrap(text: string, font: string) {
    g.font = font;
    const lines: string[] = [];
    for (const part of text.split("\n")) {
      let line = "";
      for (const word of part.split(/\s+/)) {
        if (g.measureText(line + " " + word).width > 1240 && line) {
          lines.push(line);
          line = "";
        }
        if (line) line += " ";
        for (const ch of word) {
          if (g.measureText(line + ch).width > 1240) {
            lines.push(line);
            line = "";
          }
          line += ch;
        }
      }
      lines.push(line);
    }
    return lines;
  }
  const heading = wrap(gift.title, title),
    message = wrap(gift.text, body);
  const height = 875 + heading.length * 103 + message.length * 68;
  if (height > 9000) throw Error();
  c.width = 1500;
  c.height = height;
  g.fillStyle = pink ? "#f8ced2" : "#ecdcf6";
  g.fillRect(0, 0, 1500, height);
  g.fillStyle = "#fff9ed";
  g.beginPath();
  g.roundRect(32, 32, 1436, height - 64, 50);
  g.fill();
  g.strokeStyle = edge;
  g.lineWidth = 4;
  g.setLineDash([13, 12]);
  g.beginPath();
  g.roundRect(57, 57, 1386, height - 114, 37);
  g.stroke();
  function stamp(i: number, x: number, y: number, w: number) {
    const sw = stickers.width / 4,
      sh = stickers.height / 4;
    g.drawImage(
      stickers,
      (i % 4) * sw,
      Math.floor(i / 4) * sh,
      sw,
      sh,
      x,
      y,
      w,
      w,
    );
  }
  stamp(13, 85, 78, 240);
  stamp(8, 1175, 87, 230);
  const ratio = rabbit.width / rabbit.height;
  g.drawImage(rabbit, 750 - 152 * ratio, 67, 304 * ratio, 304);
  g.textAlign = "center";
  g.fillStyle = accent;
  g.font = script;
  g.fillText("Tặng " + b.recipient, 750, 441, 1230);
  let y = 555;
  g.font = title;
  for (const line of heading) {
    g.fillText(line, 750, y, 1240);
    y += 103;
  }
  g.fillStyle = "#583949";
  g.font = body;
  for (const line of message) {
    g.fillText(line, 750, y, 1240);
    y += 68;
  }
  g.beginPath();
  g.moveTo(90, y + 20);
  g.lineTo(1410, y + 20);
  g.stroke();
  stamp(7, 685, y - 45, 130);
  g.font = script;
  g.fillStyle = accent;
  g.fillText("Thương " + recipient + ", " + b.sender, 750, y + 164, 1200);
  g.font = 'bold 26px "Nunito Variable"';
  g.fillText("O U R   L I T T L E   U N I V E R S E", 750, y + 229);
  const link = document.createElement("a");
  link.download = "phieu-qua-tang.png";
  link.href = c.toDataURL("image/png");
  if (link.href === "data:,") throw Error();
  document.body.append(link);
  link.click();
  link.remove();
}
