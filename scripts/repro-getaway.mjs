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
await page.evaluate(() => { const s = window.__engine.sim; s.arrival = null; s.heroHidden = false; s.enemyCap = 0; for (const e of s.enemies) e.alive = false; window.__hold = setInterval(() => { s.player.hp = s.player.maxHp; for (const e of s.enemies) e.alive = false; }, 50); });
await page.waitForTimeout(500);
await shot(0);
console.log("IDLE0", await page.evaluate(() => window.__engine.sim.idleT.toFixed(2)));
for (let k = 1; k <= 8; k++) { await page.waitForTimeout(1100); console.log("K", k, await page.evaluate(() => window.__engine.sim.idleT.toFixed(2))); await shot(k); }
await page.evaluate(() => { const s = window.__engine.sim; const st = s.step.bind(s); s.step = (dt, a) => st(dt * 0.15, a); s.abilCd[2] = 0; s.castAbility(2, []); });
for (let k = 11; k <= 22; k++) { await page.waitForTimeout(450); await shot(k); }
if (errors.length) console.log("ERRORS:\n" + [...new Set(errors)].join("\n"));
await browser.close();
