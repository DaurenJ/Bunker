// Новые звуки: какие события их вызывают (считаем вызовы).
import { chromium } from "playwright";
const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
const page = await browser.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: "ru-RU" });
const errors = [];
page.on("pageerror", (e) => errors.push(e.stack || e.message));
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
await page.goto("http://127.0.0.1:8080/");
await page.evaluate(() => { localStorage.setItem("bunker.prologue", "1"); });
await page.reload();
await page.waitForFunction(() => window.__engine && window.__store, null, { timeout: 30000 });
await page.waitForTimeout(2000);
await page.mouse.click(200, 400);
await page.evaluate(() => {
  const g = window.__engine; const a = g.audio; window.__calls = {};
  for (const k of ["meow", "giggle", "pant", "dirt", "whoosh", "heal", "victory", "flap", "door", "engineStart"]) { const f = a[k].bind(a); a[k] = (...x) => { window.__calls[k] = (window.__calls[k] || 0) + 1; return f(...x); }; }
  g.startRun(true); window.__store.getState().setScreen("playing");
  setInterval(() => { const p = window.__engine.sim.player; if (p.hp < p.maxHp * 0.5) p.hp = p.maxHp; if (window.__store.getState().screen === "levelup") window.__engine.pick(0); }, 100);
});
const run = (f) => page.evaluate(f);
await run(() => { const s = window.__engine.sim; s.intro = 0; s.startWave(2); });
await page.waitForTimeout(4000);
await run(() => { const s = window.__engine.sim; s.catRun(); const p = s.player; const b = s.spawnSideBoss("elite", "Вожак", 0.2); b.x = p.x + 200; b.y = p.y; b.cd = 0; s.player.hp = s.player.maxHp * 0.3; });
await page.waitForTimeout(6000);
await run(() => { const s = window.__engine.sim; const p = s.player; for (let i = 0; i < 3; i++) s.spawnEnemy("wisp", false, { x: p.x + 60 * i, y: p.y + 120 }, false, true); const b = s.sideBoss; if (b) b.hp = 1; });
await page.waitForTimeout(3000);
await run(() => { const s = window.__engine.sim; s.parkFix = 1; s.startGetaway(); });
await page.waitForTimeout(6000);
await run(() => { const s = window.__engine.sim; s.startWave(3); setTimeout(() => { const p = s.player; const b = s.spawnSideBoss("howler", "Тень", 0.42); b.x = p.x; b.y = p.y + 200; b.atkT = 0; }, 3000); });
await page.waitForTimeout(12000);
await run(() => { const s = window.__engine.sim; s.dropSideBoss(); s.startWave(8); setTimeout(() => { for (const e of s.enemies) if (e.alive) e.alive = false; s.beginStageBoss([]); }, 3000); });
await page.waitForTimeout(16000);
console.log("CALLS", JSON.stringify(await run(() => window.__calls)));
console.log("ERRORS " + errors.length + "\n" + errors.slice(0, 5).join("\n"));
await browser.close();
