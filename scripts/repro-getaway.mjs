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
console.log("PIG", await page.evaluate(() => { const s = window.__engine.sim; const p = s.player; const g = s.pigeons[0]; const d = s.pigeons.map((q) => Math.round(Math.hypot(q.x - p.x, q.y - p.y))).sort((a, b) => a - b).slice(0, 3); return s.pigeons.length + " near " + d.join(","); }));
// Голубей — рядом с героем, зомби — в шапках.
await page.evaluate(() => { const s = window.__engine.sim; const p = s.player; s.pigeons.slice(0, 4).forEach((g, i) => { g.x = p.x - 120 + i * 30; g.y = p.y + 230 + (i % 2) * 20; g.fly = 0; g.z = 0; }); let i = 0; for (const e of s.enemies) { if (!e.alive || e.boss) continue; e.hat = 1 + (i % 8); e.x = p.x - 150 + (i % 4) * 100; e.y = p.y - 160 - Math.floor(i / 4) * 70; e.hp = 9999; i++; } });
await page.waitForTimeout(300);
await shot(1);
await page.evaluate(() => { const s = window.__engine.sim; const p = s.player; p.y += 130; });
await page.waitForTimeout(500);
await shot(2);
await page.evaluate(() => { const s = window.__engine.sim; const st = s.step.bind(s); s.step = (dt, a) => st(dt * 0.25, a); s.knockT = 1.4; s.catRun(); });
for (let k = 3; k <= 9; k++) { await page.waitForTimeout(700); await shot(k); }
if (errors.length) console.log("ERRORS:\n" + [...new Set(errors)].join("\n"));
await browser.close();
