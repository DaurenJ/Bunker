import { drawBlaze } from "../render/fire";

/** Когда загорелась вещь (для картинки «только что загорелось»). */
const litAt = new WeakMap<object, number>();
import { drawHeroCar, drawWreckArt, heroCarReady, wreckArtReady } from "../render/heroCar";
import { carArtReady, drawCarArt } from "./carArt";
import { car34Ready, drawCar34 } from "./carArt34";
import { type Ctx, type CityProp, type City, SPEC, isVehicle } from "./model";
import { hashSeed } from "./paint";
import { drawVehicle } from "./vehicles";
import { drawSmall } from "./small";
import { blockArtReady, blockSize, drawBlock } from "./blockArt";
import { drawSmallArt } from "./smallArt";

// Кэш спрайтов и отрисовка предметов
// Кэш спрайтов в 1.5× (было 2×): меньше памяти на телефонах.
const SK = 1.5;

let spriteGen = -1;


// ───────── Рисование: предметы ─────────

const sprites = new Map<string, { cv: HTMLCanvasElement; w: number; h: number; k: number }>();


/** Нарисованная картинка вместо машины из кода: целая — своя, сгоревшая — остов из туннеля. */
const BLOCKS = new Set(["collapse", "sinkhole", "junk"]);

function hasArt(p: CityProp, wreck: boolean): boolean {
  if (BLOCKS.has(p.type)) return blockArtReady(p);
  if (!isVehicle(p.type)) return false;
  const burnt = wreck || p.dmg > 0.85;
  if (burnt) return SPEC[p.type]!.len <= 130 && wreckArtReady();
  return carArtReady(p.type);
}

function spriteKey(p: CityProp, wreck: boolean) {
  return `${p.id}:${wreck ? 1 : 0}:${hasArt(p, wreck) ? 1 : 0}`;
}

function spriteFor(p: CityProp, wreck: boolean) {
  const key = spriteKey(p, wreck);
  const hit = sprites.get(key);
  if (hit) return hit;
  const isVeh = isVehicle(p.type);
  const sp = SPEC[p.type];
  const blk = BLOCKS.has(p.type) ? blockSize(p) : null;
  const w = blk ? blk[0] : isVeh ? sp!.len + 70 : p.type === "lamp" ? 96 : p.type === "busstop" ? 100 : p.type === "fence" ? 230 : p.type === "rubble" ? 130 : 90;
  const h = blk ? blk[1] : isVeh ? sp!.wid + 56 : p.type === "lamp" ? 96 : p.type === "fence" ? 50 : p.type === "rubble" ? 90 : 70;
  const cv = document.createElement("canvas");
  cv.width = Math.ceil(w * SK);
  cv.height = Math.ceil(h * SK);
  const g = cv.getContext("2d")!;
  g.scale(SK, SK);
  g.translate(w / 2, h / 2);
  if (isVeh && hasArt(p, wreck)) {
    if (wreck || p.dmg > 0.85) drawWreckArt(g, p.id, 0, 0, 0, sp!.len);
    else drawCarArt(g, p.type, sp!.len, sp!.wid);
  } else if (isVeh) drawVehicle(g, p, wreck);
  else if (blk) drawBlock(g, p);
  else drawSmall(g, p, wreck);
  const e = { cv, w, h, k: SK };
  sprites.set(key, e);
  return e;
}


const spriteBudget = { n: 0 };


/**
 * Предметы города: каждый нарисован в свою картинку при первом показе и дальше копируется.
 * alive(i, j) — стоит ли круг-«покрытие» j у предмета i (сломанные машины превращаются в обгоревшие остовы).
 */
export function paintCityProps(
  ctx: Ctx,
  city: City,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  t: number,
  standing: (prop: CityProp) => boolean,
  budget = 6,
) {
  if (spriteGen !== city.gen) {
    sprites.clear();
    spriteGen = city.gen;
  }
  spriteBudget.n = 0;
  // Сначала то, что стоит дальше (меньше y) — чтобы нижние перекрывали верхние.
  const list: CityProp[] = [];
  for (const p of city.props) {
    const reach = isVehicle(p.type) ? SPEC[p.type]!.len : BLOCKS.has(p.type) || p.type === "post" ? (p.size ?? 80) : 80;
    if (p.x < x0 - reach || p.x > x1 + reach || p.y < y0 - reach || p.y > y1 + reach) continue;
    list.push(p);
  }
  list.sort((a, b) => a.y - b.y);
  for (const p of list) {
    const wreck = isVehicle(p.type) && !standing(p);
    if (drawSmallArt(ctx, p)) continue;
    // Машины в 3/4 — картинкой нужного направления, без поворота.
    if (isVehicle(p.type) && p.role !== "getaway" && car34Ready(p.type) && drawCar34(ctx, p.type, p.x, p.y, p.ang, wreck || p.dmg > 0.85, { stain: hashSeed(p.seed + 7) })) continue;
    const key = spriteKey(p, wreck);
    if (!sprites.has(key)) {
      if (spriteBudget.n >= budget) continue;
      spriteBudget.n++;
    }
    if (p.role === "getaway" && drawHeroCar(ctx, p.x, p.y, p.ang, t, (p.drive ?? 0) > 0.05, false, !!p.heroDoor)) continue;
    const s = spriteFor(p, wreck);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.ang);
    ctx.drawImage(s.cv, -s.w / 2, -s.h / 2, s.w, s.h);
    ctx.restore();
  }
  // Едущая машина: свет фар и пыль из-под колёс.
  for (const p of list) {
    if (!p.drive || p.drive <= 0.05) continue;
    // Машина героя рисует свои фары сама.
    if (p.role === "getaway" && heroCarReady()) continue;
    const k = Math.min(1, p.drive);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const fx = p.x + Math.cos(p.ang) * SPEC[p.type]!.len * 0.5;
    const fy = p.y + Math.sin(p.ang) * SPEC[p.type]!.len * 0.5;
    const cone = ctx.createRadialGradient(fx, fy, 4, fx + Math.cos(p.ang) * 60, fy + Math.sin(p.ang) * 60, 130);
    cone.addColorStop(0, `rgba(255, 244, 190, ${(0.5 * k).toFixed(3)})`);
    cone.addColorStop(1, "rgba(255, 244, 190, 0)");
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.arc(fx, fy, 150, p.ang - 0.38, p.ang + 0.38);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    for (let i = 0; i < 6; i++) {
      const q = (t * 2.2 + i / 6) % 1;
      const bx = p.x - Math.cos(p.ang) * (SPEC[p.type]!.len * 0.5 + q * 90);
      const by = p.y - Math.sin(p.ang) * (SPEC[p.type]!.len * 0.5 + q * 90);
      ctx.fillStyle = `rgba(170, 156, 130, ${((1 - q) * 0.4 * k).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(bx + Math.sin(i * 2.1) * 8, by + Math.cos(i * 1.7) * 6, 5 + q * 22, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Рухнувший дом горит: несколько очагов по куче и столб дыма.
  for (const p of list) {
    if (p.type !== "collapse" || !p.fire) continue;
    const w = p.size ?? 200;
    for (let i = 0; i < 6; i++) {
      const k = (t * 0.3 + i / 6 + hashSeed(p.seed + i)) % 1;
      ctx.fillStyle = `rgba(60, 58, 60, ${((1 - k) * 0.38).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.x + (hashSeed(p.seed + i * 5) - 0.5) * w * 0.6 + Math.sin(t + i) * 6 * k, p.y - 20 - k * 120, 10 + k * 30, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 4; i++) {
      const fx = p.x + (hashSeed(p.seed + i * 7) - 0.5) * w * 0.55;
      const fy = p.y + (hashSeed(p.seed + i * 11) - 0.5) * w * 0.2;
      const h = 22 + Math.sin(t * 11 + i * 2 + p.seed) * 6;
      const gl = ctx.createRadialGradient(fx, fy - 8, 2, fx, fy - 8, 46);
      gl.addColorStop(0, "rgba(255, 150, 60, 0.35)");
      gl.addColorStop(1, "rgba(255, 150, 60, 0)");
      ctx.fillStyle = gl;
      ctx.fillRect(fx - 46, fy - 54, 92, 92);
      ctx.fillStyle = "rgba(255, 120, 30, 0.75)";
      ctx.beginPath();
      ctx.moveTo(fx - 9, fy);
      ctx.quadraticCurveTo(fx - 3, fy - h * 0.7, fx + Math.sin(t * 8 + i) * 3, fy - h);
      ctx.quadraticCurveTo(fx + 4, fy - h * 0.5, fx + 9, fy);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(255, 230, 150, 0.8)";
      ctx.beginPath();
      ctx.ellipse(fx, fy - 4, 3, h * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  // Живые детали: мигалки, дым, огонь.
  for (const p of list) {
    if (!isVehicle(p.type)) continue;
    const wreck = !standing(p);
    const sp = SPEC[p.type]!;
    const burning = p.fire || wreck || (p.burnT ?? 0) > 0;
    if (p.lights && !wreck) {
      const ph = Math.floor(t * 4 + p.seed) % 2;
      for (const sd of [-1, 1]) {
        const on = (sd > 0) === (ph === 0);
        const px = p.x + Math.cos(p.ang + Math.PI / 2) * sd * 9 + Math.cos(p.ang) * 2;
        const py = p.y + Math.sin(p.ang + Math.PI / 2) * sd * 9 + Math.sin(p.ang) * 2;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const col = sd > 0 ? "255, 60, 50" : "70, 130, 255";
        const gr = ctx.createRadialGradient(px, py, 1, px, py, on ? 46 : 8);
        gr.addColorStop(0, `rgba(${col}, ${on ? 0.7 : 0.15})`);
        gr.addColorStop(1, `rgba(${col}, 0)`);
        ctx.fillStyle = gr;
        ctx.fillRect(px - 48, py - 48, 96, 96);
        ctx.restore();
      }
    }
    if (burning && (p.fire || (p.burnT ?? 0) > 0 || hashSeed(p.seed) < 0.4)) {
      for (let i = 0; i < 4; i++) {
        const k = (t * 0.35 + i / 4 + hashSeed(p.seed + i)) % 1;
        ctx.fillStyle = `rgba(70, 70, 74, ${((1 - k) * 0.32).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x + Math.cos(p.ang) * (hashSeed(p.seed + i * 3) - 0.5) * sp.len * 0.5 + Math.sin(t + i) * 4 * k, p.y - 14 - k * 70, 6 + k * 16, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    const lit = (p.burnT ?? 0) > 0;
    if ((p.fire && !wreck) || lit) {
      // Огонь по всей машине: три очага от капота до багажника.
      const k = p.fire ? 1 : Math.min(1, (p.burnT ?? 0) / 1.2);
      for (let i = 0; i < 3; i++) {
        const fx = p.x + Math.cos(p.ang) * (i - 1) * sp.len * 0.26;
        const fy = p.y + Math.sin(p.ang) * (i - 1) * sp.len * 0.14 - 10;
        drawBlaze(ctx, fx, fy, (i === 1 ? 1.15 : 0.85) * k, t, p.seed + i * 3.7, i === 1);
      }
    }
  }
  // Горят от огнемёта и прочие предметы (скамейки, киоски, урны).
  for (const p of list) {
    if (isVehicle(p.type)) continue;
    if (!((p.burnT ?? 0) > 0)) {
      litAt.delete(p);
      continue;
    }
    // Огонь подливают каждый кадр, поэтому возраст считаем от первой искры.
    let at = litAt.get(p);
    if (at === undefined) litAt.set(p, (at = t));
    drawBlaze(ctx, p.x, p.y - 4, Math.min(1, (p.burnT ?? 0) / 1.2) * 0.95, t, p.seed, true, t - at);
  }
}


/** Освободить кэш спрайтов предметов города. */
export function dropCityProps(): void {
  sprites.clear();
  spriteGen = -1;
}
