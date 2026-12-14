// Баланс: бот проходит игру с начала (уходит от зомби, идёт к заданиям), считаем потерянные сердца по уровням.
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
await page.evaluate(() => {
  const g = window.__engine; g.startRun(true); window.__store.getState().setScreen("playing");
  const s = g.sim;
  const W = (window.__bal = { stage: 1, t0: performance.now(), hurts: 0, saves: 0, stats: [], src: {} });
  const hb = s.hurtBody.bind(s);
  s.hurtBody = (body, dmg, ev, fx, fy) => {
    if (body === s.player && body.iframes <= 0 && body.alive && !body.dying && !body.away && !s.attract) {
      W.hurts++;
      let who = "?";
      if (fx != null) { let bd = 1e9; for (const e of s.enemies) { if (!e.alive) continue; const d = Math.hypot(e.x - fx, e.y - fy); if (d < bd) { bd = d; who = (e.boss ? "BOSS:" : "") + e.kind; } } if (bd > 20) who = "взрыв/снаряд"; }
      W.src[who] = (W.src[who] || 0) + 1;
    }
    return hb(body, dmg, ev, fx, fy);
  };
  setInterval(() => {
    const st = window.__store.getState();
    if (st.screen === "levelup") window.__engine.pick(Math.floor(Math.random() * 3));
    const p = s.player;
    // Последнее сердце — «спасли» (считаем), чтобы пройти до конца.
    if (p.alive && !p.dying && p.hp <= p.maxHp / 3 + 0.01) { p.hp = p.maxHp; W.saves++; }
    if (s.stageN !== W.stage) {
      W.stats.push({ stage: W.stage, lvl: s.level ?? s.player.level ?? null, budget: s.waveBudget, spawned: s.waveSpawned, sec: Math.round((performance.now() - W.t0) / 1000), hurts: W.hurts, saves: W.saves, carSaves: W.carSaves || 0, src: W.src });
      W.stage = s.stageN; W.t0 = performance.now(); W.hurts = 0; W.saves = 0; W.carSaves = 0; W.src = {};
    }
    // Управление: держим зомби на дистанции стрельбы, идём к заданию, охраняем машину.
    const inp = window.__engine.input;
    const cv = s.convoy;
    if (cv && cv.hp > 0 && cv.hp < cv.max * 0.2) { cv.hp = cv.max * 0.6; W.carSaves = (W.carSaves || 0) + 1; }
    let mx = 0, my = 0;
    const task = s.task;
    let rx = 0, ry = 0, near = 0, dn = 1e9, nx = 0, ny = 0;
    for (const e of s.enemies) {
      if (!e.alive || e.prize || (e.hide ?? 0) >= 2) continue;
      const dx = p.x - e.x, dy = p.y - e.y; const d = Math.hypot(dx, dy) || 1;
      if (d < dn) { dn = d; nx = -dx / d; ny = -dy / d; }
      const R = e.boss ? 260 : 150;
      if (d > R) continue;
      const w = (R - d) / R * (e.boss ? 2.4 : 1);
      rx += (dx / d) * w; ry += (dy / d) * w; near++;
    }
    const car = cv && cv.hp > 0 && !cv.done ? s.tunnelCar : null;
    const go = (tx, ty, stop) => { const dx = tx - p.x, dy = ty - p.y; const d = Math.hypot(dx, dy) || 1; return d > stop ? [dx / d, dy / d] : [0, 0]; };
    if (task) { [mx, my] = go(task.x, task.y, 14); mx += rx * 0.45; my += ry * 0.45; }
    else if (car) { [mx, my] = go(car.x + 40, car.y - 70, 60); mx += rx * 0.6; my += ry * 0.6; }
    else if (near) { mx = rx; my = ry; }
    else if (dn < 1e9 && dn > 200) { mx = nx * 0.8; my = ny * 0.8; }
    else { mx = Math.sin(performance.now() / 900) * 0.3; my = Math.cos(performance.now() / 1300) * 0.3; }
    const m = Math.hypot(mx, my);
    inp.touching = m > 0.05; inp.touchX = m ? mx / Math.max(1, m) : 0; inp.touchY = m ? my / Math.max(1, m) : 0;
    if (near > 6 && Math.random() < 0.05) inp.dodgeQueued = true;
  }, 50);
});
const T0 = Date.now();
let last = 0, stuck = 0, lastStage = 1;
while (Date.now() - T0 < 40 * 60 * 1000) {
  await page.waitForTimeout(5000);
  const st = await page.evaluate(() => { const s = window.__engine.sim; return { stage: s.stageN, phase: s.phase, screen: window.__store.getState().screen, cleared: !!s.cleared, hp: s.player.hp, task: s.task ? 1 : 0, obj: s.objectiveText ? s.objectiveText() : null, enemies: s.enemies.filter((e) => e.alive).length, n: window.__bal.stats.length }; }).catch((e) => ({ err: String(e) }));
  if (st.stage !== lastStage) { lastStage = st.stage; stuck = 0; } else stuck += 5;
  if ((Date.now() - T0) / 1000 - last > 60) { last = (Date.now() - T0) / 1000; console.log("TICK", Math.round(last), JSON.stringify(st)); }
  if (st.screen === "gameover") { console.log("DEATH", JSON.stringify(st)); await page.evaluate(() => { window.__bal.deaths = (window.__bal.deaths || 0) + 1; }); break; }
  if (st.screen === "victory" || st.cleared || (st.stage >= 11 && st.phase === "clear")) { console.log("END", JSON.stringify(st)); break; }
  if (stuck > 300) { console.log("STUCK", JSON.stringify(st), JSON.stringify(await page.evaluate(() => { const s = window.__engine.sim; return { side: s.sideBoss ? [s.sideBoss.kind, Math.round(s.sideBoss.hp)] : null, kinds: s.enemies.filter((e) => e.alive).map((e) => e.kind + (e.boss ? "*" : "") + "@" + Math.round(Math.hypot(e.x - s.player.x, e.y - s.player.y))).slice(0, 12), park: s.parkFix, waveSpawned: s.waveSpawned, budget: s.waveBudget }; }))); stuck = 0; await page.evaluate(() => { const s = window.__engine.sim; s.startWave(s.stageN + 1); }); }
}
await page.waitForTimeout(3000);
const out = await page.evaluate(() => { const W = window.__bal; return [...W.stats, { stage: W.stage, sec: Math.round((performance.now() - W.t0) / 1000), hurts: W.hurts, saves: W.saves, src: W.src, open: true }]; });
for (const r of out) console.log("BAL", JSON.stringify(r));
console.log("ERRORS " + errors.length + "\n" + errors.slice(0, 8).join("\n"));
await browser.close();
