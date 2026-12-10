// Временная проверка: проходит улицу почти как игрок и смотрит, начинается ли туннель после машины.
import { chromium } from "playwright";

async function run(name, resume) {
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
  let reloaded = false;
  const t0 = Date.now();
  let k = 0;
  while (Date.now() - t0 < 240000) {
    k++;
    // «Стик»: клавиши-стрелки, меняются каждые ~1.5 с; иногда рывок.
    if (k % 6 === 0) {
      for (const key of ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]) await page.keyboard.up(key);
      const dirs = [["ArrowUp"], ["ArrowDown"], ["ArrowLeft"], ["ArrowRight"], ["ArrowUp", "ArrowLeft"], ["ArrowDown", "ArrowRight"], []];
      for (const key of dirs[k % dirs.length]) await page.keyboard.down(key);
      if (k % 18 === 0) await page.keyboard.press("Space");
    }
    const st = await page.evaluate(() => {
      const s = window.__engine.sim; const p = s.player;
      p.hp = p.maxHp;
      if (s.intro === 1 && s.introCrate) { p.x = s.introCrate.x - 10; p.y = s.introCrate.y; }
      // Добиваем остаток волны, когда все зомби уже вышли (чтобы не ждать бота-мазилу).
      if (s.intro === 0 && !s.ending && s.waveSpawned >= s.waveBudget && s.street) for (const e of s.enemies) if (e.alive && !e.boss) { e.hp = 1; }
      const scr = window.__store.getState().screen;
      if (scr === "levelup") window.__engine.pick?.(0);
      return `stage=${s.stageN} screen=${scr} intro=${s.intro} street=${s.street} tunnel=${s.tunnel} ending=${s.ending?.stage ?? "-"} arrival=${s.arrival?.stage ?? "-"} frozen=${s.frozen} spawned=${s.waveSpawned}/${s.waveBudget} alive=${s.enemies.filter((e) => e.alive).length} t=${s.stageT.toFixed(0)}`;
    });
    const key = st.replace(/ (t|alive|spawned)=\S+/g, "");
    if (key !== last) { console.log(name, ((Date.now() - t0) / 1000).toFixed(1), st); last = key; }
    if (errors.length) { console.log("ERRORS:\n" + [...new Set(errors)].slice(0, 6).join("\n")); errors.length = 0; }
    if (resume && !reloaded && /stage=2 /.test(st) && / t=([5-9]|\d\d)/.test(st)) {
      // Как будто закрыли и открыли игру: «Продолжить».
      reloaded = true;
      console.log(name, "reload + continue");
      await page.reload();
      await page.waitForFunction(() => window.__engine && window.__store, null, { timeout: 30000 });
      await page.waitForTimeout(1500);
      await page.evaluate(() => { window.__engine.startRun(false); window.__store.getState().setScreen("playing"); });
      continue;
    }
    if (/stage=3 .*arrival=- /.test(st) && /tunnel=true/.test(st)) { console.log(name, "OK: reached tunnel"); break; }
    await page.waitForTimeout(250);
  }
  console.log(name, "final:", last);
  await browser.close();
}
await run("[play]", false);
await run("[resume]", true);
