// Бункер в центре арены и турель на нём. Только рисование.
// Бункер — бетонная площадка вровень с землёй: люк-шахта, из которой выезжает турель,
// стальная дверь, вентиляция, мачта, мешки с песком. Он стоит всегда, даже без турели.

import { cot } from "./bunkerInterior";
import { fieldObj } from "./render/fieldArt";
import { BUNKER_MOUNT_Y } from "./sim/shared";
import { drawGunner, drawTurretGunner, turretGunnerReady } from "./render/gunnerArt";

export { drawBunkerInside, dropBunkerRooms } from "./bunkerInterior";

type Ctx = CanvasRenderingContext2D;

export type BunkerState = {
  /** Турель установлена и стоит на люке. */
  alive: boolean;
  /** 0..1 — турель выезжает из шахты. */
  rise: number;
  /** 0..1 — готовность отстройки после поломки (1, если не строится). */
  build: number;
  /** Турель вообще есть в арсенале. */
  owned: boolean;
  level: number;
  /** Снаружи: своих лечат у двери, пока герой держит поле. */
  tending?: boolean;
  /** Герой выходит: дверь открыта. */
  leaving?: boolean;
};

const OUT = "#1d252d";

function hash(i: number) {
  const n = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return n - Math.floor(n);
}

function bag(ctx: Ctx, x: number, y: number, w: number, h: number, rot: number, tone: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = tone ? "#b9a06c" : "#a88f5e";
  ctx.strokeStyle = "#3a2e1a";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "rgba(60, 46, 24, 0.55)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-w * 0.28, 0);
  ctx.lineTo(w * 0.28, 0);
  ctx.stroke();
  ctx.fillStyle = "rgba(255, 244, 210, 0.3)";
  ctx.beginPath();
  ctx.ellipse(-w * 0.1, -h * 0.18, w * 0.28, h * 0.14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function hazard(ctx: Ctx, x: number, y: number, w: number, h: number) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = "#e8b920";
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = "#26231c";
  for (let i = -h; i < w + h; i += 12) {
    ctx.beginPath();
    ctx.moveTo(x + i, y + h);
    ctx.lineTo(x + i + 6, y + h);
    ctx.lineTo(x + i + 6 + h, y);
    ctx.lineTo(x + i + h, y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/** Неподвижная часть бункера: бетон, дверь, вентиляция, мешки. Рисуется один раз в запас-картинку. */
function bunkerStatic(ctx: Ctx, x: number, y: number) {
  // Вытоптанная земля вокруг.
  ctx.fillStyle = "rgba(58, 42, 26, 0.5)";
  ctx.beginPath();
  ctx.ellipse(x, y + 8, 112, 66, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(90, 68, 42, 0.38)";
  ctx.beginPath();
  ctx.ellipse(x, y + 6, 98, 56, 0, 0, Math.PI * 2);
  ctx.fill();

  // Мешки с песком позади (на северной дуге).
  for (let i = 0; i < 13; i++) {
    const a = Math.PI * (1.08 + (i / 12) * 0.84);
    bag(ctx, x + Math.cos(a) * 86, y + Math.sin(a) * 50 - 6, 20, 11, Math.cos(a) * 0.5, i % 2);
  }
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (1.14 + (i / 8) * 0.72);
    bag(ctx, x + Math.cos(a) * 80, y + Math.sin(a) * 45 - 14, 19, 10, Math.cos(a) * 0.45, (i + 1) % 2);
  }

  // Бетонная плита: толщина снизу, верх с бликом, трещины и сколы.
  const bw = 132;
  const bh = 80;
  ctx.fillStyle = OUT;
  ctx.beginPath();
  ctx.roundRect(x - bw / 2 - 2, y - bh / 2 - 2 + 7, bw + 4, bh + 4, 17);
  ctx.fill();
  ctx.fillStyle = "#585851";
  ctx.beginPath();
  ctx.roundRect(x - bw / 2, y - bh / 2 + 7, bw, bh, 15);
  ctx.fill();
  ctx.fillStyle = OUT;
  ctx.beginPath();
  ctx.roundRect(x - bw / 2 - 2, y - bh / 2 - 2, bw + 4, bh + 4, 17);
  ctx.fill();
  const slab = ctx.createLinearGradient(0, y - bh / 2, 0, y + bh / 2);
  slab.addColorStop(0, "#a5a59a");
  slab.addColorStop(1, "#85857c");
  ctx.fillStyle = slab;
  ctx.beginPath();
  ctx.roundRect(x - bw / 2, y - bh / 2, bw, bh, 15);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
  ctx.beginPath();
  ctx.roundRect(x - bw / 2 + 4, y - bh / 2 + 3, bw - 8, 5, 3);
  ctx.fill();
  // Швы плит и трещины.
  ctx.strokeStyle = "rgba(48, 48, 42, 0.45)";
  ctx.lineWidth = 1.2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - bw / 2 + 6, y + 2);
  ctx.lineTo(x - 36, y + 2);
  ctx.moveTo(x + 36, y + 2);
  ctx.lineTo(x + bw / 2 - 6, y + 2);
  ctx.moveTo(x - 20, y - bh / 2 + 4);
  ctx.lineTo(x - 24, y - 24);
  ctx.moveTo(x + 14, y + bh / 2 - 4);
  ctx.lineTo(x + 20, y + 24);
  ctx.moveTo(x - 50, y + 26);
  ctx.lineTo(x - 42, y + 18);
  ctx.lineTo(x - 46, y + 10);
  ctx.moveTo(x + 52, y - 22);
  ctx.lineTo(x + 44, y - 14);
  ctx.lineTo(x + 48, y - 8);
  ctx.stroke();
  // Пятна копоти и масла.
  ctx.fillStyle = "rgba(30, 30, 26, 0.16)";
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.ellipse(x + (hash(i + 3) - 0.5) * 100, y + (hash(i + 9) - 0.5) * 56, 6 + hash(i) * 8, 3 + hash(i + 5) * 4, hash(i + 2) * 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Стальная дверь в бункер (слева внизу): рама с жёлто-чёрной полосой, штурвал.
  const dx = x - 48;
  const dy = y + 12;
  hazard(ctx, dx - 20, dy - 14, 40, 5);
  ctx.fillStyle = OUT;
  ctx.beginPath();
  ctx.roundRect(dx - 20, dy - 11, 40, 28, 4);
  ctx.fill();
  ctx.fillStyle = "#5a6670";
  ctx.beginPath();
  ctx.roundRect(dx - 18, dy - 9, 36, 24, 3);
  ctx.fill();
  ctx.fillStyle = "#7a8894";
  ctx.fillRect(dx - 16, dy - 7, 32, 5);
  ctx.strokeStyle = "#3a444c";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(dx, dy - 9);
  ctx.lineTo(dx, dy + 15);
  ctx.stroke();
  ctx.fillStyle = "#2b333a";
  for (const [rx, ry] of [
    [-14, -4],
    [14, -4],
    [-14, 11],
    [14, 11],
  ] as const) {
    ctx.beginPath();
    ctx.arc(dx + rx, dy + ry, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "#c9a24a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(dx - 7, dy + 4, 4.4, 0, Math.PI * 2);
  ctx.moveTo(dx - 11.4, dy + 4);
  ctx.lineTo(dx - 2.6, dy + 4);
  ctx.moveTo(dx - 7, dy - 0.4);
  ctx.lineTo(dx - 7, dy + 8.4);
  ctx.stroke();

  // Люк-шахта под турель.
  const mx = x;
  const my = y - 6;
  ctx.fillStyle = OUT;
  ctx.beginPath();
  ctx.ellipse(mx, my, 36, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  const plate = ctx.createRadialGradient(mx - 8, my - 8, 4, mx, my, 34);
  plate.addColorStop(0, "#7d8a95");
  plate.addColorStop(1, "#4d5963");
  ctx.fillStyle = plate;
  ctx.beginPath();
  ctx.ellipse(mx, my, 33, 21.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Жёлто-чёрное кольцо вокруг люка.
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(mx, my, 33, 21.5, 0, 0, Math.PI * 2);
  ctx.ellipse(mx, my, 27, 17.5, 0, 0, Math.PI * 2);
  ctx.clip("evenodd");
  hazard(ctx, mx - 36, my - 25, 72, 50);
  ctx.restore();
  // Заклёпки по кольцу.
  ctx.fillStyle = "#2b333a";
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(mx + Math.cos(a) * 30, my + Math.sin(a) * 19.4, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
  // Вентиляция справа сверху: два грибка и лёгкий пар.
  for (const [vx, vy, vs] of [
    [x + 50, y - 26, 1],
    [x + 38, y - 30, 0.8],
  ] as const) {
    ctx.fillStyle = OUT;
    ctx.fillRect(vx - 4.6 * vs, vy - 2, 9.2 * vs, 12 * vs);
    ctx.fillStyle = "#6a7782";
    ctx.fillRect(vx - 3.4 * vs, vy - 1, 6.8 * vs, 10.5 * vs);
    ctx.fillStyle = OUT;
    ctx.beginPath();
    ctx.ellipse(vx, vy - 3, 8 * vs, 4.6 * vs, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#8e9ba6";
    ctx.beginPath();
    ctx.ellipse(vx, vy - 3.4, 6.4 * vs, 3.4 * vs, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Мачта связи слева сверху с мигающим огоньком.
  const ax = x - 56;
  const ay = y - 22;
  ctx.strokeStyle = OUT;
  ctx.lineWidth = 3.4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(ax, ay + 4);
  ctx.lineTo(ax, ay - 40);
  ctx.moveTo(ax - 8, ay - 28);
  ctx.lineTo(ax + 8, ay - 28);
  ctx.moveTo(ax - 5, ay - 18);
  ctx.lineTo(ax + 5, ay - 18);
  ctx.stroke();
  ctx.strokeStyle = "#a9b4be";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(ax, ay + 4);
  ctx.lineTo(ax, ay - 40);
  ctx.moveTo(ax - 8, ay - 28);
  ctx.lineTo(ax + 8, ay - 28);
  ctx.moveTo(ax - 5, ay - 18);
  ctx.lineTo(ax + 5, ay - 18);
  ctx.stroke();
  // Табло состояния: лампа и уровни турели.
  const lx = x + 28;
  const ly = y + 33;
  ctx.fillStyle = OUT;
  ctx.beginPath();
  ctx.roundRect(lx - 4, ly - 6, 46, 13, 3);
  ctx.fill();
  ctx.fillStyle = "#2b333a";
  ctx.beginPath();
  ctx.roundRect(lx - 2.5, ly - 4.5, 43, 10, 2);
  ctx.fill();
  // Предупреждающий знак.
  const sx = x + 62;
  const sy = y + 22;
  ctx.fillStyle = OUT;
  ctx.fillRect(sx - 1.2, sy - 2, 2.4, 14);
  ctx.beginPath();
  ctx.moveTo(sx, sy - 16);
  ctx.lineTo(sx + 10.5, sy + 1);
  ctx.lineTo(sx - 10.5, sy + 1);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#f2c230";
  ctx.beginPath();
  ctx.moveTo(sx, sy - 13);
  ctx.lineTo(sx + 8, sy - 0.4);
  ctx.lineTo(sx - 8, sy - 0.4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = OUT;
  ctx.fillRect(sx - 0.9, sy - 9, 1.8, 5);
  ctx.beginPath();
  ctx.arc(sx, sy - 2.2, 1, 0, Math.PI * 2);
  ctx.fill();

  // Несколько мешков спереди слева и справа — по краям, чтобы не мешать ходить.
  bag(ctx, x - 70, y + 32, 20, 11, -0.3, 0);
  bag(ctx, x - 56, y + 40, 19, 10.5, 0.1, 1);
  bag(ctx, x + 78, y + 8, 19, 10.5, 0.4, 1);
}

/** Живая часть: шахта и створки, пар, огонёк мачты, лампы табло, кольцо отстройки, госпиталь. */
function bunkerDynamic(ctx: Ctx, x: number, y: number, t: number, st: BunkerState, art?: { lampY: number; doorY: number }) {
  const mx = x;
  const my = art ? y + BUNKER_MOUNT_Y : y - 6;
  // Шахта: темнота, внутри ступени вниз.
  const open = st.alive || st.build < 1 ? Math.max(st.rise, st.build < 1 ? 0.35 : 0) : 0;
  const shaftRx = 22 * (0.55 + 0.45 * open);
  const shaftRy = 14 * (0.55 + 0.45 * open);
  ctx.fillStyle = "#0b0e12";
  ctx.beginPath();
  ctx.ellipse(mx, my, shaftRx, shaftRy, 0, 0, Math.PI * 2);
  ctx.fill();
  if (open > 0.05) {
    ctx.strokeStyle = "rgba(120, 140, 160, 0.4)";
    ctx.lineWidth = 1;
    for (let i = 1; i <= 2; i++) {
      ctx.beginPath();
      ctx.ellipse(mx, my + i * 2, shaftRx - i * 5, shaftRy - i * 3.2, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  // Створки люка: сдвигаются, когда шахта открыта.
  const slide = 1 - open;
  ctx.fillStyle = "#66737e";
  ctx.strokeStyle = OUT;
  ctx.lineWidth = 1.4;
  for (const side of [-1, 1]) {
    const off = side * (shaftRx * (1 - slide) + 0.5);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(mx, my, 26, 16.5, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.beginPath();
    ctx.roundRect(mx + (side < 0 ? -30 : 0) + off, my - 18, 30, 36, 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  // Кольцо готовности, пока турель отстраивается.
  if (st.owned && !st.alive && st.build < 1) {
    ctx.strokeStyle = "#ffb84a";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.ellipse(mx, my, 38, 25.5, 0, -Math.PI / 2, -Math.PI / 2 + st.build * Math.PI * 2);
    ctx.stroke();
  }

  for (let i = 0; i < 3; i++) {
    const p = (t * 0.4 + i / 3) % 1;
    ctx.fillStyle = `rgba(214, 222, 228, ${((1 - p) * 0.28).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x + 50 + Math.sin(t * 1.5 + i) * 3 + p * 5, y - 32 - p * 26, 3 + p * 6, 0, Math.PI * 2);
    ctx.fill();
  }

  const ax = art ? x : x - 56;
  const ay = art ? art.lampY + 41 : y - 22;
  const blink = Math.sin(t * 3.2) > 0.2;
  ctx.fillStyle = blink ? "#ff4a3a" : "#6a2a24";
  ctx.beginPath();
  ctx.arc(ax, ay - 41, 2.6, 0, Math.PI * 2);
  ctx.fill();
  if (blink) {
    ctx.fillStyle = "rgba(255, 74, 58, 0.25)";
    ctx.beginPath();
    ctx.arc(ax, ay - 41, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  const lx = x + 28;
  const ly = y + 33;
  const lamp = st.alive ? "#58e07a" : st.owned && st.build < 1 ? (Math.sin(t * 6) > 0 ? "#ffb84a" : "#6a4a1e") : "#e0584a";
  ctx.fillStyle = lamp;
  ctx.beginPath();
  ctx.arc(lx + 3, ly + 0.5, 3, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = st.alive && i < st.level ? "#ffd25a" : "#47525c";
    ctx.fillRect(lx + 10 + i * 5.2, ly - 2, 3.6, 5);
  }


  // Снаружи у двери лечат своих: две койки с ранеными.
  if (st.tending) {
    // У нарисованного бункера фасад ниже — койки ставим перед ним.
    const cy = art ? y + 98 : y + 56;
    cot(ctx, x - 32, cy, t, false);
    cot(ctx, x + 32, cy + 4, t, true);
  }
  if (st.leaving && art) {
    // Круглый люк открыт: тёмный проём.
    ctx.fillStyle = "#0b0e12";
    ctx.beginPath();
    ctx.ellipse(x + 2, art.doorY, 22, 24, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (st.leaving) {
    const dx = x - 48;
    const dy = y + 12;
    ctx.fillStyle = "#12161a";
    ctx.beginPath();
    ctx.roundRect(dx - 14, dy - 8, 30, 22, 3);
    ctx.fill();
    ctx.save();
    ctx.translate(dx + 14, dy - 6);
    ctx.rotate(0.95);
    ctx.fillStyle = "#6a7680";
    ctx.fillRect(-3, 0, 9, 26);
    ctx.fillStyle = "#c9a24a";
    ctx.fillRect(1, 12, 4, 4);
    ctx.restore();
  }
}

// Запас-картинка статичной части. Размеры в мировых пикселях вокруг центра бункера.
const CACHE_L = 130;
const CACHE_T = 96;
const CACHE_W = 262;
const CACHE_H = 176;
const CACHE_S = 2;
let staticLayer: HTMLCanvasElement | null = null;
let staticFailed = false;

function getStatic(): HTMLCanvasElement | null {
  if (staticLayer || staticFailed) return staticLayer;
  if (typeof document === "undefined") {
    staticFailed = true;
    return null;
  }
  const cv = document.createElement("canvas");
  cv.width = CACHE_W * CACHE_S;
  cv.height = CACHE_H * CACHE_S;
  const g = cv.getContext("2d");
  if (!g) {
    staticFailed = true;
    return null;
  }
  g.scale(CACHE_S, CACHE_S);
  bunkerStatic(g, CACHE_L, CACHE_T);
  staticLayer = cv;
  return cv;
}

/** Бункер снаружи: рисуется в слое земли, под героями и врагами. */
// Нарисованный бункер: ширина в мире и доли картинки (площадка турели, лампа, дверь).
const ART_W = 190;
const PAD_FY = 0.24;
const LAMP_FY = 0.444;
const DOOR_FY = 0.695;

export function paintBunker(ctx: Ctx, x: number, y: number, t: number, st: BunkerState) {
  const im = fieldObj("bunker");
  if (im) {
    const h = (im.height / im.width) * ART_W;
    const top = y + BUNKER_MOUNT_Y - PAD_FY * h;
    ctx.fillStyle = "rgba(10, 10, 8, 0.3)";
    ctx.beginPath();
    ctx.ellipse(x + 6, top + h * 0.86, ART_W * 0.48, h * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.drawImage(im, x - ART_W * 0.495, top, ART_W, h);
    bunkerDynamic(ctx, x, y, t, st, { lampY: top + LAMP_FY * h, doorY: top + DOOR_FY * h });
    return;
  }
  const layer = getStatic();
  if (layer) {
    ctx.drawImage(layer, x - CACHE_L, y - CACHE_T, CACHE_W, CACHE_H);
  } else {
    bunkerStatic(ctx, x, y);
  }
  bunkerDynamic(ctx, x, y, t, st);
}

/**
 * Турель на люке. (x, y) — центр люка на земле, r — «радиус» из игры (10–21).
 * rise — выезд из шахты, kick — отдача, shots — число стволов.
 */
export function paintTurret(
  ctx: Ctx,
  x: number,
  y: number,
  r: number,
  ang: number,
  level: number,
  shots: number,
  rise: number,
  kick: number,
  hurt: number,
  hpFrac: number,
  t: number,
  gunner = false,
) {
  // С механиком турель крупнее: за маленьким куполом она смотрелась бы игрушечной.
  const s = Math.max(gunner ? 1.35 : 0, 0.8 + Math.min(1, r / 21) * 0.5);
  const out = rise < 1;
  ctx.save();
  if (out) {
    // Пока выезжает — обрезаем всё, что ниже края люка.
    ctx.beginPath();
    ctx.rect(x - 90, y - 140, 180, 140 + 8);
    ctx.clip();
  }
  // Механик с пулемётом одной картинкой: основание, пулемёт и она сама — из листа, анимация покоя и стрельбы.
  if (gunner && turretGunnerReady()) {
    const dropG = (1 - rise) * 60;
    const fire = kick > 0.15;
    const frame = fire ? 2 + (Math.floor(t * 14) % 4) : Math.floor(t * 1.6) % 2;
    ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
    ctx.beginPath();
    ctx.ellipse(x + 3, y + dropG + 4, 28, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    const shake = fire ? Math.sin(t * 61) * 0.6 : 0;
    drawTurretGunner(ctx, ang, frame, x + shake, y + dropG);
    if (hurt > 0) {
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.5, hurt * 2.4).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(x, y + dropG, 26, 11, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    paintTurretHp(ctx, x, y - 70, hpFrac, rise);
    return;
  }
  const drop = (1 - rise) * 26 * s;
  const cy = y + drop;
  const lift = 15 * s;

  // Поворотное кольцо на плите.
  ctx.fillStyle = OUT;
  ctx.beginPath();
  ctx.ellipse(x, cy + 1, 19 * s, 11.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#56626c";
  ctx.beginPath();
  ctx.ellipse(x, cy, 17 * s, 10 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#7d8a95";
  ctx.beginPath();
  ctx.ellipse(x, cy - 1.2, 14 * s, 7.6 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Стойка.
  ctx.fillStyle = OUT;
  ctx.fillRect(x - 8.2 * s, cy - lift, 16.4 * s, lift);
  ctx.fillStyle = "#5c6872";
  ctx.fillRect(x - 6.6 * s, cy - lift, 13.2 * s, lift);
  ctx.fillStyle = "#7b8893";
  ctx.fillRect(x - 6.6 * s, cy - lift, 4 * s, lift);

  const hx = x;
  const hy = cy - lift;
  const fx = Math.cos(ang);
  const fy = Math.sin(ang) * 0.78;
  const recoil = kick * 4 * s;
  const behind = fy < -0.1;

  const barrels = () => {
    const n = Math.max(1, shots);
    for (let i = 0; i < n; i++) {
      const sp = (i - (n - 1) / 2) * 5.2 * s;
      const ox = -fy * sp;
      const oy = fx * sp * 0.78;
      const len = (r + 12) * s - recoil;
      const sx = hx + fx * 6 * s + ox;
      const sy = hy + fy * 6 * s + oy - 1;
      const ex = sx + fx * len;
      const ey = sy + fy * len;
      ctx.lineCap = "round";
      ctx.strokeStyle = OUT;
      ctx.lineWidth = 5.6 * s;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.strokeStyle = "#8b98a3";
      ctx.lineWidth = 3.4 * s;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.55)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sx - fy * 0.8, sy - 1);
      ctx.lineTo(ex - fy * 0.8, ey - 1);
      ctx.stroke();
      // Дульный тормоз.
      ctx.strokeStyle = "#2c353d";
      ctx.lineWidth = 6.6 * s;
      ctx.beginPath();
      ctx.moveTo(ex - fx * 4.6, ey - fy * 4.6);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      if (kick > 0.62) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const fr = 7 + kick * 9;
        ctx.fillStyle = `rgba(255, 220, 130, ${(kick * 0.95).toFixed(3)})`;
        ctx.beginPath();
        for (let k = 0; k < 4; k++) {
          const a = ang + (k * Math.PI) / 2 + 0.4;
          ctx.moveTo(ex, ey);
          ctx.lineTo(ex + Math.cos(a - 0.22) * fr * 0.35, ey + Math.sin(a - 0.22) * fr * 0.28);
          ctx.lineTo(ex + Math.cos(a) * fr, ey + Math.sin(a) * fr * 0.8);
          ctx.lineTo(ex + Math.cos(a + 0.22) * fr * 0.35, ey + Math.sin(a + 0.22) * fr * 0.28);
          ctx.closePath();
        }
        ctx.fill();
        ctx.restore();
      }
    }
  };

  if (behind) barrels();

  // Механик за турелью: турель смотрит вниз — сидит за куполом лицом к нам (ноги прячет купол),
  // смотрит вверх — сидит перед куполом спиной к нам. При выстреле — кадры отдачи.
  const seat = gunner ? (kick > 0.15 ? 2 + (Math.floor(t * 14) % 4) : t % 7 < 1.1 ? 6 + Math.floor((t % 7) / 0.55) : Math.floor(t * 2) % 2) : 0;
  const up = fy < 0;
  // Живее за пулемётом: при стрельбе её трясёт отдачей назад от ствола, тело наклоняется к цели,
  // в покое — лёгкое дыхание.
  const rec = gunner && kick > 0.15 ? Math.min(1, kick) : 0;
  const shake = rec * Math.sin(t * 61) * 0.7 * s;
  const breath = rec > 0 ? 0 : Math.sin(t * 2.2) * 0.5 * s;
  const lean = Math.max(-0.16, Math.min(0.16, fx * 0.14)) * (up ? -1 : 1);
  // Механик в росте героя: сидя ≈ 65 единиц, туловище с головой как у героя (стоящий герой ≈ 64). gs — масштаб её смещений.
  const GK = 1.45;
  const gs = GK / 0.78;
  const seatAt = (view: "front" | "back" | "side", x: number, y: number, frame = seat) => {
    // Тень под табуретом.
    ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
    ctx.beginPath();
    ctx.ellipse(x, y + 1, 15 * gs, 5 * gs, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(x - fx * 2.4 * rec * gs + shake, y - fy * 1.8 * rec * gs + breath);
    ctx.rotate(view === "side" ? lean * 0.5 : lean);
    drawGunner(ctx, view, frame, 0, 0, GK, view === "side" ? fx < 0 : fx < -0.25);
    ctx.restore();
  };
  // Гильзы при стрельбе: вылетают вбок от ствола, кувыркаясь, и падают.
  const shells = () => {
    if (!gunner || rec <= 0) return;
    for (let i = 0; i < 3; i++) {
      const ph = (t * 5 + i / 3) % 1;
      const side = fx >= 0 ? -1 : 1;
      const px = hx + (-fy * 8 + side * (6 + ph * 22)) * s;
      const py = hy - 4 * s - Math.sin(ph * Math.PI) * 16 * s + ph * 10 * s;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(ph * 14 + i);
      ctx.globalAlpha = 1 - ph * 0.6;
      ctx.fillStyle = "#3a2a10";
      ctx.fillRect(-2.6, -1.4, 5.2, 2.8);
      ctx.fillStyle = "#e7b54a";
      ctx.fillRect(-2, -0.8, 4, 1.6);
      ctx.restore();
    }
  };
  // Ствол смотрит вбок — механик сидит сбоку за куполом, лицом к цели (свои кадры: покой и стрельба).
  const side = gunner && Math.abs(fx) > 0.72;
  const sideFrame = kick > 0.15 ? 2 + (Math.floor(t * 14) % 4) : Math.floor(t * 2) % 2;
  if (gunner && !up && !side) seatAt("front", hx - fx * 3 * gs, hy - 5 * gs);

  // Купол башни: контур, тень, основной цвет, блик.
  ctx.fillStyle = OUT;
  ctx.beginPath();
  ctx.ellipse(hx, hy, 13.4 * s, 10.6 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  const dome = ctx.createLinearGradient(0, hy - 10 * s, 0, hy + 10 * s);
  dome.addColorStop(0, "#a9b6c1");
  dome.addColorStop(0.55, "#74828e");
  dome.addColorStop(1, "#4d5963");
  ctx.fillStyle = dome;
  ctx.beginPath();
  ctx.ellipse(hx, hy, 12 * s, 9.2 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
  ctx.beginPath();
  ctx.ellipse(hx - 3.4 * s, hy - 3.6 * s, 5 * s, 2.6 * s, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // Янтарные полоски — уровень турели.
  const bands = Math.min(5, Math.max(1, level));
  ctx.fillStyle = "#ffc23a";
  for (let i = 0; i < bands; i++) {
    ctx.fillRect(hx - 9 * s + i * 3.7 * s, hy + 4.6 * s, 2.4 * s, 2.2 * s);
  }
  // Датчик-«глаз»: мигает красным и смотрит на цель.
  const eye = 0.55 + 0.45 * Math.max(0, Math.sin(t * 5));
  ctx.fillStyle = `rgba(255, 70, 60, ${eye.toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(hx + fx * 6 * s, hy + fy * 4.4 * s - 1.4 * s, 1.9 * s, 0, Math.PI * 2);
  ctx.fill();

  if (!behind) barrels();
  if (gunner && up && !side) seatAt("back", hx - fx * 4 * gs, hy + 15 * gs);
  // Сбоку — сидит у задней части купола, держит ручки, перед ним (ближе к нам).
  if (side) seatAt("side", hx - fx * 15 * gs, hy + 6 * gs, sideFrame);
  shells();

  // Удар по турели: белая вспышка.
  if (hurt > 0) {
    ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.7, hurt * 3).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(hx, hy, 12 * s, 9.2 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  paintTurretHp(ctx, x, y - lift - 22 * s, hpFrac, rise);
}

/** Полоска прочности над турелью, когда она повреждена; by — её верх. */
function paintTurretHp(ctx: Ctx, x: number, by: number, hpFrac: number, rise: number) {
  if (hpFrac >= 0.995 || rise < 1) return;
  const bw = 30;
  ctx.fillStyle = "rgba(10, 14, 18, 0.75)";
  ctx.beginPath();
  ctx.roundRect(x - bw / 2 - 1.5, by - 1.5, bw + 3, 7, 3);
  ctx.fill();
  ctx.fillStyle = hpFrac > 0.5 ? "#58e07a" : hpFrac > 0.25 ? "#ffb84a" : "#ff5a4a";
  ctx.beginPath();
  ctx.roundRect(x - bw / 2, by, Math.max(2, bw * hpFrac), 4, 2);
  ctx.fill();
}
