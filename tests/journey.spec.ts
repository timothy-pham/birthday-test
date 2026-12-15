import { test, expect, type Page } from "@playwright/test";
import { pack, random } from "../src/vault";
import { validate } from "../src/schema";
import sample from "../tools/sample.json" with { type: "json" };
import sharp from "sharp";
const click = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true }).click();
async function enter(page: Page, pw: string) {
  await page.getByPlaceholder("Mật khẩu bí mật").fill(pw);
  await page.keyboard.press("Enter");
}
test("hành trình và khóa", async ({ page, browserName }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 90));
  });
  const d = validate(sample),
    id = random(),
    pw = random();
  d.bonus.certificate = "Chúc mừng";
  d.memories[0].image = id;
  d.birthday.recipient = "OLU_PRIVATE_CANARY" + "Duyên".repeat(20);
  const files = await pack(
    d,
    {
      [id]: new Uint8Array(
        await sharp({
          create: { width: 50, height: 60, channels: 3, background: "pink" },
        })
          .webp()
          .toBuffer(),
      ),
    },
    pw,
  );
  let requests = 0;
  await page.route("**/encrypted/*", (r) => {
    requests++;
    return r.fulfill({
      body: Buffer.from(files[r.request().url().split("/").pop()!]),
    });
  });
  await page.goto("./");
  for (const width of [320, 375, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  }
  await page.setViewportSize({
    width: browserName === "firefox" ? 1024 : 375,
    height: 800,
  });
  expect(requests).toBe(0);
  await enter(page, random());
  await expect(page.getByRole("alert")).toBeVisible();
  const start = Date.now();
  await enter(page, pw);
  await page.getByText("Suỵt…").waitFor();
  console.log(browserName, "ms", Date.now() - start);
  await click(page, "Mở phong thư");
  await click(page, "Đến bữa tiệc");
  await expect(page.getByLabel("Tạm dừng nhạc")).toBeVisible();
  await expect
    .poll(() =>
      page.locator("audio").evaluate((a: HTMLAudioElement) => a.paused),
    )
    .toBe(false);
  await page.getByLabel("Âm lượng").fill("0.2");
  await page.getByLabel("Thổi nến").tap();
  await click(page, "Xem kỷ niệm");
  await click(page, "Tạm dừng nhạc");
  for (const mode of ["Dòng thời gian", "Thước phim", "Ảnh lấy liền"])
    await click(page, mode);
  await page.getByRole("button", { name: "Lật mặt sau" }).first().click();
  await expect(page.locator(".turned .reverse")).toContainText(
    d.memories[0].description,
  );
  await click(page, "Xem mặt trước");
  await page.locator(".print").first().click();
  await expect(page.locator("dialog img")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("dialog[open] h2")).toHaveText(d.memories[1].title);
  await page.keyboard.press("Escape");
  await click(page, "Đọc thư tình");
  await click(page, "Mở thư");
  await click(page, "Đọc lại");
  await click(page, "Mở thư");
  await click(page, "Chơi một chút");
  await click(page, "Ai đáng yêu nhất?");
  await click(page, "Chị");
  await click(page, "Chơi lại");
  await click(page, "Em");
  await click(page, "Đố vui");
  await click(page, "Chị");
  await click(page, "Câu tiếp");
  await click(page, "Một cái");
  await click(page, "Đừng bấm");
  for (const x of d.games.buttons) await click(page, x.text);
  await click(page, "Hứng tim");
  await page.locator(".catch").tap();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByText(d.games.award, { exact: false })).toBeVisible({
    timeout: 20000,
  });
  const download = page.waitForEvent("download");
  await click(page, "Tải chứng nhận PNG");
  expect((await download).suggestedFilename()).toMatch(/png$/);
  await click(page, "Đến điều ước cuối");
  await click(page, "Ngôi sao 1");
  await page.getByLabel("Điều ước của chị").fill("A_WISH_ONLY_IN_RAM");

  await click(page, "Ước một điều");
  await expect(page.getByText(d.birthday.final)).toBeVisible();
  expect(
    await page.evaluate(
      () => JSON.stringify(localStorage) + JSON.stringify(sessionStorage),
    ),
  ).not.toContain("A_WISH_ONLY_IN_RAM");
  expect(page.url()).not.toContain("A_WISH_ONLY_IN_RAM");
  await click(page, "Xem lại chuyện đôi mình");
  await expect(
    page.getByRole("dialog", { name: "Mình đọc lại từ đầu nhé?" }),
  ).toBeVisible();
  await click(page, "Ở lại đây");
  await click(page, "Nhãn thỏ");
  await expect(page.getByRole("status")).toHaveText(d.secrets.joke);
  for (let i = 0; i < 3; i++) await click(page, "Trái tim");
  await expect(page.getByRole("status")).toHaveText(d.secrets.heart);
  for (const k of [
    "ArrowUp",
    "ArrowUp",
    "ArrowDown",
    "ArrowDown",
    "ArrowLeft",
    "ArrowRight",
    "ArrowLeft",
    "ArrowRight",
    "b",
    "a",
  ])
    await page.keyboard.press(k);
  await expect(page.getByRole("status")).toHaveText(d.secrets.code);
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain(
    "OLU_PRIVATE",
  );
  // Let the last artwork and fonts finish loading before replacing the document.
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(Array.from(document.images, (image) => image.decode()));
  });
  await page.reload();
  await enter(page, pw);
  await expect(page.getByText("Một điều ước cuối")).toBeVisible();
  await click(page, "Ước một điều");
  await click(page, "Xem lại chuyện đôi mình");
  await click(page, "Xem từ đầu");
  await expect(page.getByText("Suỵt…")).toBeVisible();
  await click(page, "Khóa lại");
  await expect(page.getByLabel("Mật khẩu", { exact: true })).toHaveValue("");
  expect(errors).toEqual([]);
});
test("soạn, xem trước, nhập và xuất", async ({ page }) => {
  await page.goto("http://127.0.0.1:5200/studio.html");
  await page.getByLabel("Người nhận").fill("Mây");
  await click(page, "Kỷ niệm");
  await page.getByLabel("Thả hoặc chọn nhiều ảnh").setInputFiles({
    name: "x.png",
    mimeType: "image/png",
    buffer: await sharp({
      create: { width: 120, height: 90, channels: 3, background: "pink" },
    })
      .png()
      .toBuffer(),
  });
  await page.getByText("4. Tiêu đề mẫu").click();
  await expect(page.locator("details[open] img")).toBeVisible();
  await click(page, "Xoay 90°");
  await click(page, "Cắt vuông giữa ảnh");
  await page.getByLabel("Mật khẩu mở").fill(random());
  const pending = page.waitForEvent("download");
  await click(page, "Lưu nháp mã hóa");
  const file = await (await pending).path();
  await click(page, "Sinh nhật");
  await page.getByLabel("Người nhận").fill("Mưa");
  await page.getByLabel("Nhập JSON").setInputFiles({
    name: "bad.json",
    mimeType: "application/json",
    buffer: Buffer.from("{}"),
  });
  await expect(page.getByLabel("Người nhận")).toHaveValue("Mưa");
  page.on("dialog", (d) => d.accept());
  await page.getByLabel("Nhập JSON").setInputFiles(file);
  await expect(page.getByLabel("Người nhận")).toHaveValue("Mây");
  await click(page, "Xem trước");
  await click(page, "Mở phong thư");
  await expect(page.getByText("Gửi Mây,")).toBeVisible();
});
test("quà thêm, ảnh lỗi, bản đồ và tiến trình", async ({ page }) => {
  const d = validate(sample),
    pw = random(),
    id = random();
  d.memories = [{ ...d.memories[0], image: id }];
  d.birthday.since = "2024-02-29";
  d.bonus = {
    room: true,
    clock: true,
    collect: true,
    certificate: "Chúc mừng",
    letters: [{ id: "x", title: "vui", image: "", text: "Lời thư" }],
    coupons: [{ id: "y", title: "Quà", text: "Một cái ôm", color: "Tím" }],
    reasons: [{ id: "z", text: "Dịu dàng" }],
  };
  const files = await pack(
    d,
    {
      [id]: new Uint8Array(
        await sharp({
          create: { width: 50, height: 60, channels: 3, background: "pink" },
        })
          .webp()
          .toBuffer(),
      ),
    },
    pw,
  );
  await page.route("**/encrypted/*", (r) => {
    const name = r.request().url().split("/").pop()!;
    return name === "book.bin" || name === "v1.json"
      ? r.fulfill({ body: Buffer.from(files[name]) })
      : r.abort();
  });
  await page.goto("./");
  await enter(page, pw);
  await click(page, "Bản đồ hành trình");
  await expect(page.locator("nav button:disabled")).toHaveCount(6);
  await click(page, "Bản đồ hành trình");
  await click(page, "Tiếp theo");
  await click(page, "Tiếp theo");
  await expect(page.getByText("Không tải được ảnh")).toBeVisible();
  await click(page, "Tiếp theo");
  await click(page, "Tiếp theo");
  await click(page, "Tiếp theo");
  await click(page, "Ước một điều");
  await click(page, "Phòng quà");
  await expect(page.getByText(/Mình đã bên nhau/)).toBeVisible();
  await page.getByText("Mở khi vui").click();
  await page.getByText("Lời thư").waitFor();
  await scratchAll(page);
  const file = page.waitForEvent("download");
  await click(page, "Dùng phiếu");
  const download = await file;
  const meta = await sharp(await download.path()).metadata();
  expect(meta.format).toBe("png");
  expect(meta.width).toBe(1500);
  await expect(page.getByText(/Đã dùng trong phiên/)).toBeVisible();
  await click(page, "Bản đồ hành trình");
  await page.locator("nav button").first().click();
  await expect(page.getByText("Suỵt…")).toBeVisible();
});
test("bản mẫu tách biệt, màn hình hẹp và thao tác chạm", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  let hits = 0;
  page.on("request", (r) => {
    if (r.url().includes("/encrypted/")) hits++;
  });
  await page.goto("http://127.0.0.1:5200/");
  await enter(page, random());
  await page.getByText("Suỵt…").waitFor();
  for (let i = 0; i < 7; i++) await page.getByLabel("Trái tim").tap();
  await expect(page.getByRole("status")).toHaveText(sample.secrets.code);
  for (let i = 1; i <= 6; i++) {
    expect(await page.evaluate(() => document.body.scrollWidth)).toBe(320);
    if (i === 3) {
      const seen = new Set<string>();
      for (const mode of ["Ảnh lấy liền", "Dòng thời gian", "Thước phim"]) {
        await click(page, mode);
        for (const id of await page
          .locator(".album .scene")
          .evaluateAll((nodes) =>
            nodes.map((n) => n.getAttribute("data-scene")!),
          ))
          seen.add(id);
      }
      expect(seen.size).toBe(9);
      await page.locator(".print").first().tap();
      await expect(page.locator(".swipe-caption")).toContainText("1/3");
      await expect(page.locator("dialog .scene")).toHaveAttribute(
        "data-scene",
        "6",
      );
      await expect(page.locator("dialog .scratch")).toHaveCount(0);
      await page.getByText("Đọc bí mật của tấm ảnh").tap();
      await expect(page.locator("dialog details p")).toBeVisible();
      await page.keyboard.press("ArrowRight");
      await expect(page.locator("dialog .scene")).toHaveAttribute(
        "data-scene",
        "7",
      );
      await click(page, "Đóng ảnh");
    }
    if (i < 6) await page.getByLabel("Tiếp theo").tap();
  }
  expect(hits).toBe(0);
});
test("từ chối micrô vẫn có thể chọn tệp", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "mediaDevices", {
      value: { getUserMedia: () => Promise.reject(new Error()) },
    }),
  );
  await page.goto("http://127.0.0.1:5200/studio.html");
  await click(page, "Thư tình");
  await click(page, "Ghi âm trên máy");
  await expect(page.getByText(/Không dùng được micrô/)).toBeVisible();
  await expect(
    page
      .getByLabel("Lời nhắn thoại", { exact: true })
      .filter({ visible: true })
      .last(),
  ).toBeVisible();
});
test("ghi và phát lời nhắn trong thư bằng âm thanh mô phỏng", async ({
  page,
  browserName,
}) => {
  test.skip(
    browserName !== "chromium",
    "Dùng nguồn âm thanh mô phỏng của Chromium",
  );
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      const ctx = new AudioContext(),
        osc = ctx.createOscillator(),
        dest = ctx.createMediaStreamDestination();
      osc.connect(dest);
      osc.start();
      return dest.stream;
    };
  });
  await page.goto("http://127.0.0.1:5200/studio.html");
  await click(page, "Thư tình");
  await click(page, "Ghi âm trên máy");
  await page.getByText("Dừng ghi").waitFor();
  await page.waitForTimeout(1100);
  await click(page, "Dừng ghi");
  await expect(page.getByText("Đã ghi xong.")).toBeVisible();
  await expect
    .poll(() =>
      page
        .locator("audio")
        .first()
        .evaluate((a) => (a as HTMLAudioElement).duration),
    )
    .toBeGreaterThan(0.4);
  await click(page, "Xem trước");
  for (let i = 0; i < 3; i++) await click(page, "Tiếp theo");
  await click(page, "Mở thư");
  await page.locator(".letter .voice button").click();
  await expect
    .poll(() =>
      page
        .locator(".letter audio")
        .evaluate((a) => (a as HTMLAudioElement).currentTime),
    )
    .toBeGreaterThan(0);
});

async function scratchAll(page: Page) {
  const cover = page.locator(".scratch canvas");
  await cover.scrollIntoViewIfNeeded();
  const r = (await cover.boundingBox())!;
  await expect(page.getByText("Mở không cần cào")).toHaveCount(0);
  await expect(page.locator(".scratch small")).toHaveCount(0);
  await page.mouse.move(r.x + 2, r.y + r.height * 0.5);
  await page.mouse.down();
  await page.mouse.move(r.x + r.width * 0.25, r.y + r.height * 0.5, {
    steps: 6,
  });
  await page.mouse.up();
  await expect(cover).toBeVisible();
  for (const fraction of [0.5, 0.15]) {
    await page.mouse.move(r.x + 2, r.y + r.height * fraction);
    await page.mouse.down();
    await page.mouse.move(r.x + r.width - 2, r.y + r.height * fraction, {
      steps: 12,
    });
    await page.mouse.up();
  }
  await expect(cover).toHaveCount(0);
}
