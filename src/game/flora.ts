import { drawFieldObj, fieldPattern } from "./render/fieldArt";
// Растительность: деревья, кусты, трава, цветы.
// Только рисование — никакой игровой логики. Всё считается из времени и позиции,
// поэтому состояния хранить не нужно.

type Ctx = CanvasRenderingContext2D;

export type FloraKind = "field" | "desert" | "meadow";

type Pusher = { x: number; y: number; r: number };

let calm = 1;
const pushers: Pusher[] = [];
let pushN = 0;

/** «Меньше движения» из настроек: ветер и покачивания слабее. */
export function setFloraMotion(reduced: boolean) {
  calm = reduced ? 0.3 : 1;
}

let windBoost = 0;

/** Сила ветра от погоды: 0 штиль, 1 гроза. Деревья, кусты и трава качаются сильнее. */
export function setFloraWind(k: number) {
  windBoost = k;
}

/** Кто сейчас мнёт траву и кусты: игрок, союзники и ближние враги. */
export function setPushers(
  list: { x: number; y: number; r?: number; alive?: boolean }[],
  cx: number,
  cy: number,
  limit = 48,
) {
  pushN = 0;
  for (const b of list) {
    if (pushN >= limit) break;
    if (b.alive === false) continue;
    if (Math.abs(b.x - cx) > 820 || Math.abs(b.y - cy) > 1040) continue;
    let p = pushers[pushN];
    if (!p) {
      p = { x: 0, y: 0, r: 0 };
      pushers[pushN] = p;
    }
    p.x = b.x;
    p.y = b.y;
    p.r = b.r ?? 14;
    pushN++;
  }
}

function hash(i: number) {
  const n = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return n - Math.floor(n);
}

/** Порыв ветра в точке мира: примерно от -1 до 1, бежит волной по полю. */
export function wind(x: number, y: number, t: number) {
  const slow = Math.sin(t * 1.15 + x * 0.0065 + y * 0.0032);
  const quick = Math.sin(t * 2.6 - x * 0.012 + y * 0.008) * 0.3;
  const gust = Math.max(0, Math.sin(t * 0.45 + x * 0.002 - y * 0.0015)) * 0.5;
  return (slow * 0.55 + quick + gust) * calm * (1 + windBoost * 1.5);
}

let pressOut = 0;

/**
 * Наклон от тех, кто рядом: -1..1 по горизонтали (от них).
 * Заодно кладёт в pressOut силу придавливания 0..1.
 */
function bend(x: number, y: number, reach: number) {
  let lean = 0;
  let press = 0;
  for (let i = 0; i < pushN; i++) {
    const p = pushers[i]!;
    const dx = x - p.x;
    const dy = y - p.y;
    const lim = reach + p.r;
    if (Math.abs(dx) > lim || Math.abs(dy) > lim) continue;
    const d = Math.hypot(dx, dy);
    if (d >= lim) continue;
    const k = 1 - d / lim;
    const side = dx === 0 ? 0 : dx > 0 ? 1 : -1;
    lean += side * k * (0.4 + 0.6 * Math.min(1, Math.abs(dx) / (lim * 0.5)));
    if (k > press) press = k;
  }
  pressOut = press;
  return Math.max(-1, Math.min(1, lean));
}

function shade(ctx: Ctx, x: number, y: number, rx: number, ry: number, a = 0.3) {
  ctx.fillStyle = `rgba(22, 30, 12, ${a})`;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

// ───────────────────────── Деревья ─────────────────────────

type Palette = { out: string; dark: string; mid: string; lite: string; bark: string; barkDark: string };

const TREE_PALETTES: Palette[] = [
  { out: "#14381a", dark: "#1f5a2a", mid: "#2f8a38", lite: "#6cc24a", bark: "#7a4c28", barkDark: "#4e2f18" },
  { out: "#17401e", dark: "#26652c", mid: "#3a9a3c", lite: "#86d256", bark: "#7e5230", barkDark: "#52331c" },
  { out: "#1a3a1c", dark: "#2c5a28", mid: "#4a8c34", lite: "#a4cf5a", bark: "#6e4626", barkDark: "#45291a" },
];
const BURNT: Palette = { out: "#1e120a", dark: "#3a2414", mid: "#6a3a18", lite: "#e07a30", bark: "#3a2414", barkDark: "#241608" };

// Шарики кроны: x, y (в долях радиуса от центра кроны), радиус, фаза покачивания.
const CROWN: [number, number, number, number][] = [
  [0, 0.05, 0.98, 0.0],
  [-0.72, 0.38, 0.62, 1.3],
  [0.7, 0.34, 0.66, 2.1],
  [-0.38, -0.46, 0.6, 3.2],
  [0.42, -0.5, 0.56, 4.4],
  [0.02, -0.78, 0.42, 5.3],
  [-0.12, 0.58, 0.7, 0.7],
];

/**
 * Дерево. (x, y) — основание ствола, r — «радиус» дерева из игры (24–34).
 * Ствол гнётся, крона отстаёт и качается сильнее, листья переливаются.
 */
export function paintTree(
  ctx: Ctx,
  x: number,
  y: number,
  r: number,
  t: number,
  opts: { burn?: boolean; hit?: number; seed?: number } = {},
) {
  const seed = opts.seed ?? x * 0.37 + y * 0.91;
  {
    // Нарисованное дерево (3/4): лиственное, ель или сухое; обгоревшее — сухое и тёмное.
    const q = hash(seed + 5);
    const kind = opts.burn ? "dead" : q < 0.5 ? "tree" : q < 0.82 ? "pine" : "dead";
    const H = r * (kind === "pine" ? 3.6 : 3.2);
    const jolt0 = opts.hit && opts.hit > 0 ? Math.sin(opts.hit * 80) * 0.12 : 0;
    const lean0 = (wind(x, y, t) * 0.1 + bend(x, y - r * 0.4, r * 1.1) * 0.06 + jolt0) * H;
    if (drawFieldObj(ctx, kind, x, y + 4, H, lean0, !!opts.burn, hash(seed + 9) < 0.5)) {
      return { x: x + lean0 * 0.7, y: y - H * 0.7, h: H };
    }
  }
  const pal = opts.burn ? BURNT : TREE_PALETTES[Math.floor(hash(seed) * TREE_PALETTES.length) % TREE_PALETTES.length]!;
  const h = r * 2.55;
  const w = wind(x, y, t);
  const push = bend(x, y - r * 0.4, r * 1.1);
  const press = pressOut;
  const hot = opts.burn ? Math.sin(t * 10 + x) * 0.05 : 0;
  const jolt = opts.hit && opts.hit > 0 ? Math.sin(opts.hit * 80) * 0.12 : 0;

  // Наклон ствола и запаздывающий наклон кроны.
  const trunkLean = (w * 0.05 + push * 0.04 + hot + jolt * 0.5) * h;
  const crownLean = (w * 0.13 + push * 0.07 + hot * 2 + jolt) * h + Math.sin(t * 2.1 + seed) * 0.02 * h * calm;
  const squash = 1 - press * 0.05 + (opts.hit && opts.hit > 0 ? Math.sin(opts.hit * 60) * 0.03 : 0);

  const cx = x + crownLean;
  const cy = y - h * 0.74 * squash;
  const R = r * 0.98;

  // Тень шевелится вместе с кроной.
  shade(ctx, x + crownLean * 0.35, y + 8, r * 1.2, r * 0.34, 0.3);

  // Корни и ствол: изогнутая трапеция с тёмной стороной.
  const tw = r * 0.2;
  const topX = x + trunkLean;
  const topY = y - h * 0.5;
  ctx.fillStyle = pal.out;
  ctx.beginPath();
  ctx.moveTo(x - tw * 1.9, y + 3);
  ctx.quadraticCurveTo(x - tw * 0.9, y - h * 0.06, x - tw * 0.5 + trunkLean * 0.3, y - h * 0.2);
  ctx.quadraticCurveTo(topX - tw * 0.7, topY + h * 0.1, topX - tw * 0.85, topY);
  ctx.lineTo(topX + tw * 0.85, topY);
  ctx.quadraticCurveTo(topX + tw * 0.7, topY + h * 0.1, x + tw * 0.5 + trunkLean * 0.3, y - h * 0.2);
  ctx.quadraticCurveTo(x + tw * 0.9, y - h * 0.06, x + tw * 1.9, y + 3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = pal.bark;
  ctx.beginPath();
  ctx.moveTo(x - tw * 1.55, y + 2);
  ctx.quadraticCurveTo(x - tw * 0.7, y - h * 0.06, x - tw * 0.3 + trunkLean * 0.3, y - h * 0.2);
  ctx.quadraticCurveTo(topX - tw * 0.5, topY + h * 0.1, topX - tw * 0.6, topY);
  ctx.lineTo(topX + tw * 0.6, topY);
  ctx.quadraticCurveTo(topX + tw * 0.5, topY + h * 0.1, x + tw * 0.3 + trunkLean * 0.3, y - h * 0.2);
  ctx.quadraticCurveTo(x + tw * 0.7, y - h * 0.06, x + tw * 1.55, y + 2);
  ctx.closePath();
  ctx.fill();
  // Тёмная правая сторона и пара полосок коры.
  ctx.fillStyle = pal.barkDark;
  ctx.beginPath();
  ctx.moveTo(x + tw * 0.15 + trunkLean * 0.1, y + 2);
  ctx.quadraticCurveTo(x + tw * 0.2, y - h * 0.1, x + tw * 0.15 + trunkLean * 0.3, y - h * 0.2);
  ctx.quadraticCurveTo(topX + tw * 0.1, topY + h * 0.1, topX + tw * 0.1, topY);
  ctx.lineTo(topX + tw * 0.6, topY);
  ctx.quadraticCurveTo(topX + tw * 0.5, topY + h * 0.1, x + tw * 0.3 + trunkLean * 0.3, y - h * 0.2);
  ctx.quadraticCurveTo(x + tw * 0.7, y - h * 0.06, x + tw * 1.55, y + 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = pal.barkDark;
  ctx.lineWidth = 1.2;
  ctx.lineCap = "round";
  for (let i = 0; i < 2; i++) {
    const k = 0.16 + i * 0.12;
    const bx = x + trunkLean * (k * 1.6) - tw * 0.2;
    ctx.beginPath();
    ctx.moveTo(bx, y - h * k);
    ctx.lineTo(bx + tw * 0.15, y - h * (k + 0.07));
    ctx.stroke();
  }

  // Крона: контур → тёмная основа → средний слой → светлые блики.
  const lobes = CROWN.map(([ox, oy, rad, ph]) => {
    const bob = Math.sin(t * 2.3 + ph + seed) * R * 0.03 * calm;
    const sway = Math.sin(t * 1.7 + ph * 1.3 + x * 0.01) * R * 0.025 * calm;
    return {
      x: cx + ox * R * (1 + press * 0.04) + sway + w * R * 0.05 * (1 - oy) * 0.3,
      y: cy + oy * R * squash + bob,
      r: rad * R,
      ph,
    };
  });
  ctx.fillStyle = pal.out;
  ctx.beginPath();
  for (const l of lobes) {
    ctx.moveTo(l.x + l.r + 2.4, l.y);
    ctx.arc(l.x, l.y, l.r + 2.4, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.fillStyle = pal.dark;
  ctx.beginPath();
  for (const l of lobes) {
    ctx.moveTo(l.x + l.r, l.y);
    ctx.arc(l.x, l.y, l.r, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.fillStyle = pal.mid;
  ctx.beginPath();
  for (const l of lobes) {
    const rr = l.r * 0.84;
    ctx.moveTo(l.x - l.r * 0.1 + rr, l.y - l.r * 0.12);
    ctx.arc(l.x - l.r * 0.1, l.y - l.r * 0.12, rr, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.fillStyle = pal.lite;
  ctx.beginPath();
  for (let i = 0; i < lobes.length; i++) {
    if (i === 6) continue;
    const l = lobes[i]!;
    const shimmer = 0.88 + Math.sin(t * 3.1 + l.ph * 2 + seed) * 0.1 * calm;
    const rr = l.r * 0.46 * shimmer;
    const bx = l.x - l.r * 0.28;
    const by = l.y - l.r * 0.34;
    ctx.moveTo(bx + rr, by);
    ctx.ellipse(bx, by, rr, rr * 0.78, -0.5, 0, Math.PI * 2);
  }
  ctx.fill();

  // Листики-пятнышки, которые блестят по очереди.
  if (!opts.burn) {
    for (let i = 0; i < 6; i++) {
      const a = hash(seed + i * 3.1) * Math.PI * 2;
      const d = hash(seed + i * 7.7) * R * 0.78;
      const lx = cx + Math.cos(a) * d + w * 1.5;
      const ly = cy + Math.sin(a) * d * 0.8 - R * 0.05;
      const on = Math.max(0, Math.sin(t * 2.4 + i * 1.9 + seed));
      if (on < 0.35) continue;
      ctx.fillStyle = `rgba(236, 255, 190, ${(on - 0.35) * 0.9})`;
      ctx.beginPath();
      ctx.ellipse(lx, ly, 2.6, 1.5, a, 0, Math.PI * 2);
      ctx.fill();
    }
    // Падающие листики.
    for (let i = 0; i < 2; i++) {
      const ph = (t * 0.1 + hash(seed + i * 5.3) + i * 0.5) % 1;
      const fx = cx + Math.sin(ph * 7 + seed + i) * R * 0.7 + ph * 26 * (0.6 + w);
      const fy = cy + R * 0.3 + ph * (h * 0.6);
      const fade = Math.min(1, ph * 6, (1 - ph) * 4);
      ctx.save();
      ctx.globalAlpha = fade * 0.9;
      ctx.translate(fx, fy);
      ctx.rotate(ph * 9 + i);
      ctx.fillStyle = i ? pal.lite : pal.mid;
      ctx.beginPath();
      ctx.ellipse(0, 0, 3.4, 1.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  return { x: cx, y: cy - R * 0.1, h };
}

// ───────────────────────── Кусты ─────────────────────────

type BushPalette = { out: string; dark: string; mid: string; lite: string };

const BUSH_PALETTES: BushPalette[] = [
  { out: "#2e6e36", dark: "#4a9a42", mid: "#62b852", lite: "#b4e484" },
  { out: "#34743c", dark: "#52a84a", mid: "#74c864", lite: "#c8ee96" },
];
const BUSH_BURNT: BushPalette = { out: "#1e120a", dark: "#3a2414", mid: "#5e3418", lite: "#c8682c" };

const BUSH: [number, number, number, number][] = [
  [-0.78, 0.1, 0.62, 0.0],
  [0.8, 0.05, 0.66, 1.7],
  [-0.1, 0.12, 0.78, 3.1],
  [-0.38, -0.38, 0.56, 4.2],
  [0.4, -0.4, 0.54, 5.0],
];

/**
 * Куст. (x, y) — низ куста, s — масштаб (как у scenery.s). Пружинит от ветра,
 * приседает и отклоняется, когда рядом проходит игрок или враг.
 */
export function paintBush(
  ctx: Ctx,
  x: number,
  y: number,
  s: number,
  t: number,
  opts: { burn?: boolean; hit?: number; seed?: number; blossom?: boolean } = {},
) {
  const seed = opts.seed ?? x * 0.21 + y * 0.57;
  {
    const H = 15 * s * (opts.blossom ? 1.9 : 2.2);
    const jolt0 = opts.hit && opts.hit > 0 ? Math.sin(opts.hit * 60) * 0.12 : 0;
    const lean0 = (wind(x, y, t) * 0.12 + bend(x, y - 6 * s, 17 * s) * 0.08 + jolt0) * H;
    if (drawFieldObj(ctx, opts.blossom ? "bush-small" : "bush", x, y + 5 * s, H, lean0, !!opts.burn, hash(seed + 3) < 0.5)) return;
  }
  const pal = opts.burn ? BUSH_BURNT : BUSH_PALETTES[Math.floor(hash(seed) * BUSH_PALETTES.length) % BUSH_PALETTES.length]!;
  const u = 15 * s;
  const w = wind(x, y, t);
  const push = bend(x, y - u * 0.4, u * 1.15);
  const press = pressOut;
  const jolt = opts.hit && opts.hit > 0 ? Math.sin(opts.hit * 70) * 0.18 : 0;
  const hot = opts.burn ? Math.sin(t * 12 + x) * 0.12 : 0;
  // «Желе»: быстрая затухающая дрожь при толчке.
  const jelly = Math.sin(t * 9 + seed) * press * 0.1;
  const lean = (w * 0.34 + push * 0.55 + jolt + hot + jelly) * u * 0.55;
  const sq = 1 - press * 0.16 + Math.sin(t * 2.4 + seed) * 0.018 * calm;
  const sx = 1 + press * 0.1;

  shade(ctx, x + lean * 0.15, y + 7 * s, 20 * s * sx, 6.4 * s, 0.14);

  const lobes = BUSH.map(([ox, oy, rad, ph]) => {
    const up = Math.max(0, -oy + 0.3);
    return {
      x: x + ox * u * sx + lean * up + Math.sin(t * 2 + ph + seed) * u * 0.025 * calm,
      y: y + oy * u * sq - u * 0.1 + Math.sin(t * 2.7 + ph) * u * 0.02 * calm,
      r: rad * u,
      ph,
    };
  });
  ctx.fillStyle = pal.out;
  ctx.beginPath();
  for (const l of lobes) {
    ctx.moveTo(l.x + l.r + 2, l.y);
    ctx.arc(l.x, l.y, l.r + 2, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.fillStyle = pal.dark;
  ctx.beginPath();
  for (const l of lobes) {
    ctx.moveTo(l.x + l.r, l.y);
    ctx.arc(l.x, l.y, l.r, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.fillStyle = pal.mid;
  ctx.beginPath();
  for (const l of lobes) {
    const rr = l.r * 0.82;
    const bx = l.x - l.r * 0.1;
    const by = l.y - l.r * 0.14;
    ctx.moveTo(bx + rr, by);
    ctx.arc(bx, by, rr, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.fillStyle = pal.lite;
  ctx.beginPath();
  for (let i = 2; i < lobes.length; i++) {
    const l = lobes[i]!;
    const bx = l.x - l.r * 0.28;
    const by = l.y - l.r * 0.36;
    const rr = l.r * 0.42;
    ctx.moveTo(bx + rr, by);
    ctx.ellipse(bx, by, rr, rr * 0.74, -0.5, 0, Math.PI * 2);
  }
  ctx.fill();

  // Торчащие листики по верху — они трепещут сильнее всего куста.
  if (!opts.burn) {
    ctx.fillStyle = pal.mid;
    ctx.strokeStyle = pal.out;
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI * (0.12 + i * 0.19);
      const base = lobes[i % lobes.length]!;
      const bx = base.x + Math.cos(a) * base.r * 0.9;
      const by = base.y + Math.sin(a) * base.r * 0.9;
      const flap = Math.sin(t * 5 + i * 1.7 + seed) * 0.35 * calm + w * 0.4 + push * 0.5;
      const ang = a + flap;
      const len = u * 0.55;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx + Math.cos(ang - 0.4) * len * 0.6, by + Math.sin(ang - 0.4) * len * 0.6, bx + Math.cos(ang) * len, by + Math.sin(ang) * len);
      ctx.quadraticCurveTo(bx + Math.cos(ang + 0.4) * len * 0.6, by + Math.sin(ang + 0.4) * len * 0.6, bx, by);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Цветущий куст: мелкие белые и розовые цветочки на верхних шарах.
  if (opts.blossom && !opts.burn) {
    for (let i = 0; i < 6; i++) {
      const l = lobes[2 + (i % 3)]!;
      const a = hash(seed + i * 4.3) * Math.PI * 2;
      const d = hash(seed + i * 9.1) * l.r * 0.65;
      const fx = l.x + Math.cos(a) * d;
      const fy = l.y + Math.sin(a) * d * 0.8 - l.r * 0.1;
      const pulse = 1 + Math.sin(t * 3 + i * 2 + seed) * 0.15 * calm;
      ctx.fillStyle = i % 2 ? "#fff4f8" : "#ffb6cf";
      ctx.beginPath();
      ctx.arc(fx, fy, 2.4 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffd96a";
      ctx.beginPath();
      ctx.arc(fx, fy, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// ───────────────────────── Трава ─────────────────────────

function vnoise(x: number, y: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash(xi * 57 + yi * 131);
  const b = hash((xi + 1) * 57 + yi * 131);
  const c = hash(xi * 57 + (yi + 1) * 131);
  const d = hash((xi + 1) * 57 + (yi + 1) * 131);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/** Высота рельефа в точке мира: 0 — низина, 1 — вершина холма. Плавная, считается из координат. */
export function terrainHeight(x: number, y: number) {
  const n = vnoise(x / 620 + 17.3, y / 620 - 9.1) * 0.56 + vnoise(x / 250 - 4.2, y / 250 + 13.7) * 0.3 + vnoise(x / 105 + 2.4, y / 105 - 6.8) * 0.14;
  // Растягиваем середину, чтобы холмы и низины были заметнее.
  const c = (n - 0.5) * 1.55 + 0.5;
  return c < 0 ? 0 : c > 1 ? 1 : c;
}

/** Покрытие травой в точке мира: 0 — голая земля, 1 — густая трава. Меняется плавно. */
export function groundCover(x: number, y: number, kind: FloraKind = "field") {
  const n = vnoise(x / 300 + 3.1, y / 300 - 1.7) * 0.6 + vnoise(x / 110 + 11, y / 110 + 7) * 0.28 + vnoise(x / 40, y / 40) * 0.12;
  const h = terrainHeight(x, y);
  // На вершинах холмов земля и камень, в низинах трава гуще.
  const relief = -Math.max(0, h - 0.7) * 0.9 + Math.max(0, 0.32 - h) * 0.35;
  return n + relief + (kind === "meadow" ? 0.08 : kind === "desert" ? -0.1 : 0);
}

const DIRT_EDGE = 0.43;
const DIRT_MID = 0.385;
const DIRT_CORE = 0.32;

const DIRT: Record<FloraKind, { edge: string; mid: string; core: string; stone: string }> = {
  field: { edge: "#7a6038", mid: "#8a6e44", core: "#9a7c50", stone: "#b3a78f" },
  meadow: { edge: "#6f5a36", mid: "#826a42", core: "#957a4e", stone: "#aaa28c" },
  desert: { edge: "#a88a4e", mid: "#b8995c", core: "#c8aa6c", stone: "#d6c49a" },
};

const DIRT_CELL = 12;

/**
 * Проплешины голой земли: большие неправильные пятна. Слоями — тёмный край,
 * середина, светлая сердцевина, плюс галька и трещинки. Рисуется под травой.
 */
export function paintDirt(
  ctx: Ctx,
  kind: FloraKind,
  left: number,
  top: number,
  right: number,
  bottom: number,
  blocked: (x: number, y: number) => boolean,
) {
  const col = DIRT[kind];
  const edge = new Path2D();
  const mid = new Path2D();
  const core = new Path2D();
  const stones: { x: number; y: number; rx: number; ry: number; rot: number }[] = [];
  const cracks = new Path2D();
  const c0 = Math.floor(left / DIRT_CELL) - 1;
  const c1 = Math.ceil(right / DIRT_CELL) + 1;
  const r0 = Math.floor(top / DIRT_CELL) - 1;
  const r1 = Math.ceil(bottom / DIRT_CELL) + 1;
  for (let cy = r0; cy <= r1; cy++) {
    for (let cx = c0; cx <= c1; cx++) {
      const id = cx * 3571 + cy * 8861;
      const x = (cx + 0.5 + (hash(id) - 0.5) * 0.5) * DIRT_CELL;
      const y = (cy + 0.5 + (hash(id + 1) - 0.5) * 0.5) * DIRT_CELL;
      const cover = groundCover(x, y, kind);
      if (cover > DIRT_EDGE) continue;
      if (blocked(x, y)) continue;
      const j = 0.8 + hash(id + 2) * 0.5;
      edge.moveTo(x + 10.5 * j, y);
      edge.arc(x, y, 10.5 * j, 0, Math.PI * 2);
      if (cover < DIRT_MID) {
        mid.moveTo(x + 8.5 * j, y);
        mid.arc(x, y, 8.5 * j, 0, Math.PI * 2);
      }
      if (cover < DIRT_CORE) {
        core.moveTo(x - 1 + 6 * j, y - 1);
        core.arc(x - 1, y - 1, 6 * j, 0, Math.PI * 2);
      }
      if (cover < DIRT_MID) {
        const q = hash(id + 3);
        if (q > 0.93) {
          stones.push({ x: x + (hash(id + 4) - 0.5) * 14, y: y + (hash(id + 5) - 0.5) * 14, rx: 2 + hash(id + 6) * 3, ry: 1.4 + hash(id + 7) * 2, rot: hash(id + 8) * 3 });
        } else if (q < 0.05) {
          const a = hash(id + 9) * Math.PI;
          const l = 6 + hash(id + 10) * 9;
          cracks.moveTo(x - Math.cos(a) * l * 0.5, y - Math.sin(a) * l * 0.5);
          cracks.lineTo(x + Math.cos(a) * l * 0.1, y + Math.sin(a) * l * 0.2 + 1);
          cracks.lineTo(x + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.5);
        }
      }
    }
  }
  const mud = fieldPattern(ctx, "mud", 220);
  ctx.fillStyle = col.edge;
  ctx.fill(edge);
  if (mud) {
    // Нарисованная грязь: тёмная кайма по краю, внутри текстура.
    ctx.fillStyle = mud;
    ctx.fill(mid);
    ctx.fill(core);
  } else {
    ctx.fillStyle = col.mid;
    ctx.fill(mid);
    ctx.fillStyle = col.core;
    ctx.fill(core);
  }
  ctx.strokeStyle = "rgba(60, 40, 20, 0.35)";
  ctx.lineWidth = 1;
  ctx.lineCap = "round";
  ctx.stroke(cracks);
  for (const st of stones) {
    ctx.fillStyle = "rgba(40, 30, 16, 0.3)";
    ctx.beginPath();
    ctx.ellipse(st.x + 0.8, st.y + 1.2, st.rx, st.ry, st.rot, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = col.stone;
    ctx.beginPath();
    ctx.ellipse(st.x, st.y, st.rx, st.ry, st.rot, 0, Math.PI * 2);
    ctx.fill();
  }
}

type GrassSet = { dark: string; mid: string; lite: string; flower: string[] };

const GRASS: Record<FloraKind, GrassSet> = {
  field: { dark: "#4a8434", mid: "#63a840", lite: "#86c654", flower: ["#fff6fa", "#ffffff", "#e6d8ff"] },
  meadow: { dark: "#3c7a34", mid: "#55a244", lite: "#7cc45a", flower: ["#fff6fa", "#ffffff", "#ffd6e4"] },
  desert: { dark: "#a8853f", mid: "#c09c52", lite: "#d8bb76", flower: ["#f2e2b8"] },
};

// Пучки живой травы реже: под ними уже нарисованная трава, а каждый пучок стоит кадра.
const CELL = 40;
let liveKey = "";
const liveOk = new Map<number, boolean>();
// Готовые контуры травы: пересчитываем ~18 раз в секунду, а не каждый кадр (качание плавное — на глаз то же самое).
// Считаем с запасом по краям, поэтому камера может сдвинуться, не дожидаясь пересчёта.
type LiveGrass = { key: string; kind: FloraKind; at: number; l: number; t: number; r: number; b: number; dark: Path2D; mid: Path2D; lite: Path2D; blooms: { x: number; y: number; c: string }[] };
let liveGrass: LiveGrass | null = null;
const LIVE_PAD = 48;
const LIVE_STEP = 0.055;

/**
 * Живая трава: сплошной газон без пустых проплешин. Пучки стоят на смещённой
 * сетке в каждой клетке, низкие, цвета близки к земле, поэтому читаются как единое
 * покрытие, а не как отдельные кустики. Качаются волной, приминаются под ногами.
 */
export function paintLiveGrass(
  ctx: Ctx,
  kind: FloraKind,
  t: number,
  left: number,
  top: number,
  right: number,
  bottom: number,
  blocked: (x: number, y: number) => boolean,
  cacheKey = "",
) {
  const set = GRASS[kind];
  const had = liveGrass;
  if (
    had && cacheKey && had.key === cacheKey && had.kind === kind && Math.abs(t - had.at) < LIVE_STEP &&
    left >= had.l && top >= had.t && right <= had.r && bottom <= had.b
  ) {
    fillLiveGrass(ctx, set, had);
    return;
  }
  left -= LIVE_PAD;
  top -= LIVE_PAD;
  right += LIVE_PAD;
  bottom += LIVE_PAD;
  // Растёт ли трава в клетке — неподвижно: шум земли и границы считаем один раз на клетку.
  if (cacheKey !== liveKey) {
    liveKey = cacheKey;
    liveOk.clear();
  }
  const c0 = Math.floor(left / CELL) - 1;
  const c1 = Math.ceil(right / CELL);
  const r0 = Math.floor(top / CELL);
  const r1 = Math.ceil(bottom / CELL);
  const dark = new Path2D();
  const mid = new Path2D();
  const lite = new Path2D();
  const blooms: { x: number; y: number; c: string }[] = [];

  for (let cy = r0; cy <= r1; cy++) {
    const stagger = (cy & 1) * 0.5;
    for (let cx = c0; cx <= c1; cx++) {
      const id = cx * 7919 + cy * 104729;
      const bx = (cx + stagger + 0.2 + hash(id + 1) * 0.6) * CELL;
      const by = (cy + 0.25 + hash(id + 2) * 0.6) * CELL;
      if (bx < left || bx > right || by < top || by > bottom) continue;
      let ok = cacheKey ? liveOk.get(id) : undefined;
      if (ok === undefined) {
        ok = !blocked(bx, by);
        if (ok) {
          const cover = groundCover(bx, by, kind);
          if (cover < DIRT_EDGE - 0.02) ok = false;
          else if (cover < DIRT_EDGE + 0.12 && hash(id + 20) > (cover - DIRT_EDGE) / 0.14 + 0.15) ok = false;
        }
        if (cacheKey) {
          if (liveOk.size > 60000) liveOk.clear();
          liveOk.set(id, ok);
        }
      }
      if (!ok) continue;

      const w = wind(bx, by, t);
      const push = bend(bx, by, 22);
      const press = pressOut;
      const size = 0.8 + hash(id + 4) * 0.4;
      for (let i = 0; i < 2; i++) {
        const k = (i - 0.5) / 2;
        const hh = (6 + hash(id + 10 + i) * 5) * size * (1 - press * 0.4);
        const baseX = bx + k * 7 * size;
        const own = Math.sin(t * 2.4 + id * 0.01 + i * 1.4) * 0.6 * calm;
        const tip = w * 4.5 * size + push * 9 * size + own + k * 4;
        const half = 1.3 * size;
        const path = (cx + cy + i) % 3 === 0 ? lite : (cx + i) % 2 === 0 ? mid : dark;
        path.moveTo(baseX - half, by);
        path.quadraticCurveTo(baseX - half * 0.5 + tip * 0.25, by - hh * 0.6, baseX + tip, by - hh);
        path.quadraticCurveTo(baseX + half * 0.5 + tip * 0.45, by - hh * 0.55, baseX + half, by);
        path.closePath();
      }
      // Очень редкие мелкие цветочки.
      if (hash(id + 5) > 0.97) {
        const stem = (8 + hash(id + 6) * 3) * size;
        const sway = w * 4 + push * 8;
        blooms.push({
          x: bx + sway,
          y: by - stem,
          c: set.flower[Math.floor(hash(id + 7) * set.flower.length) % set.flower.length]!,
        });
        mid.moveTo(bx - 0.5, by);
        mid.lineTo(bx + sway - 0.4, by - stem);
        mid.lineTo(bx + sway + 0.4, by - stem);
        mid.lineTo(bx + 0.5, by);
        mid.closePath();
      }
    }
  }
  liveGrass = { key: cacheKey, kind, at: t, l: left, t: top, r: right, b: bottom, dark, mid, lite, blooms };
  fillLiveGrass(ctx, set, liveGrass);
}

function fillLiveGrass(ctx: Ctx, set: GrassSet, g: LiveGrass) {
  ctx.fillStyle = set.dark;
  ctx.fill(g.dark);
  ctx.fillStyle = set.mid;
  ctx.fill(g.mid);
  ctx.fillStyle = set.lite;
  ctx.fill(g.lite);
  for (const b of g.blooms) {
    ctx.fillStyle = b.c;
    ctx.beginPath();
    ctx.arc(b.x, b.y, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f2b630";
    ctx.beginPath();
    ctx.arc(b.x, b.y, 0.9, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Один пучок травы — для кромки арены. */
export function paintTuft(ctx: Ctx, x: number, y: number, seed: number, t: number, kind: FloraKind = "field") {
  const set = GRASS[kind];
  const w = wind(x, y, t);
  const push = bend(x, y, 24);
  const size = 0.7 + hash(seed) * 0.35;
  for (let i = 0; i < 4; i++) {
    const k = (i - 1.5) / 4;
    const hh = (11 + hash(seed + i) * 7) * size * (1 - pressOut * 0.3);
    const bx = x + k * 9 * size;
    const tip = w * 8 * size + push * 14 + Math.sin(t * 2.5 + seed + i) * 1.1 * calm + k * 7;
    ctx.fillStyle = i % 2 ? set.mid : set.dark;
    ctx.beginPath();
    ctx.moveTo(bx - 1.4, y);
    ctx.quadraticCurveTo(bx - 1 + tip * 0.25, y - hh * 0.6, bx + tip, y - hh);
    ctx.quadraticCurveTo(bx + 1 + tip * 0.45, y - hh * 0.55, bx + 1.4, y);
    ctx.closePath();
    ctx.fill();
  }
}

// ───────────────────────── Цветы ─────────────────────────

/** Цветочный пучок (scenery k = 4): три цветка на упругих стеблях. */
export function paintFlowers(ctx: Ctx, x: number, y: number, s: number, t: number, burn: boolean) {
  const w = wind(x, y, t);
  const push = bend(x, y, 18 * s);
  const press = pressOut;
  const heads = ["#fff6fa", "#ffb0cc", "#ffffff"];
  shade(ctx, x, y + 6, 13 * s, 4, 0.25);
  for (let i = 0; i < 3; i++) {
    const fx = x + (i - 1) * 8 * s;
    const stem = (13 + (i === 1 ? 4 : 0)) * s * (1 - press * 0.3);
    const tip = w * 7 + push * 12 + Math.sin(t * 2.4 + i * 1.7 + x) * 1.6 * calm + (i - 1) * 2;
    const topX = fx + tip;
    const topY = y + 6 - stem;
    ctx.strokeStyle = burn ? "#5a3a18" : "#2f7a2e";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(fx, y + 6);
    ctx.quadraticCurveTo(fx + tip * 0.2, y + 6 - stem * 0.55, topX, topY);
    ctx.stroke();
    // Листик на стебле.
    ctx.fillStyle = burn ? "#5a3a18" : "#4aa23c";
    ctx.beginPath();
    ctx.ellipse(fx + tip * 0.2 + 3, y + 6 - stem * 0.4, 3.6, 1.6, -0.5 + w * 0.3, 0, Math.PI * 2);
    ctx.fill();
    // Цветок: пять лепестков, головка чуть вращается.
    const spin = tip * 0.06 + t * 0.4 * calm * (i - 1);
    ctx.fillStyle = burn ? "#6a4018" : heads[i]!;
    ctx.strokeStyle = burn ? "#2a1a0a" : "rgba(80, 40, 60, 0.35)";
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (let p = 0; p < 5; p++) {
      const a = spin + (p / 5) * Math.PI * 2;
      const px = topX + Math.cos(a) * 3.2 * s;
      const py = topY + Math.sin(a) * 3.2 * s;
      ctx.moveTo(px + 2.6 * s, py);
      ctx.arc(px, py, 2.6 * s, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = burn ? "#2a1a0a" : "#f2b630";
    ctx.beginPath();
    ctx.arc(topX, topY, 2 * s, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ───────────────────────── Рельеф ─────────────────────────

const CH = 512;
const RES = 96;
const STEP = CH / RES;
// Свет падает сверху слева.
const LX = -0.62;
const LY = -0.78;
const relief = new Map<string, HTMLCanvasElement | null>();

function buildChunk(cx: number, cy: number) {
  // С запасом в 2 текселя по краям, чтобы стыки кусков были незаметны.
  const N = RES + 4;
  const hs = new Float32Array(N * N);
  const ox = cx * CH - STEP * 2;
  const oy = cy * CH - STEP * 2;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) hs[j * N + i] = terrainHeight(ox + i * STEP, oy + j * STEP);
  const cv = document.createElement("canvas");
  const M = RES + 2;
  cv.width = M;
  cv.height = M;
  const g = cv.getContext("2d");
  if (!g) return null;
  const img = g.createImageData(M, M);
  const d = img.data;
  const AMP = 190;
  for (let j = 0; j < M; j++) {
    for (let i = 0; i < M; i++) {
      const a = (j + 1) * N + (i + 1);
      const gx = (hs[a + 1]! - hs[a - 1]!) / (2 * STEP);
      const gy = (hs[a + N]! - hs[a - N]!) / (2 * STEP);
      const h = hs[a]!;
      const s = -(gx * LX + gy * LY) * AMP;
      const k = (j * M + i) * 4;
      // Свет и тень складываются в одно знаковое значение: плюс — блик, минус — тень.
      // Так цвет переходит плавно и без швов.
      let v = s >= 0 ? Math.min(0.36, s * 0.55) : -Math.min(0.46, -s * 0.8);
      v += (h - 0.5) * 0.24;
      v = Math.max(-0.5, Math.min(0.4, v));
      let r: number;
      let gg: number;
      let b: number;
      let al: number;
      if (v >= 0) {
        r = 255;
        gg = 248;
        b = 190;
        al = v;
      } else {
        r = 16;
        gg = 34;
        b = 40;
        al = -v;
      }
      // Мягкие линии уровней: холм читается слоями, как на карте.
      const lv = h * 9;
      const fr = lv - Math.floor(lv);
      const gm = Math.hypot(gx, gy) * 9;
      if (gm > 0.0012) {
        const dist = Math.min(fr, 1 - fr) / gm;
        if (dist < 5) {
          const la = (1 - dist / 5) * 0.13;
          if (la > al) {
            r = 24;
            gg = 44;
            b = 24;
            al = la;
          }
        }
      }
      d[k] = r;
      d[k + 1] = gg;
      d[k + 2] = b;
      d[k + 3] = Math.round(al * 255);
    }
  }
  g.putImageData(img, 0, 0);
  return cv;
}

/**
 * Рельеф: мягкая светотень холмов и низин. Куски мира строятся один раз и кэшируются.
 * Рисуется только в запечённую землю, поэтому недостающие куски строятся сразу:
 * пропуск остался бы в земле навсегда.
 */
export function paintRelief(ctx: Ctx, left: number, top: number, right: number, bottom: number) {
  const c0 = Math.floor(left / CH);
  const c1 = Math.floor(right / CH);
  const r0 = Math.floor(top / CH);
  const r1 = Math.floor(bottom / CH);
  for (let cy = r0; cy <= r1; cy++) {
    for (let cx = c0; cx <= c1; cx++) {
      const key = cx + "," + cy;
      let cv = relief.get(key);
      if (cv === undefined) {
        cv = buildChunk(cx, cy);
        relief.set(key, cv);
        if (relief.size > 32) {
          const first = relief.keys().next().value;
          if (first !== undefined) relief.delete(first);
        }
      } else {
        // Обновляем «свежесть» куска.
        relief.delete(key);
        relief.set(key, cv);
      }
      if (!cv) continue;
      ctx.save();
      ctx.beginPath();
      ctx.rect(cx * CH, cy * CH, CH, CH);
      ctx.clip();
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(cv, cx * CH - STEP, cy * CH - STEP, CH + STEP * 2, CH + STEP * 2);
      ctx.restore();
    }
  }
}
