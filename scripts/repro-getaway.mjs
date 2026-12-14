// Финишная прямая машины у бункера.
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
  const s = g.sim; s.intro = 0; s.startWave(4);
  setInterval(() => { const p = window.__engine.sim.player; p.hp = p.maxHp; if (window.__store.getState().screen === "levelup") window.__engine.pick(0); }, 100);
});
let ok = false;
await page.waitForTimeout(6000); ok = await page.evaluate(() => { const s = window.__engine.sim; s.arrival = null; s.bridgePhase = 0; if (!s.convoy) s.startConvoy(); return !!s.convoy && !!s.tunnelCar; });
console.log("CONVOY", ok);
await page.evaluate(() => {
  const s = window.__engine.sim; const car = s.tunnelCar;
  car.y = 250 + 300; s.player.x = car.x + 120; s.player.y = car.y;
  for (let i = 0; i < 6; i++) { const e = s.spawnEnemy("brute", false, { x: car.x + (i % 2 ? 20 : -20), y: car.y - 90 - i * 25 }, false, true); if (e) e.car = true; }
  window.__t0 = performance.now();
});
for (let j = 0; j < 20; j++) {
  await page.waitForTimeout(1000);
  const m = await page.evaluate(() => { const s = window.__engine.sim; const cv = s.convoy; return { y: s.tunnelCar ? Math.round(s.tunnelCar.y) : null, wait: cv ? cv.wait : "done", text: s.objectiveText(), enemies: s.enemies.filter((e) => e.alive).length, sec: Math.round((performance.now() - window.__t0) / 1000) }; });
  console.log("HOME", j, JSON.stringify(m));
  if (m.wait === "done") { await shot(1); break; }
  if (j === 3) await shot(0);
}
console.log("ERRORS " + errors.length + "\n" + errors.slice(0, 5).join("\n"));
await browser.close();
