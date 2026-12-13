// Проверка: кот уводит зомби.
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
const shot = async (n) => { const b = await page.screenshot({ type: "jpeg", quality: 55 }); const s = b.toString("base64"); for (let i = 0; i < s.length; i += 4000) console.log(`SHOT${n}:` + s.slice(i, i + 4000)); };
await page.evaluate(() => {
  const g = window.__engine; g.startRun(true); window.__store.getState().setScreen("playing");
  const s = g.sim; s.intro = 0; s.startWave(2); setInterval(() => { window.__engine.sim.biome = "day"; }, 100);
  setInterval(() => { const p = window.__engine.sim.player; p.hp = p.maxHp; if (window.__store.getState().screen === "levelup") window.__engine.pick(0); }, 300);
});
await page.waitForTimeout(9000);
await page.evaluate(() => { window.__engine.sim.catRun(); });
let n = 1;
for (let j = 0; j < 24; j++) {
  await page.waitForTimeout(400);
  const m = await page.evaluate(() => { const s = window.__engine.sim; const p = s.player; const c = s.cat; const near = s.enemies.filter((e) => e.alive && !e.boss && Math.abs(e.x - p.x) < 450 && Math.abs(e.y - p.y) < 700);
    return { cat: c ? { x: Math.round(c.x - p.x), y: Math.round(c.y - p.y), stop: +c.stop.toFixed(1) } : null, n: near.length, chasing: near.filter((e) => (e.catT ?? 0) > 0).length, toCat: c ? near.filter((e) => (e.vx * (c.x - e.x) + e.vy * (c.y - e.y)) > 0).length : null, avgDistHero: Math.round(near.reduce((a, e) => a + Math.hypot(e.x - p.x, e.y - p.y), 0) / Math.max(1, near.length)) }; });
  console.log("CAT", j, JSON.stringify(m));
  if (j % 4 === 1 && n < 6) await shot(n++);
}
console.log("ERRORS " + errors.length + "\n" + errors.slice(0, 5).join("\n"));
await browser.close();
