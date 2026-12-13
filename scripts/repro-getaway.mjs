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
await page.evaluate(() => { const s = window.__engine.sim; s.intro = 0; s.startWave(7); });
await page.waitForTimeout(4000);
// Вертолёт: прилёт, посадка, взлёт, улёт.
await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
await page.evaluate(() => { const s = window.__engine.sim; for (const e of s.enemies) e.alive = false; s.enemyCap = 0; s.phase = "clear"; s.beginHeli(); });
for (let k = 0; k < 18; k++) { await page.waitForTimeout(450); console.log("HELI", k, await page.evaluate(() => { const h = window.__engine.sim.heli; const g = window.__engine; const c = g.cam; const W = innerWidth, H = innerHeight; const scr = h ? [Math.round(W / 2 + (h.x - c.x) * c.zoom), Math.round(H / 2 + (h.y - h.alt * 120 - c.y) * c.zoom), +c.zoom.toFixed(3)] : null; return h ? JSON.stringify({ scr, st: h.stage, x: Math.round(h.x), y: Math.round(h.y), alt: +h.alt.toFixed(2), pitch: +h.pitch.toFixed(2), face: +h.face.toFixed(2), vx: Math.round(h.vx), vy: Math.round(h.vy) }) : "none"; })); await shot(100 + k); }
console.log("ERRORS", errors.length, errors.slice(0, 3).join(" | "));
await browser.close();
