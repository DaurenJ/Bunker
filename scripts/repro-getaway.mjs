// Временная проверка сюжета (снимки в лог).
import { chromium } from "playwright";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: "ru-RU" });
const errors = [];
page.on("pageerror", (e) => errors.push("pageerror: " + (e.stack || e.message)));
page.on("console", (m) => { if (m.type() === "error") errors.push("console: " + m.text()); });
await page.goto("http://127.0.0.1:8080/");
await page.evaluate(() => { localStorage.setItem("bunker.prologue", "1"); });
await page.reload();
await page.waitForFunction(() => window.__engine && window.__store, null, { timeout: 30000 });
await page.waitForTimeout(2500);
const shot = async (n) => { const b = await page.screenshot({ type: "jpeg", quality: 55 }); const s = b.toString("base64"); for (let i = 0; i < s.length; i += 4000) console.log(`SHOT${n}:` + s.slice(i, i + 4000)); };
const ev = (f, a) => page.evaluate(f, a);
const hold = async (fn, a, ms = 1200) => { for (let k = 0; k < ms / 100; k++) { await ev(fn, a); await page.waitForTimeout(100); } };
const pin = ([x, y]) => { const s = window.__engine.sim; const p = s.player; p.x = x; p.y = y; p.hp = p.maxHp; for (const e of s.enemies) if (!e.boss) e.alive = false; };
await ev(() => { const g = window.__engine; g.startRun(true); window.__store.getState().setScreen("playing"); g.sim.intro = 0; g.sim.startWave(6); });
await page.waitForTimeout(2500);
console.log("S6", await ev(() => JSON.stringify({ indoors: window.__engine.sim.indoors, line: window.__engine.sim.line && window.__engine.sim.line.id })));
let n = 0;
for (const q of [[360, -220], [330, 280], [0, 500], [-380, 300]]) { await hold(pin, q, 1500); await shot(n++); }
// 7: укрепления, реплика, находка
await ev(() => { const s = window.__engine.sim; s.arrival = null; s.startWave(7); s.arrival = null; });
await page.waitForTimeout(1500);
await ev(() => { const s = window.__engine.sim; s.arrival = null; s.convoy = null; s.placeTurret(1); s.storyClock = 33.5; });
await hold(pin, [60, 120], 2500); await shot(n++);
console.log("S7", await ev(() => JSON.stringify({ finds: window.__engine.sim.finds.length, line: window.__engine.sim.line && window.__engine.sim.line.id, q: window.__engine.sim.lineQ.map((l) => l.id) })));
await ev(() => { const s = window.__engine.sim; const f = s.finds[0]; if (f) { s.player.x = f.x; s.player.y = f.y; } });
await page.waitForTimeout(1200); await shot(n++);
// 8: перегрев
await ev(() => { const s = window.__engine.sim; s.startWave(8); s.arrival = null; s.convoy = null; s.placeTurret(1); s.lineQ = []; s.line = null; s.storyClock = 44.5; });
await hold(pin, [60, 60], 2500); await shot(n++);
console.log("S8", await ev(() => JSON.stringify({ jam: window.__engine.sim.gunJam, line: window.__engine.sim.line && window.__engine.sim.line.id })));
// 11: турель разбита, Вера с ключом
await ev(() => { const s = window.__engine.sim; s.startWave(11); s.arrival = null; s.convoy = null; s.placeTurret(1); s.lineQ = []; s.line = null; s.turretBreakT = 0.3; });
await hold(pin, [90, 80], 1500);
await ev(() => { const s = window.__engine.sim; const v = s.vera; s.spawnEnemy(s.pickKind(5), false, { x: v.x + 40, y: v.y }); });
for (let k = 0; k < 10; k++) { await ev(() => { const s = window.__engine.sim; const p = s.player; p.x = 90; p.y = 80; p.hp = p.maxHp; }); await page.waitForTimeout(80); }
await shot(n++);
console.log("S11", await ev(() => JSON.stringify({ down: window.__engine.sim.turretDown, vera: window.__engine.sim.vera, line: window.__engine.sim.line && window.__engine.sim.line.id })));
// финал
for (const ft of [2.5, 7.6]) { await ev((x) => { window.__engine.sim.finaleT = x; }, ft); await page.waitForTimeout(500); await shot(n++); }
if (errors.length) console.log("ERRORS:\n" + [...new Set(errors)].join("\n"));
await browser.close();
