// Временная проверка новых зомби (снимки в лог).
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
await page.evaluate(() => { const g = window.__engine; g.startRun(true); window.__store.getState().setScreen("playing"); g.sim.intro = 0; g.sim.startWave(4); g.sim.arrival = null; g.sim.convoy = null; });
await page.waitForTimeout(2500);
console.log(await page.evaluate(() => {
  const s = window.__engine.sim; const p = s.player;
  for (const e of s.enemies) e.alive = false;
  const looks = ["tourist", "office", "chicken", "duck", "guy", "army"];
  looks.forEach((l, i) => { const e = s.spawnEnemy("wisp", false, { x: p.x - 150 + (i % 3) * 150, y: p.y - 160 + Math.floor(i / 3) * 300 }); });
  let i = 0;
  for (const e of s.enemies) if (e.alive) { const l = looks[i++ % 6]; e.look = l === "army" ? undefined : l; e.army = l === "army"; }
  window.__hold = setInterval(() => { p.hp = p.maxHp; for (const e of s.enemies) { e.vx = 0; e.vy = 0; } }, 30);
  return JSON.stringify(s.enemies.filter((e) => e.alive).map((e) => e.look || (e.army ? "army" : e.kind)));
}));
await page.waitForTimeout(900); await shot(0);
// смерть: убить всех, снимок падения
await page.evaluate(() => { const s = window.__engine.sim; const evs = []; for (const e of s.enemies) if (e.alive) s.hurtEnemy(e, 9999, s.player.x, s.player.y, evs, true); });
await page.waitForTimeout(500); await shot(1);
if (errors.length) console.log("ERRORS:\n" + [...new Set(errors)].join("\n"));
await browser.close();
