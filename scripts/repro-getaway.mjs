// Проверка: аптечки только там, куда можно дойти; герой скользит на своём банане.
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
const shot = async (n) => { const b = await page.screenshot({ type: "jpeg", quality: 50 }); const s = b.toString("base64"); for (let i = 0; i < s.length; i += 4000) console.log(`SHOT${n}:` + s.slice(i, i + 4000)); };
await page.evaluate(() => { const g = window.__engine; g.startRun(true); window.__store.getState().setScreen("playing"); setInterval(() => { const p = g.sim.player; p.hp = p.maxHp; }, 200); });
for (const n of [1, 3, 6, 7, 9]) {
  await page.evaluate((n) => { const s = window.__engine.sim; s.intro = 0; s.startWave(n); }, n);
  await page.waitForTimeout(2500);
  const r = await page.evaluate(() => {
    const s = window.__engine.sim; const p = s.player; let bad = 0, worst = 0; const pts = [];
    for (let i = 0; i < 40; i++) {
      for (const g of s.gems) g.alive = false;
      s.spawnHeart();
      const h = s.gems.find((g) => g.alive && g.heart); if (!h) continue;
      let inside = 0;
      for (const c of s.covers) if (c.alive && c.solid !== false) { const d = Math.hypot(h.x - c.x, h.y - c.y); if (d < c.r - 2) { inside = Math.max(inside, c.r - d); } }
      // граница — как у героя
      let out = 0;
      if (s.indoors) { const c = s.clampBox(h.x, h.y, 16); out = Math.hypot(c.x - h.x, c.y - h.y); } else { const lim = s.edgeR(h.x, h.y) - 16; out = Math.max(0, Math.hypot(h.x, h.y) - lim); }
      if (inside > 0 || out > 1) bad++;
      worst = Math.max(worst, inside, out);
      pts.push([Math.round(h.x), Math.round(h.y)]);
    }
    return { loc: s.street ? "city" : s.tunnel ? "tunnel" : s.indoors ? "bunker" : "field", bad, worst: Math.round(worst), sample: pts.slice(0, 4) };
  });
  console.log("HEART", n, JSON.stringify(r));
}
// Банан под ногами бегущего героя.
await page.evaluate(() => { const s = window.__engine.sim; s.intro = 0; s.startWave(7); });
await page.waitForTimeout(2500);
await page.evaluate(() => { const s = window.__engine.sim; for (const e of s.enemies) e.alive = false; s.enemyCap = 0; s.peelT = 999; const p = s.player; s.peels.push({ x: p.x + 70, y: p.y, sx: 0, sy: 0, tx: 0, ty: 0, t: 2, fly: 1, spin: 0.3, alive: true }); });
await page.keyboard.down("KeyD");
for (let k = 0; k < 8; k++) { await page.waitForTimeout(250); console.log("SLIP", k, await page.evaluate(() => { const s = window.__engine.sim; return s.heroSlip.toFixed(2) + " x " + Math.round(s.player.x); })); if (k === 3 || k === 5) await shot(k); }
await page.keyboard.up("KeyD");
console.log("ERRORS " + errors.length + "\n" + errors.slice(0, 5).join("\n"));
await browser.close();
