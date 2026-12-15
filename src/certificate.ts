import type { Data } from "./schema";
export async function certificate(d: Data) {
  const c = document.createElement("canvas"),
    ctx = c.getContext("2d")!;
  await document.fonts.ready;
  ctx.font = 'bold 48px "Nunito Variable"';
  const lines: string[] = [];
  for (const part of [d.birthday.recipient, d.bonus.certificate]
    .join("\n")
    .split("\n")) {
    let line = "";
    for (const ch of part) {
      if (ctx.measureText(line + ch).width > 1230) {
        lines.push(line);
        line = "";
      }
      line += ch;
    }
    lines.push(line);
  }
  if (lines.length > 100) throw Error();
  c.width = 1500;
  c.height = Math.max(900, 480 + lines.length * 76);
  ctx.fillStyle = "#fff5ed";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = "#e091a2";
  ctx.lineWidth = 7;
  ctx.strokeRect(38, 38, c.width - 76, c.height - 76);
  ctx.textAlign = "center";
  ctx.fillStyle = "#a93960";
  ctx.font = 'bold 85px "Playfair Display Variable"';
  ctx.fillText("♡  Giấy chứng nhận  ♡", 750, 200);
  ctx.font = 'bold 48px "Nunito Variable"';
  ctx.fillStyle = "#613e50";
  lines.forEach((x, i) => ctx.fillText(x, 750, 340 + i * 76));
  ctx.font = 'bold 52px "Dancing Script Variable"';
  ctx.fillText("Our Little Universe", 750, c.height - 120);
  const a = document.createElement("a");
  a.download = "chung-nhan.png";
  a.href = c.toDataURL();
  a.click();
}
