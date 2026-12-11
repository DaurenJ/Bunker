// Временная проверка: остров и мост (снимки в лог).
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
await page.evaluate(() => { const g = window.__engine; g.startRun(true); window.__store.getState().setScreen("playing"); g.sim.intro = 0; g.sim.startWave(4); });
const shot = async (n) => { const b = await page.screenshot({ type: "jpeg", quality: 55 }); const s = b.toString("base64"); for (let i = 0; i < s.length; i += 4000) console.log(`SHOT${n}:` + s.slice(i, i + 4000)); };
const t0 = Date.now(); let n = 0; const done = new Set(); let last = "";
while (Date.now() - t0 < 90000 && n < 4) {
  const st = await page.evaluate(() => {
    const s = window.__engine.sim; const p = s.player; p.hp = p.maxHp;
    if (s.task && s.bridgePhase === 1 && s.__go) { const dx = s.task.x - p.x, dy = s.task.y - 30 - p.y, d = Math.hypot(dx, dy); if (d > 30) { const k = Math.min(1, 25 / d); p.x += dx * k; p.y += dy * k; } }
    if (s.bridgePhase === 2) { p.y = Math.max(900, p.y - 20); }
    return `arr=${s.arrival?.stage ?? "-"} phase=${s.bridgePhase} down=${s.bridgeDown} t=${(s.bridgeT || 0).toFixed(1)}`;
  });
  if (st !== last) { console.log(((Date.now() - t0) / 1000).toFixed(1), st); last = st.replace(/ t=\S+/, ""); }
  if (st.startsWith("arr=drive") && !done.has("drive")) { await page.waitForTimeout(1400); done.add("drive"); await shot(n++); }
  if (st.includes("phase=1") && !done.has("p1")) { await page.waitForTimeout(2500); done.add("p1"); await shot(n++); await page.evaluate(() => { window.__engine.sim.__go = true; }); }
  if (st.includes("down=true") && !done.has("down")) { await page.waitForTimeout(500); done.add("down"); await page.evaluate(() => { const p = window.__engine.sim.player; p.x = 0; p.y = 1250; }); await page.waitForTimeout(300); await shot(n++); }
  if (done.has("down") && !done.has("late")) { await page.waitForTimeout(3500); done.add("late"); await page.evaluate(() => { const p = window.__engine.sim.player; p.x = 0; p.y = 1250; for (const e of window.__engine.sim.enemies) e.alive = false; }); await page.waitForTimeout(400); await shot(n++); }
  await page.waitForTimeout(150);
}
if (errors.length) console.log("ERRORS:\n" + [...new Set(errors)].join("\n"));
console.log("crash:", await page.evaluate(() => [...document.querySelectorAll("div")].map((d) => d.textContent).find((t) => t && t.startsWith("Ошибка игры")) ?? "none"));
await browser.close();
