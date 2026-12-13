// Отрисовка мира. Здесь только точка входа renderWorld; слои лежат в render/*.ts.
import { drawCat, drawPigeons } from "./render/fun";
import { drawGagFx, drawPeels } from "./render/gags";
import { Sim } from "./world";
import { drawWeather, lightningAt, weatherAt } from "./weather";
import { setFloraMotion, setFloraWind, setPushers } from "./flora";
import { type Cam } from "./render/common";
import { drawIndoorMood, drawTunnelCar, drawHeli } from "./render/scene";
import { drawGrade, drawPointers, drawScreenFx, drawVignette } from "./render/light";
import { drawField } from "./render/field";
import { drawGirl } from "./render/girlArt";
import { drawWells, drawGems, drawDrops } from "./render/pickups";
import { drawFinds } from "./render/storyArt";
import { drawPops } from "./render/comic";
import { drawGulls } from "./render/gulls";
import { drawEnemyBullets, drawFriendBullets } from "./render/bullets";
import { drawEnemies } from "./render/zombie";
import { drawCovers } from "./render/props";
import { drawBunkerWallsFront } from "./render/wallArt";
import { drawDoorFront } from "./bunkerInterior";
import { drawPlayer } from "./render/hero";
import { drawFlameJet, drawGroundFire } from "./render/fire";
import { drawTele, drawLamp, drawTurrets, drawOrbit, drawParticles, drawFloaters, drawBolts, drawQuakeGround, drawQuakeWave, drawHurtMarks, drawMissiles, drawRMarks, drawConvoyCar, drawTaskMark, drawConvoyGround, convoyBurntReady, drawForts, drawVeraFight } from "./render/effects";

export { type Cam, CAM_SPAN } from "./render/common";
export { drawCinema } from "./render/ground";
export { ZOMBIE_PAL, ZOMBIE_RUNNER, drawZombieBody, drawZombie } from "./render/zombie";
export { drawHero } from "./render/hero";
export { drawOrbit } from "./render/effects";


let arriveFade = 0;
let fadeAt = 0;


const __T = (ctx: CanvasRenderingContext2D, n: string, f: () => void) => { const a = performance.now(); f(); ctx.getImageData(0, 0, 1, 1); const w = window as any; const r = w.__rt || (w.__rt = {}); r[n] = (r[n] || 0) + performance.now() - a; };
export function renderWorld(
  ctx: CanvasRenderingContext2D,
  sim: Sim,
  cam: Cam,
  w: number,
  h: number,
  t: number,
  reduced: boolean,
  dpr: number,
) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // В городе весь экран закрывают непрозрачные куски земли — лишняя заливка не нужна.
  if (!(sim.street && sim.city)) {
    ctx.fillStyle = "#4d5a32";
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  }
  const zoom = cam.zoom || 1;
  setFloraMotion(reduced);
  const wx = weatherAt(sim.stageN, sim.stageT);
  setFloraWind(wx.wind);
  setPushers(
    [sim.player, ...sim.allies.filter((a) => a.connected), ...sim.enemies.filter((e) => e.alive && e.kind !== "block")],
    sim.player.x,
    sim.player.y,
    24,
  );
  const z = zoom * dpr;
  ctx.imageSmoothingEnabled = true;
  // "medium" — сглаживание с mip-уровнями: картинки так же чистые, но заметно дешевле "high".
  ctx.imageSmoothingQuality = "medium";
  ctx.setTransform(z, 0, 0, z, Math.round((w / 2) * dpr - cam.x * z), Math.round((h / 2) * dpr - cam.y * z));

  __T(ctx, "drawField", () => drawField(ctx, sim, cam, w, h, zoom, dpr));
  const ride = sim.ride ?? (sim.city && sim.city.getaway >= 0 ? sim.city.props[sim.city.getaway] : null);
  const carWear = (s: Sim): 0 | 1 | 2 => {
    const cv = s.convoy;
    if (!cv) return 0;
    const k = cv.hp / cv.max;
    return k < 0.3 ? 2 : k < 0.65 ? 1 : 0;
  };
  const burnt = !!sim.convoy && sim.convoy.hp <= 0 && convoyBurntReady();
  if (sim.tunnelCar && !burnt && !sim.street && (sim.tunnel || !sim.indoors)) drawTunnelCar(ctx, sim.tunnelCar.x, sim.tunnelCar.y, sim.tunnelCar.ang, ride, t, (!!sim.arrival && (sim.arrival.stage === "drive" || sim.arrival.stage === "depart" || sim.arrival.stage === "sit")) || (!!sim.convoy && sim.convoy.v > 1), (sim.tunnel && sim.tunnelHold > 0) || (!!sim.convoy && sim.convoy.hp <= 0), !!sim.tunnelCar.door, carWear(sim));
  __T(ctx, "drawConvoyGround", () => drawConvoyGround(ctx, sim));
  __T(ctx, "drawCovers", () => drawCovers(ctx, sim));
  // Горящая земля — под зомби: они проходят сквозь огонь.
  __T(ctx, "drawGroundFire", () => drawGroundFire(ctx, sim));
  __T(ctx, "drawQuakeGround", () => drawQuakeGround(ctx, sim, t));
  __T(ctx, "drawWells", () => drawWells(ctx, sim, t));
  __T(ctx, "drawGems", () => drawGems(ctx, sim, t));
  __T(ctx, "drawDrops", () => drawDrops(ctx, sim, t));
  __T(ctx, "drawFinds", () => drawFinds(ctx, sim, t));
  __T(ctx, "drawForts", () => drawForts(ctx, sim));
  __T(ctx, "drawRMarks", () => drawRMarks(ctx, sim, t));
  __T(ctx, "drawPeels", () => drawPeels(ctx, sim, t));
  __T(ctx, "drawEnemies", () => drawEnemies(ctx, sim, t));
  __T(ctx, "drawGagFx", () => drawGagFx(ctx, sim, t));
  __T(ctx, "drawPigeons", () => drawPigeons(ctx, sim, t));
  __T(ctx, "drawCat", () => drawCat(ctx, sim, t));
  __T(ctx, "drawConvoyCar", () => drawConvoyCar(ctx, sim, t));
  __T(ctx, "drawTaskMark", () => drawTaskMark(ctx, sim, t));
  __T(ctx, "drawEnemyBullets", () => drawEnemyBullets(ctx, sim));
  __T(ctx, "drawFriendBullets", () => drawFriendBullets(ctx, sim, t));
  __T(ctx, "drawTurrets", () => drawTurrets(ctx, sim));
  __T(ctx, "drawVeraFight", () => drawVeraFight(ctx, sim, t));
  __T(ctx, "drawTele", () => drawTele(ctx, sim));
  __T(ctx, "drawOrbit", () => drawOrbit(ctx, sim, t, 0));
  // Струя вверх по экрану — за героем.
  __T(ctx, "drawFlameJet", () => drawFlameJet(ctx, sim, true));
  __T(ctx, "drawPlayer", () => drawPlayer(ctx, sim, t));
  __T(ctx, "drawHurtMarks", () => drawHurtMarks(ctx, sim));
  __T(ctx, "drawMissiles", () => drawMissiles(ctx, sim, t));
  if (sim.indoors && !sim.street && !sim.tunnel) {
    const bodies = [{ x: sim.player.x, y: sim.player.y }];
    for (const e of sim.enemies) if (e.alive) bodies.push({ x: e.x, y: e.y });
    drawBunkerWallsFront(ctx, bodies);
    drawDoorFront(ctx, sim.doorFix(), performance.now() / 1000);
  }
  // Механик бежит к вертолёту (под винтом, поэтому до него).
  if (sim.heli && sim.heli.gs === 1) {
    const hl = sim.heli;
    const moving = hl.stage === "walk" || hl.stage === "board";
    drawGirl(ctx, moving ? "run" : "wave", Math.floor(t * (moving ? 12 : 6)), hl.gx, hl.gy, moving && hl.gvx < 0);
  }
  if (sim.heli) drawHeli(ctx, sim.heli.x, sim.heli.y, sim.heli.alt, sim.heli.rotor, sim.heli);
  __T(ctx, "drawFlameJet", () => drawFlameJet(ctx, sim));
  __T(ctx, "drawLamp", () => drawLamp(ctx, sim));
  __T(ctx, "drawOrbit", () => drawOrbit(ctx, sim, t, 1));
  __T(ctx, "drawQuakeWave", () => drawQuakeWave(ctx, sim));
  __T(ctx, "drawBolts", () => drawBolts(ctx, sim));
  __T(ctx, "drawParticles", () => drawParticles(ctx, sim));
  __T(ctx, "drawFloaters", () => drawFloaters(ctx, sim));
  __T(ctx, "drawGulls", () => drawGulls(ctx, sim, t));
  __T(ctx, "drawPops", () => drawPops(ctx, sim));

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  // Экранные слои — плавные градиенты, растянутые на весь экран: простого сглаживания хватает.
  ctx.imageSmoothingQuality = "low";

  // В поле днём края почти не затемняем: должно быть светло.
  const field = !sim.indoors && !sim.street && !sim.tunnel && sim.biome === "day";
  __T(ctx, "drawVignette", () => drawVignette(ctx, w, h, sim.attract ? 0 : field ? 0.06 : 0.22 + sim.light * 0.15));
  if (sim.indoors && !sim.street && !sim.tunnel) drawIndoorMood(ctx, w, h);
  // Туннель, мотор заглох: аварийный красный свет пульсирует.
  if (sim.tunnel && sim.tunnelHold > 0 && !reduced) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 5);
    ctx.save();
    const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.25, w / 2, h / 2, Math.max(w, h) * 0.75);
    g.addColorStop(0, "rgba(255,40,30,0)");
    g.addColorStop(1, `rgba(200,20,20,${(0.18 + pulse * 0.22).toFixed(3)})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
  else drawWeather(ctx, w, h, wx, lightningAt(sim.stageN, sim.stageT, wx.storm), sim.light, cam.x, cam.y, zoom, t, reduced, !sim.indoors && !sim.ship);
  __T(ctx, "drawGrade", () => drawGrade(ctx, sim, cam, w, h, t, reduced));
  __T(ctx, "drawScreenFx", () => drawScreenFx(ctx, sim, w, h, t, reduced));
  // Приезд на поле: пока земля готовится — чёрный экран, потом мягко проявляется.
  const now = performance.now();
  const fdt = Math.min(0.1, (now - fadeAt) / 1000);
  fadeAt = now;
  if (sim.arrival?.where === "field" && sim.arrival.stage === "drive" && sim.groundWait > 0) arriveFade = 1;
  else arriveFade = Math.max(0, arriveFade - fdt / 0.4);
  if (arriveFade > 0) {
    ctx.fillStyle = `rgba(0,0,0,${arriveFade.toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
  }
  // Выезд из города «как в кино»: чёрные полосы и затемнение.
  if (sim.cine > 0) {
    const bar = Math.round(h * 0.1 * sim.cine);
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, w, bar);
    ctx.fillRect(0, h - bar, w, bar);
  }
  if (sim.fade > 0) {
    ctx.fillStyle = `rgba(0,0,0,${Math.min(1, sim.fade).toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
  }
  drawPointers(ctx, sim, cam, w, h, t);
}
