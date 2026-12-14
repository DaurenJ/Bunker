// Отставшие зомби: стрелки и перенос застрявших.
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
const shot = async (n) => { const b = await page.screenshot({ type: "jpeg", quality: 60 }); const s = b.toString("base64"); for (let i = 0; i < s.length; i += 4000) console.log(`SHOT${n}:` + s.slice(i, i + 4000)); };
await page.evaluate(() => {
  const g = window.__engine; g.startRun(true); window.__store.getState().setScreen("playing");
  const s = g.sim; s.intro = 0; s.startWave(7);
  setInterval(() => { const p = window.__engine.sim.player; p.hp = p.maxHp; if (window.__store.getState().screen === "levelup") window.__engine.pick(0); }, 100);
});
await page.waitForTimeout(6000);
await page.evaluate(() => {
  const s = window.__engine.sim; const p = s.player;
  for (const e of s.enemies) e.alive = false;
  s.waveSpawned = s.waveBudget;
  window.__stuck = [];
  for (const [dx, dy] of [[380, -500], [-420, 600], [300, 40]]) { const e = s.spawnEnemy("wisp", false, { x: p.x + dx, y: p.y + dy }, false, true); if (e) { e.speed = 0; window.__stuck.push(e); } }
  p.iframes = 999;
});
for (let j = 0; j < 12; j++) {
  await page.waitForTimeout(1000);
  const m = await page.evaluate(() => { const s = window.__engine.sim; const p = s.player; return { lastFew: s.lastFew, z: window.__stuck.map((e) => e.alive ? [Math.round(e.x - p.x), Math.round(e.y - p.y), +(e.idleT || 0).toFixed(1)] : "dead") }; });
  console.log("STR", j, JSON.stringify(m));
  if (j === 2 || j === 8) await shot(j);
}
console.log("ERRORS " + errors.length + "\n" + errors.slice(0, 5).join("\n"));
await browser.close();
