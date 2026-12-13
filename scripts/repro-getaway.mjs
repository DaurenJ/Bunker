// Пули сквозь бульдозер: герой за бульдозером, плевуны с другой стороны.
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
  const s = g.sim; s.intro = 0; s.startWave(3);
  setInterval(() => { const p = window.__engine.sim.player; p.hp = p.maxHp; if (window.__store.getState().screen === "levelup") window.__engine.pick(0); }, 100);
});
await page.waitForTimeout(8000);
for (const [hx, hy] of [[0, -70], [0, -95], [-150, -60], [150, -60]]) {
await page.evaluate(([hx, hy]) => { window.__hx = hx; window.__hy = hy; }, [hx, hy]);
const res = await page.evaluate(async () => {
  const s = window.__engine.sim; const p = s.player; const d = s.dozer;
  const dz = s.covers.filter((c) => c.alive && c.prop === -4).map((c) => [Math.round(c.x), Math.round(c.y), c.r]);
  for (const e of s.enemies) e.alive = false;
  const HX = -78 + (window.__hx || 0), HY = d.y + (window.__hy || -100); s.player.x = HX; s.player.y = HY;
  const freeze = setInterval(() => { p.x = HX; p.y = HY; p.vx = p.vy = 0; for (const e of s.enemies) if (e.alive && !e.fromTest) e.alive = false; }, 16);
  const shooters = [];
  for (const [x, y] of [[-260, 230], [-78, 230], [100, 230], [120, -60], [-260, -60]]) { const e = s.spawnEnemy("spitter", false, { x, y: d.y + y }, false, true); if (e) { e.fromTest = true; e.speed = 0; e.cd = 0; shooters.push(e); } }
  const seen = new Map(); let passed = 0, blocked = 0;
  const watch = setInterval(() => { for (const b of s.bullets) { if (!b.alive || b.friend) continue; const k = b.nid; const r = seen.get(k) || { minY: 1e9, x: b.x }; r.minY = Math.min(r.minY, b.y); r.x = b.x; seen.set(k, r); } for (const e of shooters) { e.x = e.x; } }, 8);
  let hits = 0; const hb = s.hurtBody.bind(s); s.hurtBody = (body, ...a) => { if (body === p && true) hits++; return hb(body, ...a); };
  await new Promise((r) => setTimeout(r, 6000));
  clearInterval(watch); clearInterval(freeze);
  for (const [, r] of seen) { if (r.minY < HY + 20) passed++; else blocked++; }
  for (const e of shooters) e.alive = false;
  s.hurtBody = hb;
  return { dozerY: Math.round(d.y), moving: d.moving, dz, shooters: shooters.length, bullets: seen.size, passed, blocked, hits, samples: [...seen.values()].filter((r) => r.minY < HY + 20).slice(0, 6).map((r) => [Math.round(r.x), Math.round(r.minY)]) };
});
console.log("RES", hx, hy, JSON.stringify(res));
await shot(100 + hx);
}
console.log("ERRORS " + errors.length + "\n" + errors.slice(0, 5).join("\n"));
await browser.close();
