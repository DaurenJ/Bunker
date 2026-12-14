// Картинки приколов: слетевшая каска (кадры героя + сама каска), голуби, рыжий кот, шапки зомби.
import { asset, keepDecoded, type Pic } from "../asset";
import { HERO8_PX } from "./heroArt";
import type { Sim } from "../world";
import { KNOCK_TIME } from "../sim/fun";

type Fr = readonly (readonly [number, number, number, number, number, number])[];
const KNOCK: Fr = [[2, 0, 130, 207, 60.5, 205.0], [134, 0, 121, 172, 65.7, 169.9], [257, 0, 114, 173, 49.4, 171.5], [373, 0, 121, 170, 58.9, 168.0], [496, 0, 111, 179, 54.9, 177.9], [609, 0, 110, 160, 55.7, 158.0]];
const PIGEON: Fr = [[2, 0, 52, 44, 26, 43.6], [56, 0, 51, 34, 25.5, 33.4], [109, 0, 52, 52, 26, 51.0], [163, 0, 53, 61, 26.5, 60.3], [218, 0, 54, 69, 27, 68.2], [274, 0, 55, 53, 27.5, 52.6], [331, 0, 56, 54, 28, 53.5], [389, 0, 54, 65, 27, 64.5]];
const HATS: Fr = [[2, 0, 51, 55, 25.5, 54.0], [55, 0, 47, 46, 23.5, 45.1], [104, 0, 56, 45, 22, 43.7], [162, 0, 47, 45, 23.5, 43.7], [211, 0, 47, 43, 23.5, 42.4], [260, 0, 38, 59, 19, 58.2], [300, 0, 56, 40, 28, 38.9], [358, 0, 50, 47, 25, 46.2]];
const CAT: Fr = [[2, 0, 120, 118, 60, 116.3], [124, 0, 117, 109, 58.5, 108.0], [243, 0, 127, 99, 63.5, 97.9], [372, 0, 128, 109, 64, 108.0], [502, 0, 125, 113, 62.5, 112.0], [629, 0, 120, 117, 60, 115.9]];

const SNEEZE: Fr = [[2, 0, 87, 163, 45.4, 162.4], [91, 0, 99, 163, 51.9, 161.9], [192, 0, 117, 156, 58.0, 154.9], [311, 0, 85, 162, 41.0, 161.0]];
const pics: Record<string, Pic | null> = { knock: null, pigeon: null, hats: null, cat: null, helmet: null, sneeze: null };
let started = false;

export function loadFunArt(): void {
  if (started || typeof Image === "undefined") return;
  started = true;
  for (const k of Object.keys(pics)) {
    const img = new Image();
    img.onload = () => keepDecoded(img, (src) => (pics[k] = src));
    img.src = asset(`sprites/fun/${k}.webp`);
  }
}

/** Кадр из атласа ногами (низом) в (x, y); k — масштаб к игровым единицам. */
function cell(ctx: CanvasRenderingContext2D, pic: Pic, fr: Fr[number], x: number, y: number, k: number, flip = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -k : k, k);
  ctx.drawImage(pic, fr[0], fr[1], fr[2], fr[3], -fr[4], -fr[5], fr[2], fr[3]);
  ctx.restore();
}

export const knockReady = () => !!pics.knock && !!pics.helmet;

/** Герой без каски: кадры по времени + каска, кружащаяся над ним и падающая обратно. */
export function drawKnock(ctx: CanvasRenderingContext2D, sim: Sim, t: number) {
  const p = sim.player;
  const el = KNOCK_TIME - sim.knockT;
  const f = el < 0.18 ? 0 : el < 0.45 ? 1 : el < 0.7 ? 2 : el < 0.95 ? 3 : el < 1.15 ? 4 : 5;
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ctx.beginPath();
  ctx.ellipse(p.x, p.y - 2, 20, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  cell(ctx, pics.knock!, KNOCK[f]!, p.x, p.y, 1 / HERO8_PX);
  // Каска в воздухе: на первом кадре уже нарисована в листе, на 5–6 — снова на голове.
  if (f >= 1 && f <= 3) {
    const up = el < 0.7 ? Math.min(1, (el - 0.18) / 0.25) : 1 - (el - 0.7) / 0.25;
    const hy = p.y - 70 - up * 70;
    const h = pics.helmet!;
    ctx.save();
    ctx.translate(p.x + Math.sin(el * 7) * 8, hy);
    ctx.rotate(el * 14);
    ctx.drawImage(h, -h.width / 2 / 1.6, -h.height / 2 / 1.6, h.width / 1.6, h.height / 1.6);
    ctx.restore();
  }
}

/** Шапка на голове зомби (рисуется в той же позе, что и он). */
export function drawHat(ctx: CanvasRenderingContext2D, e: { x: number; y: number; r: number; hat?: number; phase: number; vx: number }, t: number) {
  const pic = pics.hats;
  if (!pic || !e.hat) return;
  const fr = HATS[e.hat - 1]!;
  // Голова — на высоте ~2.1 радиуса; шапка чуть подпрыгивает на шагу.
  const bob = Math.abs(Math.sin(e.phase * 9)) * 2;
  const k = (e.r * 1.25) / fr[2];
  ctx.save();
  ctx.translate(e.x + (e.vx < 0 ? -1 : 1) * e.r * 0.05, e.y - e.r * 2.05 - bob);
  ctx.rotate(Math.sin(e.phase * 4.5) * 0.08);
  cell(ctx, pic, fr, 0, 0, k);
  ctx.restore();
}

export function drawPigeons(ctx: CanvasRenderingContext2D, sim: Sim, t: number) {
  const pic = pics.pigeon;
  if (!pic || !sim.street) return;
  const k = 0.62;
  for (const g of sim.pigeons) {
    if (!g.alive) continue;
    let f: number;
    if (g.fly === 0) f = Math.sin(t * 2 + g.peck * 3) > 0.6 ? 1 : 0;
    else if (g.fly < 0.25) f = g.fly < 0.12 ? 2 : 3;
    else f = 4 + (Math.floor(g.fly * 14) % 4);
    if (g.z > 2) {
      ctx.fillStyle = "rgba(0,0,0,0.2)";
      ctx.beginPath();
      ctx.ellipse(g.x, g.y, 8, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    cell(ctx, pic, PIGEON[f]!, g.x, g.y - g.z, k, g.fly > 0 ? g.vx < 0 : Math.sin(g.peck * 5) < 0);
  }
}

export function drawCat(ctx: CanvasRenderingContext2D, sim: Sim, t: number) {
  const c = sim.cat;
  const pic = pics.cat;
  if (!c || !pic) return;
  // Сидит и дразнит — замирает и смотрит на толпу.
  const f = c.stop > 0 ? 0 : Math.floor(c.t * 14) % CAT.length;
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.beginPath();
  ctx.ellipse(c.x, c.y, 22, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  cell(ctx, pic, CAT[f]!, c.x, c.y + 2 - (c.stop > 0 ? Math.abs(Math.sin(t * 8)) * 5 : 0), 0.42, c.stop > 0 ? c.vx > 0 : c.vx < 0);
}

export const sneezeReady = () => !!pics.sneeze;

/** Чих: «а…» (0), «а-а-а…» (1), АПЧХИ с облаком (2), вытирает нос (3). Брызги — в сторону взгляда. */
export function drawSneeze(ctx: CanvasRenderingContext2D, sim: Sim) {
  const p = sim.player;
  const f = sim.sneezeT > 0 ? (sim.sneezeT > 0.4 ? 0 : 1) : sim.sneezePost > 0.5 ? 2 : 3;
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ctx.beginPath();
  ctx.ellipse(p.x, p.y - 2, 20, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Дрожь перед чихом, кивок на самом чихе.
  const shake = sim.sneezeT > 0 ? Math.sin(performance.now() * 0.06) * 1.2 : 0;
  cell(ctx, pics.sneeze!, SNEEZE[f]!, p.x + shake, p.y, 1 / HERO8_PX, Math.cos(p.facing) < 0);
}

// Вороны: атлас 4×2 (верхний ряд — машет крыльями, нижний — парит).
let crowPic: HTMLImageElement | null = null;
let crowAsked = false;
export function drawCrows(ctx: CanvasRenderingContext2D, sim: Sim, t: number) {
  if (!sim.crows.length) return;
  if (!crowAsked && typeof Image !== "undefined") {
    crowAsked = true;
    const im = new Image();
    im.onload = () => (crowPic = im);
    im.src = asset("sprites/crow.webp");
  }
  const pic = crowPic;
  if (!pic) return;
  const cw = pic.width / 4;
  const ch = pic.height / 2;
  for (const [i, c] of sim.crows.entries()) {
    if (!c.alive) continue;
    const flying = c.fly > 0;
    // Сидит: крылья сложены (кадр 2), подпрыгивает и клюёт; летит: взмахи, потом парит.
    let fx = 2;
    let fy = 0;
    if (flying) {
      if (c.fly < 1.2 || Math.sin(c.t * 2 + i) > 0.3) fx = Math.floor(c.t * 14 + i) % 4;
      else {
        fx = Math.floor(c.t * 3 + i) % 4;
        fy = 1;
      }
    }
    const size = flying ? 46 : 34;
    const hop = flying ? 0 : Math.max(0, Math.sin(c.t * 3 + i * 1.7)) * 4;
    const alpha = flying ? Math.max(0, Math.min(1, (4.5 - c.fly) / 0.8)) : 1;
    ctx.globalAlpha = alpha * 0.25;
    ctx.fillStyle = "#000";
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, size * 0.28 * (1 / (1 + c.z / 160)), size * 0.09, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = alpha;
    ctx.save();
    ctx.translate(c.x, c.y - c.z - hop - size * 0.4);
    const left = flying ? c.vx < 0 : Math.sin(c.t * 0.7 + i) < 0;
    if (left) ctx.scale(-1, 1);
    // Клюёт: наклон вперёд.
    if (!flying && Math.sin(c.t * 2.3 + i) > 0.8) ctx.rotate(0.35);
    ctx.drawImage(pic, fx * cw, fy * ch, cw, ch, -size / 2, -size / 2, size, size);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}
