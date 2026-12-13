// Проверка: Рывок, Вожак, Тень — новые приёмы.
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
  setInterval(() => { const s = window.__engine.sim; s.biome = "day"; const p = s.player; if (p.hp < p.maxHp * 0.4) p.hp = p.maxHp; if (window.__store.getState().screen === "levelup") window.__engine.pick(0); }, 100);
  window.__hits = 0; const s = g.sim; const hb = s.hurtBody.bind(s); s.hurtBody = (body, ...a) => { if (body === s.player && body.iframes <= 0) window.__hits++; return hb(body, ...a); };
});
const run = async (tag, setup, probe, n0) => {
  await page.evaluate(setup);
  let shots = n0, last = "";
  for (let j = 0; j < 45; j++) {
    await page.waitForTimeout(300);
    const m = await page.evaluate(probe);
    if (j % 2 === 0) console.log(tag, j, JSON.stringify(m));
    const key = String(m.atk) + (m.weak > 0 ? "w" : "");
    if (key !== last && shots < n0 + 5) { last = key; await shot(shots++); console.log("SHOTTAG", shots - 1, tag, key); }
  }
};
const probe = () => { const s = window.__engine.sim; const p = s.player; const b = s.enemies.find((e) => e.alive && e.boss); if (b) { s.camHold = { x: (b.x + p.x) / 2, y: (b.y + p.y) / 2 }; } return b ? { atk: b.atk, t: +b.atkT.toFixed(2), d: Math.round(Math.hypot(b.x - p.x, b.y - p.y)), weak: +(b.weak || 0).toFixed(1), hide: b.hide, lift: Math.round(b.lift || 0), fallen: s.enemies.filter((z) => z.alive && z.fall > 0).length, rally: s.enemies.filter((z) => z.alive && z.rally > 0).length, hits: window.__hits, hp: Math.round(b.hp) } : { atk: "none", hits: window.__hits }; };
await run("RUSH", () => { const s = window.__engine.sim; s.intro = 0; s.startWave(8); setTimeout(() => { for (const e of s.enemies) if (e.alive) e.alive = false; s.beginStageBoss([]); }, 4000); }, probe, 1);
await page.evaluate(() => { const s = window.__engine.sim; for (const e of s.enemies) e.alive = false; s.bossAlive = false; s.camHold = null; });
await run("ALPHA", () => { const s = window.__engine.sim; s.startWave(2); setTimeout(() => { const p = s.player; const b = s.spawnSideBoss("elite", "Вожак", 0.32); b.x = p.x + 180; b.y = p.y - 60; b.cd = 1; }, 3000); }, probe, 10);
await page.evaluate(() => { const s = window.__engine.sim; s.dropSideBoss(); for (const e of s.enemies) e.alive = false; });
await run("SHADE", () => { const s = window.__engine.sim; const p = s.player; const b = s.spawnSideBoss("howler", "Тень", 0.42); b.x = p.x - 200; b.y = p.y + 120; }, probe, 20);
console.log("ERRORS " + errors.length + "\n" + errors.slice(0, 5).join("\n"));
await browser.close();
