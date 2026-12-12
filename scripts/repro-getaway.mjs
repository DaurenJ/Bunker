// Временная проверка: пробка в туннеле, бульдозер.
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
await page.evaluate(() => { const g = window.__engine; g.startRun(true); window.__store.getState().setScreen("playing"); g.sim.intro = 0; g.sim.startWave(1); });
await page.waitForTimeout(2500);
await page.evaluate(() => { const s = window.__engine.sim; s.arrival = null; s.heroHidden = false; window.__hold = setInterval(() => { s.player.hp = s.player.maxHp; }, 50); });
await page.waitForTimeout(4000);
await page.evaluate(() => { const s = window.__engine.sim; const p = s.player; let i = 0; for (const e of s.enemies) { if (!e.alive || e.boss) continue; e.x = p.x - 120 + (i % 4) * 80; e.y = p.y - 110 + Math.floor(i / 4) * 200; e.hp = 9999; i++; } const st = s.step.bind(s); s.step = (dt, a) => st(dt * 0.3, a); s.sneezeIn = 0; });
for (let k = 1; k <= 14; k++) { await page.waitForTimeout(450); console.log("S", k, await page.evaluate(() => { const s = window.__engine.sim; const p = s.player; return s.sneezeT.toFixed(2) + " " + s.sneezePost.toFixed(2) + " d " + s.enemies.filter((e) => e.alive).map((e) => Math.round(Math.hypot(e.x - p.x, e.y - p.y))).slice(0, 5).join(","); })); await shot(k); }
if (errors.length) console.log("ERRORS:\n" + [...new Set(errors)].join("\n"));
await browser.close();
