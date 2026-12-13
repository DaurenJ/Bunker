// Профиль: кадры на уровнях 8, 9, 10 при замедленном в 4 раза процессоре; самые тяжёлые функции на 9-м.
import { chromium } from "playwright";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.6, isMobile: true, hasTouch: true, locale: "ru-RU" });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.goto("http://127.0.0.1:8080/");
await page.evaluate(() => { localStorage.setItem("bunker.prologue", "1"); });
await page.reload();
await page.waitForFunction(() => window.__engine && window.__store, null, { timeout: 30000 });
await page.waitForTimeout(2500);
const cdp = await page.context().newCDPSession(page);
await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
const shot = async (n) => { const b = await page.screenshot({ type: "jpeg", quality: 45 }); const s = b.toString("base64"); for (let i = 0; i < s.length; i += 4000) console.log(`SHOT${n}:` + s.slice(i, i + 4000)); };
await page.evaluate(() => { const g = window.__engine; g.startRun(true); window.__store.getState().setScreen("playing"); setInterval(() => { const p = g.sim.player; p.hp = p.maxHp; }, 200); });
const measure = async () => page.evaluate(() => new Promise((res) => { const ts = []; let last = performance.now(); const f = (t) => { ts.push(t - last); last = t; if (ts.length < 240) requestAnimationFrame(f); else { ts.sort((a, b) => a - b); res({ avg: +(ts.reduce((a, b) => a + b, 0) / ts.length).toFixed(1), p90: +ts[Math.floor(ts.length * 0.9)].toFixed(1), max: +ts[ts.length - 1].toFixed(1) }); } }; requestAnimationFrame(f); }));
for (const n of [8, 9, 10]) {
  await page.evaluate((n) => { const s = window.__engine.sim; s.intro = 0; s.startWave(n); }, n);
  await page.waitForTimeout(9000);
  const info = await page.evaluate(() => { const s = window.__engine.sim; return { en: s.enemies.filter((e) => e.alive).length, biome: s.biome, weather: s.weather?.kind ?? s.rain ?? null, parts: s.particles?.length, dpr: window.__engine.dpr, dprScale: window.__engine.dprScale }; });
  const m = await measure();
  console.log("FRAME", n, JSON.stringify(m), JSON.stringify(info));
  await shot(n);
  if (n === 9) {
    await cdp.send("Profiler.enable");
    await cdp.send("Profiler.setSamplingInterval", { interval: 500 });
    await cdp.send("Profiler.start");
    await page.waitForTimeout(5000);
    const { profile } = await cdp.send("Profiler.stop");
    const self = new Map();
    const dtot = profile.timeDeltas.reduce((a, b) => a + b, 0);
    const byId = new Map(profile.nodes.map((n) => [n.id, n]));
    const counts = new Map();
    for (const s of profile.samples) counts.set(s, (counts.get(s) || 0) + 1);
    for (const [id, c] of counts) { const nd = byId.get(id); const cf = nd.callFrame; const key = (cf.functionName || "(anon)") + " " + (cf.url.split("/").pop() || "") + ":" + cf.lineNumber; self.set(key, (self.get(key) || 0) + c); }
    const tot = profile.samples.length;
    const top = [...self.entries()].sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, v]) => `${(100 * v / tot).toFixed(1)}% ${k}`);
    console.log("PROFILE\n" + top.join("\n"));
  }
}
console.log("ERRORS", errors.length, errors.slice(0, 3).join(" | "));
await browser.close();
