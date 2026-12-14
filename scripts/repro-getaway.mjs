// Ранение, посадка/выход из машины, падение без сил.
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
const heroBox = async () => page.evaluate(() => { const e = window.__engine; const p = e.sim.player; return [Math.round(206 + (p.x - e.cam.x) * e.cam.zoom), Math.round(457 + (p.y - e.cam.y) * e.cam.zoom)]; });
const shot = async (n) => { const [x, y] = await heroBox(); const b = await page.screenshot({ type: "jpeg", quality: 65, scale: "css", clip: { x: Math.max(0, Math.min(252, x - 80)), y: Math.max(0, Math.min(755, y - 120)), width: 160, height: 160 } }); const s = b.toString("base64"); for (let i = 0; i < s.length; i += 4000) console.log(`SHOT${n}:` + s.slice(i, i + 4000)); };
await page.evaluate(() => {
  const g = window.__engine; g.startRun(true); window.__store.getState().setScreen("playing");
  window.__keep = setInterval(() => { const p = window.__engine.sim.player; if (!window.__letDie) p.hp = p.maxHp; if (window.__store.getState().screen === "levelup") window.__engine.pick(0); }, 100);
  const s = g.sim; s.intro = 0; s.startWave(2);
});
await page.waitForTimeout(5000);
// Ранение.
await page.evaluate(() => { const s = window.__engine.sim; for (const e of s.enemies) e.alive = false; s.player.iframes = 0; s.hurtBody(s.player, 10, [], s.player.x + 40, s.player.y); });
for (let k = 0; k < 3; k++) { await page.waitForTimeout(110); await shot(k); }
// Посадка в машину.
await page.evaluate(() => { const s = window.__engine.sim; s.parkFix = 1; s.startGetaway(); });
let n = 10;
for (let j = 0; j < 60 && n < 14; j++) { await page.waitForTimeout(100); const st = await page.evaluate(() => { const e = window.__engine.sim.ending; return e ? e.stage + ":" + e.t.toFixed(2) : "none"; }); if (st.startsWith("board")) { await shot(n++); await page.waitForTimeout(150); } }
// Выход из машины в туннеле.
await page.waitForTimeout(4000);
n = 20;
for (let j = 0; j < 80 && n < 24; j++) { await page.waitForTimeout(100); const st = await page.evaluate(() => { const a = window.__engine.sim.arrival; return a ? a.stage + ":" + a.t.toFixed(2) : "none"; }); if (st.startsWith("out")) { await shot(n++); await page.waitForTimeout(150); } if (j % 10 === 0) console.log("ARR", st); }
// Падение без сил.
await page.waitForTimeout(1500);
await page.evaluate(() => { window.__letDie = true; const s = window.__engine.sim; s.revUsed = true; s.player.iframes = 0; s.player.hp = 1; s.hurtBody(s.player, 999, [], s.player.x + 30, s.player.y); });
for (let k = 0; k < 5; k++) { await page.waitForTimeout(230); await shot(30 + k); }
console.log("ERRORS " + errors.length + "\n" + errors.slice(0, 5).join("\n"));
await browser.close();
