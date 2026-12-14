// Отъезд из города: машина стоит, пока герой не сел.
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
const shot = async (n) => { const b = await page.screenshot({ type: "jpeg", quality: 60 }); const s = b.toString("base64"); for (let i = 0; i < s.length; i += 4000) console.log(`SHOT${n}:` + s.slice(i, i + 4000)); };
await page.evaluate(() => {
  const g = window.__engine; g.startRun(true); window.__store.getState().setScreen("playing");
  const s = g.sim; s.intro = 0; s.startWave(2);
  setInterval(() => { const p = window.__engine.sim.player; p.hp = p.maxHp; if (window.__store.getState().screen === "levelup") window.__engine.pick(0); }, 100);
});
await page.waitForTimeout(5000);
await page.evaluate(() => { const s = window.__engine.sim; s.parkFix = 1; s.startGetaway(); });
let n = 0;
for (let j = 0; j < 40; j++) {
  await page.waitForTimeout(250);
  const m = await page.evaluate(() => { const s = window.__engine.sim; const e = s.ending; const c = s.city; const car = c && c.getaway >= 0 ? c.props[c.getaway] : null; return e ? { st: e.stage, t: +e.t.toFixed(1), car: car ? [Math.round(car.x), Math.round(car.y), +car.ang.toFixed(2)] : null, hero: [Math.round(s.player.x), Math.round(s.player.y)] } : { done: true, stage: s.stageN }; });
  console.log("GET", j, JSON.stringify(m));
  if (m.done) break;
  if (j % 6 === 0 && n < 6) await shot(n++);
}
console.log("ERRORS " + errors.length + "\n" + errors.slice(0, 5).join("\n"));
await browser.close();
