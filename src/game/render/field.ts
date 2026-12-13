import { drawGraffiti } from "./graffiti";
import { ARENA, BUNKER_B, BUNKER_L, BUNKER_R, BUNKER_T, BUNKER_X, BUNKER_Y, Sim, TURRET_REBUILD } from "../world";
import { drawBunkerInside, paintBunker } from "../bunker";
import { dropCityGround, dropCityProps, dropCityRim, paintCityGround, paintCityProps, paintCityRim, paintCityWalls } from "../city";
import { paintDirt, paintLiveGrass, paintRelief } from "../flora";
import { type Cam } from "./common";
import { fieldPattern } from "./fieldArt";
import { drawShip, drawTunnel, drawTunnelJam } from "./scene";
import { nearView } from "./light";
import { drawPonds, drawScenery, paintTiles, edgeRad, traceEdge, drawShore, fillOutsideZone } from "./ground";
import { drawBridge } from "./bridge";

// Основной слой поля

const __T = (ctx: CanvasRenderingContext2D, n: string, f: () => void) => { const a = performance.now(); f(); ctx.getImageData(0, 0, 1, 1); const w = window as any; const r = w.__rt || (w.__rt = {}); r[n] = (r[n] || 0) + performance.now() - a; };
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
    drawGraffiti(ctx, sim, fl, ft, fr, fb);
    const city = sim.city;
    dropFieldGround();
    // Асфальт и улицы за краем карты нарисованы прямо в кусках земли (paintChunk).
    // Предметы — поверх асфальта за краем: завал машин на выезде виден целиком.
    paintCityProps(ctx, sim.city, fl - 80, ft - 120, fr + 80, fb + 80, nowS, (p) => p.role === "getaway" || p.covers.length === 0 || p.covers.some((ci) => sim.covers[ci]?.alive));
    paintCityRim(ctx, city, fl - 400, ft - 500, fr + 400, fb + 500, sim.light, nowS);
    paintCityWalls(ctx, city, fl - 200, ft - 200, fr + 200, fb + 200, nowS);
    return;
  }
  if (sim.tunnel) {
    __T(ctx, "t.tunnel", () => { drawTunnel(ctx, sim.fixT, sim.bunkerWait, nowS, sim.dozer.open); });
    drawGraffiti(ctx, sim, x0, y0, x1, y1);
    __T(ctx, "t.jam", () => { drawTunnelJam(ctx, sim, nowS); });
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
      sim.doorFix(),
      sim.bunkerWait,
      nowS,
      { x0: cam.x - halfW - 80, y0: cam.y - halfH - 80, x1: cam.x + halfW + 80, y1: cam.y + halfH + 80 },
      { ration: sim.ration, crate: sim.crate, gunL: sim.gunL, gunR: sim.gunR },
      friendDanger(sim),
      sim.stageN === 6,
    );
    return;
  }
  // Основа земли «запечена» в куски вместе с грязью (paintStaticGround): отдельная заливка на весь экран
  // была лишним проходом, на телефоне один из самых дорогих. Без картинки основы — старый путь.
  const baseArt = !!fieldPattern(ctx, sim.ground, 300);
  if (!baseArt) paintTiles(ctx, sim.ground, x0, y0, x1, y1, tile);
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
    dropCityRim();
    cityCached = false;
  }
  // Грязь и рельеф неподвижны: рисуем кусками один раз и дальше копируем (раньше — каждый кадр).
  // Приезд из туннеля: заранее готовим землю на всём пути машины до бункера.
  const ride = sim.arrival;
  const car = sim.tunnelCar;
  const warm = ride && car && ride.where === "field" ? (ride.stage === "drive" ? Math.max(0, car.y - 230) : 0) : -1;
  __T(ctx, "f.ground", () => { sim.groundWait = paintStaticGround(ctx, sim, fl, ft, fr, fb, zoom * dpr, warm, baseArt); });
  if (sim.groundMix < 0.98) {
    // Смена вида земли между уровнями: старая основа тает поверх новой.
    ctx.save();
    ctx.globalAlpha = 1 - sim.groundMix;
    paintTiles(ctx, sim.groundFrom, x0, y0, x1, y1, tile);
    ctx.restore();
  }
  __T(ctx, "f.ponds", () => { drawPonds(ctx, sim); });
  __T(ctx, "f.grass", () => { paintLiveGrass(ctx, sim.ground, nowS, fl, ft, fr, fb, blocked, `${groundKey}|${Math.round(ARENA * sim.zoneR)}`); });
  if (nearView(sim, BUNKER_X, BUNKER_Y)) {
    const live = sim.turrets.find((tu) => tu.alive);
    const own = sim.weapons.find((wp) => wp.id === "turret");
    __T(ctx, "f.bunker", () => paintBunker(ctx, BUNKER_X, BUNKER_Y, nowS, {
      alive: !!live,
      rise: live ? live.rise : 0,
      build: sim.turretRespawn > 0 ? 1 - sim.turretRespawn / TURRET_REBUILD : 1,
      owned: !!own,
      level: live ? live.level : own ? own.level : 0,
      tending: sim.stageN > 6,
      leaving: sim.exitWalk > 0 || sim.arrival?.stage === "door",
    }));
  }
  __T(ctx, "f.scenery", () => { drawScenery(ctx, sim); });
  // Поле — остров: вокруг вода, с юга мост (на уровне с машиной его взрывают).
  __T(ctx, "f.shore", () => { drawShore(ctx, sim, ARENA, nowS); });
  __T(ctx, "f.bridge", () => { drawBridge(ctx, sim, ft, fb, nowS); });
  if (sim.zoneR < 0.995) {
    const r = ARENA * sim.zoneR;
    fillOutsideZone(ctx, r, "rgba(168, 32, 22, 0.34)");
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

const GCH = 256;
const GPAD = 30;
/** Сколько кусков держим: экран + запас по краю. */
const GCAP = 96;
let cityCached = true;
const groundChunks = new Map<string, HTMLCanvasElement>();

function dropFieldGround() {
  cityCached = true;
  if (!groundChunks.size) return;
  groundChunks.clear();
  groundKey = "";
}
let groundKey = "";
let groundS = 0;

/** warm ≥ 0: камера ещё поднимется на warm — строим и этот путь (по 12 мс за кадр). Возвращает, сколько кусков не готово. */
function paintStaticGround(ctx: CanvasRenderingContext2D, sim: Sim, l: number, t: number, r: number, b: number, pxPerWorld: number, warm = -1, base = false): number {
  // Масштаб кусков с запасом: «удар» зумом при взрыве не должен перестраивать всю землю.
  const raw = Math.max(0.75, Math.min(1, pxPerWorld));
  // Масштаб выбираем один раз: телефон на ходу меняет чёткость экрана (подстройка под скорость),
  // и раньше каждая такая смена выкидывала все куски — вся земля строилась заново, отсюда рывки.
  if (!groundS) groundS = Math.round(raw * 4) / 4;
  const s = groundS;
  // Ключ: вид земли, лужи и масштаб. Смена этапа или зума — новые куски.
  const key = `${sim.ground}|${s}|${base ? 1 : 0}|${sim.ponds.map((p) => `${Math.round(p.x)},${Math.round(p.y)},${Math.round(p.rx)}`).join(";")}`;
  if (key !== groundKey) {
    groundChunks.clear();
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
  const build = (cx: number, cy: number) => {
    const cv = document.createElement("canvas");
    cv.width = Math.ceil((GCH + GPAD * 2) * s);
    cv.height = Math.ceil((GCH + GPAD * 2) * s);
    const g = cv.getContext("2d")!;
    g.scale(s, s);
    const x0 = cx * GCH - GPAD;
    const y0 = cy * GCH - GPAD;
    g.translate(-x0, -y0);
    const x1 = x0 + GCH + GPAD * 2;
    const y1 = y0 + GCH + GPAD * 2;
    if (base) {
      const art = fieldPattern(g, sim.ground, 300);
      if (art) {
        g.fillStyle = art;
        g.fillRect(x0, y0, x1 - x0, y1 - y0);
      }
    }
    paintDirt(g, sim.ground, x0, y0, x1, y1, blocked);
    g.save();
    const dry = new Path2D();
    dry.rect(x0 - 40, y0 - 40, x1 - x0 + 80, y1 - y0 + 80);
    for (const p of sim.ponds) dry.ellipse(p.x, p.y, p.rx + 6, p.ry + 6, p.rot, 0, Math.PI * 2);
    g.clip(dry, "evenodd");
    paintRelief(g, x0, y0, x1, y1);
    g.restore();
    groundChunks.set(`${cx},${cy}`, cv);
    // Самые старые — первые в Map: выкидываем их.
    while (groundChunks.size > GCAP) groundChunks.delete(groundChunks.keys().next().value!);
    return cv;
  };
  // Новые куски строим по времени: не больше ~4 мс за кадр (на телефоне один кусок — уже заметная пауза).
  const t0 = performance.now();
  const first = groundChunks.size === 0;
  let built = 0;
  // Пустая земля на месте недостроенного куска не видна как дыра (там основа), поэтому
  // даже в самом начале строим по времени, а не всё разом: раньше первый кадр на поле замирал.
  const canBuild = () => (warm >= 0 || first ? performance.now() - t0 < 12 : (built === 0 && !base) || performance.now() - t0 < 4);
  let missing = 0;
  const gl = Math.floor(l / GCH);
  const gt = Math.floor(t / GCH);
  const gr = Math.floor(r / GCH);
  const gb = Math.floor(b / GCH);
  for (let cy = gt; cy <= gb; cy++) {
    for (let cx = gl; cx <= gr; cx++) {
      const k = `${cx},${cy}`;
      let cv = groundChunks.get(k);
      if (cv) {
        // Освежаем место в очереди: видимые куски не выкидываются.
        groundChunks.delete(k);
        groundChunks.set(k, cv);
      } else {
        if (!canBuild()) {
          missing++;
          // Кусок ещё не готов: хотя бы основа земли, без дыры.
          const art = base ? fieldPattern(ctx, sim.ground, 300) : null;
          if (art) {
            ctx.fillStyle = art;
            ctx.fillRect(cx * GCH, cy * GCH, GCH, GCH);
          }
          continue;
        }
        built++;
        cv = build(cx, cy);
      }
      // Края кусков пересекаются на GPAD: рисуем только середину, без швов.
      ctx.drawImage(cv, GPAD * s, GPAD * s, GCH * s, GCH * s, cx * GCH, cy * GCH, GCH, GCH);
    }
  }
  if (warm >= 0) {
    // Путь машины и ещё по куску запаса со всех сторон: герой выходит, камера чуть сдвигается.
    const wt = Math.floor((t - warm) / GCH) - 1;
    for (let cy = wt; cy <= gb + 1; cy++) {
      for (let cx = gl - 1; cx <= gr + 1; cx++) {
        if (groundChunks.has(`${cx},${cy}`)) continue;
        if (!canBuild()) { missing++; continue; }
        build(cx, cy);
      }
    }
    return missing;
  }
  // Запас вокруг экрана: строим заранее, пока есть время в кадре, — при движении кусок уже готов.
  if (first) return missing;
  {
    const ring = 1;
    for (let cy = gt - ring; cy <= gb + ring; cy++) {
      for (let cx = gl - ring; cx <= gr + ring; cx++) {
        if (cx >= gl && cx <= gr && cy >= gt && cy <= gb) continue;
        if (groundChunks.has(`${cx},${cy}`)) continue;
        // Один кусок запаса за кадр и только если кадр ещё лёгкий.
        if (performance.now() - t0 > 3) return missing;
        build(cx, cy);
        return missing;
      }
    }
  }
  return missing;
}
