// Временная проверка: быстро проходит улицу (1–2) и смотрит, начинается ли туннель после машины.
import { chromium } from "playwright";
const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
const page = await browser.newPage({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true });
const errors = [];
page.on("pageerror", (e) => errors.push("pageerror: " + (e.stack || e.message)));
page.on("console", (m) => { if (m.type() === "error") errors.push("console: " + m.text()); });
await page.goto("http://127.0.0.1:8080/");
await page.evaluate(() => localStorage.setItem("bunker.prologue", "1"));
await page.reload();
await page.waitForFunction(() => window.__engine && window.__store, null, { timeout: 30000 });
await page.waitForTimeout(1500);
await page.evaluate(() => { window.__engine.startRun(true); window.__store.getState().setScreen("playing"); });
let last = "";
const t0 = Date.now();
while (Date.now() - t0 < 150000) {
  const st = await page.evaluate(() => {
    const s = window.__engine.sim; const p = s.player;
    p.hp = p.maxHp;
    if (s.intro === 1 && s.introCrate) { p.x = s.introCrate.x - 10; p.y = s.introCrate.y; }
    if (s.intro === 0 && !s.ending) { s.waveSpawned = Math.max(s.waveSpawned, s.waveBudget); for (const e of s.enemies) if (e.alive && !e.boss) e.alive = false; }
    const scr = window.__store.getState().screen;
    return `stage=${s.stageN} screen=${scr} intro=${s.intro} phase=${s.phase} street=${s.street} tunnel=${s.tunnel} ending=${s.ending?.stage ?? "-"} arrival=${s.arrival?.stage ?? "-"} frozen=${s.frozen} t=${s.stageT.toFixed(0)}`;
  });
  const key = st.replace(/ t=\d+/, "");
  if (key !== last) { console.log(((Date.now() - t0) / 1000).toFixed(1), st); last = key; }
  if (errors.length) { console.log("ERRORS:\n" + [...new Set(errors)].slice(0, 6).join("\n")); errors.length = 0; }
  if (/stage=3 .*arrival=-/.test(st) && /tunnel=true/.test(st)) { console.log("OK: reached tunnel"); break; }
  await page.waitForTimeout(250);
}
await browser.close();
