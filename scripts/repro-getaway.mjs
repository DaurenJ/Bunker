// Укус с выпадом, подбор летит в HUD, вороны.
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
  setInterval(() => { const p = window.__engine.sim.player; p.hp = p.maxHp; p.iframes = 0; if (window.__store.getState().screen === "levelup") window.__engine.pick(0); }, 100);
  const s = g.sim; s.intro = 0; s.startWave(7);
});
await page.waitForTimeout(6000);
// Вороны.
const cr = await page.evaluate(() => { const s = window.__engine.sim; s.crowT = 0; return 1; });
await page.waitForTimeout(500);
const crows = await page.evaluate(() => { const s = window.__engine.sim; const c = s.crows.find((q) => q.alive); if (c) { s.player.x = c.x + 260; s.player.y = c.y + 60; } return { n: s.crows.length, c: c ? [Math.round(c.x), Math.round(c.y)] : null }; });
console.log("CROWS", JSON.stringify(crows));
await page.waitForTimeout(700);
await shot(0);
await page.evaluate(() => { const s = window.__engine.sim; const c = s.crows.find((q) => q.alive); if (c) { s.player.x = c.x + 120; s.player.y = c.y + 40; } });
await page.waitForTimeout(500);
await shot(1);
console.log("CROWFLY", JSON.stringify(await page.evaluate(() => window.__engine.sim.crows.map((c) => +c.fly.toFixed(1)))));
// Подбор: опыт и сердце.
await page.evaluate(() => { const s = window.__engine.sim; for (const e of s.enemies) e.alive = false; const p = s.player; for (let i = 0; i < 6; i++) s.addFlyer(0, p.x + (i - 3) * 30, p.y + 60); s.addFlyer(1, p.x + 40, p.y - 20); s.addFlyer(2, p.x - 40, p.y); });
await page.waitForTimeout(180);
await shot(2);
await page.waitForTimeout(250);
await shot(3);
// Укус.
await page.evaluate(() => { const s = window.__engine.sim; const p = s.player; for (let i = 0; i < 3; i++) { const e = s.spawnEnemy("wisp", false, { x: p.x + 30 + i * 8, y: p.y + 10 }, false, true); if (e) e.rise = 0; } });
for (let k = 0; k < 4; k++) { await page.waitForTimeout(90); await shot(10 + k, { x: 106, y: 300, width: 200, height: 220 }); }
console.log("ERRORS " + errors.length + "\n" + errors.slice(0, 5).join("\n"));
await browser.close();
