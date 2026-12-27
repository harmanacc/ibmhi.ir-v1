import { chromium } from "playwright";
import sharp from "sharp";
const b = await chromium.launch({
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
const p = await b.newPage({ viewport: { width: 1440, height: 980 } });
p.on("pageerror", console.error);
p.on("console", (m) => {
  if (m.type() === "error") console.log(m.text().slice(0, 500));
});
await p.goto("http://localhost:3141/", { timeout: 60000 });
await p.waitForTimeout(2000);
await p.screenshot({ path: "/tmp/desk.png" });
await sharp("/tmp/desk.png").resize(1000).png().toFile("/tmp/sm.png");
await p.setViewportSize({ width: 390, height: 844 });
await p.screenshot({ path: "/tmp/mobile.png" });
await b.close();
