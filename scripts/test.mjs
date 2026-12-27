import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { spawn, execFileSync } from "node:child_process";
import { chromium } from "playwright";
const archive = process.env.CONTENT_DIR;
if (!archive) throw Error("Set CONTENT_DIR to the unpacked content bundle");
const { pages } = JSON.parse(readFileSync(join(archive, "content.json")));
const token = randomUUID();
const port = process.env.TEST_PORT || "3248",
  origin = "http://localhost:" + port;
const storage = mkdtempSync(join(tmpdir(), "imazh-"));
const password = randomUUID();
const seed = () =>
  execFileSync(process.execPath, ["scripts/content-import.mjs", archive], {
    env: { ...process.env, STORAGE_DIR: storage },
  });
seed();
assert.match(seed().toString(), /Added 0 records/);
const proc = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-p", port],
  {
    env: {
      ...process.env,
      STORAGE_DIR: storage,
      INGEST_TOKEN: token,
      SECURE_COOKIES: "0",
      ADMIN_PASSWORD: password,
      SITE_ORIGIN: origin,
    },
    stdio: "inherit",
  },
);
let browser;
try {
  for (let i = 0; i < 50; i++) {
    try {
      if ((await fetch(origin)).ok) break;
    } catch {}
    await new Promise((r) => setTimeout(r, 200));
  }
  for (const p of pages) {
    const r = await fetch(origin + "/" + (p.slug ? p.slug + "/" : ""));
    assert.equal(r.status, 200, p.slug);
    const html = await r.text();
    assert.ok(html.includes("<h1") && html.includes('rel="canonical"'), p.slug);
    for (const path of [...p.images, ...p.videos, ...p.links.map((a) => a[1])])
      if (path.startsWith("/media/"))
        assert.ok(existsSync(storage + path), path);
  }
  console.log("Checked", pages.length, "routes");
  assert.equal((await fetch(origin + "/api/manage/")).status, 401);
  assert.equal(
    (await fetch(origin + "/api/manage/", { method: "POST", body: "{}" }))
      .status,
    403,
  );
  const video = await fetch(origin + "/media/video10.mp4", {
    headers: { range: "bytes=6-15" },
  });
  assert.equal(video.status, 206);
  assert.equal((await video.arrayBuffer()).byteLength, 10);
  const ingest = async (data, key = token) =>
    fetch(origin + "/api/ingest/", {
      method: "POST",
      headers: {
        authorization: "Bearer " + key,
        ...(data instanceof FormData
          ? {}
          : { "Content-Type": "application/json" }),
      },
      body: data instanceof FormData ? data : JSON.stringify(data),
    });
  const article = {
    title: "نمونه خبر ورودی",
    body: "مطلب آزمایشی برای بازبینی",
    category: "news",
    slug: "sample-draft",
  };
  assert.equal((await ingest(article, "bad")).status, 401);
  assert.equal((await ingest({ ...article, action: "publish" })).status, 400);
  const form = new FormData();
  form.append("file", new Blob([readFileSync("public/logo.png")]), "logo.png");
  const uploaded = await (await ingest(form)).json();
  assert.match(uploaded.path, /^\/uploads\//);
  const received = await ingest([{ ...article, images: [uploaded.path] }]);
  assert.equal(received.status, 201);
  assert.deepEqual(await received.json(), { drafts: ["news/sample-draft"] });
  const extra = { ...article, slug: "additional" };
  assert.equal((await ingest([extra, article])).status, 409);
  assert.equal((await ingest(extra)).status, 201);
  assert.equal((await fetch(origin + "/news/sample-draft/")).status, 404);
  assert.ok(
    !(await (await fetch(origin + "/sitemap.xml")).text()).includes(
      "sample-draft",
    ),
  );
  console.log(
    "Verified repeat import, authenticated draft batches, duplicate rollback, image upload and media seeking",
  );
  browser = await chromium.launch({ args: ["--no-sandbox"] });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 960 },
  });
  page.setDefaultTimeout(7000);
  const button = (name) => page.getByRole("button", { name, exact: true });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(origin + "/admin/");
  await page.getByLabel("رمز مدیریت").fill(password);
  await button("ورود").click();
  await page.getByText(article.title, { exact: true }).first().waitFor();
  await button("نوشته تازه").click();
  await page.getByLabel("عنوان", { exact: true }).fill("خبر آزمایشی");
  await page.getByLabel("متن", { exact: true }).fill("متن خبر آزمایشی");
  await page.locator("input[type=file]").setInputFiles("public/logo.png");
  await page.getByText("بارگذاری انجام شد").waitFor();
  await page.getByLabel("توضیح تصویر اصلی").fill("نشان ایماژ");
  await button("پیش‌نمایش").click();
  await page.locator("article img").waitFor();
  await button("ذخیره پیش‌نویس").click();
  await page.getByText("پیش‌نویس ذخیره شد").waitFor();
  const news = origin + "/news/خبر-آزمایشی/";
  assert.equal((await fetch(news)).status, 404);
  await page.getByText("خبر آزمایشی", { exact: true }).click();
  await button("انتشار").click();
  await page.getByText("منتشر شد", { exact: true }).first().waitFor();
  seed();
  const html = await (await fetch(news)).text();
  assert.ok(html.includes("متن خبر آزمایشی"));
  assert.ok((await (await fetch(origin + "/")).text()).includes("خبر آزمایشی"));
  assert.ok(
    (await fetch(origin + html.match(/\/uploads\/[a-f0-9-]+\.webp/)[0])).ok,
  );
  await page.getByText("خبر آزمایشی", { exact: true }).click();
  page.once("dialog", (d) => d.accept());
  await button("لغو انتشار").click();
  await page.getByText("از انتشار خارج شد").waitFor();
  assert.equal((await fetch(news)).status, 404);
  console.log("Verified authenticated editorial workflow");
  await page.setViewportSize({ width: 390, height: 844 });
  for (const id of [0, 8, 9, 10, 11, 13, 22, 26, 30, 31, 53, 58]) {
    await page.goto(
      origin + "/" + (pages[id].slug ? pages[id].slug + "/" : ""),
    );
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      "overflow " + id,
    );
  }
  await button("افزودن به سبد خرید").click();
  await page.getByText("مشاهده سبد خرید", { exact: true }).click();
  await page.getByRole("link", { name: "تسویه حساب", exact: true }).click();
  await page.getByLabel("نام و نام خانوادگی").fill("آزمایش");
  await page.getByLabel("شماره همراه").fill("۰۹۱۲۱۲۳۴۵۶۷");
  await button("ثبت سفارش").click();
  await page.getByText(/درخواست شما با شماره/).waitFor();
  await page.goto(origin + "/admin/");
  await button("درخواست‌ها").click();
  await page.getByLabel("وضعیت").selectOption({ label: "انجام شده" });
  await page.waitForFunction(
    () => document.querySelector("select")?.value === "انجام شده",
  );
  assert.deepEqual(errors, []);
  console.log("Verified mobile layout, cart, order and admin status");
} finally {
  await browser?.close();
  proc.kill();
  rmSync(storage, { recursive: true, force: true });
}
