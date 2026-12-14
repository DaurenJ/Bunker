import { drawHat } from "./fun";
import { gagAfter, gagPose } from "./gags";
import { PLAYER_R, Sim } from "../world";
import { remainR } from "../sim/remains";
import { BOSS_SWING, RISE_TIME, SWING_REACH } from "../sim/shared";

/** Пауза между укусами обычного зомби (как в enemies.ts). */
const BITE_CD = 0.46;
import { shadow } from "./common";
import { drawFire } from "./ground";
import { drawZombie1, drawZombie1Corpse, drawZombieFrame, drawZombiePile, zombieArtFor } from "./zombieArt";

/** Боссы с нарисованными кадрами (остальные пока рисуются кодом). */
const BOSS_ART = new Set(["howler", "elite", "titan", "hydra", "core"]);

// Зомби, блоки, обезьяны.
// Тело рисуется в локальных координатах (центр = середина туловища, голова сверху, ноги снизу).
// Структура файла: палитры → помощники → профили видов → части тела → drawZombieBody → drawZombie/drawEnemies.

const TAU = Math.PI * 2;
type Ctx = CanvasRenderingContext2D;

const BONE = "#e8e2c8";
const BONE_D = "#b9b294";
const BLOOD = "#8a1018";
const BLOOD_D = "#4a0a10";
const HAIR = ["#2a2018", "#5a4a38", "#8a7a58", "#3a1f1a", "#b8b2a0"];


const KOLO_ORDER = ["green", "yellow", "orange", "red", "purple", "teal", "pink", "blue", "bone", "ink"] as const;


type ZPal = { skin: string; skinDark: string; cloth: string; clothDark: string; wound: string };


export const ZOMBIE_PAL: Record<(typeof KOLO_ORDER)[number], ZPal> = {
  green: { skin: "#8fc45a", skinDark: "#4f7c2e", cloth: "#5a6b8c", clothDark: "#333f5c", wound: "#7a1f1f" },
  yellow: { skin: "#d2c45c", skinDark: "#8a7a26", cloth: "#7a5a3a", clothDark: "#4a3320", wound: "#6a2a18" },
  orange: { skin: "#c98a52", skinDark: "#7a4a24", cloth: "#4a3a34", clothDark: "#2a201c", wound: "#2a1410" },
  red: { skin: "#c46a5a", skinDark: "#7a2c26", cloth: "#6a2a2e", clothDark: "#401518", wound: "#4a0c10" },
  purple: { skin: "#9a82c0", skinDark: "#5a4682", cloth: "#3e3656", clothDark: "#241f36", wound: "#5a1a3a" },
  teal: { skin: "#6ab8b0", skinDark: "#2e7a74", cloth: "#2e4a52", clothDark: "#1a2c32", wound: "#2a4a3a" },
  pink: { skin: "#e0a0a0", skinDark: "#a05a5e", cloth: "#6a4a60", clothDark: "#3e2a38", wound: "#8a1a2a" },
  blue: { skin: "#8aa8d8", skinDark: "#4a64a0", cloth: "#34406a", clothDark: "#1e2640", wound: "#2a3a6a" },
  bone: { skin: "#d8d4c0", skinDark: "#908c76", cloth: "#5a5446", clothDark: "#363228", wound: "#6a3a2a" },
  ink: { skin: "#7a7088", skinDark: "#3e3648", cloth: "#1c1824", clothDark: "#0e0c14", wound: "#7a1a3a" },
};


const ZOMBIE_GOLD: ZPal = { skin: "#ffd24a", skinDark: "#c47a12", cloth: "#8a5a14", clothDark: "#5a3a0c", wound: "#a04a10" };

export const ZOMBIE_RUNNER: ZPal = { skin: "#c8584a", skinDark: "#7a1c1e", cloth: "#3a3030", clothDark: "#1e1818", wound: "#5a0a0e" };


// ───────────── помощники ─────────────

function zr(seed: number, k: number) {
  const v = Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453;
  return v - Math.floor(v);
}

function clamp01(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

const mixCache = new Map<string, string>();
/** Смешивает два #rrggbb: k = 0 даёт a, k = 1 даёт b. */
function mix(a: string, b: string, k: number): string {
  const key = `${a}|${b}|${Math.round(k * 100)}`;
  const hit = mixCache.get(key);
  if (hit) return hit;
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) * (1 - k) + ((pb >> s) & 255) * k);
  const out = `#${((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1)}`;
  mixCache.set(key, out);
  return out;
}

function ell(c: Ctx, x: number, y: number, rx: number, ry: number, fill: string, rot = 0) {
  c.fillStyle = fill;
  c.beginPath();
  c.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, TAU);
  c.fill();
}

function dot(c: Ctx, x: number, y: number, r: number, fill: string) {
  c.fillStyle = fill;
  c.beginPath();
  c.arc(x, y, Math.max(0.01, r), 0, TAU);
  c.fill();
}

function seg(c: Ctx, x1: number, y1: number, x2: number, y2: number, w: number, stroke: string) {
  c.strokeStyle = stroke;
  c.lineWidth = w;
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.stroke();
}

function poly(c: Ctx, pts: number[], fill: string) {
  c.fillStyle = fill;
  c.beginPath();
  c.moveTo(pts[0]!, pts[1]!);
  for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i]!, pts[i + 1]!);
  c.closePath();
  c.fill();
}

type Tone = { skinHi: string; skinDeep: string; bruise: string; clothHi: string };
const toneCache = new Map<ZPal, Tone>();
function toneOf(p: ZPal): Tone {
  let t = toneCache.get(p);
  if (!t) {
    t = {
      skinHi: mix(p.skin, "#ffffff", 0.28),
      skinDeep: mix(p.skinDark, "#10060a", 0.35),
      bruise: mix(p.skin, "#5a2a6a", 0.45),
      clothHi: mix(p.cloth, "#ffffff", 0.2),
    };
    toneCache.set(p, t);
  }
  return t;
}

const dressCache = new Map<ZPal, ZPal[]>();
const DRESS_MIX = ["", "#6a5a3a", "#7a2a2a", "#2a5a46"];
/** Четыре варианта цвета одежды на палитру, чтобы толпа одного цвета не была одинаковой. */
function dressed(p: ZPal, seed: number): ZPal {
  if (p === ZOMBIE_GOLD) return p;
  let list = dressCache.get(p);
  if (!list) {
    list = DRESS_MIX.map((m) => (m ? { ...p, cloth: mix(p.cloth, m, 0.5), clothDark: mix(p.clothDark, m, 0.3) } : p));
    dressCache.set(p, list);
  }
  return list[Math.floor(zr(seed, 95) * list.length)]!;
}


// ───────────── профили видов ─────────────

type Prof = {
  tw: number; // ширина туловища
  th: number; // высота туловища
  hr: number; // размер головы
  arm: number; // длина рук
  fist: number; // размер кулаков
  leg: number; // длина ног
  legW: number; // толщина ног
  sway: number; // размах рук при ходьбе
  headDrop: number; // насколько голова опущена (в R)
  torsoDy: number; // сдвиг туловища вниз
  crawl: boolean;
};

function profileOf(kind: string, boss: boolean): Prof {
  const p: Prof = { tw: 1, th: 1, hr: 1, arm: 1, fist: 1, leg: 1, legW: 1, sway: 1, headDrop: 0, torsoDy: 0, crawl: false };
  switch (kind) {
    case "dart":
      p.tw = 0.82;
      p.th = 0.95;
      p.hr = 0.92;
      p.arm = 0.82;
      p.leg = 1.15;
      p.legW = 0.85;
      p.sway = 1.8;
      p.headDrop = 0.08;
      break;
    case "brute":
      p.tw = 1.25;
      p.th = 1.12;
      p.hr = 0.8;
      p.arm = 1.12;
      p.fist = 1.55;
      p.leg = 0.9;
      p.legW = 1.3;
      p.sway = 0.6;
      p.headDrop = 0.05;
      break;
    case "swarm":
      p.tw = 0.86;
      p.th = 0.86;
      p.hr = 1.2;
      p.arm = 0.9;
      break;
    case "elite":
      p.tw = 1.1;
      p.th = 1.05;
      p.arm = 1.1;
      p.fist = 1.15;
      p.legW = 1.1;
      break;
    case "crawler":
      p.tw = 1.12;
      p.th = 0.62;
      p.hr = 0.95;
      p.arm = 1.3;
      p.leg = 0.5;
      p.sway = 1.3;
      p.headDrop = 0.22;
      p.torsoDy = 0.1;
      p.crawl = true;
      break;
    case "howler":
      p.tw = 0.92;
      p.hr = 1.12;
      break;
    case "spitter":
      p.tw = 1.05;
      p.th = 1.05;
      p.hr = 0.95;
      break;
    case "splitter":
      p.tw = 1.06;
      break;
    case "bomber":
      p.tw = 1.04;
      p.sway = 1.2;
      break;
    case "ape":
      p.tw = 1.22;
      p.th = 1.05;
      p.arm = 1.38;
      p.fist = 1.3;
      p.sway = 1.2;
      break;
    default:
      break;
  }
  if (boss) {
    p.tw *= 1.1;
    p.hr *= 1.05;
    p.fist *= 1.2;
  }
  return p;
}


// ───────────── общий контекст рисования тела ─────────────

type ZOpts = {
  kind?: string;
  t?: number;
  /** Доля здоровья 0..1. От неё зависят раны: чем меньше, тем страшнее. */
  hp?: number;
  burn?: number;
  charge?: number;
  fuse?: number;
  /** Номер «полосы» босса (skin % 5): определяет его облик. */
  band?: number;
  /** 0 — все детали, 1 — упрощённо (когда зомби в кадре очень много). */
  lod?: number;
  /** Нарисовать только голову (отлетевшая голова, лишние головы гидры). */
  headOnly?: boolean;
  /** Тело без головы: на шее культя. */
  noHead?: boolean;
  /** Оба глаза светятся красным. */
  glow?: boolean;
};

type Z = {
  c: Ctx;
  R: number;
  look: number;
  lx: number;
  ly: number;
  stride: number;
  reach: number;
  pal: ZPal;
  tn: Tone;
  mouth: number;
  flash: number;
  seed: number;
  boss: boolean;
  bx: number;
  by: number;
  atk: number;
  snap: number;
  jaw: number;
  kind: string;
  t: number;
  dmg: number;
  burn: number;
  charge: number;
  fuse: number;
  band: number;
  fine: boolean;
  P: Prof;
  outfit: number;
  hair: number;
  limp: boolean;
  bare: boolean;
  redEye: boolean;
  glow: boolean;
  noArm: number;
  lolled: number;
  armsBehind: boolean;
  lw: number;
  cy: number;
  rx: number;
  ry: number;
};


// ───────────── ноги ─────────────

function drawLeg(z: Z, side: number) {
  const { c, R, P, pal, seed, lx } = z;
  let o = side > 0 ? z.stride : -z.stride;
  const dragged = z.limp && side < 0;
  if (dragged) o *= 0.35;
  if (P.crawl) o *= 0.5;
  const lift = dragged ? 0 : Math.max(0, o) * R * 0.14 * P.leg;
  const hx = side * R * 0.22 * P.tw;
  const hy = R * (P.crawl ? 0.52 : 0.68);
  const trail = P.crawl ? 1 : 0;
  const fx = side * R * 0.26 * P.tw + z.bx * o * R * 0.3 - z.bx * R * 0.5 * trail;
  const fy = hy + R * 0.3 * P.leg + z.by * o * R * 0.14 - lift - z.by * R * 0.14 * trail;
  const kx = (hx + fx) / 2 + side * R * 0.05 + z.bx * Math.max(0, o) * R * 0.1;
  const ky = (hy + fy) / 2 - Math.max(0, o) * R * 0.05;
  const peg = side > 0 && zr(seed, 70) < 0.06 && !z.boss;
  const wT = R * 0.36 * P.legW;
  const wS = R * 0.3 * P.legW;

  // бедро
  seg(c, hx, hy, kx, ky, wT, pal.clothDark);
  seg(c, hx, hy, kx, ky, wT * 0.7, pal.cloth);
  seg(c, hx - R * 0.02, hy, kx - R * 0.02, ky, wT * 0.22, z.tn.clothHi);
  if (peg) {
    // деревянная нога вместо голени
    seg(c, kx, ky, fx, fy - R * 0.05, R * 0.14, "#3a2a1a");
    seg(c, kx - R * 0.02, ky, fx - R * 0.02, fy - R * 0.05, R * 0.05, "#7a5a38");
    ell(c, kx, ky, R * 0.13, R * 0.1, "#cfc6a4");
    dot(c, fx, fy - R * 0.02, R * 0.08, "#2a1c10");
    return;
  }
  // голень: рваная штанина или голая кожа
  const bareShin = zr(seed, 8 + side) < 0.4;
  seg(c, kx, ky, fx, fy - R * 0.08, wS, pal.clothDark);
  if (bareShin) {
    seg(c, kx, ky, fx, fy - R * 0.08, wS * 0.66, pal.skinDark);
    seg(c, (kx + fx) / 2, (ky + fy) / 2, fx, fy - R * 0.08, wS * 0.55, pal.skin);
    seg(c, kx, ky, fx, fy - R * 0.08, wS * 0.18, pal.skin);
    // зубцы рваной штанины
    c.fillStyle = pal.cloth;
    const mx = kx + (fx - kx) * 0.45;
    const my = ky + (fy - ky) * 0.45;
    c.beginPath();
    c.moveTo(mx - wS * 0.5, my - R * 0.02);
    c.lineTo(mx - wS * 0.25, my + R * 0.09);
    c.lineTo(mx, my);
    c.lineTo(mx + wS * 0.25, my + R * 0.1);
    c.lineTo(mx + wS * 0.5, my - R * 0.02);
    c.closePath();
    c.fill();
  } else {
    seg(c, kx, ky, fx, fy - R * 0.08, wS * 0.68, pal.cloth);
    seg(c, kx - R * 0.02, ky, fx - R * 0.02, fy - R * 0.08, wS * 0.2, z.tn.clothHi);
  }
  // колено: латка или рана
  if (z.fine && zr(seed, 75 + side) < 0.45) ell(c, kx, ky, R * 0.1, R * 0.08, zr(seed, 77 + side) < 0.5 ? mix(pal.cloth, "#9a8a5a", 0.5) : pal.wound);
  // ступня
  const shoe = z.bare ? pal.skinDark : "#1c1814";
  ell(c, fx + lx * R * 0.05, fy, R * 0.22 * P.legW, R * 0.13, shoe);
  if (z.bare) {
    if (z.fine) for (let i = -1; i <= 1; i++) dot(c, fx + lx * R * 0.05 + i * R * 0.09, fy + R * 0.08, R * 0.04, pal.skin);
  } else {
    ell(c, fx + lx * R * 0.05, fy + R * 0.07, R * 0.2 * P.legW, R * 0.04, "#0c0a08");
    if (z.fine) seg(c, fx - R * 0.06, fy - R * 0.03, fx + R * 0.08, fy - R * 0.03, Math.max(1, R * 0.03), "#6a5a48");
  }
}


// ───────────── руки ─────────────

function drawClaws(z: Z, hx: number, hy: number, spread: number) {
  const { c, R, lx, ly } = z;
  c.strokeStyle = BONE;
  c.lineWidth = Math.max(1, R * 0.06);
  for (let i = -1; i <= 1; i++) {
    c.beginPath();
    c.moveTo(hx + lx * R * 0.12, hy + ly * R * 0.12);
    c.lineTo(hx + lx * R * 0.3 - ly * i * R * (0.12 + spread), hy + ly * R * 0.3 + lx * i * R * (0.12 + spread));
    c.stroke();
  }
  if (z.fine) {
    // грязные кончики когтей
    for (let i = -1; i <= 1; i++) dot(c, hx + lx * R * 0.3 - ly * i * R * (0.12 + spread), hy + ly * R * 0.3 + lx * i * R * (0.12 + spread), R * 0.03, BLOOD_D);
  }
}

function drawArm(z: Z, side: number) {
  const { c, R, P, pal, tn, seed, lx, ly, atk, snap, reach } = z;
  const sx = side * R * 0.5 * P.tw;
  const sy = R * 0.12 + (P.crawl ? R * 0.08 : 0);
  const sleeveless = z.outfit === 4 || z.boss;

  if (z.noArm === side) {
    // оторванная рука: культя с костью
    ell(c, sx, sy, R * 0.18, R * 0.17, pal.clothDark);
    dot(c, side * R * 0.56, R * 0.26, R * 0.07, BONE);
    c.strokeStyle = BLOOD;
    c.lineWidth = z.lw * 1.3;
    c.beginPath();
    c.moveTo(side * R * 0.52, R * 0.3);
    c.lineTo(side * R * 0.5, R * 0.46 + Math.sin(z.t * 4 + seed) * R * 0.02);
    c.stroke();
    return;
  }

  const broken = z.dmg > 0.7 && zr(seed, 71) < 0.5 ? (zr(seed, 72) < 0.5 ? -1 : 1) : 0;
  if (broken === side) {
    // перебитая рука болтается вдоль тела
    const sw = Math.sin(z.t * 3 + seed + side) * R * 0.06;
    const ex = sx + side * R * 0.12;
    const ey = sy + R * 0.42;
    const hx = ex + sw + side * R * 0.04;
    const hy = ey + R * 0.4;
    seg(c, sx, sy, ex, ey, R * 0.34, pal.clothDark);
    seg(c, sx, sy, ex, ey, R * 0.25, pal.cloth);
    seg(c, ex, ey, hx, hy, R * 0.25, pal.skinDark);
    seg(c, ex, ey, hx, hy, R * 0.15, pal.skin);
    dot(c, ex, ey, R * 0.07, BONE);
    dot(c, hx, hy, R * 0.14, pal.skin);
    seg(c, hx, hy + R * 0.08, hx - sw * 0.4, hy + R * 0.26, R * 0.05, BONE);
    return;
  }

  const panic = z.burn > 0 ? 1 : 0;
  const high = (zr(seed, 9 + side) < 0.35 ? 0.25 : 0) + panic * 0.35;
  const sway = z.stride * side * R * 0.14 * P.sway;
  const len = R * (0.78 * P.arm + reach * 0.3 + high * 0.3 + atk * 0.42 + Math.max(0, snap) * 0.3);
  const hx = sx + lx * len - ly * sway * (1 - atk * 0.6);
  const hy = sy + ly * len + lx * sway * (1 - atk * 0.6) - R * (0.04 + high * 0.5 + atk * 0.1);
  const bend = R * (0.08 + (1 - atk) * 0.06);
  const mx = (sx + hx) / 2 + side * bend;
  const my = (sy + hy) / 2 + R * 0.08;

  // плечо и рукав
  if (sleeveless) {
    seg(c, sx, sy, mx, my, R * 0.34, pal.skinDark);
    seg(c, sx, sy, mx, my, R * 0.24, pal.skin);
  } else {
    seg(c, sx, sy, mx, my, R * 0.38, pal.clothDark);
    seg(c, sx, sy, mx, my, R * 0.29, pal.cloth);
    seg(c, sx - R * 0.02, sy - R * 0.02, mx - R * 0.02, my - R * 0.02, R * 0.07, tn.clothHi);
    // рваный край рукава
    const ax = mx + (hx - mx) * 0.1;
    const ay = my + (hy - my) * 0.1;
    dot(c, ax, ay, R * 0.2, pal.clothDark);
    if (z.fine) dot(c, ax, ay, R * 0.14, pal.cloth);
  }
  // предплечье
  seg(c, mx, my, hx, hy, R * 0.28, pal.skinDark);
  seg(c, mx, my, hx, hy, R * 0.18, pal.skin);
  seg(c, mx - R * 0.02, my - R * 0.02, hx - R * 0.02, hy - R * 0.02, R * 0.05, tn.skinHi);
  if (z.fine) {
    // синяк, царапины
    const u = 0.45 + zr(seed, 78 + side) * 0.2;
    ell(c, mx + (hx - mx) * u, my + (hy - my) * u, R * 0.1, R * 0.07, tn.bruise, Math.atan2(hy - my, hx - mx));
    if (zr(seed, 79 + side) < 0.4) {
      c.strokeStyle = BLOOD;
      c.lineWidth = Math.max(1, R * 0.03);
      const sxm = mx + (hx - mx) * 0.55;
      const sym = my + (hy - my) * 0.55;
      c.beginPath();
      c.moveTo(sxm - R * 0.08, sym - R * 0.06);
      c.lineTo(sxm + R * 0.08, sym + R * 0.06);
      c.moveTo(sxm - R * 0.02, sym - R * 0.09);
      c.lineTo(sxm + R * 0.1, sym + R * 0.02);
      c.stroke();
    }
  }
  // бинт на запястье
  if ((z.outfit === 4 && side === 1) || (zr(seed, 76 + side) < 0.15 && z.fine)) {
    c.strokeStyle = "#e6dcc0";
    c.lineWidth = R * 0.07;
    for (let i = 0; i < 3; i++) {
      const u = 0.35 + i * 0.2;
      c.beginPath();
      c.moveTo(mx + (hx - mx) * u - R * 0.14, my + (hy - my) * u - R * 0.06);
      c.lineTo(mx + (hx - mx) * u + R * 0.14, my + (hy - my) * u + R * 0.06);
      c.stroke();
    }
  }
  // кисть
  dot(c, hx, hy, R * 0.18 * P.fist, pal.skin);
  if (P.fist > 1.3) {
    // забинтованные костяшки
    c.strokeStyle = "#cfc6a4";
    c.lineWidth = R * 0.06;
    c.beginPath();
    c.arc(hx, hy, R * 0.18 * P.fist * 0.8, 0, TAU);
    c.stroke();
  }
  drawClaws(z, hx, hy, atk * 0.1);
  if (z.boss && z.band === 2) {
    // кандалы на запястьях
    c.strokeStyle = "#5a6070";
    c.lineWidth = R * 0.08;
    c.beginPath();
    c.arc(mx + (hx - mx) * 0.78, my + (hy - my) * 0.78, R * 0.17, 0, TAU);
    c.stroke();
    dot(c, mx + (hx - mx) * 0.78 + R * 0.17, my + (hy - my) * 0.78, R * 0.04, "#aab0bc");
  }
}


// ───────────── туловище и одежда ─────────────

function drawTorso(z: Z) {
  const { c, R, pal, cy, rx, ry } = z;
  ell(c, 0, cy + R * 0.06, rx + R * 0.06, ry + R * 0.06, pal.clothDark);
  ell(c, 0, cy, rx, ry, pal.cloth);
  ell(c, -rx * 0.35, cy - ry * 0.14, rx * 0.4, ry * 0.6, "rgba(255,255,255,0.1)");
  // тень с обратной стороны от света
  c.strokeStyle = "rgba(0,0,0,0.2)";
  c.lineWidth = R * 0.08;
  c.beginPath();
  c.ellipse(0, cy, rx * 0.93, ry * 0.93, 0, -0.35, 1.25);
  c.stroke();
  // шея
  ell(c, 0, -R * 0.02, R * 0.2, R * 0.16, pal.skinDark);
}

function drawOutfit(z: Z) {
  const { c, R, pal, seed, cy, rx, ry } = z;
  const top = cy - ry;
  const bottom = cy + ry;
  const w = rx / (R * 0.62);
  c.save();
  c.beginPath();
  c.ellipse(0, cy, rx, ry, 0, 0, TAU);
  c.clip();
  switch (z.outfit) {
    case 0: {
      // футболка с вырезом
      ell(c, 0, top + R * 0.02, R * 0.2 * w, R * 0.15, pal.skinDark);
      ell(c, 0, top + R * 0.0, R * 0.14 * w, R * 0.1, pal.skin);
      if (z.fine) seg(c, -rx * 0.9, cy + ry * 0.1, rx * 0.9, cy + ry * 0.1, Math.max(1, R * 0.02), "rgba(0,0,0,0.12)");
      break;
    }
    case 1: {
      // рубашка с галстуком
      poly(c, [-R * 0.26 * w, top, R * 0.26 * w, top, 0, cy + R * 0.18], "#e8e4d8");
      poly(c, [-R * 0.26 * w, top, -R * 0.04, top + R * 0.14, -R * 0.14 * w, top + R * 0.2], "#cfcab8");
      poly(c, [R * 0.26 * w, top, R * 0.04, top + R * 0.14, R * 0.14 * w, top + R * 0.2], "#cfcab8");
      poly(c, [-R * 0.05, top + R * 0.12, R * 0.05, top + R * 0.12, R * 0.08, cy + R * 0.08, 0, cy + R * 0.2, -R * 0.08, cy + R * 0.08], "#9a1a22");
      dot(c, 0, top + R * 0.12, R * 0.06, "#7a1018");
      if (z.fine) for (let i = 0; i < 2; i++) dot(c, R * 0.14 * w, cy + R * (0.12 + i * 0.14), R * 0.025, "#9a9684");
      break;
    }
    case 2: {
      // вскрытая грудь с рёбрами
      ell(c, -R * 0.1, cy - R * 0.04, R * 0.3 * w, R * 0.26, BLOOD_D, 0.2);
      ell(c, -R * 0.1, cy - R * 0.04, R * 0.25 * w, R * 0.2, pal.wound, 0.2);
      c.strokeStyle = BONE;
      c.lineWidth = z.lw * 1.3;
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.arc(-R * 0.1, cy - R * (0.18 - i * 0.1), R * 0.2 * w, Math.PI * 0.15, Math.PI * 0.85);
        c.stroke();
      }
      break;
    }
    case 3: {
      // толстовка: карман и шнурки
      poly(c, [-R * 0.34 * w, cy + R * 0.02, R * 0.34 * w, cy + R * 0.02, R * 0.44 * w, bottom, -R * 0.44 * w, bottom], pal.clothDark);
      seg(c, 0, cy + R * 0.02, 0, bottom, Math.max(1, R * 0.03), mix(pal.clothDark, "#000000", 0.4));
      seg(c, -R * 0.1, top + R * 0.05, -R * 0.12, top + R * 0.36, Math.max(1, R * 0.035), "#d8d2b8");
      seg(c, R * 0.1, top + R * 0.05, R * 0.13, top + R * 0.3, Math.max(1, R * 0.035), "#d8d2b8");
      break;
    }
    case 4: {
      // майка: голые плечи
      ell(c, 0, cy, rx, ry, pal.skinDark);
      ell(c, 0, cy + R * 0.06, rx * 0.74, ry * 0.97, pal.cloth);
      ell(c, -rx * 0.2, cy, rx * 0.22, ry * 0.5, "rgba(255,255,255,0.1)");
      if (z.fine) {
        // шрам со швами на плече
        seg(c, rx * 0.72, cy - ry * 0.7, rx * 0.9, cy - ry * 0.2, z.lw * 1.2, pal.wound);
        for (let i = 0; i < 3; i++) seg(c, rx * (0.7 + i * 0.07) - R * 0.04, cy - ry * (0.65 - i * 0.18), rx * (0.7 + i * 0.07) + R * 0.04, cy - ry * (0.55 - i * 0.18), Math.max(1, z.lw * 0.8), "#2a2018");
      }
      break;
    }
    case 5: {
      // больничная рубаха
      ell(c, 0, cy, rx, ry, mix(pal.cloth, "#cfe6ea", 0.72));
      ell(c, -rx * 0.3, cy - ry * 0.2, rx * 0.35, ry * 0.5, "rgba(255,255,255,0.22)");
      seg(c, -R * 0.12, top + R * 0.02, -R * 0.2, top + R * 0.2, Math.max(1, R * 0.035), "#9ab4ba");
      seg(c, R * 0.12, top + R * 0.02, R * 0.2, top + R * 0.2, Math.max(1, R * 0.035), "#9ab4ba");
      ell(c, R * 0.14, cy + R * 0.05, R * 0.12, R * 0.09, "rgba(150,20,28,0.65)");
      break;
    }
    case 6: {
      // бронежилет охранника
      ell(c, 0, cy, rx * 0.97, ry, "#232a36");
      seg(c, 0, top, 0, bottom, Math.max(1, R * 0.03), "#10141c");
      if (z.fine) {
        dot(c, -R * 0.24 * w, cy - R * 0.12, R * 0.06, "#d8b24a");
        c.fillStyle = "#1a2028";
        c.fillRect(-R * 0.4 * w, cy + R * 0.14, R * 0.26 * w, R * 0.18);
        c.fillRect(R * 0.14 * w, cy + R * 0.14, R * 0.26 * w, R * 0.18);
        c.fillStyle = "#2e3644";
        c.fillRect(-R * 0.4 * w, cy + R * 0.14, R * 0.26 * w, R * 0.04);
        c.fillRect(R * 0.14 * w, cy + R * 0.14, R * 0.26 * w, R * 0.04);
      }
      break;
    }
    default: {
      // мясницкий фартук
      poly(c, [-R * 0.32 * w, top + R * 0.04, R * 0.32 * w, top + R * 0.04, R * 0.5 * w, bottom, -R * 0.5 * w, bottom], "#d9d2bc");
      seg(c, -R * 0.3 * w, top + R * 0.06, -R * 0.4 * w, top - R * 0.1, Math.max(1, R * 0.04), "#b8b098");
      seg(c, R * 0.3 * w, top + R * 0.06, R * 0.4 * w, top - R * 0.1, Math.max(1, R * 0.04), "#b8b098");
      for (let i = 0; i < 5; i++) ell(c, (zr(seed, 40 + i) - 0.5) * R * 0.6 * w, cy + (zr(seed, 45 + i) - 0.4) * ry * 1.2, R * (0.04 + zr(seed, 50 + i) * 0.06), R * 0.05, "rgba(130,16,24,0.8)");
      break;
    }
  }
  c.restore();
  // кровавые пятна и укусы
  c.fillStyle = pal.wound;
  for (let i = 0; i < 2; i++) {
    c.beginPath();
    c.ellipse((zr(seed, 20 + i) - 0.5) * R * 0.8 * w, R * (0.2 + zr(seed, 22 + i) * 0.4), R * (0.1 + zr(seed, 24 + i) * 0.1), R * 0.08, zr(seed, 26 + i) * 3, 0, TAU);
    c.fill();
  }
  if (z.fine && zr(seed, 61) < 0.4) {
    // след укуса: две дуги зубов
    const bx = (zr(seed, 62) - 0.5) * rx;
    const by = cy + (zr(seed, 63) - 0.3) * ry * 0.6;
    c.strokeStyle = BLOOD;
    c.lineWidth = Math.max(1, R * 0.03);
    c.beginPath();
    c.arc(bx, by, R * 0.11, Math.PI * 0.1, Math.PI * 0.9);
    c.stroke();
    c.beginPath();
    c.arc(bx, by + R * 0.04, R * 0.11, Math.PI * 1.1, Math.PI * 1.9);
    c.stroke();
    for (let i = 0; i < 4; i++) dot(c, bx + (i - 1.5) * R * 0.065, by + (i % 2 ? 0.1 : -0.06) * R, R * 0.02, pal.wound);
  }
  // рваный подол
  const k = ry / (R * 0.5);
  const mapY = (y: number) => cy + (y - R * 0.36) * k;
  c.fillStyle = pal.clothDark;
  c.beginPath();
  c.moveTo(-R * 0.62 * w, mapY(R * 0.62));
  c.lineTo(-R * 0.44 * w, mapY(R * 0.86));
  c.lineTo(-R * 0.26 * w, mapY(R * 0.66));
  c.lineTo(-R * 0.06 * w, mapY(R * 0.88));
  c.lineTo(R * 0.14 * w, mapY(R * 0.68));
  c.lineTo(R * 0.36 * w, mapY(R * 0.88));
  c.lineTo(R * 0.6 * w, mapY(R * 0.62));
  c.lineTo(R * 0.5 * w, mapY(R * 0.5));
  c.lineTo(-R * 0.5 * w, mapY(R * 0.5));
  c.closePath();
  c.fill();
}

/** Особенности видов, лежащие на туловище, но под руками. */
function drawKindBody(z: Z) {
  const { c, R, pal, cy, rx, ry, kind } = z;
  if (kind === "splitter") {
    // шов по центру: тело вот-вот разойдётся
    const pulse = 0.55 + Math.sin(z.t * 6 + z.seed) * 0.25;
    c.strokeStyle = pal.wound;
    c.lineWidth = R * 0.1;
    c.beginPath();
    c.moveTo(0, cy - ry * 1.05);
    c.lineTo(R * 0.09, cy - ry * 0.35);
    c.lineTo(-R * 0.08, cy + ry * 0.2);
    c.lineTo(R * 0.07, cy + ry * 0.7);
    c.lineTo(0, cy + ry * 1.05);
    c.stroke();
    c.strokeStyle = `rgba(255, 207, 112, ${pulse})`;
    c.lineWidth = R * 0.04;
    c.stroke();
    ell(c, rx * 0.62, cy - ry * 0.2, R * 0.12, R * 0.1, mix(pal.skin, "#ffcf70", 0.3));
    ell(c, -rx * 0.58, cy + ry * 0.25, R * 0.09, R * 0.08, mix(pal.skin, "#ffcf70", 0.3));
  } else if (kind === "crawler") {
    // хребет и мох на спине
    for (let i = 0; i < 5; i++) dot(c, 0, cy - ry * 0.7 + i * ry * 0.34, R * (0.05 + (i === 2 ? 0.02 : 0)), BONE);
    ell(c, rx * 0.4, cy + ry * 0.1, R * 0.14, R * 0.09, "#4a6a30", 0.5);
    ell(c, -rx * 0.45, cy - ry * 0.3, R * 0.1, R * 0.07, "#4a6a30", -0.4);
  } else if (kind === "brute") {
    // перекрёстные ремни и шрам на пузе
    c.lineCap = "butt";
    seg(c, -rx * 0.8, cy - ry * 0.8, rx * 0.8, cy + ry * 0.7, R * 0.09, "#3a2a1c");
    seg(c, rx * 0.8, cy - ry * 0.8, -rx * 0.8, cy + ry * 0.7, R * 0.09, "#3a2a1c");
    c.lineCap = "round";
    dot(c, 0, cy, R * 0.07, "#b8a458");
    if (z.fine) {
      seg(c, -rx * 0.5, cy + ry * 0.5, -rx * 0.1, cy + ry * 0.6, z.lw, pal.wound);
      for (let i = 0; i < 3; i++) seg(c, -rx * (0.45 - i * 0.12), cy + ry * (0.46 + i * 0.03), -rx * (0.42 - i * 0.12), cy + ry * (0.62 + i * 0.03), Math.max(1, z.lw * 0.7), "#2a2018");
    }
  } else if (kind === "elite") {
    // нагрудная пластина
    ell(c, 0, cy - ry * 0.08, rx * 0.66, ry * 0.7, "#2b323c");
    ell(c, 0, cy - ry * 0.1, rx * 0.6, ry * 0.64, "#68727f");
    ell(c, -rx * 0.2, cy - ry * 0.32, rx * 0.3, ry * 0.2, "rgba(255,255,255,0.2)");
    seg(c, 0, cy - ry * 0.7, 0, cy + ry * 0.5, Math.max(1, R * 0.03), "#3a424e");
    if (z.fine) {
      for (const [dx, dy] of [[-0.36, -0.3], [0.36, -0.3], [-0.3, 0.3], [0.3, 0.3]] as const) dot(c, rx * dx, cy + ry * dy, R * 0.03, "#aab4c0");
      seg(c, rx * 0.2, cy - ry * 0.2, rx * 0.36, cy + ry * 0.1, Math.max(1, R * 0.025), "#2b323c");
    }
  } else if (kind === "bomber") {
    // ремень жилета
    seg(c, -rx * 0.9, cy + ry * 0.55, rx * 0.9, cy + ry * 0.55, R * 0.06, "#2a1c18");
  }
}

/** Раны по состоянию здоровья: чем меньше hp, тем больше увечий. */
function drawDamage(z: Z) {
  const { c, R, seed, cy, rx, ry, dmg } = z;
  if (dmg < 0.25) return;
  const side = zr(seed, 64) < 0.5 ? -1 : 1;
  // глубокая рана на груди
  c.strokeStyle = BLOOD_D;
  c.lineWidth = R * 0.07;
  c.beginPath();
  c.moveTo(side * rx * 0.2, cy - ry * 0.5);
  c.lineTo(side * rx * 0.5, cy + ry * 0.1);
  c.stroke();
  c.strokeStyle = BLOOD;
  c.lineWidth = R * 0.035;
  c.stroke();
  // потёки
  seg(c, side * rx * 0.5, cy + ry * 0.1, side * rx * 0.52, cy + ry * 0.55, Math.max(1, R * 0.03), "rgba(120,16,24,0.7)");
  if (dmg > 0.5 && z.outfit !== 2) {
    // выглядывают рёбра
    ell(c, -side * rx * 0.25, cy + ry * 0.15, R * 0.2, R * 0.16, BLOOD_D, 0.3);
    c.strokeStyle = BONE;
    c.lineWidth = z.lw * 1.2;
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.arc(-side * rx * 0.25, cy + ry * (0.0 + i * 0.16), R * 0.15, Math.PI * 0.15, Math.PI * 0.85);
      c.stroke();
    }
  }
  if (dmg > 0.8) {
    // кишки свисают из разрыва
    c.strokeStyle = "#a8505a";
    c.lineWidth = R * 0.07;
    c.beginPath();
    c.moveTo(-side * rx * 0.1, cy + ry * 0.7);
    c.quadraticCurveTo(-side * rx * 0.3 + Math.sin(z.t * 3 + seed) * R * 0.05, cy + ry * 1.0, -side * rx * 0.05, cy + ry * 1.12);
    c.stroke();
  }
}

/** Детали босса, лежащие под руками. */
function drawBossBody(z: Z) {
  if (!z.boss) return;
  const { c, R, pal, cy, rx, ry, band } = z;
  if (band === 3) {
    // гнойные пузыри
    for (let i = 0; i < 4; i++) {
      const bx = (zr(z.seed, 100 + i) - 0.5) * rx * 1.4;
      const by = cy + (zr(z.seed, 104 + i) - 0.5) * ry * 1.2;
      const pr = R * (0.1 + zr(z.seed, 108 + i) * 0.08) * (1 + Math.sin(z.t * 4 + i * 2) * 0.12);
      dot(c, bx, by, pr * 1.2, mix(pal.skinDark, "#3a2a10", 0.4));
      dot(c, bx, by, pr, "#c8c060");
      dot(c, bx - pr * 0.3, by - pr * 0.3, pr * 0.3, "rgba(255,255,255,0.5)");
    }
  } else if (band === 4) {
    // светящиеся трещины в груди
    const pulse = 0.5 + Math.sin(z.t * 3) * 0.3;
    c.strokeStyle = `rgba(255, 70, 40, ${pulse})`;
    c.lineWidth = R * 0.05;
    c.beginPath();
    c.moveTo(-rx * 0.2, cy - ry * 0.8);
    c.lineTo(rx * 0.05, cy - ry * 0.2);
    c.lineTo(-rx * 0.1, cy + ry * 0.2);
    c.lineTo(rx * 0.2, cy + ry * 0.7);
    c.moveTo(rx * 0.05, cy - ry * 0.2);
    c.lineTo(rx * 0.4, cy - ry * 0.4);
    c.stroke();
  } else if (band === 2 && z.kind === "core") {
    // реактор в груди: кабели от плеч, светящееся ядро в стальном кольце
    const pulse = 0.5 + 0.5 * Math.sin(z.t * 4);
    c.strokeStyle = "#2a2e38";
    c.lineWidth = R * 0.08;
    for (const side of [-1, 1]) {
      c.beginPath();
      c.moveTo(side * rx * 0.85, cy - ry * 0.55);
      c.quadraticCurveTo(side * rx * 0.5, cy + ry * 0.1, side * R * 0.2, cy);
      c.stroke();
    }
    dot(c, 0, cy, R * 0.34, "#1e222a");
    dot(c, 0, cy, R * 0.29, "#5a6070");
    dot(c, 0, cy, R * 0.22, `rgba(255, 140, 40, ${0.55 + pulse * 0.35})`);
    dot(c, 0, cy, R * 0.13, `rgba(255, 240, 180, ${0.7 + pulse * 0.3})`);
    for (let i = 0; i < 6; i++) dot(c, Math.cos((i / 6) * TAU) * R * 0.3, cy + Math.sin((i / 6) * TAU) * R * 0.3, R * 0.03, "#aab0bc");
    if (z.fine) {
      c.strokeStyle = "rgba(255, 170, 60, 0.35)";
      c.lineWidth = R * 0.03;
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.moveTo(-rx * 0.4 + i * rx * 0.4, cy + ry * 0.55);
        c.lineTo(-rx * 0.4 + i * rx * 0.4, cy + ry * 0.8);
        c.stroke();
      }
    }
  } else if (band === 2) {
    // цепь через грудь
    c.strokeStyle = "#5a6070";
    c.lineWidth = R * 0.07;
    c.setLineDash([R * 0.1, R * 0.05]);
    c.beginPath();
    c.moveTo(-rx * 0.9, cy - ry * 0.6);
    c.quadraticCurveTo(0, cy + ry * 0.5, rx * 0.9, cy - ry * 0.6);
    c.stroke();
    c.setLineDash([]);
  }
}

/** Шея без головы. */
function drawNeckStump(z: Z) {
  const { c, R, pal } = z;
  ell(c, 0, -R * 0.06, R * 0.2, R * 0.12, pal.skinDark);
  ell(c, 0, -R * 0.08, R * 0.15, R * 0.09, BLOOD_D);
  ell(c, 0, -R * 0.09, R * 0.1, R * 0.06, BLOOD);
  dot(c, 0, -R * 0.09, R * 0.035, BONE);
}

/** Гидра: по бокам на шеях сидят ещё две головы, они по очереди щёлкают в сторону героя. */
function drawHydraHeads(z: Z) {
  const { c, R, rx, cy, ry } = z;
  for (const side of [-1, 1]) {
    const lunge = Math.max(0, Math.sin(z.t * 3.1 + side * 1.9 + z.seed));
    const bx = side * rx * 0.85;
    const by = cy - ry * 0.55;
    const hx = side * R * 0.98 + z.lx * R * 0.35 * lunge;
    const hy = -R * 0.5 + z.ly * R * 0.3 * lunge + Math.sin(z.t * 2 + side) * R * 0.05;
    const mx = (bx + hx) / 2 + side * R * 0.18;
    const my = (by + hy) / 2 + R * 0.12;
    c.strokeStyle = z.pal.skinDark;
    c.lineWidth = R * 0.36;
    c.beginPath();
    c.moveTo(bx, by);
    c.quadraticCurveTo(mx, my, hx, hy);
    c.stroke();
    c.strokeStyle = z.pal.skin;
    c.lineWidth = R * 0.25;
    c.stroke();
    c.save();
    c.translate(hx, hy);
    c.rotate(side * 0.25 + lunge * z.lx * 0.2);
    c.scale(0.64, 0.64);
    drawZombieBody(c, R, z.look, 0, 0, z.pal, 0.3 + lunge * 0.7, 0, z.seed + side * 13, false, 0, 0, 0, 0, lunge, { kind: "wisp", t: z.t, headOnly: true, glow: true, lod: z.fine ? 0 : 1 });
    c.restore();
  }
}

/** Детали поверх рук: наплечники, шипы. */
function drawOverArms(z: Z) {
  const { c, R, cy, rx, ry, kind } = z;
  if (kind === "hydra") drawHydraHeads(z);
  if (z.boss) {
    for (const side of [-1, 1]) {
      const sx = side * rx * 0.78;
      const sy = cy - ry * 0.72;
      if (z.band === 2) {
        // шипастые наплечники
        ell(c, sx, sy, R * 0.28, R * 0.2, "#4a5060");
        ell(c, sx - R * 0.04, sy - R * 0.04, R * 0.2, R * 0.12, "#7a8294");
        for (let i = -1; i <= 1; i++) poly(c, [sx + i * R * 0.12 - R * 0.04, sy - R * 0.1, sx + i * R * 0.12 + R * 0.04, sy - R * 0.1, sx + i * R * 0.14 + side * R * 0.03, sy - R * 0.36], "#cfd4de");
      } else {
        poly(c, [sx - side * R * 0.04, sy + R * 0.0, sx + side * R * 0.4, sy - R * 0.34, sx + side * R * 0.26, sy + R * 0.2], "#d8d2b8");
        poly(c, [sx - side * R * 0.04, sy + R * 0.0, sx + side * R * 0.4, sy - R * 0.34, sx + side * R * 0.2, sy + R * 0.0], "rgba(255,255,255,0.35)");
      }
    }
    return;
  }
  if (kind === "elite") {
    for (const side of [-1, 1]) {
      const sx = side * rx * 0.86;
      const sy = cy - ry * 0.6;
      ell(c, sx, sy, R * 0.26, R * 0.2, "#2b323c");
      ell(c, sx, sy - R * 0.01, R * 0.22, R * 0.16, "#68727f");
      ell(c, sx - R * 0.05, sy - R * 0.06, R * 0.12, R * 0.05, "rgba(255,255,255,0.25)");
    }
  } else if (kind === "brute") {
    // шипастый наплечник на одном плече
    const side = zr(z.seed, 66) < 0.5 ? -1 : 1;
    const sx = side * rx * 0.8;
    const sy = cy - ry * 0.7;
    ell(c, sx, sy, R * 0.22, R * 0.17, "#3a2a1c");
    for (let i = 0; i < 3; i++) poly(c, [sx + (i - 1) * R * 0.12 - R * 0.04, sy - R * 0.08, sx + (i - 1) * R * 0.12 + R * 0.04, sy - R * 0.08, sx + (i - 1) * R * 0.13, sy - R * 0.28], "#c8c2aa");
  }
}


// ───────────── голова ─────────────

function drawHair(z: Z, hy0: number, H: number) {
  const { c, seed, pal } = z;
  const col = HAIR[Math.floor(zr(seed, 30) * HAIR.length)]!;
  const lw = z.lw;
  switch (z.hair) {
    case 0: {
      // лысина с жидкими прядями и проплешиной
      c.strokeStyle = col;
      c.lineWidth = lw;
      for (let i = 0; i < 4; i++) {
        const s = i < 2 ? -1 : 1;
        c.beginPath();
        c.moveTo(s * H * 0.5, hy0 - H * (0.1 + (i % 2) * 0.1));
        c.quadraticCurveTo(s * H * 0.62, hy0 + H * 0.0, s * H * (0.56 + (i % 2) * 0.04), hy0 + H * 0.16);
        c.stroke();
      }
      ell(c, H * 0.12, hy0 - H * 0.36, H * 0.16, H * 0.1, pal.wound, 0.3);
      break;
    }
    case 2: {
      // длинные спутанные волосы: чёлка и пряди по бокам, лицо открыто
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(-H * 0.54, hy0 - H * 0.06);
      c.quadraticCurveTo(0, hy0 - H * 0.92, H * 0.54, hy0 - H * 0.06);
      c.quadraticCurveTo(0, hy0 - H * 0.42, -H * 0.54, hy0 - H * 0.06);
      c.closePath();
      c.fill();
      c.strokeStyle = col;
      c.lineWidth = lw * 1.4;
      for (const s of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          c.beginPath();
          c.moveTo(s * H * (0.34 + i * 0.1), hy0 - H * (0.42 - i * 0.08));
          c.quadraticCurveTo(s * H * (0.66 + i * 0.04), hy0 - H * 0.02, s * H * (0.52 + i * 0.08) + z.stride * H * 0.04, hy0 + H * 0.52);
          c.stroke();
        }
      }
      break;
    }
    case 3: {
      // ирокез
      const mo = mix(col, "#a03a5a", 0.5);
      for (let i = -2; i <= 2; i++) poly(c, [i * H * 0.1 - H * 0.07, hy0 - H * 0.42, i * H * 0.1 + H * 0.07, hy0 - H * 0.42, i * H * 0.1 + z.stride * H * 0.02, hy0 - H * (0.78 - Math.abs(i) * 0.06)], mo);
      break;
    }
    case 4: {
      // шапка
      const hat = mix(pal.cloth, "#6a2a2a", 0.5);
      c.fillStyle = hat;
      c.beginPath();
      c.arc(0, hy0 - H * 0.06, H * 0.58, Math.PI * 0.98, Math.PI * 2.02);
      c.lineTo(H * 0.55, hy0 - H * 0.14);
      c.lineTo(-H * 0.55, hy0 - H * 0.14);
      c.closePath();
      c.fill();
      ell(c, 0, hy0 - H * 0.16, H * 0.56, H * 0.09, mix(hat, "#000000", 0.25));
      dot(c, 0, hy0 - H * 0.64, H * 0.08, mix(hat, "#ffffff", 0.3));
      break;
    }
    case 5: {
      // бейсболка козырьком по направлению взгляда
      const cap = mix(pal.clothDark, "#2a4a8a", 0.5);
      c.fillStyle = cap;
      c.beginPath();
      c.arc(0, hy0 - H * 0.06, H * 0.57, Math.PI * 0.98, Math.PI * 2.02);
      c.lineTo(H * 0.5, hy0 - H * 0.12);
      c.lineTo(-H * 0.5, hy0 - H * 0.12);
      c.closePath();
      c.fill();
      ell(c, z.lx * H * 0.18, hy0 - H * 0.14 + z.ly * H * 0.08, H * 0.5, H * 0.1, mix(cap, "#000000", 0.25));
      dot(c, 0, hy0 - H * 0.6, H * 0.05, mix(cap, "#ffffff", 0.3));
      break;
    }
    case 6: {
      // повязка на лбу
      c.fillStyle = "#c8322a";
      c.fillRect(-H * 0.54, hy0 - H * 0.26, H * 1.08, H * 0.14);
      c.fillStyle = "rgba(60,20,20,0.35)";
      c.fillRect(-H * 0.54, hy0 - H * 0.14, H * 1.08, H * 0.03);
      seg(c, H * 0.5, hy0 - H * 0.2, H * 0.72, hy0 - H * 0.06 + Math.sin(z.t * 4) * H * 0.03, lw * 1.4, "#c8322a");
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(-H * 0.5, hy0 - H * 0.28);
      c.quadraticCurveTo(-H * 0.3, hy0 - H * 0.64, 0, hy0 - H * 0.48);
      c.lineTo(H * 0.3, hy0 - H * 0.28);
      c.closePath();
      c.fill();
      break;
    }
    default: {
      // растрёпанные клочья
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(-H * 0.5, hy0 - H * 0.1);
      c.quadraticCurveTo(-H * 0.3, hy0 - H * 0.62, -H * 0.06, hy0 - H * 0.44);
      c.lineTo(-H * 0.14, hy0 - H * 0.2);
      c.closePath();
      c.fill();
      c.beginPath();
      c.moveTo(H * 0.34, hy0 - H * 0.42);
      c.lineTo(H * 0.5, hy0 - H * 0.08);
      c.lineTo(H * 0.2, hy0 - H * 0.24);
      c.closePath();
      c.fill();
      break;
    }
  }
}

function drawHelmet(z: Z, hy0: number, H: number) {
  const { c } = z;
  // щёчные пластины
  for (const side of [-1, 1]) {
    ell(c, side * H * 0.52, hy0 + H * 0.08, H * 0.1, H * 0.24, "#58626f");
    ell(c, side * H * 0.5, hy0 + H * 0.04, H * 0.05, H * 0.14, "rgba(255,255,255,0.18)");
  }
  // купол
  c.fillStyle = "#2b323c";
  c.beginPath();
  c.arc(0, hy0 - H * 0.04, H * 0.62, Math.PI * 0.94, Math.PI * 2.06);
  c.lineTo(H * 0.58, hy0 - H * 0.18);
  c.lineTo(-H * 0.58, hy0 - H * 0.18);
  c.closePath();
  c.fill();
  c.fillStyle = "#6d7683";
  c.beginPath();
  c.arc(0, hy0 - H * 0.06, H * 0.58, Math.PI * 0.96, Math.PI * 2.04);
  c.lineTo(H * 0.54, hy0 - H * 0.2);
  c.lineTo(-H * 0.54, hy0 - H * 0.2);
  c.closePath();
  c.fill();
  c.strokeStyle = "rgba(255,255,255,0.35)";
  c.lineWidth = Math.max(1, H * 0.06);
  c.beginPath();
  c.arc(0, hy0 - H * 0.08, H * 0.46, Math.PI * 1.1, Math.PI * 1.55);
  c.stroke();
  seg(c, 0, hy0 - H * 0.62, 0, hy0 - H * 0.2, Math.max(1, H * 0.05), "#3a424e");
  if (z.fine) {
    dot(c, -H * 0.3, hy0 - H * 0.28, H * 0.03, "#aab4c0");
    dot(c, H * 0.3, hy0 - H * 0.28, H * 0.03, "#aab4c0");
    seg(c, H * 0.14, hy0 - H * 0.5, H * 0.3, hy0 - H * 0.3, Math.max(1, H * 0.03), "#2b323c");
  }
  // кромка
  c.fillStyle = "#2b323c";
  c.fillRect(-H * 0.56, hy0 - H * 0.2, H * 1.12, H * 0.06);
}

function drawBossHead(z: Z, hy0: number, H: number) {
  const { c, band } = z;
  if (band === 1) {
    // рога
    for (const side of [-1, 1]) {
      c.fillStyle = BONE_D;
      c.beginPath();
      c.moveTo(side * H * 0.3, hy0 - H * 0.4);
      c.quadraticCurveTo(side * H * 0.92, hy0 - H * 0.36, side * H * 0.78, hy0 - H * 1.0);
      c.quadraticCurveTo(side * H * 0.62, hy0 - H * 0.52, side * H * 0.16, hy0 - H * 0.34);
      c.closePath();
      c.fill();
      c.strokeStyle = BONE;
      c.lineWidth = Math.max(1, H * 0.05);
      c.beginPath();
      c.moveTo(side * H * 0.34, hy0 - H * 0.4);
      c.quadraticCurveTo(side * H * 0.86, hy0 - H * 0.4, side * H * 0.76, hy0 - H * 0.92);
      c.stroke();
    }
  } else if (band === 4) {
    // костяная корона
    for (let i = -3; i <= 3; i++) {
      const a = -Math.PI / 2 + i * 0.33;
      const bx = Math.cos(a) * H * 0.52;
      const by = hy0 - H * 0.04 + Math.sin(a) * H * 0.52;
      poly(c, [bx - H * 0.05, by, bx + H * 0.05, by, bx + Math.cos(a) * H * 0.2, by + Math.sin(a) * H * (0.32 + (i === 0 ? 0.12 : 0))], BONE);
    }
    c.strokeStyle = BONE_D;
    c.lineWidth = Math.max(1, H * 0.06);
    c.beginPath();
    c.arc(0, hy0 - H * 0.04, H * 0.52, Math.PI * 1.15, Math.PI * 1.85);
    c.stroke();
  } else if (band === 2) {
    // железный ободок на нижней части лица
    c.fillStyle = "#4a5060";
    c.fillRect(-H * 0.4, hy0 + H * 0.2, H * 0.8, H * 0.06);
  }
}

function drawHead(z: Z) {
  const { c, R, P, pal, tn, seed, lx, ly, kind } = z;
  const H = R * P.hr;
  const hy0 = -R * 0.3 + R * P.headDrop;
  const lw = z.lw;
  const twitch = z.fine && zr(seed, 40) < 0.3 && Math.sin(z.t * 23 + seed * 5) > 0.9 ? R * 0.03 : 0;
  c.save();
  c.translate(lx * z.snap * R * 0.3 + twitch, ly * z.snap * R * 0.22 - R * 0.02 - twitch * 0.5);
  c.rotate(z.lolled + z.stride * 0.06 + (z.burn > 0 ? Math.sin(z.t * 20 + seed) * 0.1 : 0));
  c.translate(0, R * 0.02);

  // капюшон сзади головы
  if (z.outfit === 3 && kind !== "elite") {
    dot(c, 0, hy0 - H * 0.06, H * 0.76, pal.clothDark);
    dot(c, 0, hy0 - H * 0.04, H * 0.7, pal.cloth);
  }
  // горловой мешок плевуна
  if (kind === "spitter") {
    const s = 1 + z.charge * 0.5 + Math.sin(z.t * 5 + seed) * 0.06;
    ell(c, 0, hy0 + H * 0.64, H * 0.32 * s, H * 0.22 * s, mix(pal.skin, "#7ac020", 0.55));
    ell(c, -H * 0.08, hy0 + H * 0.6, H * 0.12 * s, H * 0.07 * s, "rgba(255,255,220,0.5)");
    if (z.fine) {
      c.strokeStyle = "rgba(60,110,20,0.6)";
      c.lineWidth = Math.max(1, lw * 0.8);
      c.beginPath();
      c.moveTo(-H * 0.2 * s, hy0 + H * 0.68);
      c.quadraticCurveTo(0, hy0 + H * 0.58, H * 0.2 * s, hy0 + H * 0.7);
      c.stroke();
    }
  }
  // уши
  for (const side of [-1, 1]) {
    if (zr(seed, 67) < 0.2 && side > 0) continue; // оторванное ухо
    ell(c, side * H * 0.53, hy0 + H * 0.02, H * 0.1, H * 0.14, pal.skinDark);
  }
  // череп
  dot(c, 0, hy0 + H * 0.05, H * 0.56, pal.skinDark);
  dot(c, 0, hy0, H * 0.54, pal.skin);
  ell(c, -H * 0.18, hy0 - H * 0.2, H * 0.24, H * 0.15, "rgba(255,255,255,0.14)", -0.4);
  ell(c, H * 0.24, hy0 + H * 0.2, H * 0.2, H * 0.22, "rgba(0,0,0,0.1)", 0.5);

  // волосы, шлем, капюшон
  if (kind === "elite") drawHelmet(z, hy0, H);
  else if (z.outfit === 3) {
    c.strokeStyle = pal.cloth;
    c.lineWidth = H * 0.14;
    c.beginPath();
    c.arc(0, hy0 - H * 0.02, H * 0.52, Math.PI * 1.02, Math.PI * 1.98);
    c.stroke();
    c.strokeStyle = pal.clothDark;
    c.lineWidth = H * 0.05;
    c.beginPath();
    c.arc(0, hy0 - H * 0.02, H * 0.45, Math.PI * 1.02, Math.PI * 1.98);
    c.stroke();
  } else drawHair(z, hy0, H);

  // трещина и открытая кость на черепе
  if (z.dmg > 0.4) {
    ell(c, H * 0.22, hy0 - H * 0.34, H * 0.2, H * 0.14, BLOOD_D, 0.4);
    ell(c, H * 0.22, hy0 - H * 0.35, H * 0.14, H * 0.09, BONE, 0.4);
    seg(c, H * 0.1, hy0 - H * 0.28, H * 0.0, hy0 - H * 0.12, Math.max(1, lw), BLOOD);
  }
  // лоб, морщины
  c.strokeStyle = pal.skinDark;
  c.lineWidth = lw;
  c.beginPath();
  c.moveTo(-H * 0.34, hy0 - H * 0.3);
  c.lineTo(-H * 0.22, hy0 - H * 0.14);
  c.lineTo(-H * 0.3, hy0 - H * 0.02);
  c.stroke();
  // крестовой шрам со швами
  c.strokeStyle = pal.wound;
  c.lineWidth = lw;
  c.beginPath();
  c.moveTo(H * 0.22, hy0 + H * 0.04);
  c.lineTo(H * 0.42, hy0 + H * 0.2);
  c.moveTo(H * 0.4, hy0 + H * 0.02);
  c.lineTo(H * 0.24, hy0 + H * 0.22);
  c.stroke();
  if (z.fine) {
    c.strokeStyle = "#2a2018";
    c.lineWidth = Math.max(1, lw * 0.7);
    for (let i = 0; i < 3; i++) {
      const px = H * (0.27 + i * 0.06);
      const py = hy0 + H * (0.08 + i * 0.05);
      c.beginPath();
      c.moveTo(px - H * 0.03, py + H * 0.03);
      c.lineTo(px + H * 0.03, py - H * 0.03);
      c.stroke();
    }
    // мешки под глазами
    ell(c, -H * 0.2, hy0 + H * 0.1, H * 0.15, H * 0.05, tn.bruise);
    ell(c, H * 0.2, hy0 + H * 0.1, H * 0.15, H * 0.05, tn.bruise);
  }

  // брови: тяжёлые, сведённые к носу
  const slant = H * (0.08 + zr(seed, 68) * 0.06 + (z.boss ? 0.06 : 0));
  seg(c, -H * 0.36, hy0 - H * 0.2 - slant, -H * 0.06, hy0 - H * 0.14, lw * 2.2, tn.skinDeep);
  seg(c, H * 0.36, hy0 - H * 0.2 - slant, H * 0.06, hy0 - H * 0.14, lw * 2.2, tn.skinDeep);

  // глаза
  const ex = lx * H * 0.05;
  const ey = ly * H * 0.04;
  const eyeY = hy0 - H * 0.04;
  const visor = kind === "elite";
  for (const right of [false, true]) {
    const cx = right ? H * 0.2 : -H * 0.2;
    ell(c, cx, eyeY, H * 0.17, H * 0.2, "rgba(26, 14, 20, 0.78)");
    const empty = !right && z.hair === 0 && zr(seed, 31) < 0.5 && !z.boss;
    if (empty) continue;
    const hanging = right && zr(seed, 73) < 0.05 && !z.boss;
    const glowy = (z.redEye && (z.boss || right || z.glow)) || visor;
    const blink = !glowy && z.fine && (z.t * 0.8 + zr(seed, 60) * 9) % 4.3 < 0.12;
    if (blink) {
      seg(c, cx - H * 0.14, eyeY, cx + H * 0.14, eyeY + H * 0.02, lw * 1.6, tn.skinDeep);
      continue;
    }
    if (hanging) {
      // глаз на ниточке
      c.strokeStyle = BLOOD;
      c.lineWidth = Math.max(1, lw * 0.8);
      c.beginPath();
      c.moveTo(cx, eyeY);
      c.lineTo(cx + H * 0.06 + Math.sin(z.t * 3) * H * 0.02, eyeY + H * 0.3);
      c.stroke();
      dot(c, cx + H * 0.06, eyeY + H * 0.32, H * 0.08, "#f2efb0");
      dot(c, cx + H * 0.06, eyeY + H * 0.33, H * 0.035, "#1a0e0c");
      continue;
    }
    if (glowy) {
      dot(c, cx + ex, eyeY + ey, H * 0.24, "rgba(255, 60, 40, 0.22)");
      dot(c, cx + ex, eyeY + ey, H * 0.18, "rgba(255, 60, 40, 0.35)");
    }
    dot(c, cx + ex, eyeY + ey, H * (right ? 0.085 : 0.11), glowy ? "#ff5a3a" : "#f2efb0");
    if (!glowy) {
      dot(c, cx + ex * 1.8, eyeY + ey * 1.8, Math.max(1.2, H * 0.04), "#1a0e0c");
      if (z.fine) {
        // красные прожилки
        c.strokeStyle = "rgba(190,40,40,0.55)";
        c.lineWidth = Math.max(1, H * 0.015);
        c.beginPath();
        c.moveTo(cx - H * 0.1, eyeY - H * 0.02);
        c.lineTo(cx - H * 0.05, eyeY);
        c.moveTo(cx + H * 0.1, eyeY + H * 0.04);
        c.lineTo(cx + H * 0.05, eyeY + H * 0.02);
        c.stroke();
      }
    } else dot(c, cx + ex, eyeY + ey, H * 0.03, "#ffe0b0");
  }

  // нос: ноздри или дыра
  if (zr(seed, 74) < 0.15) {
    poly(c, [-H * 0.05, hy0 + H * 0.08, H * 0.05, hy0 + H * 0.08, 0, hy0 + H * 0.2], BLOOD_D);
  } else if (z.fine) {
    dot(c, -H * 0.04, hy0 + H * 0.14, Math.max(0.8, H * 0.025), tn.skinDeep);
    dot(c, H * 0.04, hy0 + H * 0.14, Math.max(0.8, H * 0.025), tn.skinDeep);
  }

  // пасть
  const chatter = z.fine && zr(seed, 33) < 0.4 ? Math.max(0, Math.sin(z.t * 9 + seed * 7)) * 0.04 : 0;
  const howl = kind === "howler" ? 0.26 + Math.sin(z.t * 6 + seed) * 0.05 : 0;
  const open = 0.1 + z.mouth * 0.16 + Math.max(0, z.stride) * 0.04 + z.jaw * 0.3 + chatter + (z.dmg > 0.75 ? 0.12 : 0) + howl;
  const my = hy0 + H * 0.3;
  const mrx = H * (0.22 + howl * 0.25);
  const mry = H * open + H * 0.04;
  if (z.fine && zr(seed, 69) < 0.5) ell(c, 0, my + H * 0.08, H * 0.26, H * 0.16, "rgba(120,16,24,0.45)");
  ell(c, 0, my, mrx, mry, "#2a0a0e");
  c.save();
  c.beginPath();
  c.ellipse(0, my, mrx, mry, 0, 0, TAU);
  c.clip();
  if (open > 0.18) ell(c, 0, my + mry * 0.5, mrx * 0.6, mry * 0.5, "#8a3a48");
  c.fillStyle = BONE;
  for (let i = 0; i < 5; i++) {
    if (zr(seed, 80 + i) < 0.25) continue;
    c.fillRect(-H * 0.17 + i * H * 0.07, my - mry, H * 0.06, H * (0.07 + (i % 2) * 0.02));
  }
  c.fillStyle = BONE_D;
  for (let i = 0; i < 4; i++) {
    if (zr(seed, 86 + i) < 0.3) continue;
    c.fillRect(-H * 0.12 + i * H * 0.07, my + mry - H * 0.08, H * 0.06, H * 0.08);
  }
  c.restore();
  if (z.jaw > 0.3 || kind === "howler") {
    // пасть раскрыта: клыки сверху и снизу, слюна.
    c.fillStyle = "#f4efd8";
    for (const fx of [-0.14, 0.12]) {
      c.beginPath();
      c.moveTo(H * (fx - 0.04), my - mry + H * 0.02);
      c.lineTo(H * (fx + 0.04), my - mry + H * 0.02);
      c.lineTo(H * fx, my - mry + H * 0.16);
      c.closePath();
      c.fill();
      c.beginPath();
      c.moveTo(H * (fx - 0.04), my + mry - H * 0.02);
      c.lineTo(H * (fx + 0.04), my + mry - H * 0.02);
      c.lineTo(H * fx, my + mry - H * 0.14);
      c.closePath();
      c.fill();
    }
    seg(c, -H * 0.08, my - mry * 0.5, -H * 0.08, my + mry * 0.9, lw, "rgba(210, 230, 190, 0.6)");
  }
  if (zr(seed, 32) < 0.6) {
    // тянущаяся слюна и кровь с подбородка
    const len = 0.32 + Math.sin(z.t * 3 + seed) * 0.04;
    seg(c, H * 0.1, my + mry, H * 0.12 + z.stride * H * 0.03, hy0 + H * (len + 0.3), lw * 1.2, "#8a1018");
    if (z.fine) dot(c, H * 0.12 + z.stride * H * 0.03, hy0 + H * (len + 0.34), Math.max(1, H * 0.03), "#8a1018");
  }

  // шов-трещина на голове сплиттера
  if (kind === "splitter") {
    const pulse = 0.5 + Math.sin(z.t * 6 + seed) * 0.3;
    c.strokeStyle = pal.wound;
    c.lineWidth = lw * 1.8;
    c.beginPath();
    c.moveTo(0, hy0 - H * 0.54);
    c.lineTo(H * 0.06, hy0 - H * 0.3);
    c.lineTo(-H * 0.05, hy0 - H * 0.1);
    c.stroke();
    c.strokeStyle = `rgba(255, 207, 112, ${pulse})`;
    c.lineWidth = lw * 0.8;
    c.stroke();
  }
  if (z.boss) drawBossHead(z, hy0, H);
  c.restore();
}


// ───────────── тело целиком ─────────────

export function drawZombieBody(
  ctx: CanvasRenderingContext2D,
  R: number,
  look: number,
  stride: number,
  reach: number,
  pal: ZPal,
  mouth: number,
  flash: number,
  seed = 0,
  boss = false,
  bx = 0,
  by = 0,
  atk = 0,
  snap = 0,
  jaw = 0,
  opts: ZOpts = {},
) {
  const kind = opts.kind ?? "wisp";
  const P = profileOf(kind, boss);
  const lx = Math.cos(look);
  const ly = Math.sin(look);
  const t = opts.t ?? 0;
  const br = 1 + Math.sin(t * 2.4 + seed * 3) * 0.02;
  const dressedPal = dressed(pal, seed);
  const z: Z = {
    c: ctx,
    R,
    look,
    lx,
    ly,
    stride,
    reach,
    pal: dressedPal,
    tn: toneOf(dressedPal),
    mouth,
    flash,
    seed,
    boss,
    bx,
    by,
    atk,
    snap,
    jaw,
    kind,
    t,
    dmg: 1 - clamp01(opts.hp ?? 1),
    burn: opts.burn ?? 0,
    charge: opts.charge ?? 0,
    fuse: opts.fuse ?? 0,
    band: opts.band ?? 0,
    fine: (opts.lod ?? 0) === 0,
    P,
    outfit: Math.floor(zr(seed, 1) * 8),
    hair: Math.floor(zr(seed, 53) * 7),
    limp: zr(seed, 2) < 0.34 && !P.crawl,
    bare: zr(seed, 3) < 0.3,
    redEye: boss || kind === "crawler" || !!opts.glow || zr(seed, 4) < 0.25,
    glow: !!opts.glow,
    noArm: !boss && zr(seed, 5) < 0.12 ? (zr(seed, 6) < 0.5 ? -1 : 1) : 0,
    lolled: (zr(seed, 7) - 0.5) * 0.5,
    armsBehind: ly < -0.35,
    lw: Math.max(1, R * 0.05),
    cy: R * (0.36 + P.torsoDy),
    rx: R * 0.62 * P.tw * br,
    ry: R * 0.5 * P.th * br,
  };
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (opts.headOnly) {
    ctx.save();
    ctx.translate(0, -(-R * 0.3 + R * P.headDrop));
    drawHead(z);
    ctx.restore();
    return;
  }

  if (by >= 0) {
    drawLeg(z, -1);
    drawLeg(z, 1);
  } else {
    drawLeg(z, 1);
    drawLeg(z, -1);
  }

  ctx.save();
  ctx.translate(0, R * 0.7);
  ctx.rotate(stride * 0.05 + bx * 0.12 + (z.limp ? 0.07 : 0));
  ctx.translate(0, -R * 0.7);

  if (z.armsBehind) {
    drawArm(z, -1);
    drawArm(z, 1);
  }
  drawTorso(z);
  drawOutfit(z);
  drawKindBody(z);
  drawDamage(z);
  drawBossBody(z);
  if (!z.armsBehind) {
    drawArm(z, -1);
    drawArm(z, 1);
  }
  drawOverArms(z);
  if (opts.noHead) drawNeckStump(z);
  else drawHead(z);
  ctx.restore();

  if (flash > 0.05) {
    const hy0 = -R * 0.3 + R * P.headDrop;
    ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.55, flash * 3)})`;
    ctx.beginPath();
    ctx.arc(0, hy0, R * P.hr * 0.56, 0, TAU);
    ctx.ellipse(0, z.cy + R * 0.04, z.rx + R * 0.04, z.ry + R * 0.04, 0, 0, TAU);
    ctx.fill();
  }
}


// ───────────── блоки (кубические зомби) ─────────────

function drawBlock(
  ctx: CanvasRenderingContext2D,
  e: { x: number; y: number; vx: number; vy: number; r: number; flash: number; heading: number; burn: number; hp: number; maxHp: number; skin: number; gid: number; phase: number },
  t: number,
  px: number,
  py: number,
) {
  // «Заслон»: зомби прикрывается дверью машины. Щит смотрит туда же, куда e.heading (см. hurtEnemy).
  const face = Number.isFinite(e.heading) ? e.heading : Math.atan2(py - e.y, px - e.x);
  const spd = Math.hypot(e.vx, e.vy);
  const moving = spd > 8;
  const stride = moving ? Math.sin(e.phase * 5) : 0;
  const step = moving ? Math.abs(stride) : 0;
  const hit = Math.min(1, e.flash / 0.16);
  const R = Math.max(e.r, 26);
  const hpr = e.maxHp > 0 ? clamp01(e.hp / e.maxHp) : 1;
  const seed = e.gid;
  const fx = Math.cos(face);
  const fy = Math.sin(face);
  shadow(ctx, e.x, e.y + 3, R * 1.05, R * 0.3);

  // тело зомби за щитом: тянется руками вперёд
  ctx.save();
  ctx.translate(e.x - fx * R * 0.12, e.y - step * 2.5 - R * 0.05);
  ctx.rotate(moving ? stride * 0.05 : 0);
  drawZombieBody(ctx, R, face, stride, 0.9, palFor("block", false, e.skin), 0.4, e.flash, seed, false, moving ? fx : 0, moving ? fy : 0, 0.6, 0, 0.2, { kind: "block", t, hp: Math.max(0.35, hpr) });
  ctx.restore();

  // щит: дверь автомобиля
  const sd = R * 1.0;
  const half = R * 1.05;
  const thick = R * 0.2;
  const bob = step * 1.8;
  ctx.save();
  ctx.translate(e.x + fx * sd, e.y + fy * sd * 0.82 - bob - R * 0.08);
  ctx.rotate(face + (moving ? stride * 0.035 : 0));
  ell(ctx, -thick * 0.2, half * 0.1, thick * 1.5, half * 1.02, "rgba(0, 0, 0, 0.22)");
  ctx.fillStyle = "#1c2230";
  ctx.beginPath();
  ctx.roundRect(-thick * 1.1, -half - 3, thick * 2.2, half * 2 + 6, 6);
  ctx.fill();
  const panel = hit > 0.25 ? "#eaf3ff" : mix("#8fa6bc", "#6a7480", 1 - hpr);
  ctx.fillStyle = panel;
  ctx.beginPath();
  ctx.roundRect(-thick * 0.95, -half, thick * 1.9, half * 2, 5);
  ctx.fill();
  // стекло с бликом
  ctx.fillStyle = hit > 0.25 ? "#ffffff" : "#b9d6e8";
  ctx.beginPath();
  ctx.roundRect(-thick * 0.55, -half * 0.88, thick * 1.1, half * 0.78, 4);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
  ctx.fillRect(-thick * 0.4, -half * 0.8, thick * 0.22, half * 0.6);
  ctx.strokeStyle = "#232c3a";
  ctx.lineWidth = Math.max(1.2, R * 0.04);
  ctx.beginPath();
  ctx.roundRect(-thick * 0.55, -half * 0.88, thick * 1.1, half * 0.78, 4);
  ctx.stroke();
  // ручка и нижняя кромка
  ctx.fillStyle = "#2a2e36";
  ctx.fillRect(-thick * 0.4, half * 0.28, thick * 0.8, half * 0.14);
  ctx.fillStyle = "#c8ccd4";
  ctx.fillRect(-thick * 0.3, half * 0.3, thick * 0.35, half * 0.05);
  ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
  ctx.fillRect(-thick * 0.95, half * 0.78, thick * 1.9, half * 0.22);
  // ржавчина и вмятины
  for (let i = 0; i < 3; i++) ell(ctx, (zr(seed, 180 + i) - 0.5) * thick, half * (0.35 + zr(seed, 183 + i) * 0.55) * (i % 2 ? 1 : -0.4), thick * 0.3, half * 0.09, "rgba(130, 70, 36, 0.55)");
  // пробоины и трещины растут по мере потери здоровья
  const dmg = 1 - hpr;
  const holes = Math.floor(dmg * 8);
  for (let i = 0; i < holes; i++) {
    const hx = (zr(seed, 190 + i) - 0.5) * thick * 1.4;
    const hy = (zr(seed, 200 + i) - 0.5) * half * 1.7;
    dot(ctx, hx, hy, R * 0.045, "#10141c");
    dot(ctx, hx - 0.6, hy - 0.6, R * 0.02, "rgba(255,255,255,0.35)");
  }
  if (dmg > 0.35) {
    ctx.strokeStyle = "rgba(20, 30, 44, 0.8)";
    ctx.lineWidth = Math.max(1, R * 0.03);
    ctx.beginPath();
    ctx.moveTo(-thick * 0.5, -half * 0.7);
    ctx.lineTo(0, -half * 0.35);
    ctx.lineTo(-thick * 0.2, -half * 0.12);
    ctx.moveTo(0, -half * 0.35);
    ctx.lineTo(thick * 0.45, -half * 0.5);
    ctx.stroke();
  }
  // пальцы зомби, вцепившиеся в кромку щита
  for (const sdy of [-1, 1]) {
    const gy = sdy * half * 0.62;
    dot(ctx, -thick * 1.15, gy, R * 0.13, palFor("block", false, e.skin).skin);
    ctx.strokeStyle = BONE;
    ctx.lineWidth = Math.max(1.2, R * 0.045);
    for (let k = -1; k <= 1; k++) {
      ctx.beginPath();
      ctx.moveTo(-thick * 1.15, gy + k * R * 0.05);
      ctx.lineTo(-thick * 0.7, gy + k * R * 0.09);
      ctx.stroke();
    }
  }
  ctx.restore();
  if (e.burn > 0) drawFire(ctx, e.x, e.y - R * 0.9, 0.8, Math.sin(t * 16));
}


// ───────────── зомби: движение, атака, эффекты ─────────────

type ZombieView = {
  /** Зомби-солдат: рисуется своими кадрами. */
  army?: boolean;
  look?: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  hp: number;
  maxHp: number;
  flash: number;
  burn: number;
  boss: boolean;
  skin: number;
  phase: number;
  speed: number;
  kind: string;
  prize?: number;
  poke?: number;
  hide?: number;
  mark?: number;
  atk?: number;
  gid?: number;
  bite?: number;
  cd?: number;
};

/** Могильный холмик: зомби закопался и ждёт. Из земли торчит рука. */
function drawBuried(ctx: Ctx, e: ZombieView, t: number, skin: string) {
  const s = Math.sin(t * 6 + e.x);
  ctx.fillStyle = "rgba(92, 68, 36, 0.9)";
  ctx.beginPath();
  ctx.ellipse(e.x, e.y + 3, e.r * 0.9, e.r * 0.34, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = "rgba(60, 42, 22, 0.9)";
  ctx.beginPath();
  ctx.ellipse(e.x - e.r * 0.2, e.y + 5, e.r * 0.5, e.r * 0.16, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = "rgba(42, 28, 16, 0.85)";
  ctx.beginPath();
  ctx.ellipse(e.x, e.y + 1, e.r * 0.38, e.r * 0.16, 0, 0, TAU);
  ctx.fill();
  // комья земли
  ctx.fillStyle = "rgba(120, 90, 52, 0.95)";
  for (let i = 0; i < 4; i++) {
    const a = i * 1.7 + e.x;
    ctx.beginPath();
    ctx.arc(e.x + Math.cos(a) * e.r * 0.6, e.y + 2 + Math.sin(a) * e.r * 0.2, 1.6 + (i % 2), 0, TAU);
    ctx.fill();
  }
  // рука-коготь
  const hx = e.x + e.r * 0.12;
  const hy = e.y - e.r * 0.12 + s * 1.5;
  ctx.strokeStyle = skin;
  ctx.lineWidth = Math.max(3, e.r * 0.2);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(hx, e.y + 1);
  ctx.lineTo(hx + s * 0.8, hy - e.r * 0.15);
  ctx.stroke();
  ctx.strokeStyle = BONE;
  ctx.lineWidth = Math.max(1, e.r * 0.05);
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(hx + s * 0.8, hy - e.r * 0.15);
    ctx.lineTo(hx + s * 0.8 + i * e.r * 0.1, hy - e.r * 0.34);
    ctx.stroke();
  }
}

export function drawZombie(ctx: CanvasRenderingContext2D, e: ZombieView, t: number, px: number, py: number, lod = 0) {
  const zp = e.prize ? ZOMBIE_GOLD : e.kind === "ape" ? ZOMBIE_RUNNER : ZOMBIE_PAL[KOLO_ORDER[e.skin] ?? "green"];
  const pal = { body: zp.skin };
  const spd = Math.hypot(e.vx, e.vy);
  const look = Math.atan2(py - e.y, px - e.x);
  const fuse = e.kind === "bomber" ? Math.min(1, Math.max(0, e.mark ?? 0)) : 0;
  const charge = e.kind === "spitter" ? Math.min(1, Math.max(0, e.mark ?? 0)) : 0;
  const trick = e.kind !== "bomber" && e.kind !== "spitter" ? Math.min(1, e.mark ?? 0) : 0;
  if ((e.hide ?? 0) >= 2) {
    drawBuried(ctx, e, t, zp.skin);
    return;
  }
  const leap = (e.atk ?? 0) === 6;
  const pace = e.speed ?? 70;
  const airborne = spd > pace * 1.7;
  const crouch = spd > 1 && spd < pace * 0.4;
  const hopping = e.boss && e.skin % 5 === 3 && Math.floor(e.phase / 1.2) % 2 === 1;
  const moving = spd > 12;
  const rate = 5 + Math.min(5, spd / 50);
  const stride = Math.sin(e.phase * rate);
  const up = airborne || hopping ? 1 : moving ? Math.abs(stride) * 0.55 : (Math.sin(t * 2.2 + e.x) + 1) * 0.12;
  const land = crouch ? 1 : moving && !hopping && !airborne ? 1 - up : 0;
  const lift = airborne ? 16 : hopping ? 22 : up * (e.boss ? 9 : 5) + (leap ? 8 : 0);
  const dodge = (e.poke ?? 0) > 0.12 ? 0.16 : 0;
  const sx = (1 + land * 0.18 - up * 0.06 + dodge + (crouch ? 0.12 : 0) + fuse * 0.2 - trick * 0.22) * (leap ? 0.84 : 1) * (airborne ? 0.9 : 1);
  const sy = Math.max(0.55, (1 - land * 0.16 + up * 0.1 - dodge - (crouch ? 0.14 : 0) + fuse * 0.08 - trick * 0.35) * (leap ? 1.16 : 1) * (airborne ? 1.12 : 1));
  const nx = moving ? e.vx / spd : 0;
  const ny = moving ? e.vy / spd : 0;
  const hpr = e.maxHp > 0 ? clamp01(e.hp / e.maxHp) : 1;
  const band = e.boss ? e.skin % 5 : 0;
  // Атака: подошёл вплотную — замах головой назад, бросок вперёд с щелчком пасти, руки тянутся к герою.
  const gap = Math.hypot(px - e.x, py - e.y) - e.r - PLAYER_R;
  const canBite = !e.prize && e.kind !== "bomber" && e.kind !== "spitter" && (e.hide ?? 0) === 0;
  const near = canBite ? Math.max(0, Math.min(1, 1 - gap / 30)) : 0;
  let cyc = (t * 2.3 + e.x * 0.017 + (e.gid ?? 0) * 0.31) % 1;
  const biting = (e.bite ?? 0) > 0;
  if (biting) cyc = 0.55 + (1 - (e.bite ?? 0) / 0.3) * 0.25;
  const pull = cyc < 0.55 ? -Math.sin((cyc / 0.55) * Math.PI * 0.5) * 0.45 : 0;
  const thrust = cyc >= 0.55 && cyc < 0.8 ? Math.sin(((cyc - 0.55) / 0.25) * Math.PI) : 0;
  const snap = (pull + thrust * 1.1) * near;
  const jaw = (cyc < 0.62 ? cyc / 0.62 : Math.max(0, 1 - (cyc - 0.62) / 0.12)) * near;
  // Обычный зомби — нарисованными кадрами.
  // Нарисованные виды; из боссов — Крикунья и солдат-вожак.
  const art = e.look && zombieArtFor(e.look) ? e.look : e.army && zombieArtFor("army") ? "army" : e.kind;
  if ((!e.boss || BOSS_ART.has(e.kind)) && !e.prize && zombieArtFor(art) && drawZombie1(ctx, art, { x: e.x, y: e.y, vx: e.vx, vy: e.vy, r: e.r, speed: pace, flash: e.flash, phase: e.phase, bite: e.bite ?? 0, hide: e.hide ?? 0, burn: e.burn, mark: e.mark, cd: e.cd }, t, px, py, near)) return;
  const cy0 = e.y - lift * 0.3;

  // аура босса — под телом
  if (e.boss) {
    const pulse = 0.5 + Math.sin(t * 3 + e.x) * 0.5;
    ctx.strokeStyle = `rgba(255, 60, 40, ${0.12 + pulse * 0.14})`;
    ctx.lineWidth = 3 + pulse * 2;
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.r * (1.05 + pulse * 0.08), 0, TAU);
    ctx.stroke();
  }
  // след быстрого бегуна: полосы за спиной
  if (e.kind === "dart" && moving && spd > pace * 1.15) {
    ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    for (let i = -1; i <= 1; i++) {
      const off = i * e.r * 0.45;
      const x0 = e.x - nx * e.r * 0.9 - ny * off;
      const y0 = e.y - ny * e.r * 0.9 + nx * off;
      const tail = e.r * (0.7 + (i === 0 ? 0.3 : 0));
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x0 - nx * tail, y0 - ny * tail);
      ctx.stroke();
    }
  }

  if (e.kind === "crawler" && moving) {
    // кровавый след: ползун тащит себя по земле
    ctx.strokeStyle = "rgba(70, 14, 20, 0.34)";
    ctx.lineWidth = e.r * 0.55;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(e.x - nx * e.r * 0.3, e.y + e.r * 0.62 - ny * e.r * 0.2);
    ctx.lineTo(e.x - nx * e.r * 1.6, e.y + e.r * 0.62 - ny * e.r * 0.9);
    ctx.stroke();
  }
  shadow(ctx, e.x, e.y + 2, e.r * (0.78 - up * 0.16) * (e.kind === "crawler" ? 1.25 : 1), e.r * (0.24 - up * 0.06));
  ctx.save();
  if (e.hide) ctx.globalAlpha = 0.45;
  ctx.translate(e.x + nx * up * 2 + Math.cos(look) * snap * e.r * 0.18, e.y - lift + ny * up * 2 + Math.sin(look) * snap * e.r * 0.14);
  if (e.kind === "crawler") ctx.translate(0, e.r * 0.12);
  ctx.rotate(moving ? stride * (e.kind === "crawler" ? 0.17 : 0.08) : 0);
  ctx.scale(sx, sy);
  drawZombieBody(
    ctx,
    e.r,
    look,
    moving ? stride : Math.sin(t * 2 + e.x) * 0.25,
    moving ? 1 : 0.2 + trick * 0.8,
    zp,
    Math.max(charge, fuse, trick),
    e.flash,
    e.gid ?? 0,
    e.boss,
    nx,
    ny,
    near,
    snap,
    jaw,
    { kind: e.kind, t, hp: hpr, burn: e.burn, charge, fuse, band, lod },
  );
  if (e.kind === "spitter") {
    const lnx = Math.cos(look);
    const lny = Math.sin(look);
    ctx.fillStyle = "#241810";
    ctx.beginPath();
    ctx.ellipse(lnx * e.r * 0.78, lny * e.r * 0.78, e.r * 0.22, e.r * 0.16, look, 0, TAU);
    ctx.fill();
    ctx.fillStyle = charge > 0.05 ? "#e6ff8a" : "#9be03a";
    ctx.beginPath();
    ctx.arc(lnx * e.r * (0.92 + charge * 0.28), lny * e.r * (0.92 + charge * 0.28), e.r * (0.08 + charge * 0.22), 0, TAU);
    ctx.fill();
    // капля кислоты стекает с пасти
    ctx.fillStyle = "rgba(160, 230, 60, 0.8)";
    const dripY = (t * 1.5 + e.x * 0.1) % 1;
    ctx.beginPath();
    ctx.arc(lnx * e.r * 0.6 + e.r * 0.1, lny * e.r * 0.6 + e.r * (0.1 + dripY * 0.5), 1.5 + (1 - dripY) * 1.5, 0, TAU);
    ctx.fill();
  }
  if (e.kind === "bomber") {
    // жилет шахида: три динамитных шашки, провод с горящим запалом
    const blink = Math.sin(t * (8 + fuse * 22)) > 0 ? 1 : 0.35;
    for (let i = -1; i <= 1; i++) {
      ctx.fillStyle = "#c8322a";
      ctx.fillRect(i * e.r * 0.2 - e.r * 0.08, e.r * 0.1, e.r * 0.16, e.r * 0.5);
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.fillRect(i * e.r * 0.2 - e.r * 0.07, e.r * 0.1, e.r * 0.04, e.r * 0.5);
      ctx.fillStyle = "#2a1c18";
      ctx.fillRect(i * e.r * 0.2 - e.r * 0.08, e.r * 0.3, e.r * 0.16, e.r * 0.06);
    }
    ctx.strokeStyle = "#e8d8a0";
    ctx.lineWidth = Math.max(1, e.r * 0.05);
    ctx.beginPath();
    ctx.moveTo(0, e.r * 0.1);
    ctx.quadraticCurveTo(e.r * 0.3, -e.r * 0.05, e.r * 0.34, -e.r * 0.2);
    ctx.stroke();
    ctx.fillStyle = fuse > 0.4 ? "#fff2c4" : "#ffd060";
    ctx.beginPath();
    ctx.arc(e.r * 0.34, -e.r * 0.2, 2.4 + fuse * 3.2, 0, TAU);
    ctx.fill();
    // искры запала
    if (lod === 0) {
      ctx.fillStyle = `rgba(255, 220, 120, ${0.6 * blink})`;
      for (let i = 0; i < 3; i++) {
        const a = t * 9 + i * 2.1;
        ctx.beginPath();
        ctx.arc(e.r * 0.34 + Math.cos(a) * (3 + fuse * 4), -e.r * 0.2 + Math.sin(a) * (3 + fuse * 4), 1.1, 0, TAU);
        ctx.fill();
      }
    }
    // красный индикатор на груди
    ctx.fillStyle = `rgba(255, 50, 30, ${0.4 + 0.6 * blink})`;
    ctx.beginPath();
    ctx.arc(-e.r * 0.3, e.r * 0.05, 2 + fuse * 2, 0, TAU);
    ctx.fill();
    if (fuse > 0.15) {
      ctx.fillStyle = `rgba(255, 70, 30, ${0.08 + fuse * 0.24})`;
      ctx.beginPath();
      ctx.arc(0, 0, e.r * 0.92, 0, TAU);
      ctx.fill();
    }
  }
  if (e.burn > 0) {
    ctx.fillStyle = "rgba(255, 110, 30, 0.32)";
    ctx.beginPath();
    ctx.arc(0, 0, e.r * 0.92, 0, TAU);
    ctx.fill();
    // обугленное пятно
    ctx.fillStyle = "rgba(20, 12, 8, 0.35)";
    ctx.beginPath();
    ctx.ellipse(-e.r * 0.2, e.r * 0.2, e.r * 0.3, e.r * 0.2, 0.4, 0, TAU);
    ctx.fill();
  }
  ctx.restore();

  // кольца таймеров над зомби
  if (fuse > 0.04) {
    ctx.strokeStyle = `rgba(255, 64, 28, ${0.35 + fuse * 0.6})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(e.x, cy0, e.r + 5 + fuse * 7, -Math.PI / 2, -Math.PI / 2 + TAU * fuse);
    ctx.stroke();
  }
  if (charge > 0.04) {
    ctx.strokeStyle = `rgba(255, 214, 90, ${0.4 + charge * 0.55})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(e.x, cy0, e.r + 5 + charge * 5, -Math.PI / 2, -Math.PI / 2 + TAU * charge);
    ctx.stroke();
  }

  // вой: расходящиеся звуковые дуги
  if (e.kind === "howler" && lod === 0) {
    ctx.lineCap = "round";
    for (let i = 0; i < 3; i++) {
      const p = (t * 1.1 + (e.gid ?? 0) * 0.37 + i / 3) % 1;
      ctx.strokeStyle = `rgba(226, 232, 206, ${(1 - p) * 0.38})`;
      ctx.lineWidth = 2.2 * (1 - p) + 0.6;
      ctx.beginPath();
      ctx.arc(e.x, cy0 - e.r * 0.3, e.r * (1.0 + p * 1.5), look - 0.75, look + 0.75);
      ctx.stroke();
    }
  }

  // мухи вокруг особенно гнилых
  if (lod === 0 && !e.prize && zr(e.gid ?? 0, 90) < 0.3) {
    for (let i = 0; i < 2; i++) {
      const a = t * (4 + i * 1.7) + i * 3 + (e.gid ?? 0);
      const fx = e.x + Math.cos(a) * e.r * (0.7 + i * 0.15);
      const fy = e.y - lift - e.r * (0.85 + Math.sin(a * 1.3) * 0.1);
      ctx.fillStyle = "rgba(20, 16, 14, 0.9)";
      ctx.beginPath();
      ctx.arc(fx, fy, 1.4, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "rgba(220, 230, 240, 0.5)";
      ctx.beginPath();
      ctx.ellipse(fx, fy - 1.2, 1.8, 0.8, Math.sin(t * 40 + i) * 0.5, 0, TAU);
      ctx.fill();
    }
  }

  // золотой зомби: искры вокруг
  if (e.prize) {
    for (let i = 0; i < 4; i++) {
      const a = t * 1.8 + (i * TAU) / 4;
      const rad = e.r * (1.05 + Math.sin(t * 3 + i) * 0.12);
      const sxp = e.x + Math.cos(a) * rad;
      const syp = e.y - lift * 0.5 + Math.sin(a) * rad * 0.85;
      const sz = 2.5 + Math.sin(t * 6 + i * 2) * 1.2;
      ctx.fillStyle = "rgba(255, 238, 150, 0.95)";
      ctx.beginPath();
      ctx.moveTo(sxp, syp - sz * 1.6);
      ctx.lineTo(sxp + sz * 0.5, syp - sz * 0.5);
      ctx.lineTo(sxp + sz * 1.6, syp);
      ctx.lineTo(sxp + sz * 0.5, syp + sz * 0.5);
      ctx.lineTo(sxp, syp + sz * 1.6);
      ctx.lineTo(sxp - sz * 0.5, syp + sz * 0.5);
      ctx.lineTo(sxp - sz * 1.6, syp);
      ctx.lineTo(sxp - sz * 0.5, syp - sz * 0.5);
      ctx.closePath();
      ctx.fill();
    }
  }

  // огонь
  if (e.burn > 0) {
    for (let i = 0; i < 4; i++) {
      const flick = Math.sin(t * 5 + i + e.x) * 1.5;
      const hx = e.x + (i - 1.5) * e.r * 0.3;
      const hy = e.y - e.r - 8 - (i % 2) * 4 + flick - lift;
      ctx.fillStyle = i === 1 || i === 2 ? "rgba(255, 220, 90, 0.95)" : "rgba(240, 80, 20, 0.9)";
      ctx.beginPath();
      ctx.moveTo(hx - 4, e.y - lift);
      ctx.quadraticCurveTo(hx - 5, hy + 6, hx, hy);
      ctx.quadraticCurveTo(hx + 5, hy + 6, hx + 4, e.y - lift);
      ctx.fill();
    }
    // дымок
    if (lod === 0) {
      for (let i = 0; i < 2; i++) {
        const p = (t * 0.9 + i * 0.5 + e.x * 0.01) % 1;
        ctx.fillStyle = `rgba(40, 36, 34, ${0.28 * (1 - p)})`;
        ctx.beginPath();
        ctx.arc(e.x + Math.sin(p * 6 + i) * 5, e.y - e.r - 14 - p * 22 - lift, 3 + p * 4, 0, TAU);
        ctx.fill();
      }
    }
  }

  // полоска здоровья босса
  if (e.boss) {
    const ratio = Math.max(0, e.hp / e.maxHp);
    const bw = e.r * 2;
    ctx.fillStyle = "rgba(18, 16, 10, 0.78)";
    ctx.fillRect(e.x - e.r - 1, e.y - e.r - 17, bw + 2, 6);
    ctx.fillStyle = ratio > 0.3 ? pal.body : "#e0453a";
    ctx.fillRect(e.x - e.r, e.y - e.r - 16, bw * ratio, 4);
    ctx.fillStyle = "rgba(255,255,255,0.25)";
    ctx.fillRect(e.x - e.r, e.y - e.r - 16, bw * ratio, 1.5);
  }
}


// ───────────── босс «Сгусток» и останки ─────────────
// Убитые зомби оставляют ком плоти (Remain); комки ползут друг к другу и сливаются. В конце волны всё
// это встаёт боссом kind === "blob": слепленная из десятков тел масса с лицами, руками и бьющимся ядром.

function angDiff(a: number, b: number) {
  return Math.atan2(Math.sin(a - b), Math.cos(a - b));
}

function koloPal(i: number): ZPal {
  return ZOMBIE_PAL[KOLO_ORDER[((Math.floor(i) % 10) + 10) % 10]!]!;
}

/** Ком плоти на земле: липкий след, шевелящиеся куски, торчащая рука, красные глаза у крупных. */
function drawRemains(ctx: Ctx, sim: Sim, t: number, lod: number) {
  const px = sim.player.x;
  const py = sim.player.y;
  for (const r of sim.remains) {
    if (!r.alive || Math.abs(r.x - px) > 640 || Math.abs(r.y - py) > 1540) continue;
    const R = remainR(r.mass);
    const pal = koloPal(r.skin);
    const to = r.tref;
    const sp = Math.hypot(r.vx, r.vy);
    if (to && to.alive && lod === 0) {
      // нить, которой ком тянется к соседу
      const dx = to.x - r.x;
      const dy = to.y - r.y;
      const d = Math.hypot(dx, dy);
      if (d > 4 && d < 320) {
        const w = Math.sin(t * 4 + r.seed) * Math.min(14, d * 0.12);
        ctx.strokeStyle = "rgba(150, 26, 42, 0.34)";
        ctx.lineWidth = 1.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(r.x, r.y);
        ctx.quadraticCurveTo((r.x + to.x) / 2 - (dy / d) * w, (r.y + to.y) / 2 + (dx / d) * w, to.x, to.y);
        ctx.stroke();
      }
    }
    ell(ctx, r.x - r.vx * 0.12, r.y + R * 0.45, R * 1.2 + sp * 0.1, R * 0.5, "rgba(58, 14, 22, 0.42)");
    const squash = 1 + r.pop * 0.3 + Math.sin(r.age * 5 + r.seed) * 0.07 * (sp > 6 ? 1 : 0.3);
    ctx.save();
    ctx.translate(r.x, r.y);
    const born = 0.4 + 0.6 * clamp01(r.age / 0.9);
    ctx.scale(squash * born, born / squash);
    const n = lod ? 2 : Math.min(11, 2 + Math.floor(Math.sqrt(r.mass) * 1.6));
    for (let i = 0; i < n; i++) {
      const a = zr(r.seed, i) * TAU;
      const d = i === 0 ? 0 : R * 0.5 * zr(r.seed, i + 9);
      const lr = R * (i === 0 ? 0.9 : 0.45 + 0.3 * zr(r.seed, i + 20)) * (1 + 0.05 * Math.sin(t * 3 + i + r.seed));
      const cx = Math.cos(a) * d;
      const cy = Math.sin(a) * d * 0.8;
      const p = i % 2 ? pal : koloPal(r.skin + i * 3);
      dot(ctx, cx, cy + lr * 0.1, lr, p.skinDark);
      dot(ctx, cx, cy, lr * 0.88, mix(p.skin, "#6a1c28", 0.38));
      dot(ctx, cx - lr * 0.25, cy - lr * 0.3, lr * 0.3, "rgba(255,255,255,0.18)");
      if (i % 3 === 1) dot(ctx, cx + lr * 0.3, cy, lr * 0.28, BLOOD_D);
    }
    // рука, ползущая к цели
    const ha = to && to.alive ? Math.atan2(to.y - r.y, to.x - r.x) : Math.atan2(r.vy, r.vx || 1);
    const haul = sp > 70 ? Math.sin(t * 16 + r.seed) : Math.sin(t * 6 + r.seed);
    const reach = R * (1.05 + (sp > 70 ? 0.55 : 0.25) * haul);
    const hx = Math.cos(ha) * reach;
    const hy = Math.sin(ha) * reach;
    seg(ctx, 0, 0, hx, hy, Math.max(2, R * 0.22), mix(pal.skin, "#6a1c28", 0.3));
    if (sp > 70) {
      const back = ha + Math.PI;
      const bx = Math.cos(back) * reach * 0.65;
      const by = Math.sin(back) * reach * 0.65;
      seg(ctx, 0, 0, bx, by, Math.max(1.6, R * 0.16), mix(pal.skin, "#6a1c28", 0.45));
    }
    // Чем больше ком, тем больше из него торчит рук: видно, сколько уже слиплось.
    const extra = lod ? 0 : Math.min(4, Math.floor(Math.sqrt(r.mass) / 1.3));
    for (let k = 0; k < extra; k++) {
      const ea = ha + Math.PI * (0.55 + k * 0.42) * (k % 2 ? 1 : -1) + Math.sin(t * 3 + k + r.seed) * 0.25;
      const er = R * (0.95 + 0.15 * Math.sin(t * 5 + k * 2 + r.seed));
      const ex = Math.cos(ea) * er;
      const ey = Math.sin(ea) * er * 0.85;
      seg(ctx, Math.cos(ea) * R * 0.4, Math.sin(ea) * R * 0.34, ex, ey, Math.max(1.6, R * 0.13), mix(koloPal(r.skin + k * 3).skin, "#6a1c28", 0.35));
      dot(ctx, ex, ey, Math.max(1.4, R * 0.09), mix(koloPal(r.skin + k * 3).skin, "#6a1c28", 0.2));
    }
    ctx.strokeStyle = BONE;
    ctx.lineWidth = Math.max(1, R * 0.07);
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.lineTo(hx + Math.cos(ha + i * 0.5) * R * 0.38, hy + Math.sin(ha + i * 0.5) * R * 0.38);
      ctx.stroke();
    }
    if (r.mass >= 2) {
      dot(ctx, -R * 0.22, -R * 0.2, R * 0.2, "rgba(255, 60, 40, 0.28)");
      dot(ctx, -R * 0.22, -R * 0.2, R * 0.09, "#ff5a3a");
      if (r.mass >= 5) {
        dot(ctx, R * 0.2, -R * 0.12, R * 0.2, "rgba(255, 60, 40, 0.28)");
        dot(ctx, R * 0.2, -R * 0.12, R * 0.09, "#ff5a3a");
      }
    }
    ctx.restore();
    // Сами тела: лежат и ползут к соседу, слипаясь — видно, кто именно сливается.
    if (r.bodies.length && lod === 0) {
      const n = Math.min(3, r.bodies.length);
      const right = Math.cos(ha) >= 0;
      for (let i = 0; i < n; i++) {
        const b = r.bodies[r.bodies.length - 1 - i]!;
        const ox = (i - (n - 1) / 2) * R * 0.5 + Math.sin(t * 3 + b.seed) * 1.5;
        const oy = (i % 2 ? -R * 0.18 : R * 0.12);
        const crawl = Math.sin(t * (sp > 40 ? 12 : 5) + b.seed) * 0.12;
        drawPuppet(ctx, b, r.x + ox, r.y + oy, 10.5, (right ? 1 : -1) * (Math.PI * 0.5 + crawl), t, sp > 40 ? 90 : 20);
      }
    }
  }
}

/** Тело из сгустка: тот же зомби, что был (вид, наряд, цвет), повёрнутый вокруг ног на rot. */
function drawPuppet(ctx: Ctx, b: { kind: string; look?: string; army?: boolean; skin: number; seed: number }, x: number, y: number, r: number, rot: number, t: number, speed: number, flash = 0, reach = 0) {
  const pv: ZombieView = { x, y, vx: Math.cos(rot) * speed, vy: 0, r, hp: 1, maxHp: 1, flash, burn: 0, boss: false, skin: b.skin, phase: t * 1.7 + (b.seed % 17), speed, kind: b.kind, look: b.look, army: b.army, gid: b.seed, atk: reach };
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.translate(-x, -y);
  drawZombie(ctx, pv, t, x + Math.cos(rot - Math.PI / 2) * 100, y + Math.sin(rot - Math.PI / 2) * 100, 1);
  ctx.restore();
}

/**
 * «Сгусток» из тех самых зомби: гора тел, слепленных слизью. Внизу лежат кругом (головами наружу), выше
 * громоздятся наискосок, на вершине стоят и тянут руки. Чем меньше здоровья, тем меньше тел осталось.
 */
function drawBlobHeap(ctx: Ctx, e: ZombieView, bodies: { kind: string; look?: string; army?: boolean; skin: number; seed: number }[], t: number, px: number, py: number) {
  const R = e.r;
  const hpr = e.maxHp > 0 ? clamp01(e.hp / e.maxHp) : 1;
  const rise = clamp01(1 - (e.hide ?? 0));
  const mark = clamp01(e.mark ?? 0);
  const show = Math.max(4, Math.round(bodies.length * (0.3 + 0.7 * hpr)));
  const list = bodies.slice(0, show);
  const br = 1 + Math.sin(t * 2.6) * 0.03 + mark * 0.08;
  // Лужа слизи и «тесто», которым тела склеены.
  ell(ctx, e.x, e.y + R * 0.2, R * 1.25, R * 0.48, "rgba(58, 14, 22, 0.5)");
  ctx.save();
  ctx.translate(e.x, e.y);
  ctx.scale(br * rise, (1 / br) * rise);
  const goo = ctx.createRadialGradient(0, -R * 0.55, R * 0.1, 0, -R * 0.4, R * 1.05);
  goo.addColorStop(0, mark > 0.2 ? "#a0304a" : "#7a2234");
  goo.addColorStop(1, "rgba(60, 14, 24, 0.85)");
  ctx.fillStyle = goo;
  ctx.beginPath();
  ctx.ellipse(0, -R * 0.45, R * 0.92, R * 0.85, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
  // Раскладка по ярусам: [сколько, радиус кольца, высота, наклон].
  const tiers: [number, number, number, number][] = [
    [7, 0.92, 0, 1.45],
    [5, 0.58, 0.55, 0.9],
    [3, 0.3, 1.05, 0.35],
    [2, 0.12, 1.5, 0.08],
  ];
  type Slot = { b: (typeof list)[number]; x: number; y: number; rot: number; tier: number; front: boolean; reach: number };
  const slots: Slot[] = [];
  let k = 0;
  for (let ti = 0; ti < tiers.length && k < list.length; ti++) {
    const [cnt, rr, h, tilt] = tiers[ti]!;
    for (let i = 0; i < cnt && k < list.length; i++, k++) {
      const b = list[k]!;
      const a = (i / cnt) * TAU + ti * 0.6 + Math.sin(t * 0.8 + ti) * 0.08;
      const cx = Math.cos(a);
      const sy = Math.sin(a);
      // Головой наружу: справа — вправо, слева — влево; шевелятся.
      const wig = Math.sin(t * 3.2 + b.seed) * 0.14;
      const rot = (cx >= 0 ? 1 : -1) * tilt * (0.75 + 0.25 * Math.abs(cx)) + wig;
      slots.push({ b, x: e.x + cx * R * rr * br, y: e.y + sy * R * rr * 0.42 - R * h * rise, rot, tier: ti, front: sy > 0, reach: ti >= 2 ? 1 : 0 });
    }
  }
  // Сзади наперёд: дальние нижние, потом верх, потом ближние нижние.
  const order = (s: Slot) => (s.front ? 10 : 0) + (s.front ? -s.tier : s.tier) + s.y * 0.001;
  slots.sort((a, b) => order(a) - order(b));
  const size = R * 0.44 * rise;
  for (const s of slots) drawPuppet(ctx, s.b, s.x, s.y, size, s.rot, t, 40, e.flash, s.reach);
  // Глаза в слизи посередине: смотрят на героя; перед ударом горят ярче.
  const look = Math.atan2(py - e.y, px - e.x);
  const ex = Math.cos(look) * R * 0.12;
  const ey = Math.sin(look) * R * 0.06;
  for (const sx of [-1, 1]) {
    dot(ctx, e.x + sx * R * 0.2 + ex, e.y - R * 0.62 * rise + ey, R * 0.11, `rgba(255, 60, 40, ${0.35 + mark * 0.4})`);
    dot(ctx, e.x + sx * R * 0.2 + ex, e.y - R * 0.62 * rise + ey, R * 0.05, "#ffd25a");
  }
}

/** Босс «Сгусток». hide > 0 — он ещё встаёт из останков; mark — замах атаки (0..1). */
function drawBlobBoss(ctx: Ctx, e: ZombieView, t: number, px: number, py: number, lod: number) {
  const gid = e.gid ?? 0;
  const rising = (e.hide ?? 0) > 0;
  const mark = clamp01(e.mark ?? 0);
  const hpr = e.maxHp > 0 ? clamp01(e.hp / e.maxHp) : 1;
  const rage = hpr < 0.35;
  const ak = e.atk ?? 0;
  const spitting = ak === 11;
  const budding = ak === 12;
  const slamming = ak === 13;
  const look = Math.atan2(py - e.y, px - e.x);
  const hit = Math.min(1, e.flash / 0.16);
  const beat = Math.pow(Math.max(0, Math.sin(t * (rage ? 7 : 4))), 3);
  // пока встаёт: растёт из кома (на хосте известна фаза, у клиента — фиксированный размер)
  const grow = rising ? (e.phase > 0 ? 0.42 + 0.58 * clamp01(e.phase / 1.7) : 0.7) : 1;
  const rise = rising ? clamp01((e.phase > 0 ? e.phase : 0.35) / 1.7) : 1;
  const lunge = rising ? Math.max(0, (rise - 0.58) / 0.42) : 0;
  const R = e.r * grow * (1 + beat * 0.025 + hit * 0.05 + lunge * 0.04);
  const heave = Math.sin(t * 2.2 + gid) * 2.5;
  const shake = rising ? Math.sin(t * 40) * 2.2 : mark * Math.sin(t * 50) * 1.6;
  const cx = e.x + shake;
  const cy = e.y - heave;

  // слизь и тень на земле
  shadow(ctx, e.x, e.y, R * 0.98, R * 0.3);
  ell(ctx, e.x, e.y + R * 0.38, R * 1.18, R * 0.42, "rgba(58, 14, 22, 0.4)");
  if (rage) {
    ctx.strokeStyle = `rgba(255, 60, 40, ${0.16 + beat * 0.2})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(e.x, e.y, R * (1.12 + beat * 0.08), 0, TAU);
    ctx.stroke();
  }

  // Нарисованная куча-мала из зомби (если атласы загружены).
  {
    let ox = 0;
    let oy = 0;
    if (lunge > 0) {
      ox = Math.cos(look) * R * 0.62 * lunge;
      oy = Math.sin(look) * R * 0.46 * lunge;
    }
    if (drawZombiePile(ctx, cx + ox, cy + oy, R, t, gid + 3, mark * (slamming ? 1.4 : 1), hit)) return;
  }
  ctx.save();
  ctx.translate(cx, cy);
  if (slamming) ctx.scale(1 + mark * 0.07, 1 - mark * 0.1);
  if (spitting) ctx.translate(-Math.cos(look) * R * 0.07 * mark, -Math.sin(look) * R * 0.05 * mark);
  if (lunge > 0) ctx.translate(Math.cos(look) * R * 0.62 * lunge, Math.sin(look) * R * 0.46 * lunge);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  // Вспышку попадания рисуем дешёвой подсветкой в конце, а не ctx.filter: фильтр пропускал через себя
  // каждую из сотен фигур босса и подвешивал игру, пока по нему стреляют.

  // щупальца-руки позади массы: тянутся к герою, при замахе откидываются назад
  const limbs = lod ? 5 : 8;
  for (let i = 0; i < limbs; i++) {
    const base = (i / limbs) * TAU + zr(gid, i) * 0.5;
    const lean = Math.max(0, Math.cos(angDiff(base, look))) * (1 - mark * 1.6);
    const aim = base + angDiff(look, base) * 0.38 * lean;
    const a = slamming ? aim + angDiff(-Math.PI / 2, aim) * mark * 0.85 : aim;
    const len = R * (1.05 + 0.35 * Math.sin(t * 2.1 + i * 1.7) + lean * 0.25) * (rising ? 0.35 + rise * 1.25 : 1) * (slamming ? 1 + mark * 0.3 : 1 - mark * 0.3);
    const bx = Math.cos(base) * R * 0.5;
    const by = Math.sin(base) * R * 0.42;
    const ex = bx + Math.cos(a) * len;
    const ey = by + Math.sin(a) * len * 0.9;
    const sway = Math.sin(t * 3 + i * 2.3) * R * 0.28;
    const mx = (bx + ex) / 2 - Math.sin(a) * sway;
    const my = (by + ey) / 2 + Math.cos(a) * sway;
    const p = koloPal(gid + i * 3);
    ctx.strokeStyle = BLOOD_D;
    ctx.lineWidth = R * 0.26;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.quadraticCurveTo(mx, my, ex, ey);
    ctx.stroke();
    ctx.strokeStyle = mix(p.skin, "#6a1c28", 0.3);
    ctx.lineWidth = R * 0.17;
    ctx.stroke();
    dot(ctx, ex, ey, R * 0.14, p.skin);
    ctx.strokeStyle = BONE;
    ctx.lineWidth = Math.max(1.2, R * 0.045);
    for (let k = -1; k <= 1; k++) {
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.lineTo(ex + Math.cos(a + k * 0.55) * R * 0.3, ey + Math.sin(a + k * 0.55) * R * 0.3);
      ctx.stroke();
    }
  }

  // основная масса: тёмное основание и лоскутное одеяло из сплавленных тел
  dot(ctx, 0, R * 0.04, R * 0.96, "#2e1018");
  const lumps = lod ? 9 : 15;
  for (let i = 0; i < lumps; i++) {
    const a = zr(gid, 30 + i) * TAU;
    const d = R * (0.1 + 0.52 * zr(gid, 50 + i));
    const lr = R * (0.26 + 0.24 * zr(gid, 70 + i)) * (1 + 0.06 * Math.sin(t * 2.3 + i * 1.3) + beat * 0.03);
    const lx = Math.cos(a) * d;
    const ly = Math.sin(a) * d * 0.88;
    const p = koloPal(gid + i * 7);
    dot(ctx, lx, ly + lr * 0.1, lr, p.skinDark);
    dot(ctx, lx, ly, lr * 0.9, mix(p.skin, "#6a1c28", 0.32));
    dot(ctx, lx - lr * 0.26, ly - lr * 0.3, lr * 0.3, "rgba(255,255,255,0.16)");
    if (i % 4 === 1) {
      // обрывок одежды, вросший в плоть
      ell(ctx, lx + lr * 0.2, ly + lr * 0.2, lr * 0.5, lr * 0.28, p.cloth, a);
    } else if (i % 5 === 2) {
      dot(ctx, lx + lr * 0.25, ly, lr * 0.3, BLOOD_D);
    }
  }
  if (!lod) {
    // торчащие кости и рёбра
    ctx.strokeStyle = BONE;
    ctx.lineWidth = Math.max(1.4, R * 0.05);
    for (let i = 0; i < 5; i++) {
      const a = zr(gid, 90 + i) * TAU;
      const d = R * (0.35 + 0.35 * zr(gid, 95 + i));
      ctx.beginPath();
      ctx.arc(Math.cos(a) * d, Math.sin(a) * d * 0.88, R * 0.16, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    }
    // пульсирующие вены к ядру
    ctx.strokeStyle = `rgba(190, 30, 50, ${0.35 + beat * 0.4})`;
    ctx.lineWidth = Math.max(1.4, R * 0.04);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + zr(gid, 100 + i) * 0.6;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * R * 0.75, Math.sin(a) * R * 0.66);
      ctx.quadraticCurveTo(Math.cos(a + 0.5) * R * 0.4, Math.sin(a + 0.5) * R * 0.34, 0, R * 0.04);
      ctx.stroke();
    }
  }

  // лица, вдавленные в массу: смотрят на героя, рты шевелятся
  const faces = lod ? 2 : 4;
  for (let i = 0; i < faces; i++) {
    const a = (i / faces) * TAU + 0.7 + zr(gid, 110 + i) * 0.5;
    const d = R * (0.42 + 0.14 * zr(gid, 115 + i));
    const fx = Math.cos(a) * d;
    const fy = Math.sin(a) * d * 0.85 - R * 0.05;
    const fr = R * (0.17 + 0.05 * zr(gid, 120 + i));
    const p = koloPal(gid + i * 2 + 1);
    dot(ctx, fx, fy, fr * 1.2, BLOOD_D);
    dot(ctx, fx, fy, fr, p.skin);
    dot(ctx, fx - fr * 0.25, fy - fr * 0.3, fr * 0.3, "rgba(255,255,255,0.16)");
    const lookX = Math.cos(look) * fr * 0.12;
    const lookY = Math.sin(look) * fr * 0.1;
    for (const sd of [-1, 1]) {
      dot(ctx, fx + sd * fr * 0.36, fy - fr * 0.18, fr * 0.26, "rgba(26,14,20,0.8)");
      dot(ctx, fx + sd * fr * 0.36 + lookX, fy - fr * 0.18 + lookY, fr * 0.14, (i + (sd > 0 ? 1 : 0)) % 2 || rage ? "#ff5a3a" : "#f2efb0");
    }
    const open = 0.2 + Math.max(0, Math.sin(t * 5 + i * 2 + gid)) * 0.25 + mark * 0.4;
    ell(ctx, fx, fy + fr * 0.46, fr * 0.4, fr * open, "#2a0a0e");
    if (!lod) {
      ctx.fillStyle = BONE;
      ctx.fillRect(fx - fr * 0.22, fy + fr * 0.46 - fr * open, fr * 0.14, fr * 0.14);
      ctx.fillRect(fx + fr * 0.06, fy + fr * 0.46 - fr * open, fr * 0.14, fr * 0.14);
    }
  }

  // перед рождением мелких масса вздувается гнойниками
  if (budding) {
    const n = lod ? 3 : 5;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + gid * 0.2;
      const out = 0.28 + mark * 0.95;
      const bx = Math.cos(a) * R * out;
      const by = Math.sin(a) * R * out * 0.86;
      const br = R * 0.13 * (0.55 + mark);
      const p = koloPal(gid + i * 3);
      const kick = Math.sin(t * 18 + i) * br * 0.35;
      dot(ctx, bx, by, br * 1.35, "#4a1420");
      dot(ctx, bx, by, br, mix(p.skin, "#6a1c28", 0.25));
      const hx = bx + Math.cos(a) * (br * 1.6 + mark * R * 0.22) + kick;
      const hy = by + Math.sin(a) * (br * 1.4 + mark * R * 0.18);
      seg(ctx, bx, by, hx, hy, Math.max(1.6, br * 0.45), mix(p.skin, "#6a1c28", 0.2));
      dot(ctx, hx, hy, br * 0.45, p.skin);
      ctx.strokeStyle = BONE;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.lineTo(hx + Math.cos(a) * br, hy + Math.sin(a) * br);
      ctx.stroke();
    }
  }

  // пасть-разлом, обращённая к герою: раскрывается перед плевком и броском
  const maw = 0.18 + mark * 0.5 + (rage ? 0.08 : 0) + (spitting ? mark * 0.22 : 0);
  const mx = Math.cos(look) * R * 0.46;
  const my = Math.sin(look) * R * 0.38 + R * 0.05;
  ctx.save();
  ctx.translate(mx, my);
  ctx.rotate(look);
  ell(ctx, 0, 0, R * 0.3, R * maw, "#1a0408");
  ell(ctx, R * 0.02, 0, R * 0.22, R * maw * 0.6, "#7a1a2c");
  ctx.fillStyle = "#f4efd8";
  const teeth = lod ? 3 : 6;
  for (let i = 0; i < teeth; i++) {
    const u = (i / (teeth - 1)) * 2 - 1;
    const tx = -R * 0.04 + Math.abs(u) * R * 0.04;
    const ty = u * R * maw * 0.86;
    for (const sd of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(tx + sd * R * 0.2, ty - R * 0.035);
      ctx.lineTo(tx + sd * R * 0.2, ty + R * 0.035);
      ctx.lineTo(tx + sd * R * 0.06, ty);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();

  // ядро: бьющееся сердце массы; в ярости сияет ярче
  const core = R * (0.17 + beat * 0.035 + (rage ? 0.03 : 0));
  dot(ctx, 0, R * 0.04, core * 2.1, `rgba(255, 50, 60, ${0.1 + beat * 0.14 + (rage ? 0.1 : 0)})`);
  dot(ctx, 0, R * 0.04, core * 1.45, `rgba(255, 60, 70, ${0.22 + beat * 0.2})`);
  dot(ctx, 0, R * 0.04, core, mix("#c0182a", "#ff6a5a", beat));
  dot(ctx, -core * 0.3, R * 0.04 - core * 0.3, core * 0.3, "rgba(255,255,255,0.4)");

  if (hit > 0.2) dot(ctx, 0, 0, R * 0.95, `rgba(255,255,255,${Math.min(0.4, hit * 0.45)})`);
  ctx.restore();

  // капли, стекающие с массы
  if (!lod) {
    for (let i = 0; i < 3; i++) {
      const p = (t * 0.7 + i / 3 + zr(gid, 130 + i)) % 1;
      const dx = cx + (zr(gid, 135 + i) - 0.5) * R * 1.4;
      ctx.fillStyle = `rgba(140, 22, 34, ${0.85 * (1 - p * 0.6)})`;
      ctx.beginPath();
      ctx.arc(dx, cy + R * (0.2 + p * 0.85), 2.2 * (1 - p * 0.4), 0, TAU);
      ctx.fill();
    }
  }
  if (e.burn > 0) drawFire(ctx, e.x, e.y - R * 0.6, 1.3, Math.sin(t * 16));
  if (hit > 0) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = 0.32 * hit;
    ctx.fillStyle = "#ffd9c8";
    ctx.beginPath();
    ctx.ellipse(cx, cy - R * 0.1, R * 1.02, R * 0.9, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  // полоса здоровья
  const ratio = hpr;
  const bw = e.r * 2;
  ctx.fillStyle = "rgba(18, 8, 10, 0.8)";
  ctx.fillRect(e.x - e.r - 1, e.y - e.r - 21, bw + 2, 7);
  ctx.fillStyle = ratio > 0.35 ? "#b0243a" : "#ff4a3a";
  ctx.fillRect(e.x - e.r, e.y - e.r - 20, bw * ratio, 5);
  ctx.fillStyle = "rgba(255,255,255,0.25)";
  ctx.fillRect(e.x - e.r, e.y - e.r - 20, bw * ratio, 1.6);
}


// ───────────── тела убитых ─────────────

type CorpseView = Sim["corpses"][number];

function palFor(kind: string, prize: boolean, skin: number): ZPal {
  if (prize) return ZOMBIE_GOLD;
  if (kind === "ape") return ZOMBIE_RUNNER;
  return ZOMBIE_PAL[KOLO_ORDER[((Math.floor(skin) % 10) + 10) % 10]!]!;
}

function easeOut(u: number) {
  return 1 - (1 - u) * (1 - u);
}

/** Одно тело. Всё считается по возрасту: падение, подскок, судороги, отлетевшая голова, таяние. */
function drawCorpse(ctx: Ctx, c: CorpseView, t: number, lod: number) {
  // Улетает звёздочкой: по дуге от героя, кувыркаясь и уменьшаясь, в конце — искорка.
  if (c.fly && zombieArtFor(c.kind)) {
    const u = c.age / c.life;
    const dx = Math.cos(c.dir);
    const dy = Math.sin(c.dir);
    const dist = c.age * 520;
    const up = Math.sin(Math.min(1, u * 1.1) * Math.PI) * 140 + u * 120;
    const x = c.x + dx * dist;
    const y = c.y + dy * dist * 0.6 - up;
    const sc = Math.max(0.05, 1 - u * 0.9);
    if (u < 0.82) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(c.age * 15 * (dx < 0 ? -1 : 1));
      ctx.scale(sc, sc);
      ctx.translate(-x, -y);
      drawZombieFrame(ctx, c.kind, "hurt", 0, x, y + c.r, c.r, dx < 0);
      ctx.restore();
    }
    if (u > 0.72) {
      // Искорка «дзынь» там, где он скрылся.
      const k = Math.min(1, (u - 0.72) / 0.28);
      const s = 14 * Math.sin(k * Math.PI);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(k * 2);
      ctx.fillStyle = "#fff6c0";
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const r = i % 2 === 0 ? s : s * 0.32;
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    return;
  }
  if ((!c.boss || BOSS_ART.has(c.kind)) && zombieArtFor(c.kind)) {
    // лужа под телом — как у остальных; у тающих (уровни с останками) розовая, у золотого золотая
    const pu = easeOut(clamp01(c.age / 1.0));
    const pa = clamp01((c.life - c.age) / 1.0);
    const pk = c.melt ? "150, 30, 52" : c.prize ? "230, 170, 40" : "74, 12, 20";
    ell(ctx, c.x, c.y + c.r * 0.6, c.r * (0.25 + 1.1 * pu), c.r * (0.1 + 0.4 * pu), `rgba(${pk}, ${0.45 * pa})`);
    // Тающее тело оседает в лужу плоти.
    const melt = c.melt ? clamp01((c.age - 0.45) / 0.6) : 0;
    if (drawZombie1Corpse(ctx, c, melt)) {
      if (c.prize) {
        const ba = clamp01((c.life - c.age) / 0.7);
        for (let i = 0; i < 5; i++) {
          const sa = c.age * 4 + i * 1.3;
          const sr = c.r * (0.5 + c.age * 0.7);
          dot(ctx, c.x + Math.cos(sa) * sr, c.y - c.r * 0.2 + Math.sin(sa) * sr * 0.6 - c.age * c.r * 0.5, 2.2, `rgba(255, 238, 150, ${0.9 * ba})`);
        }
      }
      return;
    }
  }
  const R = c.r;
  const a = c.age;
  const pal = palFor(c.kind, c.prize, c.skin);
  const dx = Math.cos(c.dir);
  const dy = Math.sin(c.dir);
  const delay = c.boss ? 0.9 : 0;
  const fallT = c.boss ? 0.7 : 0.34;
  const live = Math.max(0, a - delay);
  const fall = easeOut(clamp01(live / fallT));
  const side = Math.abs(dx) > 0.25 ? (dx > 0 ? 1 : -1) : zr(c.seed, 150) < 0.5 ? -1 : 1;
  const slide = R * (c.boss ? 0.12 : 0.9) * (1 - Math.exp(-4.5 * live));
  const wx = c.x + dx * slide;
  const wy = c.y + dy * slide * 0.6;
  const bodyA = clamp01((c.life - a) / 0.7);
  const puddleA = clamp01((c.life - a) / 1.0);

  // лужа: растёт и подсыхает; у плевуна кислотная, у золотого золотая, на уровне-сгустке розовая
  const pk = c.melt ? "150, 30, 52" : c.kind === "spitter" ? "100, 170, 40" : c.prize ? "230, 170, 40" : "74, 12, 20";
  const pu = easeOut(clamp01((a - delay * 0.5) / 1.0));
  ell(ctx, wx, wy + R * 0.72, R * (0.25 + 0.95 * pu), R * (0.1 + 0.38 * pu), `rgba(${pk}, ${0.5 * puddleA})`);

  // тело
  const shake = a < delay ? Math.sin(a * 60) * 2.5 : 0;
  const hop = Math.sin(clamp01(live / 0.3) * Math.PI) * R * (c.boss ? 0.05 : 0.22);
  const ang = side * (Math.PI / 2) * fall * 0.96;
  const twitch = live > fallT ? Math.sin(a * 34 + c.seed) * 0.035 * Math.exp(-(live - fallT) * 4) : 0;
  const sink = c.melt ? clamp01((a - 0.35) / 0.7) : clamp01((a - (c.life - 0.7)) / 0.7) * 0.18;
  ctx.save();
  if (bodyA < 1) ctx.globalAlpha = bodyA;
  ctx.translate(wx + shake - Math.sin(ang) * R * 0.55, wy - hop);
  ctx.translate(0, R * 0.95);
  ctx.scale(1 - (c.melt ? sink * 0.4 : 0), (1 - 0.42 * fall) * (1 - sink * 0.35));
  ctx.rotate(ang + twitch);
  ctx.translate(0, -R * 0.95);
  const flashW = a < delay ? 0.07 * (0.5 + 0.5 * Math.sin(a * 50)) : 0;
  drawZombieBody(ctx, R, c.dir, 0, 0.1, pal, 0.5 * (1 - fall), flashW, c.seed, c.boss, 0, 0, 0, 0, 0, {
    kind: c.kind,
    t,
    hp: c.boss ? 0.15 : 0.3,
    band: c.boss ? c.skin % 5 : 0,
    lod,
    noHead: c.head,
  });
  if (c.burn) {
    ell(ctx, 0, R * 0.36, R * 0.78, R * 0.62, "rgba(16, 10, 8, 0.5)");
    if (lod === 0) for (let i = 0; i < 3; i++) dot(ctx, (zr(c.seed, 160 + i) - 0.5) * R, R * (0.2 + zr(c.seed, 163 + i) * 0.4), 1.4 + Math.sin(t * 10 + i) * 0.5, "rgba(255, 150, 50, 0.9)");
  }
  ctx.restore();

  // дым над горелым телом
  if (c.burn && lod === 0) {
    for (let i = 0; i < 3; i++) {
      const p = (a * 0.8 + i / 3) % 1;
      dot(ctx, wx + Math.sin(p * 6 + i) * 4, wy - R * 0.3 - p * R * 1.1, 3 + p * 6, `rgba(40, 36, 34, ${0.25 * (1 - p) * bodyA})`);
    }
  }

  // отлетевшая голова: летит дугой, отскакивает, катится
  if (c.head) {
    const k = 2.6;
    const slideH = (1 - Math.exp(-k * a)) / k;
    const hx = dx * R * 4.8 * slideH;
    const hyy = dy * R * 4.8 * 0.55 * slideH;
    const g = R * 26;
    const vz = R * 6.5;
    const a1 = (2 * vz) / g;
    let z = 0;
    if (a < a1) z = vz * a - 0.5 * g * a * a;
    else {
      const b = a - a1;
      const vz2 = vz * 0.42;
      z = b < (2 * vz2) / g ? vz2 * b - 0.5 * g * b * b : 0;
    }
    const rot = side * (1 - Math.exp(-3 * a)) * 7;
    ell(ctx, c.x + hx, c.y + hyy + R * 0.2, R * 0.36 * (1 - clamp01(z / (R * 3)) * 0.5), R * 0.11, `rgba(0, 0, 0, ${0.25 * bodyA})`);
    ctx.save();
    if (bodyA < 1) ctx.globalAlpha = bodyA;
    ctx.translate(c.x + hx, c.y - R * 0.3 + hyy - z);
    ctx.rotate(rot);
    drawZombieBody(ctx, R, c.dir, 0, 0, pal, 0.8, 0, c.seed, false, 0, 0, 0, 0, 0.6, { kind: c.kind, t, headOnly: true, lod, hp: 0.4 });
    ctx.restore();
    // фонтанчик крови из шеи
    if (a < 0.6 && lod === 0) {
      for (let i = 0; i < 6; i++) {
        const u = a * (1 + i * 0.15);
        const sx = wx + (zr(c.seed, 170 + i) - 0.5) * R * 0.5 + dx * R * u * 1.2;
        const sy = wy - R * 0.5 - (R * 2.5 * u - R * 5 * u * u);
        dot(ctx, sx, sy, 1.9 * (1 - a / 0.6), "rgba(150, 18, 28, 0.9)");
      }
    }
  }

  // золотой зомби рассыпается искрами
  if (c.prize) {
    for (let i = 0; i < 5; i++) {
      const sa = a * 4 + i * 1.3;
      const sr = R * (0.5 + a * 0.7);
      dot(ctx, wx + Math.cos(sa) * sr, wy - R * 0.2 + Math.sin(sa) * sr * 0.6 - a * R * 0.5, 2.2, `rgba(255, 238, 150, ${0.9 * bodyA})`);
    }
  }
}

function drawCorpses(ctx: Ctx, sim: Sim, t: number) {
  let n = 0;
  for (const c of sim.corpses) if (c.alive) n++;
  if (!n) return;
  const px = sim.player.x;
  const py = sim.player.y;
  const lod = n > 14 ? 1 : 0;
  for (const c of sim.corpses) {
    if (!c.alive || Math.abs(c.x - px) > 640 || Math.abs(c.y - py) > 1540) continue;
    drawCorpse(ctx, c, t, lod);
  }
}


// ───────────── обезьяны ─────────────

function drawApe(
  ctx: CanvasRenderingContext2D,
  e: { x: number; y: number; r: number; hp: number; maxHp: number; vx: number; vy: number; flash: number; phase: number },
  sim: Sim,
  t: number,
) {
  const facing = Math.hypot(e.vx, e.vy) > 4 ? Math.atan2(e.vy, e.vx) : Math.atan2(sim.player.y - e.y, sim.player.x - e.x);
  const moving = Math.hypot(e.vx, e.vy) > 8;
  const stride = moving ? Math.sin(t * 14) : Math.sin(t * 2) * 0.25;
  const step = moving ? Math.abs(stride) : 0;
  const R = Math.max(26, e.r);
  const hpr = e.maxHp > 0 ? clamp01(e.hp / e.maxHp) : 1;
  shadow(ctx, e.x, e.y + 2, R * 0.88 - step * 3, R * 0.3);
  // пыль из-под лап на бегу
  if (moving) {
    const bx = Math.cos(facing);
    const by = Math.sin(facing);
    for (let i = 0; i < 3; i++) {
      const p = (t * 3 + i / 3) % 1;
      ctx.fillStyle = `rgba(150, 128, 90, ${0.3 * (1 - p)})`;
      ctx.beginPath();
      ctx.arc(e.x - bx * R * (0.7 + p * 1.2), e.y + R * 0.45 - by * R * (0.4 + p * 0.8), 3 + p * 6, 0, TAU);
      ctx.fill();
    }
  }
  ctx.save();
  ctx.translate(e.x, e.y - step * 4 - R * 0.1);
  ctx.rotate(moving ? Math.cos(facing) * 0.14 : 0);
  drawZombieBody(
    ctx,
    R,
    facing,
    stride,
    moving ? 1.3 : 0.2,
    ZOMBIE_RUNNER,
    moving ? 1 : 0.2,
    e.flash,
    3,
    false,
    moving ? Math.cos(facing) : 0,
    moving ? Math.sin(facing) : 0,
    0,
    0,
    moving ? 0.5 : 0,
    { kind: "ape", t, hp: hpr },
  );
  ctx.restore();
}


// Точка входа слоя: рисует всех живых врагов рядом с героем.
/** Предупреждения на земле: замах босса (кольцо заполняется до удара) и куда упадёт брошенный зомби. */
function drawBossWarnings(ctx: CanvasRenderingContext2D, sim: Sim, t: number) {
  for (const e of sim.enemies) {
    if (!e.alive) continue;
    if (e.swing && e.swing > 0) {
      const k = 1 - e.swing / BOSS_SWING;
      const R = e.r + PLAYER_R + SWING_REACH;
      ctx.save();
      ctx.fillStyle = `rgba(255,40,30,${0.1 + 0.22 * k})`;
      ctx.beginPath();
      ctx.ellipse(e.x, e.y, R * k, R * k * 0.55, 0, 0, TAU);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = `rgba(255,70,50,${0.55 + 0.4 * Math.abs(Math.sin(t * 18))})`;
      ctx.beginPath();
      ctx.ellipse(e.x, e.y, R, R * 0.55, 0, 0, TAU);
      ctx.stroke();
      ctx.font = "bold 30px sans-serif";
      ctx.textAlign = "center";
      ctx.lineWidth = 5;
      ctx.strokeStyle = "#1d130d";
      ctx.fillStyle = "#ff4a3a";
      const y = e.y - e.r * 2.9 - Math.abs(Math.sin(t * 14)) * 6;
      ctx.strokeText("!", e.x, y);
      ctx.fillText("!", e.x, y);
      ctx.restore();
    }
    const th = e.thrown;
    if (th) {
      const k = Math.min(1, th.t / th.dur);
      ctx.save();
      ctx.lineWidth = 3;
      ctx.strokeStyle = `rgba(255,70,50,${0.5 + 0.45 * k})`;
      ctx.fillStyle = `rgba(255,40,30,${0.08 + 0.2 * k})`;
      ctx.beginPath();
      ctx.ellipse(th.tx, th.ty, 58, 30, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(th.tx, th.ty, 58 * k, 30 * k, 0, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
  }
}

/** Над головами: «×2» у открывшегося босса, глаза Тени, искры поднятых кличем. Рисуется поверх зомби. */
function drawBossOverhead(ctx: CanvasRenderingContext2D, sim: Sim, t: number) {
  for (const e of sim.enemies) {
    if (!e.alive) continue;
    // Босс выдохся / открылся: звёзды над головой и «×2» — сейчас бить выгоднее всего.
    if (e.boss && e.weak && e.weak > 0) {
      const top = e.y - e.r * 2.5 - (e.lift ?? 0);
      ctx.save();
      ctx.font = "bold 15px sans-serif";
      ctx.textAlign = "center";
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#1d130d";
      for (let i = 0; i < 4; i++) {
        const a = t * 4 + (i / 4) * TAU;
        const sx = e.x + Math.cos(a) * e.r * 0.7;
        const sy = top + Math.sin(a) * 7;
        ctx.fillStyle = "#ffe14a";
        ctx.strokeText("★", sx, sy);
        ctx.fillText("★", sx, sy);
      }
      ctx.font = "bold 22px sans-serif";
      ctx.lineWidth = 5;
      ctx.fillStyle = "#7dff6a";
      const s = 1 + Math.abs(Math.sin(t * 7)) * 0.15;
      ctx.translate(e.x, top - 24);
      ctx.scale(s, s);
      ctx.strokeText("×2", 0, 0);
      ctx.fillText("×2", 0, 0);
      ctx.restore();
    }
    // Тень невидимкой: в темноте видны только красные глаза; перед выпадом вспыхивают.
    if (e === sim.sideBoss && e.kind === "howler" && (e.hide ?? 0) >= 1) {
      const glint = e.atk === 31;
      const blink = Math.sin(t * 2.3 + e.gid) > 0.94 ? 0.2 : 1;
      const hx = e.x;
      const hy = e.y - e.r * 1.7;
      ctx.save();
      for (const sgn of [-1, 1]) {
        const ex = hx + sgn * e.r * 0.22;
        const g = ctx.createRadialGradient(ex, hy, 0, ex, hy, glint ? 18 : 10);
        g.addColorStop(0, `rgba(255,60,40,${(glint ? 1 : 0.85) * blink})`);
        g.addColorStop(1, "rgba(255,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(ex, hy, glint ? 18 : 10, 0, TAU);
        ctx.fill();
        ctx.fillStyle = `rgba(255,230,200,${blink})`;
        ctx.beginPath();
        ctx.ellipse(ex, hy, glint ? 4 : 3, (glint ? 2.4 : 1.6) * blink, 0, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }
    // Поднятые кличем Вожака — красная искра над головой.
    if (e.rally && e.rally > 0 && !e.boss) {
      ctx.fillStyle = `rgba(255,60,40,${0.5 + 0.4 * Math.sin(t * 12 + e.gid)})`;
      ctx.beginPath();
      ctx.arc(e.x, e.y - e.r * 2.6, 4, 0, TAU);
      ctx.fill();
    }
  }
}

export function drawEnemies(ctx: CanvasRenderingContext2D, sim: Sim, t: number) {
  const px = sim.player.x;
  const py = sim.player.y;
  let crowd = 0;
  for (const e of sim.enemies) if (e.alive) crowd++;
  drawCorpses(ctx, sim, t);
  drawRemains(ctx, sim, t, crowd > 75 ? 1 : 0);
  drawBossWarnings(ctx, sim, t);
  for (const e of sim.enemies) {
    if (!e.alive || Math.abs(e.x - px) > 640 || Math.abs(e.y - py) > 1540) continue;
    if (e.kind === "blob") {
      if (sim.blobBodies.length >= 3 && !(e.hide && e.hide >= 1)) drawBlobHeap(ctx, e, sim.blobBodies, t, px, py);
      else drawBlobBoss(ctx, e, t, px, py, crowd > 75 ? 1 : 0);
      continue;
    }
    if (e.kind === "ape") {
      // Нарисованная горилла; крупнее остальных.
      const gap = Math.hypot(px - e.x, py - e.y) - Math.max(26, e.r) - PLAYER_R;
      const near = Math.max(0, Math.min(1, 1 - gap / 30));
      if (zombieArtFor("ape") && drawZombie1(ctx, "ape", { x: e.x, y: e.y, vx: e.vx, vy: e.vy, r: Math.max(26, e.r) * 1.3, speed: e.speed, flash: e.flash, phase: e.phase, bite: e.bite ?? 0, hide: e.hide ?? 0, burn: e.burn }, t, px, py, near)) continue;
      drawApe(ctx, e, sim, t);
      continue;
    }
    if (e.kind === "block") {
      const gap = Math.hypot(px - e.x, py - e.y) - Math.max(26, e.r) - PLAYER_R;
      const near = Math.max(0, Math.min(1, 1 - gap / 30));
      if (zombieArtFor("block") && drawZombie1(ctx, "block", { x: e.x, y: e.y, vx: e.vx, vy: e.vy, r: Math.max(26, e.r), speed: e.speed, flash: e.flash, phase: e.phase, bite: e.bite ?? 0, hide: e.hide ?? 0, burn: e.burn, heading: e.heading }, t, px, py, near)) continue;
      drawBlock(ctx, e, t, sim.player.x, sim.player.y);
      continue;
    }
    if (e.prize) {
      ctx.strokeStyle = "rgba(255, 214, 80, 0.95)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r + 7 + Math.sin(t * 7) * 1.5, 0, TAU);
      ctx.stroke();
    }
    // Когда зомби очень много, дальним рисуем упрощённо, чтобы не просела частота кадров.
    const far = Math.abs(e.x - px) > 300 || Math.abs(e.y - py) > 420;
    const lod = crowd > 75 || (crowd > 40 && far) ? 1 : 0;
    // Вылезает из земли: холмик, комья, тело поднимается из-под «пола» (обрезано по линии земли).
    const rising = e.rise && e.rise > 0 ? 1 - e.rise / RISE_TIME : -1;
    if (rising >= 0) {
      const k = rising * rising * (3 - 2 * rising);
      ctx.fillStyle = "rgba(70,52,36,0.85)";
      ctx.beginPath();
      ctx.ellipse(e.x, e.y + 1, e.r * (0.9 + 0.4 * (1 - k)), e.r * 0.38, 0, 0, TAU);
      ctx.fill();
      ctx.save();
      ctx.beginPath();
      ctx.rect(e.x - e.r * 4, e.y - e.r * 6, e.r * 8, e.r * 6 + 1);
      ctx.clip();
      ctx.translate(0, (1 - k) * e.r * 3.2);
    }
    // Укус: короткий выпад к герою (вперёд и назад), перед следующим — отклоняется, «заряжается».
    let lunge = false;
    const bdx = px - e.x;
    const bdy = py - e.y;
    const bd = Math.hypot(bdx, bdy) || 1;
    if (!e.boss && (e.bite ?? 0) > 0 && (e.bite ?? 0) <= BITE_CD && bd < e.r + PLAYER_R + 26) {
      const el = BITE_CD - (e.bite ?? 0);
      let k = el < 0.07 ? el / 0.07 : el < 0.3 ? 1 - (el - 0.07) / 0.23 : 0;
      k = k * (2 - k);
      if ((e.bite ?? 0) < 0.12) k = -0.35 * (1 - (e.bite ?? 0) / 0.12);
      if (k !== 0) {
        lunge = true;
        ctx.save();
        ctx.translate((bdx / bd) * k * e.r * 0.6, (bdy / bd) * k * e.r * 0.4 - Math.max(0, k) * e.r * 0.15);
      }
    }
    const posed = gagPose(ctx, e, t);
    drawZombie(ctx, e, t, px, py, lod);
    if (e.hat) drawHat(ctx, e, t);
    if (posed) ctx.restore();
    if (lunge) {
      ctx.restore();
      // Щелчок челюстей у героя: две белые дуги смыкаются.
      const el = BITE_CD - (e.bite ?? 0);
      if (el < 0.14) {
        const q = el / 0.14;
        const cx = e.x + (bdx / bd) * (bd - PLAYER_R * 0.6);
        const cy = e.y + (bdy / bd) * (bd - PLAYER_R * 0.6) - PLAYER_R * 1.4;
        const gap = (1 - q) * 9;
        ctx.save();
        ctx.globalAlpha = 1 - q * 0.6;
        ctx.strokeStyle = "#fff6e6";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, cy - gap, 9, Math.PI * 0.15, Math.PI * 0.85);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, cy + gap, 9, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
        ctx.restore();
      }
    }
    if (rising >= 0) ctx.restore();
    if (e.fall || e.dance) gagAfter(ctx, e, t);
  }
  drawBossOverhead(ctx, sim, t);
}
