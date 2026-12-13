// Проверка: Сгусток из тех самых зомби.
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
  const s = g.sim; s.intro = 0; s.startWave(11); setInterval(() => { window.__engine.sim.biome = "day"; }, 100);
  window.__kill = true;
  setInterval(() => { const s = window.__engine.sim; const p = s.player; p.hp = p.maxHp; if (window.__store.getState().screen === "levelup") window.__engine.pick(0);
    if (!window.__kill) return;
    for (const e of s.enemies) if (e.alive && !e.boss && Math.abs(e.x - p.x) < 480 && Math.abs(e.y - p.y) < 820) s.hurtEnemy(e, 99999, e.x, e.y, [], false); }, 300);
});
for (let k = 0; k < 70; k++) {
  await page.waitForTimeout(1000);
  const st = await page.evaluate(() => { const s = window.__engine.sim; const rs = s.remains.filter((r) => r.alive); const b = s.enemies.find((e) => e.alive && e.kind === "blob"); return { phase: s.phase, rem: rs.length, withBodies: rs.filter((r) => r.bodies.length).length, maxBodies: Math.max(0, ...rs.map((r) => r.bodies.length)), kinds: [...new Set(rs.flatMap((r) => r.bodies.map((x) => x.look || (x.army ? "army" : x.kind))))].slice(0, 8), blob: b ? { hp: Math.round(b.hp), max: Math.round(b.maxHp), r: Math.round(b.r), hide: b.hide } : null, bodies: s.blobBodies.length }; });
  if (k % 5 === 0 || st.blob) console.log("ST", k, JSON.stringify(st));
  if (k === 2) { await page.evaluate(() => { const s = window.__engine.sim; const r = s.remains.filter((q) => q.alive && q.bodies.length).sort((a, b) => b.bodies.length - a.bodies.length)[0]; if (r) { s.player.x = r.x + 20; s.player.y = r.y + 150; } }); await page.waitForTimeout(400); await shot(1); }
  if (st.blob && st.blob.hide < 1) {
    await page.evaluate(() => { window.__kill = false; });
    let shotN = 2, last = -1;
    for (let j = 0; j < 30; j++) {
      await page.waitForTimeout(800);
      const m = await page.evaluate(() => { const s = window.__engine.sim; const b = s.enemies.find((e) => e.alive && e.kind === "blob"); if (b) { s.player.x = b.x + 30; s.player.y = b.y + 150; s.camHold = { x: b.x, y: b.y - 20 }; } return { mode: s.blobMood.mode, t: +s.blobMood.t.toFixed(1), bodies: s.blobBodies.length, out: s.enemies.filter((e) => e.alive && e.fromBlob).length, hp: b ? Math.round(b.hp) : null }; });
      console.log("MOOD", j, JSON.stringify(m));
      if (m.mode !== last || j === 6) { last = m.mode; await shot(shotN++); }
    }
    break;
  }
}
console.log("ERRORS " + errors.length + "\n" + errors.slice(0, 5).join("\n"));
await browser.close();
