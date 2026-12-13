// Где тратится кадр: время каждого слоя отрисовки (с принудительной дорисовкой), процессор замедлен ×4 как телефон.
import { chromium } from "playwright";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.6, isMobile: true, hasTouch: true, locale: "ru-RU" });
const errors = [];
page.on("pageerror", (e) => errors.push(e.stack || e.message));
await page.goto("http://127.0.0.1:8080/");
await page.evaluate(() => { localStorage.setItem("bunker.prologue", "1"); });
await page.reload();
await page.waitForFunction(() => window.__engine && window.__store, null, { timeout: 30000 });
await page.waitForTimeout(2500);
const shot = async (n) => { const b = await page.screenshot({ type: "jpeg", quality: 50, scale: "css" }); const s = b.toString("base64"); for (let i = 0; i < s.length; i += 4000) console.log(`SHOT${n}:` + s.slice(i, i + 4000)); };
const cdp = await page.context().newCDPSession(page);
await page.evaluate(() => {
  const g = window.__engine; g.startRun(true); window.__store.getState().setScreen("playing");
  setInterval(() => { const s = window.__engine.sim; const p = s.player; if (p.hp < p.maxHp * 0.5) p.hp = p.maxHp; if (window.__store.getState().screen === "levelup") window.__engine.pick(0); }, 100);
  window.__frames = []; let last = performance.now();
  const f = (now) => { window.__frames.push(now - last); last = now; requestAnimationFrame(f); }; requestAnimationFrame(f);
});
const cases = [[7, 12, "поле 7"], [4, 30, "поле: у моста"]];
let n = 1;
for (const [st, wait, tag] of cases) {
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  await page.evaluate((st) => { const s = window.__engine.sim; s.intro = 0; s.startWave(st); }, st);
  await page.waitForTimeout(wait * 1000);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await page.waitForTimeout(800);
  await page.evaluate(() => { window.__frames = []; window.__rt = {}; window.__ws = 0; });
  await page.waitForTimeout(4000);
  const r = await page.evaluate(() => { const a = window.__frames.slice(1); const n = a.length; const avg = a.reduce((x, y) => x + y, 0) / n; const rt = Object.entries(window.__rt).map(([k, v]) => [k, v / n]).sort((x, y) => y[1] - x[1]).slice(0, 12).map(([k, v]) => `${k} ${v.toFixed(2)}`); const s = window.__engine.sim; return { n, ws: window.__ws, wv: window.__wv, cam: [Math.round(window.__engine.cam.x), Math.round(window.__engine.cam.y)], avg: avg.toFixed(1), enemies: s.enemies.filter((e) => e.alive).length, rt }; });
  console.log("CASE", tag, "кадров", r.n, "вода", r.ws, JSON.stringify(r.wv), JSON.stringify(r.cam), "средний мс", r.avg, "зомби", r.enemies);
  for (const l of r.rt) console.log("RT", tag, l);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  await shot(n++);
}
console.log("ERRORS " + errors.length + "\n" + errors.slice(0, 8).join("\n"));
await browser.close();
