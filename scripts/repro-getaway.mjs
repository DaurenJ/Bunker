// Временная проверка: пробка в туннеле, бульдозер.
import { chromium } from "playwright";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: "ru-RU" });
const errors = [];
page.on("pageerror", (e) => errors.push("pageerror: " + (e.stack || e.message)));
await page.goto("http://127.0.0.1:8080/");
await page.evaluate(() => { localStorage.setItem("bunker.prologue", "1"); });
await page.reload();
await page.waitForFunction(() => window.__engine && window.__store, null, { timeout: 30000 });
await page.waitForTimeout(2500);
const shot = async (n) => { const b = await page.screenshot({ type: "jpeg", quality: 55 }); const s = b.toString("base64"); for (let i = 0; i < s.length; i += 4000) console.log(`SHOT${n}:` + s.slice(i, i + 4000)); };
await page.evaluate(() => { const g = window.__engine; g.startRun(true); window.__store.getState().setScreen("playing"); g.sim.intro = 0; g.sim.startWave(3); });
await page.waitForTimeout(1500);
await page.evaluate(() => { const s = window.__engine.sim; s.arrival = null; s.heroHidden = false; s.tunnelCar = { x: 0, y: -188, ang: -Math.PI / 2 }; s.tunnelFuel = 3; s.tunnelFix = 0; for (const e of s.enemies) e.alive = false; s.enemyCap = 0; const p = s.player; window.__hold = setInterval(() => { p.hp = p.maxHp; p.x = 40; p.y = -150; for (const e of s.enemies) e.alive = false; }, 50); });
await page.waitForTimeout(800);
await shot(0);
await page.evaluate(() => { const s = window.__engine.sim; s.tunnelHold = 1; s.tunnelFuel = 4; s.tunnelFix = 0; s.dozer.moving = true; });
const t0 = Date.now();
for (let k = 1; k <= 16; k++) {
  await page.waitForTimeout(400);
  console.log("T", k, Date.now() - t0, await page.evaluate(() => { const s = window.__engine.sim; return JSON.stringify({ d: Math.round(s.dozer.y), open: s.dozer.open, jam: s.jam.map((c) => [Math.round(c.x), Math.round(c.y), Math.round(c.z), +c.t.toFixed(2)]) }); }));
  if (k >= 2) await shot(k);
}
await page.waitForTimeout(1500);
console.log("END", await page.evaluate(() => { const s = window.__engine.sim; return JSON.stringify({ open: s.dozer.open, fuel: s.tunnelFuel, car: s.tunnelCar, fade: s.fade }); }));
await shot(20);
if (errors.length) console.log("ERRORS:\n" + [...new Set(errors)].join("\n"));
await browser.close();
