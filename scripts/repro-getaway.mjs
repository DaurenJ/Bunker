// Временная проверка: бот проходит все уровни подряд (бессмертный, сам выбирает улучшения, идёт к заданиям).
import { chromium } from "playwright";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: "ru-RU" });
const errors = [];
page.on("pageerror", (e) => errors.push("pageerror: " + (e.stack || e.message).slice(0, 600)));
page.on("console", (m) => { if (m.type() === "error") errors.push("console: " + m.text().slice(0, 300)); });
await page.goto("http://127.0.0.1:8080/");
await page.evaluate(() => { localStorage.setItem("bunker.prologue", "1"); });
await page.reload();
await page.waitForFunction(() => window.__engine && window.__store, null, { timeout: 30000 });
await page.waitForTimeout(2500);
const shot = async (n) => { const b = await page.screenshot({ type: "jpeg", quality: 45 }); const s = b.toString("base64"); for (let i = 0; i < s.length; i += 4000) console.log(`SHOT${n}:` + s.slice(i, i + 4000)); };
await page.evaluate(() => {
  const g = window.__engine;
  g.startRun(true);
  window.__store.getState().setScreen("playing");
  const s = g.sim;

  // Игра в 3 раза быстрее.
  const st = s.step.bind(s);
  s.step = (dt, a) => st(dt, a).concat(st(dt, a), st(dt, a));
  window.__bot = { picks: 0, kills: 0, tp: 0 };
  setInterval(() => {
    const s = window.__engine.sim;
    const store = window.__store.getState();
    if (store.screen === "levelup") { window.__engine.pick(0); window.__bot.picks++; }
    const p = s.player;
    p.hp = p.maxHp;
    // Добиваем зомби на экране честным уроном (чтобы срабатывали счётчики и смерть босса).
    for (const e of s.enemies) {
      if (!e.alive) continue;
      const car = s.tunnelCar;
      const nearCar = s.convoy && car && Math.abs(e.x - car.x) < 520 && Math.abs(e.y - car.y) < 700;
      if (nearCar || (Math.abs(e.x - p.x) < 480 && Math.abs(e.y - p.y) < 820)) { s.hurtEnemy(e, 99999, e.x, e.y, [], false); window.__bot.kills++; }
    }
    // Есть задание — идём к нему (прямо на точку).
    if (s.task && !s.heroHidden) { p.x = s.task.x + 10; p.y = s.task.y + 24; window.__bot.tp++; }
    // Сопровождаем машину по полю.
    else if (s.convoy && s.tunnelCar && !s.heroHidden) { p.x = s.tunnelCar.x + 50; p.y = s.tunnelCar.y + 40; }
  }, 250);
});
const t0 = Date.now();
let lastStage = -1, lastKey = "", sameSince = Date.now(), shotN = 0, stuckShots = 0;
while (Date.now() - t0 < 38 * 60 * 1000) {
  await page.waitForTimeout(4000);
  let st;
  try {
    st = await page.evaluate(() => {
      const s = window.__engine.sim; const store = window.__store.getState(); const p = s.player;
      const loc = s.street ? "city" : s.tunnel ? "tunnel" : s.ship ? "ship" : s.indoors ? "indoors" : s.bridgePhase > 0 ? "bridge" + s.bridgePhase : "field";
      return { stage: s.stageN, phase: s.phase, loc, screen: store.screen, task: s.task ? [Math.round(s.task.x), Math.round(s.task.y), +(s.task.prog || 0).toFixed(2)] : null, goal: s.objectiveText ? String(JSON.stringify(s.objectiveText())).slice(0, 90) : "", en: s.enemies.filter((e) => e.alive).length, boss: s.bossAlive, hid: s.heroHidden, p: [Math.round(p.x), Math.round(p.y)], bot: window.__bot, fade: +(s.fade || 0).toFixed(2), ending: !!s.ending };
    });
  } catch (e) { console.log("EVAL FAIL", e.message); break; }
  const sec = Math.round((Date.now() - t0) / 1000);
  console.log("ST", sec, JSON.stringify(st));
  if (st.en > 0 && st.en < 4 && sec % 20 < 4) console.log("EN", await page.evaluate(() => { const s = window.__engine.sim; const p = s.player; return JSON.stringify(s.enemies.filter((e) => e.alive).map((e) => ({ k: e.kind, look: e.look, x: Math.round(e.x), y: Math.round(e.y), d: Math.round(Math.hypot(e.x - p.x, e.y - p.y)), hide: e.hide, prize: e.prize, bits: e.bits, sp: Math.round(e.speed), v: Math.round(Math.hypot(e.vx, e.vy)), gag: +(e.gag || 0).toFixed(1), fall: e.fall, dance: e.dance, stuck: e.stuckT }))); }));
  if (st.stage !== lastStage) { lastStage = st.stage; await shot(`${++shotN}_stage${st.stage}`); }
  const key = JSON.stringify([st.stage, st.phase, st.loc, st.task, st.goal, st.p, st.hid]);
  if (key !== lastKey) { lastKey = key; sameSince = Date.now(); }
  else if (Date.now() - sameSince > 60000 && stuckShots < 6) { console.log("STUCK?", sec); await shot(`${++shotN}_stuck`); stuckShots++; sameSince = Date.now(); }
  if (st.screen === "gameover" || st.ending && st.stage >= 11 && st.phase === "cleared") { console.log("END", st.screen); await shot(`${++shotN}_end`); break; }
  if (errors.length > 40) break;
}
await shot(`${++shotN}_final`);
console.log("ERRORS " + errors.length + ":\n" + [...new Set(errors)].slice(0, 25).join("\n"));
await browser.close();
