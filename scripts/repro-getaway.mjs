// Временная проверка юмора (снимки в лог).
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
await page.waitForTimeout(2000);
for (let round = 0; round < 3; round++) {
  console.log(await page.evaluate(() => {
    const s = window.__engine.sim; const p = s.player; p.hp = p.maxHp;
    for (const e of s.enemies) e.alive = false;
    const out = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      s.spawnEnemy(s.pickKind(3), false, { x: p.x + Math.cos(a) * 110, y: p.y + Math.sin(a) * 110 });
    }
    const evs = [];
    let k = 0;
    for (const e of s.enemies) if (e.alive) {
      s.hurtEnemy(e, 9999, p.x, p.y, evs, true);
      const c = s.corpses.find((q) => q.alive && q.seed === e.gid);
      if (c && k % 2 === 0) { c.fly = true; c.life = 1.25; c.head = false; }
      if (k % 2 === 1) s.pop(e.x, e.y - 40, ["БАМ!", "ХРЯСЬ!"], ["BAM!", "CRUNCH!"]);
      k++;
    }
    s.pop(p.x, p.y - 120, ["КАБУМ!!!"], ["KABOOM!!!"], true);
    return JSON.stringify({ pops: s.pops.map((q) => q.text), fly: s.corpses.filter((c) => c.alive && c.fly).length });
  }));
  await page.waitForTimeout(250 + round * 150);
  await shot(round);
}
if (errors.length) console.log("ERRORS:\n" + [...new Set(errors)].join("\n"));
await browser.close();
