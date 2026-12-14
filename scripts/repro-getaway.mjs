// Скриншоты для страницы itch.io.
import { chromium } from "playwright";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 432, height: 768 }, deviceScaleFactor: 2.5, isMobile: true, hasTouch: true, locale: "en-US" });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.goto("http://127.0.0.1:8080/");
await page.evaluate(() => { localStorage.setItem("bunker.prologue", "1"); });
await page.reload();
await page.waitForFunction(() => window.__engine && window.__store, null, { timeout: 30000 });
await page.waitForTimeout(3000);
const shot = async (tag) => { const b = await page.screenshot({ type: "jpeg", quality: 88 }); const s = b.toString("base64"); for (let i = 0; i < s.length; i += 4000) console.log(`SHOT_${tag}:` + s.slice(i, i + 4000)); };
await shot("menu");
await page.evaluate(() => {
  const g = window.__engine; g.startRun(true); window.__store.getState().setScreen("playing");
  setInterval(() => {
    const s = window.__engine.sim; const p = s.player;
    if (p.hp < p.maxHp * 0.7) p.hp = p.maxHp;
    if (window.__store.getState().screen === "levelup") window.__engine.pick(0);
    let rx = 0, ry = 0;
    for (const e of s.enemies) { if (!e.alive) continue; const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1; if (d < 170) { rx += dx / d * (170 - d); ry += dy / d * (170 - d); } }
    const m = Math.hypot(rx, ry); const inp = window.__engine.input;
    inp.touching = m > 20; inp.touchX = m ? rx / m : 0; inp.touchY = m ? ry / m : 0;
  }, 100);
});
for (const st of [2, 3, 4, 5, 7, 8, 10, 11]) {
  await page.evaluate((st) => { const s = window.__engine.sim; s.intro = 0; s.startWave(st); }, st);
  await page.waitForTimeout(9000);
  await shot(st + "a");
  await page.waitForTimeout(5000);
  await shot(st + "b");
}
console.log("ERRORS", JSON.stringify(errors));
await browser.close();
