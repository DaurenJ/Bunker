// Проверка: камера в бункере, граффити, надпись при боссе, зомби из-под земли.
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
const shot = async (n, clip) => { const b = await page.screenshot({ type: "jpeg", quality: 55, clip }); const s = b.toString("base64"); for (let i = 0; i < s.length; i += 4000) console.log(`SHOT${n}:` + s.slice(i, i + 4000)); };
await page.evaluate(() => {
  const g = window.__engine; g.startRun(true); window.__store.getState().setScreen("playing");
  setInterval(() => { const p = window.__engine.sim.player; p.hp = p.maxHp; if (window.__store.getState().screen === "levelup") window.__engine.pick(0); }, 100);
});
// Бункер.
await page.evaluate(() => { const s = window.__engine.sim; s.intro = 0; s.startWave(6); });
await page.waitForTimeout(7000);
for (const [i, [x, y]] of [[0, 560], [-470, 300], [400, -560]].entries()) { await page.evaluate(([x, y]) => { const s = window.__engine.sim; s.player.x = x; s.player.y = y; }, [x, y]); await page.waitForTimeout(1200); await shot(i); }
// Город: граффити + Вожак + надпись.
await page.evaluate(() => { const s = window.__engine.sim; s.startWave(2); });
await page.waitForTimeout(5000);
await page.evaluate(() => { const s = window.__engine.sim; const p = s.player; const b = s.spawnSideBoss("elite", "Вожак", 0.2); b.x = p.x + 300; b.y = p.y - 300; s.banner = "ПРОВЕРКА НАДПИСИ ПРИ БОССЕ"; s.bannerT = 3; });
await page.waitForTimeout(600);
await shot(3);
// Поле: зомби вылезают из земли рядом с героем.
await page.evaluate(() => { const s = window.__engine.sim; s.dropSideBoss(); s.startWave(7); });
await page.waitForTimeout(6000);
await page.evaluate(() => { const s = window.__engine.sim; const p = s.player; for (const e of s.enemies) e.alive = false; for (let i = 0; i < 4; i++) s.spawnEnemy("wisp", false, { x: p.x - 90 + i * 60, y: p.y + 140 }, false, true); });
for (let k = 0; k < 4; k++) { await page.waitForTimeout(170); await shot(10 + k, { x: 56, y: 380, width: 300, height: 300 }); }
const r = await page.evaluate(() => window.__engine.sim.enemies.filter((e) => e.alive).map((e) => +(e.rise || 0).toFixed(2)));
console.log("RISE", JSON.stringify(r));
console.log("ERRORS " + errors.length + "\n" + errors.slice(0, 5).join("\n"));
await browser.close();
