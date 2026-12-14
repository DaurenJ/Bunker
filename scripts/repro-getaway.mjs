import { chromium } from "playwright";
const browser = await chromium.launch();
for (const locale of ["ru-RU", "en-US"]) {
  const page = await browser.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.stack || e.message));
  page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") errors.push("console: " + m.text()); });
  await page.goto("http://127.0.0.1:8080/");
  await page.evaluate(() => { localStorage.setItem("bunker.prologue", "1"); });
  await page.reload();
  await page.waitForFunction(() => window.__engine && window.__store, null, { timeout: 30000 });
  await page.waitForTimeout(3000);
  const btns = await page.$$eval("button", (bs) => bs.map((b) => b.innerText.replace(/\s+/g, " ").trim()).filter(Boolean));
  console.log(locale, "BUTTONS", JSON.stringify(btns));
  const name = locale === "ru-RU" ? /Опции/i : /Options/i;
  const b = page.getByRole("button", { name }).first();
  console.log("FOUND", await b.count());
  try { await b.tap({ timeout: 5000 }); } catch (e) { console.log("TAP FAIL", String(e).slice(0, 300)); try { await b.click({ timeout: 3000 }); } catch (e2) { console.log("CLICK FAIL", String(e2).slice(0, 300)); } }
  await page.waitForTimeout(1200);
  console.log("SCREEN", await page.evaluate(() => window.__store.getState().screen));
  const shot = await page.screenshot({ type: "jpeg", quality: 55 });
  console.log("SHOT" + (locale === "ru-RU" ? 1 : 2) + ":" + shot.toString("base64"));
  console.log("ERRORS", JSON.stringify(errors.slice(0, 10)));
  await page.close();
}
await browser.close();
