// Временная проверка: заряд-салют, канистра, терминал.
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
const shot = async (n) => { const b = await page.screenshot({ type: "jpeg", quality: 60 }); const s = b.toString("base64"); for (let i = 0; i < s.length; i += 4000) console.log(`SHOT${n}:` + s.slice(i, i + 4000)); };
await page.evaluate(() => { const g = window.__engine; g.startRun(true); window.__store.getState().setScreen("playing"); g.sim.intro = 0; g.sim.startWave(4); });
await page.waitForTimeout(2500);
await page.evaluate(() => { const s = window.__engine.sim; s.arrival = null; s.convoy = null; for (const e of s.enemies) e.alive = false; s.bridgePhase = 2; s.bridgeFuse = 2.2; window.__hold = setInterval(() => { s.bridgeFuse = 1.0; s.player.x = 60; s.player.y = 1460; s.player.hp = s.player.maxHp; for (const e of s.enemies) e.alive = false; }, 30); });
await page.waitForTimeout(1200); await shot(0);
await page.evaluate(() => { clearInterval(window.__hold); window.__engine.sim.bridgeFuse = 0.05; });
await page.waitForTimeout(500); await shot(1);
// канистра в руках
await page.evaluate(() => { const s = window.__engine.sim; s.task = { x: s.player.x, y: s.player.y - 80, prog: 0.3, carry: true }; window.__hold = setInterval(() => { s.task = { x: s.player.x, y: s.player.y - 80, prog: 0.3, carry: true }; }, 30); });
await page.waitForTimeout(800); await shot(2);
await page.evaluate(() => { clearInterval(window.__hold); window.__engine.sim.finaleT = 7.9; });
await page.waitForTimeout(700); await shot(3);
if (errors.length) console.log("ERRORS:\n" + [...new Set(errors)].join("\n"));
await browser.close();
