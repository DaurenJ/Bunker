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
console.log("STATE", await page.evaluate(() => { const s = window.__engine.sim; return JSON.stringify({ street: s.street, music: s.music, peels: s.peels.length, en: s.enemies.filter((e) => e.alive).length, p: [Math.round(s.player.x), Math.round(s.player.y)] }); }));
await shot(1);
await page.waitForTimeout(3000);
console.log("FALL", await page.evaluate(() => { const s = window.__engine.sim; return s.enemies.filter((e) => e.alive && e.fall > 0).length + " peels " + s.peels.filter((q) => q.alive).length; }));
await shot(2);
// Музыка: герой к машине с магнитолой, зомби рядом.
await page.evaluate(() => { const s = window.__engine.sim; const m = s.music[0]; s.player.x = m.x + 150; s.player.y = m.y + 60; let k = 0; for (const e of s.enemies) { if (!e.alive || e.boss) continue; e.x = m.x + (k % 3 - 1) * 50; e.y = m.y + 40 + Math.floor(k / 3) * 30; if (++k > 5) break; } });
await page.waitForTimeout(700);
console.log("DANCE", await page.evaluate(() => window.__engine.sim.enemies.filter((e) => e.alive && e.dance > 0).length));
await shot(3);
// Сигнализация: ближайшая к герою машина.
await page.evaluate(() => { const s = window.__engine.sim; const c = s.city; let best = null, bd = 1e9; for (const pr of c.props) { if (!["sedan","taxi","hatch","van","suv","pickup","police"].includes(pr.type)) continue; const d = Math.hypot(pr.x - s.player.x, pr.y - s.player.y); if (d < bd && d > 120) { bd = d; best = pr; } } s.carAlarm(best.id); window.__car = [best.x, best.y]; });
await page.waitForTimeout(2500);
console.log("ALARM", await page.evaluate(() => { const s = window.__engine.sim; const a = s.alarms[0]; return JSON.stringify({ a: a && [Math.round(a.x), Math.round(a.y), a.t.toFixed(1)], near: s.enemies.filter((e) => e.alive && a && Math.hypot(e.x - a.x, e.y - a.y) < 80).length }); }));
await shot(4);
if (errors.length) console.log("ERRORS:\n" + [...new Set(errors)].join("\n"));
await browser.close();
