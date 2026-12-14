// Длинные тени от солнца: город, поле, туннель (там круглые).
import { chromium } from "playwright";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true, locale: "ru-RU" });
const errors = [];
page.on("pageerror", (e) => errors.push(e.stack || e.message));
await page.goto("http://127.0.0.1:8080/");
await page.evaluate(() => { localStorage.setItem("bunker.prologue", "1"); });
await page.reload();
await page.waitForFunction(() => window.__engine && window.__store, null, { timeout: 30000 });
await page.waitForTimeout(2500);
const shot = async (n) => { const [hx, hy] = await page.evaluate(() => { const e = window.__engine; const p = e.sim.player; return [Math.round(206 + (p.x - e.cam.x) * e.cam.zoom), Math.round(457 + (p.y - e.cam.y) * e.cam.zoom)]; }); const b = await page.screenshot({ type: "jpeg", quality: 70, clip: { x: Math.max(0, Math.min(212, hx - 100)), y: Math.max(0, Math.min(715, hy - 120)), width: 200, height: 200 }, scale: "device" }); const s = b.toString("base64"); for (let i = 0; i < s.length; i += 4000) console.log(`SHOT${n}:` + s.slice(i, i + 4000)); };
await page.evaluate(() => {
  const g = window.__engine; g.startRun(true); window.__store.getState().setScreen("playing");
  setInterval(() => { const p = window.__engine.sim.player; p.hp = p.maxHp; if (window.__store.getState().screen === "levelup") window.__engine.pick(0); }, 100);
});
let n = 0;
for (const [st, w] of [[2, 7000], [7, 8000], [3, 8000]]) {
  await page.evaluate(() => { for (const e of window.__engine.sim.enemies) if (e.alive && Math.hypot(e.x - window.__engine.sim.player.x, e.y - window.__engine.sim.player.y) < 120) e.alive = false; });
  await page.evaluate((st) => { const s = window.__engine.sim; s.intro = 0; s.startWave(st); }, st);
  await page.waitForTimeout(w);
  await shot(n++);
}
console.log("ERRORS " + errors.length + "\n" + errors.slice(0, 5).join("\n"));
await browser.close();
