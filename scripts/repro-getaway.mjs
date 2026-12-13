// Проверка: Вожак в конце города (бросает зомби), Тень в туннеле (толкает от задания).
import { chromium } from "playwright";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: "ru-RU" });
const errors = [];
page.on("pageerror", (e) => errors.push(e.stack || e.message));
await page.goto("http://127.0.0.1:8080/");
await page.evaluate(() => { localStorage.setItem("bunker.prologue", "1"); });
await page.reload();
await page.waitForFunction(() => window.__engine && window.__store, null, { timeout: 30000 });
await page.waitForTimeout(2500);
const shot = async (n) => { const b = await page.screenshot({ type: "jpeg", quality: 50 }); const s = b.toString("base64"); for (let i = 0; i < s.length; i += 4000) console.log(`SHOT${n}:` + s.slice(i, i + 4000)); };
await page.evaluate(() => {
  const g = window.__engine; g.startRun(true); window.__store.getState().setScreen("playing");
  const s = g.sim; s.intro = 0; s.startWave(2);
  window.__log = { throws: 0, lands: 0, hurt: 0, shoves: 0 };
  setInterval(() => {
    const s = window.__engine.sim; const p = s.player; if (p.hp < p.maxHp) window.__log.hurt++; p.hp = p.maxHp;
    if (window.__engine && window.__store.getState().screen === "levelup") window.__engine.pick(0);
    // Обычных зомби добиваем, кроме тех, кто рядом с боссом (стая для бросков), боссов не трогаем.
    const b = s.sideBoss;
    for (const e of s.enemies) if (e.alive && !e.boss && !e.held && !e.thrown && !(b && Math.hypot(e.x - b.x, e.y - b.y) < 260) && Math.abs(e.x - p.x) < 480 && Math.abs(e.y - p.y) < 820) s.hurtEnemy(e, 99999, e.x, e.y, [], false);
    if (s.task && !s.heroHidden && !s.street) { p.x = s.task.x + 10; p.y = s.task.y + 24; }
  }, 250);
});
let n = 0;
for (let k = 0; k < 60; k++) {
  await page.waitForTimeout(1000);
  const st = await page.evaluate(() => { const s = window.__engine.sim; const b = s.sideBoss; const held = s.enemies.filter((e) => e.alive && e.held > 0).length; const fly = s.enemies.filter((e) => e.alive && e.thrown).length; return { stage: s.stageN, loc: s.street ? "city" : s.tunnel ? "tunnel" : "other", city: s.cityBoss, boss: b ? { k: b.kind, hp: Math.round(b.hp), d: Math.round(Math.hypot(b.x - s.player.x, b.y - s.player.y)) } : null, name: s.bossName, held, fly, task: s.task ? +s.task.prog.toFixed(2) : null, banner: s.bannerT > 0 ? s.banner : "" }; });
  console.log("ST", k, JSON.stringify(st));
  if ((st.held || st.fly) && n < 4) await shot(++n);
  if (st.city === 1 && k === 25) await page.evaluate(() => { const s = window.__engine.sim; s.hurtEnemy(s.sideBoss, 99999, 0, 0, [], false); });
  if (st.loc === "tunnel") break;
}
await shot(10);
for (let k = 0; k < 40; k++) {
  await page.waitForTimeout(1000);
  const st = await page.evaluate(() => { const s = window.__engine.sim; const b = s.sideBoss; return { fuel: s.tunnelFuel, fix: +s.tunnelFix.toFixed(2), guard: s.tunnelGuard, boss: b ? { k: b.kind, hide: b.hide, d: Math.round(Math.hypot(b.x - s.player.x, b.y - s.player.y)) } : null, name: s.bossName, banner: s.bannerT > 0 ? s.banner : "" }; });
  console.log("TU", k, JSON.stringify(st));
  if (st.banner && /ПРОЧЬ|КЫШ/.test(st.banner)) await shot(20 + k);
  if (k === 12 || k === 20) await shot(20 + k);
}
console.log("ERRORS " + errors.length + "\n" + errors.slice(0, 5).join("\n"));
await browser.close();
