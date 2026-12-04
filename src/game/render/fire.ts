// Огонь: струя огнемёта (частицы), горящая земля, языки пламени на зомби, машинах и деревьях.
// Мягкие пятна света готовятся один раз в маленькие картинки — рисовать их дёшево.
import type { Sim } from "../world";
import { asset } from "../asset";

type Ctx = CanvasRenderingContext2D;

/** Цвета пламени от самого горячего к остывающему. */
const HEAT: [number, number, number][] = [
  [255, 250, 215],
  [255, 214, 90],
  [255, 140, 36],
  [232, 70, 18],
  [140, 30, 10],
];

const blobs: HTMLCanvasElement[] = [];
let smokeBlob: HTMLCanvasElement | null = null;

function makeBlob(r: number, g: number, b: number, soft: number) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const x = c.getContext("2d")!;
  const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, `rgba(${r},${g},${b},1)`);
  gr.addColorStop(soft, `rgba(${r},${g},${b},0.55)`);
  gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
  x.fillStyle = gr;
  x.fillRect(0, 0, 64, 64);
  return c;
}

function blob(i: number): HTMLCanvasElement {
  if (!blobs.length) for (const [r, g, b] of HEAT) blobs.push(makeBlob(r, g, b, 0.38));
  return blobs[Math.max(0, Math.min(HEAT.length - 1, i))]!;
}

function smoke(): HTMLCanvasElement {
  smokeBlob ??= makeBlob(46, 42, 40, 0.5);
  return smokeBlob;
}

/** Мягкое светящееся пятно (режим «lighter» включает вызывающий). */
function glow(ctx: Ctx, heat: number, x: number, y: number, r: number, a: number) {
  if (a <= 0.01 || r <= 0.5) return;
  ctx.globalAlpha = Math.min(1, a);
  ctx.drawImage(blob(heat), x - r, y - r, r * 2, r * 2);
}

// ───────── Нарисованные листы ─────────
// fire-ground: 8 вариантов костра в ряд (кадр 100×128, основание внизу);
// fire-jet: 6 вариантов струи в ряд (кадр 416×160, сопло слева посередине).
// Кадры — не анимация, а варианты: между соседними плавно перетекаем, пламя колышется без рывков.
const ART = { ground: { n: 8, w: 100, h: 128 }, jet: { n: 6, w: 416, h: 160 } };
let groundArt: HTMLImageElement | null = null;
let jetArt: HTMLImageElement | null = null;
// Картинки начала: только что загоревшийся костёр и первый клуб огня из ствола.
let groundStart: HTMLImageElement | null = null;
let jetStart: HTMLImageElement | null = null;
let artStarted = false;

export function loadFireArt(): void {
  if (artStarted || typeof Image === "undefined") return;
  artStarted = true;
  const load = (src: string, put: (im: HTMLImageElement) => void) => {
    const im = new Image();
    im.onload = () => {
      // Распаковываем заранее: иначе первый показ картинки даёт рывок.
      void im
        .decode()
        .catch(() => {})
        .finally(() => put(im));
    };
    im.src = asset(src);
  };
  load("sprites/fire-ground.webp", (im) => (groundArt = im));
  load("sprites/fire-jet.webp", (im) => (jetArt = im));
  load("sprites/fire-ground-start.webp", (im) => (groundStart = im));
  load("sprites/fire-jet-start.webp", (im) => (jetStart = im));
}

/** Плавный переход между вариантами: два соседних кадра и доля второго. */
function blend(n: number, t: number): [number, number, number] {
  const f = ((t % n) + n) % n;
  const i = Math.floor(f);
  return [i, (i + 1) % n, f - i];
}

// ───────── Языки пламени (горящий зомби, укрытие, машина, земля) ─────────

/** Один язык: снаружи оранжевый, внутри жёлтый, кончик пляшет. */
function tongue(ctx: Ctx, x: number, y: number, w: number, h: number, sway: number) {
  ctx.beginPath();
  ctx.moveTo(x - w, y);
  ctx.bezierCurveTo(x - w * 1.1, y - h * 0.45, x - w * 0.2 + sway * 0.5, y - h * 0.7, x + sway, y - h);
  ctx.bezierCurveTo(x + w * 0.35 + sway * 0.4, y - h * 0.6, x + w * 1.1, y - h * 0.4, x + w, y);
  ctx.quadraticCurveTo(x, y + w * 0.45, x - w, y);
  ctx.fill();
}

// Языки пламени заранее нарисованы в 12 кадров (один круг анимации) — дальше только копируем.
const FRAMES = 12;
const FS = 2.5; // пикселей кадра на единицу мира: хватает до зума ×2.5
const FW = 40;
const FH = 46;
const FBASE = 40; // где у кадра основание огня
let frames: HTMLCanvasElement[] = [];

function bakeFrames() {
  frames = [];
  for (let f = 0; f < FRAMES; f++) {
    const c = document.createElement("canvas");
    c.width = FW * FS;
    c.height = FH * FS;
    const g = c.getContext("2d")!;
    g.scale(FS, FS);
    const u = f / FRAMES;
    for (let i = 0; i < 3; i++) {
      // Целые частоты — анимация замыкается в круг без скачка.
      const ph = Math.PI * 2 * u * (2 + i) + i * 2.1;
      const off = (i - 1) * 6;
      const h = (i === 1 ? 26 : 16) * (0.86 + 0.14 * Math.sin(ph) + 0.06 * Math.sin(ph * 2 + 1));
      const w = i === 1 ? 6.5 : 4.6;
      const sway = Math.sin(ph + 0.7) * 3.4;
      const x = FW / 2 + off;
      g.fillStyle = "rgba(228, 78, 20, 0.92)";
      tongue(g, x, FBASE, w, h, sway);
      g.fillStyle = "rgba(255, 176, 50, 0.95)";
      tongue(g, x, FBASE, w * 0.62, h * 0.7, sway * 0.7);
      g.fillStyle = "rgba(255, 244, 196, 0.95)";
      tongue(g, x, FBASE, w * 0.3, h * 0.38, sway * 0.4);
    }
    frames.push(c);
  }
}

// Костёр заранее запечён в 16 кадров (плавные переходы между вариантами листа + отсвет)
// в уменьшенном размере: каждый огонь — одна картинка, без смешивания «lighter». Так огонь не тормозит.
const BAKE_N = 16;
const BAKE_PX = 1.8; // пикселей кадра на единицу мира при s = 1
const BAKE_L = 15; // поле кадра в единицах мира: влево/вправо от основания
const BAKE_UP = 37; // вверх от основания
const BAKE_DN = 4; // вниз от основания (отсвет)
const baked: HTMLCanvasElement[] = [];

function bakeBlaze(): boolean {
  if (baked.length) return true;
  if (!groundArt) return false;
  const g = ART.ground;
  const W = Math.ceil(BAKE_L * 2 * BAKE_PX);
  const H = Math.ceil((BAKE_UP + BAKE_DN) * BAKE_PX);
  for (let k = 0; k < BAKE_N; k++) {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const x = c.getContext("2d")!;
    x.scale(BAKE_PX, BAKE_PX);
    x.translate(BAKE_L, BAKE_UP);
    // Отсвет — обычным смешиванием, мягким пятном под пламенем.
    x.globalAlpha = 0.3;
    x.drawImage(blob(2), -15, -22, 30, 26);
    const h = 36;
    const w = (h * g.w) / g.h;
    const [i, j, f] = blend(g.n, (k / BAKE_N) * g.n);
    x.globalAlpha = 1;
    x.drawImage(groundArt, i * g.w, 0, g.w, g.h, -w / 2, -h, w, h);
    x.globalAlpha = f;
    x.drawImage(groundArt, j * g.w, 0, g.w, g.h, -w / 2, -h, w, h);
    baked.push(c);
  }
  return true;
}

/**
 * Пламя размером s (1 — как у горящего зомби) с основанием в (x, y).
 * seed разводит соседние огни, чтобы они не плясали одинаково.
 * age — сколько секунд огонь уже горит: в первые полсекунды он только разгорается.
 */
export function drawBlaze(ctx: Ctx, x: number, y: number, s: number, t: number, seed = 0, smoky = true, age = 9) {
  if (s <= 0.02) return;
  if (!frames.length) bakeFrames();
  const ga = ctx.globalAlpha;
  if (smoky) {
    // Дым: один клуб поднимается и тает.
    const q = (t * 0.7 + seed * 0.37) % 1;
    ctx.globalAlpha = (1 - q) * 0.3;
    const r = (8 + q * 18) * s;
    ctx.drawImage(smoke(), x + Math.sin(t * 1.7 + seed) * 6 * s * q - r, y - (22 + q * 46) * s - r, r * 2, r * 2);
  }
  const st = groundStart && age < 0.5 ? 1 - Math.max(0, Math.min(1, (age - 0.22) / 0.28)) : 0;
  if (bakeBlaze()) {
    const k = 1 + Math.sin(t * 9 + seed * 3) * 0.04;
    const fr = baked[Math.floor((((t * 9 + seed * 5.3) / 8) * BAKE_N) % BAKE_N + BAKE_N) % BAKE_N]!;
    if (st < 1) {
      ctx.globalAlpha = 1 - st;
      ctx.drawImage(fr, x - BAKE_L * s * k, y - BAKE_UP * s * k, BAKE_L * 2 * s * k, (BAKE_UP + BAKE_DN) * s * k);
    }
    // Начало: маленький язычок растёт и перетекает в полный костёр.
    if (st > 0 && groundStart) {
      const sh = 36 * s * (0.45 + Math.min(1, age / 0.3) * 0.4);
      ctx.globalAlpha = st;
      ctx.drawImage(groundStart, x - sh / 2, y - sh, sh, sh);
    }
  } else {
    const fr = frames[Math.floor(((t * 14 + seed * 7.3) % FRAMES + FRAMES) % FRAMES)]!;
    ctx.globalAlpha = 0.97;
    ctx.drawImage(fr, x - (FW / 2) * s, y - FBASE * s, FW * s, FH * s);
  }
  ctx.globalAlpha = ga;
}

// ───────── Струя огнемёта ─────────

let lastT = 0;
let onT = 0;
let offT = 1;
let lastAng = 0;

/**
 * Струя огнемёта: нарисованный язык пламени от сопла до точки на земле, куда бьёт огонь.
 * back — слой: струя вверх по экрану рисуется за героем, остальные — перед ним.
 */
export function drawFlameJet(ctx: Ctx, sim: Sim, back = false) {
  const now = performance.now() / 1000;
  const dt = Math.min(0.05, Math.max(0, now - (lastT || now)));
  lastT = now;
  const p = sim.player;
  const on = sim.flameT > 0 && p.alive;
  if (on) {
    onT += dt;
    offT = 0;
    lastAng = p.facing;
  } else {
    onT = 0;
    offT += dt;
  }
  // Гаснет за 0,15 с после того, как огонь перестал литься.
  const fade = on ? 1 : 1 - offT / 0.15;
  if (fade <= 0 || !jetArt) return;
  const ang = on ? p.facing : lastAng;
  const ca = Math.cos(ang);
  const sa = Math.sin(ang);
  if ((sa < -0.25) !== back) return;
  const mz = sim.muzzleOff[0];
  const nx = p.x + (mz?.x ?? ca * 20);
  const ny = p.y + (mz?.y ?? -18);
  const reach = sim.flameReach;
  // Струя бьёт из сопла вниз, в точку на земле на дальности огня.
  const ex = p.x + ca * reach;
  const ey = p.y + sa * reach;
  const len = Math.hypot(ex - nx, ey - ny) * Math.min(1, 0.25 + onT / 0.12) * 1.12;
  const fan = Math.acos(Math.min(0.99, Math.max(-1, sim.flameDot || 0.9)));
  const j = ART.jet;
  const h = ((len * j.h) / j.w) * (0.75 + fan * 0.7);
  const [i0, i1, f] = blend(j.n, now * 12);
  ctx.save();
  // Отсвет на земле под струёй.
  ctx.globalCompositeOperation = "lighter";
  glow(ctx, 2, p.x + ca * reach * 0.55, p.y + sa * reach * 0.55, reach * 0.6, 0.2 * fade);
  ctx.globalCompositeOperation = "source-over";
  ctx.translate(nx, ny);
  ctx.rotate(Math.atan2(ey - ny, ex - nx));
  // Начало: из ствола вырывается клуб огня, затем вытягивается в струю.
  const puff = jetStart && on ? 1 - Math.max(0, Math.min(1, (onT - 0.07) / 0.15)) : 0;
  const jetA = fade * (1 - puff * 0.85);
  ctx.globalAlpha = jetA;
  ctx.drawImage(jetArt, i0 * j.w, 0, j.w, j.h, -4, -h / 2, len, h);
  ctx.globalAlpha = jetA * f;
  ctx.drawImage(jetArt, i1 * j.w, 0, j.w, j.h, -4, -h / 2, len, h);
  if (puff > 0 && jetStart) {
    const ph = Math.max(h, 34) * (0.55 + Math.min(1, onT / 0.08) * 0.5);
    const pw = (ph * jetStart.width) / jetStart.height;
    ctx.globalAlpha = fade * puff;
    ctx.drawImage(jetStart, -3, -ph / 2, pw, ph);
  }
  // Сопло: яркий язычок там, где огонь вырывается из ствола.
  ctx.globalCompositeOperation = "lighter";
  const flick = 0.85 + Math.sin(now * 47) * 0.1 + Math.sin(now * 31) * 0.05;
  glow(ctx, 1, 0, 0, 13 * flick, 0.55 * fade);
  glow(ctx, 0, 0, 0, 6 * flick, 0.7 * fade);
  ctx.restore();
}

// ───────── Горящая земля ─────────

type Mark = { x: number; y: number; r: number; t: number };
const marks: Mark[] = [];
const seen = new WeakMap<object, number>();
const MARK_LIFE = 6;
/** Больше языков огня за кадр не рисуем: глазу хватает, а телефон не тормозит. */
const BLAZE_CAP = 14;
const drawn: number[] = [];

/** Земля горит, где прошла струя; после огня остаётся чёрная подпалина. */
export function drawGroundFire(ctx: Ctx, sim: Sim) {
  const now = performance.now() / 1000;
  // Подпалины (рисуются под всем остальным огнём).
  for (const s of sim.scorches) {
    if (!s.alive) continue;
    const last = seen.get(s);
    // Новый огонь (или переиспользованный с полным запасом) — новая подпалина.
    if (last === undefined || s.ttl > last + 0.01) {
      if (marks.length >= 24) marks.shift();
      marks.push({ x: s.x, y: s.y, r: s.r, t: now });
    }
    seen.set(s, s.ttl);
  }
  ctx.save();
  // Огонь мягкий — дорогое сглаживание картинок ему не нужно.
  ctx.imageSmoothingQuality = "low";
  const spot = scorchSpot();
  for (let i = marks.length - 1; i >= 0; i--) {
    const m = marks[i]!;
    const age = now - m.t;
    if (age > MARK_LIFE) {
      marks.splice(i, 1);
      continue;
    }
    const k = Math.min(1, age / 0.4) * (1 - Math.max(0, (age - MARK_LIFE * 0.6) / (MARK_LIFE * 0.4)));
    ctx.globalAlpha = 0.42 * k;
    // Подпалина — готовая картинка тёмного пятна (дешевле, чем рисовать эллипс).
    ctx.drawImage(spot, m.x - m.r * 1.15, m.y + 2 - m.r * 0.5, m.r * 2.3, m.r);
  }
  ctx.globalAlpha = 1;
  // Только то, что на экране; когда огней много — по одному языку на пятно.
  const m = ctx.getTransform();
  const z = Math.hypot(m.a, m.b) || 1;
  const vx0 = -m.e / z - 60;
  const vy0 = -m.f / z - 60;
  const vx1 = vx0 + ctx.canvas.width / z + 120;
  const vy1 = vy0 + ctx.canvas.height / z + 120;
  let lit = 0;
  for (const s of sim.scorches) if (s.alive) lit++;
  // Много огней — по одному языку на пятно и без дыма: дым и второй язык закрашивают много экрана.
  const lean = lit > 3;
  // Пятна, почти накрытые уже нарисованным огнём, не рисуем — снаружи разницы не видно.
  drawn.length = 0;
  for (const s of sim.scorches) {
    if (!s.alive) continue;
    if (s.x < vx0 || s.x > vx1 || s.y < vy0 || s.y > vy1) continue;
    let covered = false;
    for (let i = 0; i < drawn.length; i += 3) {
      const dx = drawn[i]! - s.x;
      const dy = drawn[i + 1]! - s.y;
      const rr = Math.max(drawn[i + 2]!, s.r) * 0.75;
      if (dx * dx + dy * dy < rr * rr) {
        covered = true;
        break;
      }
    }
    if (covered) continue;
    if (drawn.length >= BLAZE_CAP * 3) break;
    drawn.push(s.x, s.y, s.r);
    const k = Math.max(0, s.ttl / s.max);
    // Разгорается быстро, гаснет к концу.
    const life = Math.min(1, (1 - k) * 6) * Math.min(1, k * 2.2);
    const seed = s.x * 0.071 + s.y * 0.113;
    const size = (s.r / 18) * (0.55 + life * 0.6);
    const age = (1 - k) * s.max;
    if (lean) {
      drawBlaze(ctx, s.x, s.y, size * 1.1, now, seed, false, age);
      continue;
    }
    drawBlaze(ctx, s.x + s.r * 0.3, s.y + 3, size * 0.75, now, seed + 2, false, age - 0.08);
    drawBlaze(ctx, s.x - s.r * 0.15, s.y - 1, size, now, seed, true, age);
  }
  ctx.restore();
}

let spotCv: HTMLCanvasElement | null = null;
/** Тёмное овальное пятно подпалины (одно на всю игру). */
function scorchSpot(): HTMLCanvasElement {
  if (spotCv) return spotCv;
  const c = document.createElement("canvas");
  c.width = 48;
  c.height = 22;
  const g = c.getContext("2d")!;
  g.fillStyle = "#140c08";
  g.beginPath();
  g.ellipse(24, 11, 23, 10, 0, 0, Math.PI * 2);
  g.fill();
  spotCv = c;
  return c;
}
