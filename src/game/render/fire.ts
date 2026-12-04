// Огонь: струя огнемёта (частицы), горящая земля, языки пламени на зомби, машинах и деревьях.
// Мягкие пятна света готовятся один раз в маленькие картинки — рисовать их дёшево.
import type { Sim } from "../world";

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

/**
 * Пламя размером s (1 — как у горящего зомби) с основанием в (x, y).
 * seed разводит соседние огни, чтобы они не плясали одинаково.
 */
export function drawBlaze(ctx: Ctx, x: number, y: number, s: number, t: number, seed = 0, smoky = true) {
  if (s <= 0.02) return;
  if (!frames.length) bakeFrames();
  const ga = ctx.globalAlpha;
  const gc = ctx.globalCompositeOperation;
  if (smoky) {
    // Дым поднимается и тает.
    for (let i = 0; i < 2; i++) {
      const q = (t * 0.7 + i / 2 + seed * 0.37) % 1;
      ctx.globalAlpha = (1 - q) * 0.3;
      const r = (8 + q * 18) * s;
      ctx.drawImage(smoke(), x + Math.sin(t * 1.7 + i * 2 + seed) * 6 * s * q - r, y - (22 + q * 46) * s - r, r * 2, r * 2);
    }
  }
  // Отсвет вокруг огня.
  ctx.globalCompositeOperation = "lighter";
  glow(ctx, 2, x, y - 8 * s, 24 * s, 0.4);
  ctx.globalCompositeOperation = gc;
  const fr = frames[Math.floor(((t * 14 + seed * 7.3) % FRAMES + FRAMES) % FRAMES)]!;
  ctx.globalAlpha = 0.97;
  ctx.drawImage(fr, x - (FW / 2) * s, y - FBASE * s, FW * s, FH * s);
  ctx.globalAlpha = ga;
}

// ───────── Струя огнемёта ─────────

type Bit = { x: number; y: number; vx: number; vy: number; ox: number; oy: number; age: number; max: number; size: number; spin: number; smoke: boolean };
const bits: Bit[] = [];
const BIT_CAP = 240;
let ring = 0;
let lastT = 0;

function spawn(b: Partial<Bit> & Pick<Bit, "x" | "y" | "vx" | "vy" | "max" | "size">) {
  let q: Bit | undefined;
  if (bits.length < BIT_CAP) {
    q = { x: 0, y: 0, vx: 0, vy: 0, ox: 0, oy: 0, age: 0, max: 1, size: 1, spin: 0, smoke: false };
    bits.push(q);
  } else {
    // Пул полон — по кругу занимаем места (старые частицы к этому времени почти погасли).
    q = bits[ring]!;
    ring = (ring + 1) % bits.length;
  }
  Object.assign(q, { ox: 0, oy: 0, age: 0, spin: Math.random() * 6.28, smoke: false }, b);
}

/** Струя огня из сопла: сотни языков летят вперёд, раскаляются добела у ствола и остывают в дым. */
export function drawFlameJet(ctx: Ctx, sim: Sim) {
  const now = performance.now() / 1000;
  const dt = Math.min(0.05, Math.max(0, now - (lastT || now)));
  lastT = now;
  const p = sim.player;
  const on = sim.flameT > 0 && p.alive;
  const mz = sim.muzzleOff[0];
  const reach = sim.flameReach;
  const fan = Math.acos(Math.min(0.99, Math.max(-1, sim.flameDot || 0.9)));
  const ang = p.facing;
  const ca = Math.cos(ang);
  const sa = Math.sin(ang);
  if (on && dt > 0) {
    // Летит за ~0.34 с; к концу пути замедляется (воздух), поэтому скорость чуть выше «дальность/время».
    const life = 0.34;
    const speed = (reach / life) * 1.25;
    const n = Math.round(Math.min(16, 9 * (dt * 60)));
    for (let i = 0; i < n; i++) {
      const a = ang + (Math.random() - 0.5) * fan * 1.25;
      const sp = speed * (0.82 + Math.random() * 0.3);
      const back = Math.random() * dt;
      spawn({
        x: p.x + ca * 8 + Math.cos(a) * sp * back,
        y: p.y + sa * 8 + Math.sin(a) * sp * back,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        ox: mz?.x ?? 0,
        oy: mz?.y ?? -18,
        max: life * (0.85 + Math.random() * 0.3),
        size: 6.5 + Math.random() * 5,
      });
    }
  }
  // Движение: сопротивление воздуха; высота сопла опускается к земле; хвост пламени поднимается.
  const drag = Math.exp(-dt * 3.2);
  for (const b of bits) {
    if (b.age >= b.max) continue;
    b.age += dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.vx *= drag;
    b.vy *= drag;
    const f = Math.exp(-dt * 7);
    b.ox *= f;
    b.oy *= f;
    if (b.smoke) b.oy -= 26 * dt;
    else if (b.age / b.max > 0.55) b.oy -= 40 * dt;
    // Остывшее пламя оставляет клуб дыма.
    if (!b.smoke && b.age >= b.max && Math.random() < 0.35) {
      spawn({ x: b.x, y: b.y, vx: b.vx * 0.15, vy: b.vy * 0.15, max: 0.7 + Math.random() * 0.5, size: 10 + Math.random() * 6, smoke: true });
      bits[bits.length - 1]!.oy = b.oy - 6;
    }
  }
  const alive = bits.some((b) => b.age < b.max);
  if (!alive && !on) return;
  ctx.save();
  // Дым — обычным смешиванием, под пламенем.
  for (const b of bits) {
    if (!b.smoke || b.age >= b.max) continue;
    const k = b.age / b.max;
    const r = b.size * (1 + k * 1.6);
    ctx.globalAlpha = Math.sin(k * Math.PI) * 0.34;
    ctx.drawImage(smoke(), b.x + b.ox - r, b.y + b.oy - r, r * 2, r * 2);
  }
  // Тело пламени — обычным смешиванием: на светлой земле «сложение» засвечивает всё добела.
  for (const b of bits) {
    if (b.smoke || b.age >= b.max) continue;
    const k = b.age / b.max;
    const r = b.size * (0.7 + k * 2.4);
    const heat = Math.min(4, 1 + Math.floor(k * 3.6));
    const a = (k < 0.12 ? k / 0.12 : 1 - (k - 0.12) / 0.88) * 0.42;
    glow(ctx, heat, b.x + b.ox, b.y + b.oy, r * 1.25, a);
  }
  ctx.globalCompositeOperation = "lighter";
  // Отсвет струи на земле.
  if (on) glow(ctx, 2, p.x + ca * reach * 0.55, p.y + sa * reach * 0.55, reach * 0.7, 0.16);
  // Горячая сердцевина — только в первой половине пути.
  for (const b of bits) {
    if (b.smoke || b.age >= b.max) continue;
    const k = b.age / b.max;
    if (k > 0.55) continue;
    const r = b.size * (0.5 + k * 1.6);
    glow(ctx, k < 0.2 ? 0 : 1, b.x + b.ox, b.y + b.oy, r, (1 - k / 0.55) * 0.22);
  }
  // Ствол: язычок у сопла и яркое горячее ядро в начале струи.
  if (on) {
    const nx = p.x + (mz?.x ?? 0);
    const ny = p.y + (mz?.y ?? -18);
    const flick = 0.85 + Math.sin(now * 47) * 0.1 + Math.sin(now * 31) * 0.05;
    glow(ctx, 1, nx, ny, 16 * flick, 0.6);
    glow(ctx, 0, nx, ny, 7 * flick, 0.8);
  }
  ctx.restore();
}

// ───────── Горящая земля ─────────

type Mark = { x: number; y: number; r: number; t: number };
const marks: Mark[] = [];
const seen = new WeakMap<object, number>();
const MARK_LIFE = 9;

/** Земля горит, где прошла струя; после огня остаётся чёрная подпалина. */
export function drawGroundFire(ctx: Ctx, sim: Sim) {
  const now = performance.now() / 1000;
  // Подпалины (рисуются под всем остальным огнём).
  for (const s of sim.scorches) {
    if (!s.alive) continue;
    const last = seen.get(s);
    // Новый огонь (или переиспользованный с полным запасом) — новая подпалина.
    if (last === undefined || s.ttl > last + 0.01) {
      if (marks.length >= 48) marks.shift();
      marks.push({ x: s.x, y: s.y, r: s.r, t: now });
    }
    seen.set(s, s.ttl);
  }
  ctx.save();
  for (let i = marks.length - 1; i >= 0; i--) {
    const m = marks[i]!;
    const age = now - m.t;
    if (age > MARK_LIFE) {
      marks.splice(i, 1);
      continue;
    }
    const k = Math.min(1, age / 0.4) * (1 - Math.max(0, (age - MARK_LIFE * 0.6) / (MARK_LIFE * 0.4)));
    ctx.globalAlpha = 0.42 * k;
    ctx.fillStyle = "#140c08";
    ctx.beginPath();
    ctx.ellipse(m.x, m.y + 2, m.r * 1.15, m.r * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  for (const s of sim.scorches) {
    if (!s.alive) continue;
    const k = Math.max(0, s.ttl / s.max);
    // Разгорается быстро, гаснет к концу.
    const life = Math.min(1, (1 - k) * 6) * Math.min(1, k * 2.2);
    const seed = s.x * 0.071 + s.y * 0.113;
    const size = (s.r / 18) * (0.55 + life * 0.6);
    drawBlaze(ctx, s.x + s.r * 0.3, s.y + 3, size * 0.75, now, seed + 2, false);
    drawBlaze(ctx, s.x - s.r * 0.15, s.y - 1, size, now, seed, true);
  }
}
