// A/B: средний кадр с выключенными по очереди слоями (процессор ×4, разрешение не меняется).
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
const cdp = await page.context().newCDPSession(page);
await page.evaluate(() => {
  const g = window.__engine; g.tuneQuality = () => {}; g.startRun(true); window.__store.getState().setScreen("playing");
  setInterval(() => { const s = window.__engine.sim; const p = s.player; p.hp = p.maxHp; if (window.__store.getState().screen === "levelup") window.__engine.pick(0); }, 100);
  window.__frames = []; let last = performance.now();
  const f = (now) => { window.__frames.push(now - last); last = now; requestAnimationFrame(f); }; requestAnimationFrame(f);
});
const shot = async (n) => { const b = await page.screenshot({ type: "jpeg", quality: 60, scale: "css" }); const s = b.toString("base64"); for (let i = 0; i < s.length; i += 4000) console.log(`SHOT${n}:` + s.slice(i, i + 4000)); };
let shotN = 1;
const measure = async (off) => {
  await page.evaluate((off) => { window.__off = off; }, off);
  await page.waitForTimeout(500);
  await page.evaluate(() => { window.__frames = []; });
  await page.waitForTimeout(2500);
  return page.evaluate(() => { const a = window.__frames.slice(1); return +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(1); });
};
const cases = [[7, 12, "поле 7"], [4, 30, "поле у моста"], [10, 14, "ночь 10"], [3, 9, "туннель"]];
const flags = { "поле 7": ["water", "strips", "shore", "ground", "grass", "scenery", "bridge", "enemies", "particles"], "поле у моста": ["water", "strips", "ground", "grass", "bridge"], "ночь 10": ["shore", "ground", "grade", "enemies"], "туннель": ["tunnel", "jam", "enemies"] };
for (const [st, wait, tag] of cases) {
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  await page.evaluate((st) => { window.__off = {}; const s = window.__engine.sim; s.intro = 0; s.startWave(st); const g = window.__engine; g.dprScale = 1; g.resize(); }, st);
  await page.waitForTimeout(wait * 1000);
  await page.evaluate(() => { window.__engine.sim.frozen = true; });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const base1 = await measure({});
  const out = [];
  for (const f of flags[tag]) out.push(`${f}:${await measure({ [f]: true })}`);
  const base2 = await measure({});
  const all = await measure(Object.fromEntries(flags[tag].map((f) => [f, true])));
  console.log("AB", tag, "база", base1, base2, "| без:", out.join(" "), "| всё выкл", all, "| canvas", await page.evaluate(() => window.__engine.canvas.width + "x" + window.__engine.canvas.height));
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  await page.evaluate(() => { window.__off = {}; });
  await page.waitForTimeout(400);
  await shot(shotN++);
  await page.evaluate(() => { window.__engine.sim.frozen = false; });
}
console.log("ERRORS " + errors.length + "\n" + errors.slice(0, 8).join("\n"));
await browser.close();
