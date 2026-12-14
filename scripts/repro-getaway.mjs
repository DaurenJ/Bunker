// Бункер: что видно в разных точках.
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
const shot = async (n) => { const b = await page.screenshot({ type: "jpeg", quality: 55 }); const s = b.toString("base64"); for (let i = 0; i < s.length; i += 4000) console.log(`SHOT${n}:` + s.slice(i, i + 4000)); };
await page.evaluate(() => {
  const g = window.__engine; g.startRun(true); window.__store.getState().setScreen("playing");
  const s = g.sim; s.intro = 0; s.startWave(6);
  setInterval(() => { const p = window.__engine.sim.player; p.hp = p.maxHp; if (window.__store.getState().screen === "levelup") window.__engine.pick(0); }, 100);
});
await page.waitForTimeout(8000);
let n = 0;
for (const [x, y] of [[0, 0], [0, 560], [-470, 300], [400, -560], [-300, -200]]) {
  const info = await page.evaluate(([x, y]) => { const s = window.__engine.sim; s.player.x = x; s.player.y = y; return { indoors: s.indoors, street: s.street, tunnel: s.tunnel, wait: s.bunkerWait, stage: s.stageN, arrival: s.arrival?.stage ?? null }; }, [x, y]);
  await page.waitForTimeout(900);
  const cam = await page.evaluate(() => { const c = window.__engine.cam; const v = window.__engine.sim.view; return [Math.round(c.x), Math.round(c.y), +c.zoom.toFixed(2), Math.round(v.hw), Math.round(v.hh)]; });
  console.log("BUNK", n, x, y, JSON.stringify(info), JSON.stringify(cam));
  await shot(n++);
}
console.log("ERRORS " + errors.length + "\n" + errors.slice(0, 5).join("\n"));
await browser.close();
