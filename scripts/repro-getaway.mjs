// Временная проверка: механик за турелью (снимки в лог).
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
await page.evaluate(() => { const g = window.__engine; g.startRun(true); window.__store.getState().setScreen("playing"); g.sim.intro = 0; g.sim.startWave(7); });
const shot = async (n) => { const b = await page.screenshot({ type: "jpeg", quality: 60 }); const s = b.toString("base64"); for (let i = 0; i < s.length; i += 4000) console.log(`SHOT${n}:` + s.slice(i, i + 4000)); };
await page.waitForTimeout(3000);
console.log(await page.evaluate(() => { const s = window.__engine.sim; s.arrival = null; s.convoy = null; s.placeTurret(1); const t = s.turrets.find((q) => q.alive); return JSON.stringify({ t: t && [t.x, t.y], gunner: s.turretGunner(), indoors: s.indoors }); }));
const angs = [-Math.PI / 2, -0.6, 0, 0.3, 0.75, Math.PI / 2, 2.4, Math.PI];
for (let i = 0; i < angs.length; i++) {
  for (let k = 0; k < 14; k++) {
    await page.evaluate(([a, fire]) => { const s = window.__engine.sim; const t = s.turrets.find((q) => q.alive); if (!t) return; t.rise = 1; t.ang = a; if (fire) t.kick = 1; const p = s.player; p.hp = p.maxHp; p.x = t.x + 70; p.y = t.y + 40; for (const e of s.enemies) e.alive = false; }, [angs[i], i % 2 === 0]);
    await page.waitForTimeout(60);
  }
  await shot(i);
}
if (errors.length) console.log("ERRORS:\n" + [...new Set(errors)].join("\n"));
await browser.close();
