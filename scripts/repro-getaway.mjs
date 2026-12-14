// Цветокоррекция: до/после в разных местах и цена в кадрах.
import { chromium } from "playwright";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: "ru-RU" });
const errors = [];
page.on("pageerror", (e) => errors.push(e.stack || e.message));
await page.goto("http://127.0.0.1:8080/");
await page.evaluate(() => { localStorage.setItem("bunker.prologue", "1"); });
await page.reload();
await page.waitForFunction(() => window.__engine && window.__store, null, { timeout: 30000 });
await page.waitForTimeout(2500);
const shot = async (n) => { const b = await page.screenshot({ type: "jpeg", quality: 70 }); const s = b.toString("base64"); for (let i = 0; i < s.length; i += 4000) console.log(`SHOT${n}:` + s.slice(i, i + 4000)); };
await page.evaluate(() => {
  const g = window.__engine; g.startRun(true); window.__store.getState().setScreen("playing");
  setInterval(() => { const p = window.__engine.sim.player; p.hp = p.maxHp; if (window.__store.getState().screen === "levelup") window.__engine.pick(0); }, 100);
  window.__frames = []; let last = performance.now(); const f = (now) => { window.__frames.push(now - last); last = now; requestAnimationFrame(f); }; requestAnimationFrame(f);
});
let n = 0;
for (const [st, w] of [[2, 6000], [7, 7000], [3, 7000]]) {
  await page.evaluate((st) => { const s = window.__engine.sim; s.intro = 0; s.startWave(st); }, st);
  await page.waitForTimeout(w);
  await page.evaluate(() => { window.__engine.sim.frozen = true; });
  await page.waitForTimeout(300);
  const f = await page.evaluate(() => window.__engine.canvas.style.filter);
  console.log("FILTER", st, f);
  await shot(n++);
  await page.evaluate(() => { window.__saved = window.__engine.canvas.style.filter; window.__engine.canvas.style.filter = "none"; document.querySelector("[data-light]").style.opacity = "0"; });
  await page.waitForTimeout(200);
  await shot(n++);
  await page.evaluate(() => { window.__engine.canvas.style.filter = window.__saved; document.querySelector("[data-light]").style.opacity = "1"; window.__engine.sim.frozen = false; });
}
console.log("ERRORS " + errors.length + "\n" + errors.slice(0, 5).join("\n"));
await browser.close();
