// Временная проверка: обход бункера, меню, журнал, HUD.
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
await page.evaluate(() => { const g = window.__engine; g.startRun(true); window.__store.getState().setScreen("playing"); g.sim.intro = 0; g.sim.startWave(7); g.sim.arrival = null; g.sim.convoy = null; });
await page.waitForTimeout(2500);
await page.evaluate(() => { const s = window.__engine.sim; for (const e of s.enemies) e.alive = false; s.waveSpawned = 1e9; const p = s.player; window.__ids = []; for (let i = 0; i < 6; i++) { const e = s.spawnEnemy("wisp", false, { x: -120 + i * 48, y: -230 }); if (e) window.__ids.push(e.gid); } let k = 0; window.__hold = setInterval(() => { k++; p.hp = p.maxHp; p.x = Math.sin(k * 0.05) * 30; p.y = 150; }, 50); });
for (let k = 0; k < 5; k++) {
  await page.waitForTimeout(1500);
  console.log("Z", await page.evaluate(() => JSON.stringify(window.__engine.sim.enemies.filter((e) => e.alive && window.__ids.includes(e.gid)).map((e) => [Math.round(e.x), Math.round(e.y), e.slip > 0 ? 1 : 0, e.detour]))));
}
await shot(0);
await page.evaluate(() => { clearInterval(window.__hold); const st = window.__store.getState(); st.setMeta({ ...st.meta, finds: ["f1", "j1", "f2"] }); st.setScreen("settings"); });
await page.waitForTimeout(600); await shot(1);
if (errors.length) console.log("ERRORS:\n" + [...new Set(errors)].join("\n"));
await browser.close();
