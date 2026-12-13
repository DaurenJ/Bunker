// Профиль: кадры на уровнях 8, 9, 10 при замедленном в 4 раза процессоре; самые тяжёлые функции на 9-м.
import { chromium } from "playwright";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.6, isMobile: true, hasTouch: true, locale: "ru-RU" });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.goto("http://127.0.0.1:8080/");
await page.evaluate(() => { localStorage.setItem("bunker.prologue", "1"); });
await page.reload();
await page.waitForFunction(() => window.__engine && window.__store, null, { timeout: 30000 });
await page.waitForTimeout(2500);
const cdp = await page.context().newCDPSession(page);
await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
const shot = async (n) => { const b = await page.screenshot({ type: "jpeg", quality: 45 }); const s = b.toString("base64"); for (let i = 0; i < s.length; i += 4000) console.log(`SHOT${n}:` + s.slice(i, i + 4000)); };
await page.evaluate(() => { const g = window.__engine; g.startRun(true); window.__store.getState().setScreen("playing"); setInterval(() => { const p = g.sim.player; p.hp = p.maxHp; }, 200); });
const measure = async () => page.evaluate(() => new Promise((res) => { const ts = []; let last = performance.now(); const f = (t) => { ts.push(t - last); last = t; if (ts.length < 240) requestAnimationFrame(f); else { ts.sort((a, b) => a - b); res({ avg: +(ts.reduce((a, b) => a + b, 0) / ts.length).toFixed(1), p90: +ts[Math.floor(ts.length * 0.9)].toFixed(1), max: +ts[ts.length - 1].toFixed(1) }); } }; requestAnimationFrame(f); }));
// 9: Матка в волне, без боссовой схватки.
await page.evaluate(() => { const s = window.__engine.sim; s.intro = 0; s.startWave(9); });
let seen = null;
for (let i = 0; i < 30 && !seen; i++) { await page.waitForTimeout(1000); seen = await page.evaluate(() => { const s = window.__engine.sim; const q = s.enemies.find((e) => e.alive && e.kind === "core"); return q ? { boss: q.boss, hp: q.hp, r: q.r, sp: q.speed, done: s.queenDone, spawned: s.waveSpawned, budget: s.waveBudget } : null; }); }
console.log("QUEEN", JSON.stringify(seen));
await shot(91);
await page.evaluate(() => { window.__kill = setInterval(() => { const s = window.__engine.sim; for (const e of s.enemies) if (e.alive) s.hurtEnemy(e, 99999, e.x, e.y, [], false); }, 200); });
let st = null;
for (let i = 0; i < 40; i++) { await page.waitForTimeout(1000); st = await page.evaluate(() => { const s = window.__engine.sim; return { stage: s.stageN, phase: s.phase, boss: s.bossAlive }; }); if (st.stage === 10) break; }
console.log("AFTER9", JSON.stringify(st));
await page.evaluate(() => clearInterval(window.__kill));
// 10: ночь — скорость кадров.
await page.waitForTimeout(8000);
const info = await page.evaluate(() => { const s = window.__engine.sim; return { stage: s.stageN, en: s.enemies.filter((e) => e.alive).length, biome: s.biome, dprScale: window.__engine.dprScale }; });
console.log("FRAME10", JSON.stringify(await measure()), JSON.stringify(info));
await page.evaluate(() => { window.__engine.sim.biome = "day"; });
await page.waitForTimeout(4000);
console.log("FRAME10_NODARK", JSON.stringify(await measure()));
await page.evaluate(() => { window.__engine.sim.biome = "night"; });
await page.waitForTimeout(4000);
console.log("FRAME10_DARK", JSON.stringify(await measure()));
await shot(10);
// Вертолёт: прилёт, посадка, взлёт, улёт.
await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
await page.evaluate(() => { const s = window.__engine.sim; for (const e of s.enemies) e.alive = false; s.enemyCap = 0; s.phase = "clear"; s.beginHeli(); });
for (let k = 0; k < 16; k++) { await page.waitForTimeout(650); console.log("HELI", k, await page.evaluate(() => { const h = window.__engine.sim.heli; return h ? JSON.stringify({ st: h.stage, x: Math.round(h.x), y: Math.round(h.y), alt: +h.alt.toFixed(2), pitch: +h.pitch.toFixed(2), face: +h.face.toFixed(2) }) : "none"; })); await shot(100 + k); }
console.log("ERRORS", errors.length, errors.slice(0, 3).join(" | "));
await browser.close();
