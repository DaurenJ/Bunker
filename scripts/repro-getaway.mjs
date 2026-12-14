// Батарейка бластера: анимация замены в бою и в затишье.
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
const shot = async (n, clip) => { const b = await page.screenshot({ type: "jpeg", quality: 60, clip }); const s = b.toString("base64"); for (let i = 0; i < s.length; i += 4000) console.log(`SHOT${n}:` + s.slice(i, i + 4000)); };
await page.evaluate(() => {
  const g = window.__engine; g.startRun(true); window.__store.getState().setScreen("playing");
  setInterval(() => { const p = window.__engine.sim.player; p.hp = p.maxHp; if (window.__store.getState().screen === "levelup") window.__engine.pick(0); }, 100);
  const s = g.sim; s.intro = 0; s.startWave(7);
});
await page.waitForTimeout(5000);
const log = [];
for (let j = 0; j < 30; j++) {
  await page.waitForTimeout(500);
  const m = await page.evaluate(() => { const s = window.__engine.sim; return { batt: s.batt, swap: +s.swapT.toFixed(2), guns: s.weapons.map((w) => w.id).join(",") }; });
  log.push(`${m.batt}/${m.swap}`);
}
console.log("BATT", log.join(" "));
// Кадры замены крупно.
await page.evaluate(() => { const s = window.__engine.sim; for (const e of s.enemies) e.alive = false; s.batt = 1; window.__sw = setInterval(() => {}, 1000); });
await page.waitForTimeout(400);
await page.evaluate(() => { const s = window.__engine.sim; s.swapT = 0; s.batt = 0; s.startSwap([], true); window.__f = setInterval(() => { const ss = window.__engine.sim; if (window.__hold != null) ss.swapT = window.__hold; }, 5); });
for (let k = 0; k < 6; k++) { await page.evaluate((k) => { window.__hold = 0.9 - (k + 0.5) * 0.15; }, k); await page.waitForTimeout(120); await shot(k, { x: 136, y: 330, width: 140, height: 170 }); }
console.log("ERRORS " + errors.length + "\n" + errors.slice(0, 5).join("\n"));
await browser.close();
