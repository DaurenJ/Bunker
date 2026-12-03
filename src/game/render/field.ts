import { ARENA, BUNKER_B, BUNKER_L, BUNKER_R, BUNKER_T, BUNKER_X, BUNKER_Y, Sim, TURRET_REBUILD } from "../world";
import { drawBunkerInside, paintBunker } from "../bunker";
import { cityOutside, dropCityGround, dropCityProps, paintCityGround, paintRoadsOutside, paintCityProps, paintCityRim, paintCityWalls } from "../city";
import { paintDirt, paintLiveGrass, paintRelief } from "../flora";
import { type Cam } from "./common";
import { drawShip, drawTunnel } from "./scene";
import { nearView } from "./light";
import { drawPonds, drawScenery, paintTiles, edgeRad, traceEdge, drawRim } from "./ground";

// Основной слой поля
export function drawField(ctx: CanvasRenderingContext2D, sim: Sim, cam: Cam, w: number, h: number, zoom: number, dpr = 1) {
  const tile = 320;
  const nowS = performance.now() / 1000;
  const vw = w / zoom + tile * 2;
  const vh = h / zoom + tile * 2;
  const x0 = Math.floor((cam.x - vw / 2) / tile) * tile;
  const y0 = Math.floor((cam.y - vh / 2) / tile) * tile;
  const x1 = cam.x + vw / 2;
  const y1 = cam.y + vh / 2;
  if (sim.street && sim.city) {
    const halfW = w / zoom / 2;
    const halfH = h / zoom / 2;
    const fl = cam.x - halfW - 40;
    const ft = cam.y - halfH - 40;
    const fr = cam.x + halfW + 40;
    const fb = cam.y + halfH + 70;
    paintCityGround(ctx, sim.city, fl, ft, fr, fb, 1, zoom * dpr);
    const city = sim.city;
    dropFieldGround();
    ctx.save();
    ctx.beginPath();
    ctx.rect(fl - 500, ft - 500, fr - fl + 1000, fb - ft + 1000);
    ctx.rect(-city.hw, -city.hh, city.hw * 2, city.hh * 2);
    // За краем — асфальт дворов и проездов, притемнённый: туда не пройти.
    ctx.fillStyle = cityOutside(ctx);
    ctx.fill("evenodd");
    // Улицы уходят дальше в город между домами.
    ctx.save();
    ctx.clip("evenodd");
    paintRoadsOutside(ctx, city);
    ctx.restore();
    ctx.fillStyle = "rgba(14, 16, 20, 0.35)";
    ctx.fill("evenodd");
    ctx.restore();
    // Предметы — поверх асфальта за краем: завал машин на выезде виден целиком.
    paintCityProps(ctx, sim.city, fl - 80, ft - 120, fr + 80, fb + 80, nowS, (p) => p.role === "getaway" || p.covers.length === 0 || p.covers.some((ci) => sim.covers[ci]?.alive));
    paintCityRim(ctx, city, fl - 400, ft - 500, fr + 400, fb + 500, sim.light, nowS);
    paintCityWalls(ctx, city, fl - 200, ft - 200, fr + 200, fb + 200, nowS);
    return;
  }
  if (sim.tunnel) {
    drawTunnel(ctx, sim.fixT, sim.bunkerWait, nowS);
    return;
  }
  if (sim.ship) {
    drawShip(ctx, nowS);
    return;
  }
  if (sim.indoors) {
    const halfW = w / zoom / 2;
    const halfH = h / zoom / 2;
    drawBunkerInside(
      ctx,
      { l: BUNKER_L, r: BUNKER_R, t: BUNKER_T, b: BUNKER_B },
      sim.fixT,
      sim.bunkerWait,
      nowS,
      { x0: cam.x - halfW - 80, y0: cam.y - halfH - 80, x1: cam.x + halfW + 80, y1: cam.y + halfH + 80 },
      { ration: sim.ration, crate: sim.crate, gunL: sim.gunL, gunR: sim.gunR },
      friendDanger(sim),
    );
    return;
  }
  if (sim.groundMix < 0.98) {
    paintTiles(ctx, sim.groundFrom, x0, y0, x1, y1, tile);
    ctx.save();
    ctx.globalAlpha = sim.groundMix;
    paintTiles(ctx, sim.ground, x0, y0, x1, y1, tile);
    ctx.restore();
  } else {
    paintTiles(ctx, sim.ground, x0, y0, x1, y1, tile);
  }
  drawPonds(ctx, sim);
  const rimR = ARENA * sim.zoneR;
  const pondTrig = sim.ponds.map((p) => ({ p, c: Math.cos(-p.rot), sn: Math.sin(-p.rot) }));
  const blocked = (gx: number, gy: number) => {
    if (Math.hypot(gx, gy) > edgeRad(rimR, Math.atan2(gy, gx)) - 10) return true;
    for (const { p, c, sn } of pondTrig) {
      const dx = gx - p.x;
      const dy = gy - p.y;
      const lx = (dx * c - dy * sn) / (p.rx + 26);
      const ly = (dx * sn + dy * c) / (p.ry + 22);
      if (lx * lx + ly * ly < 1) return true;
    }
    return false;
  };
  const halfW = w / zoom / 2;
  const halfH = h / zoom / 2;
  const fl = cam.x - halfW - 30;
  const ft = cam.y - halfH - 30;
  const fr = cam.x + halfW + 30;
  const fb = cam.y + halfH + 50;
  // Город позади — его кэши больше не нужны.
  if (cityCached) {
    dropCityGround();
    dropCityProps();
    cityCached = false;
  }
  // Грязь и рельеф неподвижны: рисуем кусками один раз и дальше копируем (раньше — каждый кадр).
  paintStaticGround(ctx, sim, fl, ft, fr, fb, zoom * dpr);
  paintLiveGrass(ctx, sim.ground, nowS, fl, ft, fr, fb, blocked);
  if (nearView(sim, BUNKER_X, BUNKER_Y)) {
    const live = sim.turrets.find((tu) => tu.alive);
    const own = sim.weapons.find((wp) => wp.id === "turret");
    paintBunker(ctx, BUNKER_X, BUNKER_Y, nowS, {
      alive: !!live,
      rise: live ? live.rise : 0,
      build: sim.turretRespawn > 0 ? 1 - sim.turretRespawn / TURRET_REBUILD : 1,
      owned: !!own,
      level: live ? live.level : own ? own.level : 0,
      tending: sim.stageN > 6,
      leaving: sim.exitWalk > 0 || sim.arrival?.stage === "door",
    });
  }
  drawScenery(ctx, sim);
  drawRim(ctx, sim, ARENA * sim.zoneR, nowS);
  if (sim.zoneR < 0.995) {
    const r = ARENA * sim.zoneR;
    ctx.save();
    ctx.beginPath();
    ctx.rect(-4200, -4200, 8400, 8400);
    traceEdge(ctx, r);
    ctx.fillStyle = "rgba(168, 32, 22, 0.34)";
    ctx.fill("evenodd");
    ctx.restore();
  }
}


/** Расстояние от механика в бункере до ближайшего живого зомби. */
function friendDanger(sim: Sim): number {
  const fx = -120;
  const fy = BUNKER_B - 113;
  let best = 1e9;
  for (const e of sim.enemies) {
    if (!e.alive) continue;
    const d = Math.hypot(e.x - fx, e.y - fy);
    if (d < best) best = d;
  }
  return best;
}


// ───────── Неподвижная земля поля кусками ─────────

const GCH = 384;
const GPAD = 30;
let cityCached = true;
const groundChunks = new Map<string, HTMLCanvasElement>();

function dropFieldGround() {
  cityCached = true;
  if (!groundChunks.size) return;
  groundChunks.clear();
  groundOrder.length = 0;
  groundKey = "";
}
const groundOrder: string[] = [];
let groundKey = "";

function paintStaticGround(ctx: CanvasRenderingContext2D, sim: Sim, l: number, t: number, r: number, b: number, pxPerWorld: number) {
  const s = Math.max(0.75, Math.min(1.25, Math.round(pxPerWorld * 4) / 4));
  // Ключ: вид земли, лужи и масштаб. Смена этапа или зума — новые куски.
  const key = `${sim.ground}|${s}|${sim.ponds.map((p) => `${Math.round(p.x)},${Math.round(p.y)},${Math.round(p.rx)}`).join(";")}`;
  if (key !== groundKey) {
    groundChunks.clear();
    groundOrder.length = 0;
    groundKey = key;
  }
  const pondTrig = sim.ponds.map((p) => ({ p, c: Math.cos(-p.rot), sn: Math.sin(-p.rot) }));
  // Граница — полная арена: за сжатой зоной всё равно красная заливка.
  const blocked = (gx: number, gy: number) => {
    if (Math.hypot(gx, gy) > edgeRad(ARENA, Math.atan2(gy, gx)) - 10) return true;
    for (const { p, c, sn } of pondTrig) {
      const dx = gx - p.x;
      const dy = gy - p.y;
      const lx = (dx * c - dy * sn) / (p.rx + 26);
      const ly = (dx * sn + dy * c) / (p.ry + 22);
      if (lx * lx + ly * ly < 1) return true;
    }
    return false;
  };
  let built = 0;
  for (let cy = Math.floor(t / GCH); cy <= Math.floor(b / GCH); cy++) {
    for (let cx = Math.floor(l / GCH); cx <= Math.floor(r / GCH); cx++) {
      const k = `${cx},${cy}`;
      let cv = groundChunks.get(k);
      if (!cv) {
        // Не больше двух новых кусков за кадр, кроме первого кадра.
        if (built >= (groundChunks.size === 0 ? 12 : 1)) continue;
        built++;
        cv = document.createElement("canvas");
        cv.width = Math.ceil((GCH + GPAD * 2) * s);
        cv.height = Math.ceil((GCH + GPAD * 2) * s);
        const g = cv.getContext("2d")!;
        g.scale(s, s);
        const x0 = cx * GCH - GPAD;
        const y0 = cy * GCH - GPAD;
        g.translate(-x0, -y0);
        const x1 = x0 + GCH + GPAD * 2;
        const y1 = y0 + GCH + GPAD * 2;
        paintDirt(g, sim.ground, x0, y0, x1, y1, blocked);
        g.save();
        const dry = new Path2D();
        dry.rect(x0 - 40, y0 - 40, x1 - x0 + 80, y1 - y0 + 80);
        for (const p of sim.ponds) dry.ellipse(p.x, p.y, p.rx + 6, p.ry + 6, p.rot, 0, Math.PI * 2);
        g.clip(dry, "evenodd");
        paintRelief(g, x0, y0, x1, y1);
        g.restore();
        groundChunks.set(k, cv);
        groundOrder.push(k);
        while (groundOrder.length > 16) groundChunks.delete(groundOrder.shift()!);
      }
      // Края кусков пересекаются на GPAD: рисуем только середину, без швов.
      ctx.drawImage(cv, GPAD * s, GPAD * s, GCH * s, GCH * s, cx * GCH, cy * GCH, GCH, GCH);
    }
  }
}
