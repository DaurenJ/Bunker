// Обход локаций: снимки, частота кадров, профиль (где тратится время отрисовки).
import { chromium } from "playwright";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.6, isMobile: true, hasTouch: true, locale: "ru-RU" });
const errors = [];
page.on("pageerror", (e) => errors.push(e.stack || e.message));
page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") errors.push("console." + m.type() + ": " + m.text()); });
await page.goto("http://127.0.0.1:8080/");
await page.evaluate(() => { localStorage.setItem("bunker.prologue", "1"); });
await page.reload();
await page.waitForFunction(() => window.__engine && window.__store, null, { timeout: 30000 });
await page.waitForTimeout(2500);
const shot = async (n) => { const b = await page.screenshot({ type: "jpeg", quality: 50, scale: "css" }); const s = b.toString("base64"); for (let i = 0; i < s.length; i += 4000) console.log(`SHOT${n}:` + s.slice(i, i + 4000)); };
const cdp = await page.context().newCDPSession(page);
await cdp.send("Profiler.enable");
await cdp.send("Profiler.setSamplingInterval", { interval: 200 });
await page.evaluate(() => {
  const g = window.__engine; g.startRun(true); window.__store.getState().setScreen("playing");
  setInterval(() => { const s = window.__engine.sim; const p = s.player; if (p.hp < p.maxHp * 0.5) p.hp = p.maxHp; if (window.__store.getState().screen !== "playing") { if (window.__store.getState().screen === "levelup") window.__engine.pick(0); } }, 100);
  window.__frames = []; let last = performance.now();
  const f = (now) => { window.__frames.push(now - last); last = now; requestAnimationFrame(f); }; requestAnimationFrame(f);
});
const stages = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
let n = 1;
for (const st of stages) {
  await page.evaluate((st) => { const s = window.__engine.sim; s.intro = 0; s.startWave(st); }, st);
  await page.waitForTimeout(9000);
  const info = await page.evaluate(() => { const s = window.__engine.sim; return { st: s.stageN, street: !!s.street, tunnel: !!s.tunnel, indoors: !!s.indoors, biome: s.biome, enemies: s.enemies.filter((e) => e.alive).length, dpr: window.devicePixelRatio, q: window.__engine.quality ?? window.__engine.q ?? null }; });
  await page.evaluate(() => { window.__frames = []; });
  await cdp.send("Profiler.start");
  await page.waitForTimeout(4000);
  const { profile } = await cdp.send("Profiler.stop");
  const fr = await page.evaluate(() => { const a = window.__frames.slice(2).sort((x, y) => x - y); const avg = a.reduce((x, y) => x + y, 0) / a.length; return { n: a.length, avg: +avg.toFixed(1), p95: +a[Math.floor(a.length * 0.95)].toFixed(1), max: +a[a.length - 1].toFixed(1) }; });
  const self = new Map(); const dtm = profile.timeDeltas; const byId = new Map(profile.nodes.map((x) => [x.id, x]));
  let total = 0;
  profile.samples.forEach((id, i) => { const nd = byId.get(id); const cf = nd.callFrame; const k = (cf.functionName || "(anon)") + "@" + (cf.url.split("/").pop() || "") + ":" + cf.lineNumber; const d = dtm[i] || 0; total += d; self.set(k, (self.get(k) || 0) + d); });
  const top = [...self.entries()].sort((a, b) => b[1] - a[1]).slice(0, 18).map(([k, v]) => `${(100 * v / total).toFixed(1)}% ${k}`);
  console.log("LOC", JSON.stringify(info), JSON.stringify(fr));
  for (const l of top) console.log("PROF", st, l);
  await shot(n++);
}
console.log("ERRORS " + errors.length + "\n" + errors.slice(0, 12).join("\n"));
await browser.close();
