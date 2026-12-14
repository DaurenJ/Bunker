// Осмотр: серии кадров боя в разных местах (герой ходит, стреляет, кувырок, урон, смерти зомби, подбор).
import { chromium } from "playwright";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true, locale: "ru-RU" });
const errors = [];
page.on("pageerror", (e) => errors.push(e.stack || e.message));
await page.goto("http://127.0.0.1:8080/");
await page.evaluate(() => { localStorage.setItem("bunker.prologue", "1"); });
await page.reload();
await page.waitForFunction(() => window.__engine && window.__store, null, { timeout: 30000 });
await page.waitForTimeout(2500);
const shot = async (n) => { const b = await page.screenshot({ type: "jpeg", quality: 55, scale: "css" }); const s = b.toString("base64"); for (let i = 0; i < s.length; i += 4000) console.log(`SHOT${n}:` + s.slice(i, i + 4000)); };
await page.evaluate(() => {
  const g = window.__engine; g.startRun(true); window.__store.getState().setScreen("playing");
  setInterval(() => { const s = window.__engine.sim; const p = s.player; if (p.hp < p.maxHp * 0.5) p.hp = p.maxHp; if (window.__store.getState().screen === "levelup") window.__engine.pick(Math.floor(Math.random() * 3));
    const inp = window.__engine.input; const t = performance.now() / 1000; inp.touching = true; inp.touchX = Math.cos(t * 0.9); inp.touchY = Math.sin(t * 1.3) * 0.8; if (Math.random() < 0.01) inp.dodgeQueued = true; }, 50);
});
const places = [[1, 10], [2, 14], [3, 12], [4, 10], [6, 12], [8, 14], [10, 14]];
let n = 0;
for (const [st, wait] of places) {
  await page.evaluate((st) => { const s = window.__engine.sim; s.intro = 0; s.startWave(st); }, st);
  await page.waitForTimeout(wait * 1000);
  for (let k = 0; k < 4; k++) { await shot(n++); await page.waitForTimeout(700); }
  console.log("PLACE", st, n);
}
console.log("ERRORS " + errors.length + "\n" + errors.slice(0, 5).join("\n"));
await browser.close();
