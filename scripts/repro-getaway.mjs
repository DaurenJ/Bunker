import { chromium } from "playwright";
const browser = await chromium.launch();
let n = 0;
for (const [w, h] of [[412, 915], [360, 640]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: "ru-RU" });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("http://127.0.0.1:8080/");
  await page.evaluate(() => { localStorage.setItem("bunker.prologue", "1"); });
  await page.reload();
  await page.waitForFunction(() => window.__engine && window.__store, null, { timeout: 30000 });
  await page.waitForTimeout(3000);
  await page.getByRole("button", { name: /Опции/i }).first().tap();
  await page.waitForTimeout(800);
  await page.getByRole("button", { name: /Как играть/i }).first().tap();
  await page.waitForTimeout(1500);
  const info = await page.evaluate(() => { const el = [...document.querySelectorAll("*")].find((e) => e.scrollHeight > e.clientHeight + 20 && getComputedStyle(e).overflowY !== "visible"); return { screen: window.__store.getState().screen, scroll: el ? [el.className.slice(0, 80), el.scrollHeight, el.clientHeight] : null }; });
  console.log("INFO", w, h, JSON.stringify(info));
  console.log("SHOT" + (++n) + ":" + (await page.screenshot({ type: "jpeg", quality: 55 })).toString("base64"));
  await page.evaluate(() => { for (const e of document.querySelectorAll("*")) if (e.scrollHeight > e.clientHeight + 20) e.scrollTop = 1e5; });
  await page.waitForTimeout(500);
  console.log("SHOT" + (++n) + ":" + (await page.screenshot({ type: "jpeg", quality: 55 })).toString("base64"));
  console.log("ERRORS", JSON.stringify(errors));
  await page.close();
}
await browser.close();
