// Временная проверка: бункер-стена, кинотеатр.
import { chromium } from "playwright";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: "ru-RU" });
const errors = [];
page.on("pageerror", (e) => errors.push("pageerror: " + (e.stack || e.message)));
await page.goto("http://127.0.0.1:8080/");
await page.evaluate(() => { localStorage.setItem("bunker.prologue", "1"); });
await page.reload();
await page.waitForFunction(() => window.__engine && window.__store, null, { timeout: 30000 });
await page.waitForTimeout(2500);
const shot = async (n) => { const b = await page.screenshot({ type: "jpeg", quality: 55 }); const s = b.toString("base64"); for (let i = 0; i < s.length; i += 4000) console.log(`SHOT${n}:` + s.slice(i, i + 4000)); };
await page.evaluate(() => { const g = window.__engine; g.startRun(true); window.__store.getState().setScreen("playing"); g.sim.intro = 0; g.sim.startWave(7); g.sim.arrival = null; g.sim.convoy = null; });
await page.waitForTimeout(2500);
// герой в центр бункера — куда вытолкнет
await page.evaluate(() => { const s = window.__engine.sim; for (const e of s.enemies) e.alive = false; s.player.x = 0; s.player.y = -30; });
await page.waitForTimeout(800);
console.log("COVERS", await page.evaluate(() => JSON.stringify(window.__engine.sim.covers.filter((c) => c.alive && Math.abs(c.x) < 260 && c.y > -300 && c.y < 120).map((c) => [Math.round(c.x), Math.round(c.y), c.r, c.prop, !!c.wall, !!c.tree]))));
console.log("PUSH", await page.evaluate(() => { const s = window.__engine.sim; return JSON.stringify({ x: Math.round(s.player.x), y: Math.round(s.player.y), walls: s.covers.filter((c) => c.prop === -20).length }); }));
// зомби с севера идут к герою, стоящему южнее бункера
await page.evaluate(() => { const s = window.__engine.sim; const p = s.player; p.x = 0; p.y = 110; window.__ids = []; for (let i = 0; i < 5; i++) { const e = s.spawnEnemy("wisp", false, { x: -60 + i * 30, y: -200 }); if (e) window.__ids.push(e.gid); } window.__hold = setInterval(() => { p.hp = p.maxHp; p.x = 0; p.y = 110; }, 30); });
for (let k = 0; k < 4; k++) {
  await page.waitForTimeout(1500);
  console.log("ZOMBIES", await page.evaluate(() => JSON.stringify(window.__engine.sim.enemies.filter((e) => e.alive && window.__ids.includes(e.gid)).map((e) => ({ x: Math.round(e.x), y: Math.round(e.y), vx: Math.round(e.vx||0), vy: Math.round(e.vy||0), sp: Math.round(e.speed), seq: e.seq, gag: e.gag, st: e.stuckT && +e.stuckT.toFixed(2), sl: e.slip && +e.slip.toFixed(2), hide: e.hide, atk: e.atk, cd: +e.cd.toFixed(1) })))));
}
await shot(0);
await page.evaluate(() => { clearInterval(window.__hold); const s = window.__engine.sim; for (const e of s.enemies) e.alive = false; window.__hold = setInterval(() => { const p = s.player; p.hp = p.maxHp; p.x = -680; p.y = -100; }, 30); });
await page.waitForTimeout(1500); await shot(1);
if (errors.length) console.log("ERRORS:\n" + [...new Set(errors)].join("\n"));
await browser.close();
