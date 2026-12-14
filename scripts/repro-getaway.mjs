// Падение на банане по кадрам.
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
const shot = async (n, clip) => { const b = await page.screenshot({ type: "jpeg", quality: 65, clip, scale: "css" }); const s = b.toString("base64"); for (let i = 0; i < s.length; i += 4000) console.log(`SHOT${n}:` + s.slice(i, i + 4000)); };
await page.evaluate(() => {
  const g = window.__engine; g.startRun(true); window.__store.getState().setScreen("playing");
  setInterval(() => { const p = window.__engine.sim.player; p.hp = p.maxHp; if (window.__store.getState().screen === "levelup") window.__engine.pick(0); }, 100);
  const s = g.sim; s.intro = 0; s.startWave(7);
});
await page.waitForTimeout(5000);
await page.evaluate(() => { const s = window.__engine.sim; for (const e of s.enemies) e.alive = false; s.heroSlipDir = 1; setInterval(() => { if (window.__hold != null) window.__engine.sim.heroSlip = window.__hold; }, 4); });
const pos = await page.evaluate(() => { const e = window.__engine; const p = e.sim.player; return [Math.round(206 + (p.x - e.cam.x) * e.cam.zoom), Math.round(457 + (p.y - e.cam.y) * e.cam.zoom)]; });
console.log("POS", pos);
for (const [i, el] of [0.05, 0.22, 0.35, 0.8, 1.2, 1.45].entries()) {
  await page.evaluate((v) => { window.__hold = 1.6 - v; }, el);
  await page.waitForTimeout(150);
  await shot(i, { x: Math.max(0, pos[0] - 80), y: Math.max(0, pos[1] - 120), width: 160, height: 160 });
}
await page.evaluate(() => { window.__hold = -1; window.__hold = null; window.__engine.sim.heroSlip = 0; window.__engine.sim.heroSlipDir = -1; });
await page.evaluate(() => { window.__hold = 1.6 - 0.8; });
await page.waitForTimeout(150);
await shot(6, { x: Math.max(0, pos[0] - 80), y: Math.max(0, pos[1] - 120), width: 160, height: 160 });
console.log("ERRORS " + errors.length + "\n" + errors.slice(0, 5).join("\n"));
await browser.close();
