// Проверка: замах Вожака и падение героя на банане.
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
  const s = g.sim; s.intro = 0; s.startWave(2); setInterval(() => { window.__engine.sim.biome = "day"; }, 100);
  setInterval(() => { if (window.__store.getState().screen === "levelup") window.__engine.pick(0); }, 300);
});
await page.waitForTimeout(3000);
// Падение на банане: держим нужный момент падения и снимаем кадр.
await page.evaluate(() => { const s = window.__engine.sim; for (const e of s.enemies) e.alive = false; window.__slip = 1.6; s.heroSlipDir = 1; setInterval(() => { if (window.__slip != null) window.__engine.sim.heroSlip = window.__slip; }, 8); });
const marks = [1.58, 1.5, 1.42, 1.34, 1.28, 1.22, 1.15, 0.9, 0.36, 0.26, 0.17, 0.08];
for (let i = 0; i < marks.length; i++) {
  await page.evaluate((v) => { window.__slip = v; }, marks[i]);
  await page.waitForTimeout(160);
  await shot(100 + i, { x: 90, y: 250, width: 220, height: 220 });
}
await page.evaluate(() => { window.__slip = null; window.__engine.sim.heroSlip = 0; });
await page.waitForTimeout(1500);
// Вожак рядом, герой стоит.
await page.evaluate(() => {
  const s = window.__engine.sim; const p = s.player;
  for (const e of s.enemies) e.alive = false;
  window.__log = [];
  const b = s.spawnSideBoss("elite", "Вожак", 0.32); b.x = p.x + 160; b.y = p.y - 40;
  const hb = s.hurtBody.bind(s); s.hurtBody = (body, dmg, ev, fx, fy) => { if (body === p && p.iframes <= 0) window.__log.push({ t: +performance.now().toFixed(0), dmg, from: fx != null ? Math.round(Math.hypot(fx - b.x, fy - b.y)) : null }); return hb(body, dmg, ev, fx, fy); };
  setInterval(() => { p.hp = p.maxHp; }, 2500);
});
let shotN = 1;
for (let j = 0; j < 40; j++) {
  await page.waitForTimeout(250);
  const m = await page.evaluate(() => { const s = window.__engine.sim; const p = s.player; const b = s.sideBoss; return { d: b ? Math.round(Math.hypot(b.x - p.x, b.y - p.y)) : null, swing: b ? +(b.swing || 0).toFixed(2) : null, thrown: s.enemies.some((e) => e.alive && e.thrown), held: s.enemies.some((e) => e.alive && e.held > 0), hp: Math.round(p.hp), hits: window.__log.length }; });
  console.log("BOSS", j, JSON.stringify(m));
  if ((m.swing > 0.1 || m.thrown) && shotN < 6) await shot(shotN++);
}
console.log("HITS", JSON.stringify(await page.evaluate(() => window.__log)));
console.log("ERRORS " + errors.length + "\n" + errors.slice(0, 5).join("\n"));
await browser.close();
