// Интерьер бункера: комнаты, мебель, лампы, следы зомби, выходная дверь и друг.
import { drawCell, LAB } from "./render/storyArt";
// Только рисование. Размеры подогнаны под стены из world.ts (внешняя стена на ±500 / -620 / 600,
// внутренние на x=-190, x=210 и y=-250, проёмы в них — на (−190,30), (210,140), (0,−250) и (0,600)).

import { asset, keepDecoded, type Pic } from "./asset";
import { drawGirl, girlReady } from "./render/girlArt";
import { drawItem } from "./render/itemArt";
import { bunkerWallArt, drawBunkerWalls } from "./render/wallArt";

type Ctx = CanvasRenderingContext2D;

export type View = { x0: number; y0: number; x1: number; y1: number };

const OUT = "#1d252d";

function hash(i: number) {
  const n = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return n - Math.floor(n);
}

// ───────── Узоры для полов (создаются один раз) ─────────

const patterns = new Map<string, { ctx: Ctx; p: CanvasPattern }>();

function pattern(
  ctx: Ctx,
  key: string,
  size: number,
  draw: (g: Ctx, s: number) => void,
): CanvasPattern | string {
  const hit = patterns.get(key);
  if (hit && hit.ctx === ctx) return hit.p;
  if (typeof document === "undefined") return "#777";
  const cv = document.createElement("canvas");
  cv.width = size;
  cv.height = size;
  const g = cv.getContext("2d");
  if (!g) return "#777";
  draw(g, size);
  const p = ctx.createPattern(cv, "repeat");
  if (!p) return "#777";
  patterns.set(key, { ctx, p });
  return p;
}

// Нарисованные полы (бесшовные квадраты 512 px). Пока не загрузились — узоры кодом ниже.
const FLOOR_ART = {
  kitchen: 230,
  medical: 200,
  metal: 260,
  hall: 250,
  wood: 230,
  storage: 320,
} as const;
type FloorArt = keyof typeof FLOOR_ART;
const floorImgs: Partial<Record<FloorArt, Pic>> = {};
/** Растёт, когда догрузилась картинка пола или мебели: готовые куски комнат надо перерисовать. */
let artVer = 0;
let floorsStarted = false;

export function loadFloorArt(): void {
  if (floorsStarted || typeof Image === "undefined") return;
  floorsStarted = true;
  for (const k of Object.keys(FLOOR_ART) as FloorArt[]) {
    const im = new Image();
    im.onload = () => {
      keepDecoded(im, (src) => {
        floorImgs[k] = src;
        artVer++;
      });
    };
    im.src = asset(`sprites/floors/${k}.webp`);
  }
  loadFurniture();
}

/** Узор из картинки пола: квадрат картинки = FLOOR_ART[k] игровых единиц. */
function floorArt(ctx: Ctx, k: FloorArt): CanvasPattern | null {
  const im = floorImgs[k];
  if (!im) return null;
  const key = `art-${k}`;
  const hit = patterns.get(key);
  if (hit && hit.ctx === ctx) return hit.p;
  const p = ctx.createPattern(im, "repeat");
  if (!p) return null;
  const sc = FLOOR_ART[k] / im.width;
  p.setTransform(new DOMMatrix([sc, 0, 0, sc, 0, 0]));
  patterns.set(key, { ctx, p });
  return p;
}

// Нарисованная мебель (вид сверху). Пока не загрузилась — рисуется кодом, как раньше.
const FURN = [
  "bunk",
  "medbed",
  "table",
  "stove",
  "comms",
  "maptable",
  "pallet",
  "lockers",
  "shelf",
  "fridge",
  "barrels",
  "generator",
  "medcab",
  "monitor",
  "gurney",
  "ammo",
  "crates",
] as const;
type Furn = (typeof FURN)[number];
const furnImgs: Partial<Record<Furn, Pic>> = {};

// Дверь бункера, завал и раскладушка с раненым — картинками.
const DOOR = ["leaf", "leaf-broken", "jamb", "rubble", "rubble2", "cot", "door34", "door34-broken", "rubble34", "cot34"] as const;
type DoorImg = (typeof DOOR)[number];
const doorImgs: Partial<Record<DoorImg, Pic>> = {};

/** Картинка двери: центр (x, y), ширина w. false — не готова. */
function doorArt(ctx: Ctx, k: DoorImg, x: number, y: number, w: number): boolean {
  const im = doorImgs[k];
  if (!im) return false;
  const h = (im.height / im.width) * w;
  ctx.drawImage(im, x - w / 2, y - h / 2, w, h);
  return true;
}

function loadFurniture(): void {
  for (const k of DOOR) {
    const im = new Image();
    im.onload = () => {
      keepDecoded(im, (src) => {
        doorImgs[k] = src;
      });
    };
    im.src = asset(`sprites/door/${k}.webp`);
  }
  for (const k of FURN) {
    const im = new Image();
    im.onload = () => {
      keepDecoded(im, (src) => {
        furnImgs[k] = src;
        artVer++;
      });
    };
    im.src = asset(`sprites/furniture/${k}.webp`);
  }
}

/** Мебель картинкой: левый верхний угол (x, y), ширина w. false — картинка не готова. */
function furn(ctx: Ctx, k: Furn, x: number, y: number, w: number): boolean {
  const im = furnImgs[k];
  if (!im) return false;
  ctx.drawImage(im, x, y, w, (im.height / im.width) * w);
  return true;
}

function floorChecker(ctx: Ctx) {
  const art = floorArt(ctx, "kitchen");
  if (art) return art;
  return pattern(ctx, "kitchen", 56, (g, s) => {
    g.fillStyle = "#d8cfae";
    g.fillRect(0, 0, s, s);
    g.fillStyle = "#a98355";
    g.fillRect(0, 0, s / 2, s / 2);
    g.fillRect(s / 2, s / 2, s / 2, s / 2);
    g.strokeStyle = "rgba(60,44,24,0.35)";
    g.lineWidth = 1.5;
    g.strokeRect(0, 0, s, s);
    g.beginPath();
    g.moveTo(s / 2, 0);
    g.lineTo(s / 2, s);
    g.moveTo(0, s / 2);
    g.lineTo(s, s / 2);
    g.stroke();
  });
}

function floorMedical(ctx: Ctx) {
  const art = floorArt(ctx, "medical");
  if (art) return art;
  return pattern(ctx, "medical", 48, (g, s) => {
    g.fillStyle = "#dfe8e2";
    g.fillRect(0, 0, s, s);
    g.fillStyle = "#c9ddd2";
    g.fillRect(0, 0, s / 2, s / 2);
    g.fillRect(s / 2, s / 2, s / 2, s / 2);
    g.strokeStyle = "rgba(70,100,88,0.4)";
    g.lineWidth = 1.5;
    g.strokeRect(0, 0, s, s);
  });
}

function floorMetal(ctx: Ctx, art: FloorArt = "metal") {
  const img = floorArt(ctx, art);
  if (img) return img;
  return pattern(ctx, "metal", 64, (g, s) => {
    g.fillStyle = "#6a7279";
    g.fillRect(0, 0, s, s);
    g.fillStyle = "#757d85";
    g.fillRect(2, 2, s - 4, s / 2 - 3);
    g.strokeStyle = "rgba(20,26,32,0.55)";
    g.lineWidth = 2;
    g.strokeRect(1, 1, s - 2, s - 2);
    g.beginPath();
    g.moveTo(0, s / 2);
    g.lineTo(s, s / 2);
    g.stroke();
    g.fillStyle = "#3a4249";
    for (const [x, y] of [
      [8, 8],
      [s - 8, 8],
      [8, s - 8],
      [s - 8, s - 8],
    ] as const) {
      g.beginPath();
      g.arc(x, y, 2, 0, Math.PI * 2);
      g.fill();
    }
  });
}

function floorConcrete(ctx: Ctx, art: FloorArt = "storage") {
  const img = floorArt(ctx, art);
  if (img) return img;
  return pattern(ctx, "concrete", 96, (g, s) => {
    g.fillStyle = "#84817a";
    g.fillRect(0, 0, s, s);
    for (let i = 0; i < 70; i++) {
      g.fillStyle = hash(i) > 0.5 ? "rgba(255,255,255,0.07)" : "rgba(30,28,24,0.1)";
      g.fillRect(
        hash(i + 100) * s,
        hash(i + 200) * s,
        2 + hash(i + 300) * 4,
        2 + hash(i + 400) * 3,
      );
    }
    g.strokeStyle = "rgba(40,38,34,0.5)";
    g.lineWidth = 2;
    g.strokeRect(0, 0, s, s);
  });
}

function floorWood(ctx: Ctx) {
  const art = floorArt(ctx, "wood");
  if (art) return art;
  return pattern(ctx, "wood", 80, (g, s) => {
    const cols = ["#98703f", "#a67a45", "#8c6838", "#a07440"];
    for (let i = 0; i < 4; i++) {
      g.fillStyle = cols[i]!;
      g.fillRect(0, (i * s) / 4, s, s / 4);
      g.strokeStyle = "rgba(50,32,14,0.5)";
      g.lineWidth = 1.5;
      g.strokeRect(0, (i * s) / 4, s, s / 4);
      g.strokeStyle = "rgba(60,40,18,0.3)";
      g.beginPath();
      const off = (i * 23) % s;
      g.moveTo(off, (i * s) / 4);
      g.lineTo(off, ((i + 1) * s) / 4);
      g.stroke();
    }
  });
}

// ───────── Общие мелочи ─────────

function vis(v: View | undefined, x: number, y: number, w: number, h: number) {
  if (!v) return true;
  return x + w > v.x0 && x < v.x1 && y + h > v.y0 && y < v.y1;
}

function shade(ctx: Ctx, x: number, y: number, w: number, h: number, a = 0.28) {
  ctx.fillStyle = `rgba(14, 12, 8, ${a})`;
  ctx.beginPath();
  ctx.roundRect(x + 3, y + 4, w, h, 3);
  ctx.fill();
}

/** Объёмная коробка: тень, передняя грань, верх с бликом, контур. */
function box(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  depth: number,
  top: string,
  front: string,
) {
  shade(ctx, x, y + depth, w, h);
  ctx.fillStyle = OUT;
  ctx.beginPath();
  ctx.roundRect(x - 1.5, y - 1.5, w + 3, h + depth + 3, 3);
  ctx.fill();
  ctx.fillStyle = front;
  ctx.fillRect(x, y + h - 1, w, depth + 1);
  ctx.fillStyle = top;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  ctx.fillRect(x + 1.5, y + 1.5, w - 3, 2.2);
}

function stain(
  ctx: Ctx,
  x: number,
  y: number,
  rx: number,
  ry: number,
  rot: number,
  color = "rgba(110, 16, 20, 0.62)",
) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(60, 6, 10, 0.4)";
  ctx.beginPath();
  ctx.ellipse(x + rx * 0.2, y + ry * 0.1, rx * 0.5, ry * 0.5, rot, 0, Math.PI * 2);
  ctx.fill();
}

function scratches(ctx: Ctx, x: number, y: number, seed: number) {
  ctx.strokeStyle = "rgba(30, 24, 20, 0.6)";
  ctx.lineWidth = 1.4;
  ctx.lineCap = "round";
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const o = i * 5;
    ctx.moveTo(x + o, y + hash(seed + i) * 4);
    ctx.lineTo(x + o + 3 + hash(seed + i + 9) * 4, y + 22 + hash(seed + i + 3) * 8);
  }
  ctx.stroke();
}

/** Световое пятно от лампы: мягкое, тёплое, чуть мерцает. */
function lightPool(
  ctx: Ctx,
  x: number,
  y: number,
  r: number,
  t: number,
  seed: number,
  warm = true,
) {
  const flick = 0.9 + Math.sin(t * 11 + seed * 3) * 0.05 + Math.sin(t * 29 + seed) * 0.04;
  const g = ctx.createRadialGradient(x, y, 2, x, y, r);
  const c = warm ? "255, 226, 150" : "190, 230, 255";
  g.addColorStop(0, `rgba(${c}, ${(0.34 * flick).toFixed(3)})`);
  g.addColorStop(1, `rgba(${c}, 0)`);
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

function lamp(ctx: Ctx, x: number, y: number, t: number, seed: number) {
  const on = Math.sin(t * 13 + seed * 5) > -0.92;
  ctx.fillStyle = OUT;
  ctx.beginPath();
  ctx.arc(x, y, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#59626a";
  ctx.beginPath();
  ctx.arc(x, y, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = on ? "#fff0b8" : "#7d7a62";
  ctx.beginPath();
  ctx.arc(x, y - 0.5, 3.6, 0, Math.PI * 2);
  ctx.fill();
}

// ───────── Комнаты ─────────

function kitchen(ctx: Ctx, t: number, v?: View) {
  // Пол в шашку.
  ctx.fillStyle = floorChecker(ctx);
  ctx.fillRect(-504, -254, 312, 478);
  // Пятно супа и следы.
  stain(ctx, -330, 96, 26, 14, 0.3, "rgba(190, 120, 50, 0.5)");
  stain(ctx, -270, 150, 18, 9, -0.2);
  stain(ctx, -400, 130, 22, 10, 0.5);
  if (vis(v, -490, -240, 260, 100)) {
    ctx.save();
    ctx.translate(0, 16);
    if (!furn(ctx, "stove", -482, -244, 152)) {
      // Рабочая стойка вдоль северной стены: плита, раковина, разделочный стол.
      box(ctx, -476, -238, 150, 34, 12, "#aab3ba", "#6c767e");
      // Плита: 4 конфорки.
      for (let i = 0; i < 4; i++) {
        const bx = -462 + (i % 2) * 26;
        const by = -228 + Math.floor(i / 2) * 14;
        ctx.fillStyle = "#23292f";
        ctx.beginPath();
        ctx.arc(bx, by, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = i === 0 ? "#ff7a2e" : "#59636b";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(bx, by, 4, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Кастрюля на плите с паром.
      ctx.fillStyle = OUT;
      ctx.beginPath();
      ctx.arc(-462, -228, 9.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#8c96a0";
      ctx.beginPath();
      ctx.arc(-462, -228, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#c4483c";
      ctx.beginPath();
      ctx.arc(-462, -228, 5.2, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 3; i++) {
        const p = (t * 0.5 + i / 3) % 1;
        ctx.fillStyle = `rgba(235,240,244,${((1 - p) * 0.35).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(-462 + Math.sin(t * 2 + i) * 2, -232 - p * 20, 3 + p * 5, 0, Math.PI * 2);
        ctx.fill();
      }
      // Раковина и капля.
      ctx.fillStyle = OUT;
      ctx.beginPath();
      ctx.roundRect(-396, -233, 34, 20, 4);
      ctx.fill();
      ctx.fillStyle = "#7f8a94";
      ctx.beginPath();
      ctx.roundRect(-394, -231, 30, 16, 3);
      ctx.fill();
      ctx.fillStyle = "#4a5660";
      ctx.beginPath();
      ctx.ellipse(-379, -223, 9, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#c8d0d6";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-379, -236);
      ctx.lineTo(-379, -228);
      ctx.stroke();
      const drip = (t * 1.2) % 1;
      ctx.fillStyle = `rgba(140,200,240,${(1 - drip).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(-379, -228 + drip * 10, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    // Холодильник.
    if (!furn(ctx, "fridge", -326, -244, 46)) {
      box(ctx, -322, -240, 40, 52, 22, "#d6dde0", "#a8b3b8");
      ctx.fillStyle = "#6c777e";
      ctx.fillRect(-296, -226, 2.6, 18);
      ctx.fillRect(-296, -200, 2.6, 10);
      ctx.fillStyle = "rgba(255,255,255,0.6)";
      ctx.fillRect(-317, -234, 26, 3);
    }
    ctx.restore();
  }
  // Стеллаж с банками у западной стены.
  if (vis(v, -496, -150, 56, 230)) {
    ctx.save();
    ctx.translate(16, 0);
    const art = furn(ctx, "shelf", -498, -152, 40) && furn(ctx, "shelf", -498, -32, 40);
    if (!art) box(ctx, -494, -150, 26, 230, 10, "#7d6a4a", "#5a4a32");
    for (let i = 0; i < (art ? 0 : 9); i++) {
      const cy = -142 + i * 25;
      const col = ["#c4483c", "#e2b84a", "#6a8a48", "#d8d2c4", "#4a7ab0"][i % 5]!;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.roundRect(-490, cy, 8, 11, 2);
      ctx.roundRect(-478, cy + 2, 8, 9, 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.5)";
      ctx.fillRect(-489, cy + 2, 2, 7);
    }
    ctx.restore();
  }
  // Стол со стульями.
  if (vis(v, -400, -40, 120, 120) && !furn(ctx, "table", -405, -42, 150)) {
    for (const [cx, cy, rot] of [
      [-368, -4, 0.1],
      [-292, -4, -0.1],
      [-368, 78, -0.1],
      [-300, 82, 2.6],
    ] as const) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.fillStyle = OUT;
      ctx.fillRect(-9, -9, 18, 18);
      ctx.fillStyle = "#7d5a34";
      ctx.fillRect(-7.4, -7.4, 14.8, 14.8);
      ctx.fillStyle = "#98703f";
      ctx.fillRect(-7.4, -7.4, 14.8, 4);
      ctx.restore();
    }
    shade(ctx, -386, 4, 112, 66, 0.3);
    ctx.fillStyle = OUT;
    ctx.beginPath();
    ctx.ellipse(-330, 38, 57, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#8a6038";
    ctx.beginPath();
    ctx.ellipse(-330, 35, 55, 32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#a47448";
    ctx.beginPath();
    ctx.ellipse(-334, 31, 40, 20, -0.1, 0, Math.PI * 2);
    ctx.fill();
    // Посуда и консервы.
    ctx.fillStyle = "#e8e2d2";
    for (const [px, py] of [
      [-358, 28],
      [-308, 28],
      [-344, 50],
    ] as const) {
      ctx.beginPath();
      ctx.ellipse(px, py, 8, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#c4483c";
    ctx.fillRect(-336, 30, 8, 10);
    ctx.fillStyle = "#6a8a48";
    ctx.fillRect(-326, 32, 7, 8);
  }
  scratches(ctx, -470, -214, 7);
}

function infirmary(ctx: Ctx, t: number, v?: View) {
  ctx.fillStyle = floorMedical(ctx);
  ctx.fillRect(-504, -624, 706, 366);
  // Большой красный крест на полу.
  ctx.fillStyle = "rgba(196, 72, 60, 0.55)";
  ctx.fillRect(-146, -470, 22, 66);
  ctx.fillRect(-168, -448, 66, 22);
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.fillRect(-146, -470, 22, 4);
  // Кровь и следы.
  stain(ctx, -230, -380, 30, 12, 0.2);
  stain(ctx, 60, -330, 22, 9, -0.4);
  stain(ctx, -330, -340, 16, 7, 0.1);
  if (vis(v, -470, -620, 640, 140)) {
    ctx.save();
    ctx.translate(0, 24);
    // Койки у северной стены.
    const cots: [number, string][] = [
      [-470, "#4a7ab0"],
      [-340, "#a8484a"],
      [-60, "#5a8a6a"],
      [70, "#c9a24a"],
    ];
    cots.forEach(([cx, blanket], i) => {
      if (!furn(ctx, "medbed", cx + 17, -614, 44)) {
        box(ctx, cx, -606, 78, 38, 10, "#e8ecee", "#aeb6ba");
        ctx.fillStyle = "#f6f7f2";
        ctx.beginPath();
        ctx.roundRect(cx + 4, -602, 20, 28, 6);
        ctx.fill();
        ctx.fillStyle = blanket;
        ctx.beginPath();
        ctx.roundRect(cx + 28, -602, 46, 30, 3);
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.28)";
        ctx.fillRect(cx + 30, -600, 42, 3);
        ctx.strokeStyle = "rgba(0,0,0,0.22)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx + 44, -602);
        ctx.lineTo(cx + 44, -572);
        ctx.moveTo(cx + 58, -602);
        ctx.lineTo(cx + 58, -572);
        ctx.stroke();
      }
      // Капельница рядом.
      const ix = cx + 88;
      ctx.strokeStyle = "#aab4ba";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(ix, -566);
      ctx.lineTo(ix, -604);
      ctx.moveTo(ix - 6, -604);
      ctx.lineTo(ix + 6, -604);
      ctx.stroke();
      ctx.fillStyle = "rgba(190, 225, 245, 0.85)";
      ctx.beginPath();
      ctx.roundRect(ix + 2, -604, 8, 14, 3);
      ctx.fill();
      ctx.fillStyle = "#c4483c";
      ctx.fillRect(ix + 4, -594, 4, 6);
      void i;
    });
    // Аптечный шкаф.
    if (!furn(ctx, "medcab", -230, -618, 78)) {
      box(ctx, -226, -616, 70, 38, 16, "#e6ebec", "#b4bdc0");
      ctx.fillStyle = "rgba(160,205,225,0.55)";
      ctx.fillRect(-220, -610, 26, 24);
      ctx.fillRect(-188, -610, 26, 24);
      ctx.fillStyle = "#c4483c";
      ctx.fillRect(-208, -610, 5, 16);
      ctx.fillRect(-213, -605, 15, 5);
    }
    // Занавески-разделители.
    ctx.strokeStyle = "rgba(120,170,190,0.9)";
    ctx.lineWidth = 3;
    for (const x of [-376, -90]) {
      ctx.beginPath();
      ctx.moveTo(x, -560);
      ctx.lineTo(x, -520);
      ctx.stroke();
    }
    ctx.restore();
  }
  // Кардиомонитор на тумбе с бегущей линией.
  if (vis(v, -100, -500, 70, 60) && !furn(ctx, "monitor", -98, -510, 58)) {
    box(ctx, -96, -498, 54, 34, 14, "#8d979f", "#5c666e");
    ctx.fillStyle = "#0b1410";
    ctx.fillRect(-90, -494, 40, 20);
    ctx.strokeStyle = "#58e07a";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const ph = ((i / 40) * 1.6 + t * 0.9) % 1;
      const yy = ph > 0.46 && ph < 0.5 ? -9 : ph > 0.5 && ph < 0.54 ? 6 : Math.sin(ph * 30) * 0.8;
      if (i === 0) ctx.moveTo(-90 + i, -484 + yy);
      else ctx.lineTo(-90 + i, -484 + yy);
    }
    ctx.stroke();
  }
  // Каталка и лоток с инструментами.
  if (vis(v, 90, -440, 120, 90) && !furn(ctx, "gurney", 90, -448, 112)) {
    for (const wx of [100, 140]) {
      ctx.fillStyle = OUT;
      ctx.beginPath();
      ctx.arc(wx, -390, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#5a636a";
      ctx.beginPath();
      ctx.arc(wx, -390, 6.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#aab4ba";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(wx, -390, 6.4, 0, Math.PI * 2);
      ctx.stroke();
    }
    box(ctx, 98, -430, 54, 22, 10, "#6a7d95", "#475a70");
    box(ctx, 160, -420, 28, 20, 14, "#cfd6da", "#9aa4aa");
    ctx.fillStyle = "#8d979f";
    ctx.fillRect(166, -414, 4, 10);
    ctx.fillRect(174, -414, 4, 10);
  }
  scratches(ctx, -200, -596, 11);
}

function command(ctx: Ctx, t: number, v?: View) {
  // Правый верхний угол: комната связи. Стены между ней и лазаретом нет, пол другой.
  ctx.fillStyle = floorConcrete(ctx, "metal");
  ctx.fillRect(214, -624, 306, 372);
  ctx.fillStyle = "rgba(20, 30, 40, 0.32)";
  ctx.fillRect(214, -624, 306, 372);
  stain(ctx, 420, -300, 22, 9, 0.3);
  stain(ctx, 300, -360, 14, 6, -0.4);
  if (vis(v, 226, -610, 260, 360)) {
    if (!furn(ctx, "comms", 248, -606, 152)) {
      // Радио- и серверные стойки у северной стены с мигающими огоньками.
      for (const [rx, tone] of [
        [236, "#3d4a56"],
        [300, "#3a4652"],
        [364, "#44505c"],
      ] as const) {
        box(ctx, rx, -596, 54, 36, 22, tone, "#262f38");
        ctx.fillStyle = "#0b1410";
        ctx.fillRect(rx + 5, -590, 22, 12);
        ctx.strokeStyle = "#58e07a";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        for (let i = 0; i <= 22; i++) {
          const yy = Math.sin(i * 0.9 + t * 4 + rx) * 3;
          if (i === 0) ctx.moveTo(rx + 5, -584 + yy);
          else ctx.lineTo(rx + 5 + i, -584 + yy);
        }
        ctx.stroke();
        for (let i = 0; i < 4; i++) {
          const on = Math.sin(t * (3 + i) + rx * 0.3 + i) > 0;
          ctx.fillStyle = on ? ["#58e07a", "#ffb84a", "#4aa0ff", "#ff5a4a"][i]! : "#2a3138";
          ctx.beginPath();
          ctx.arc(rx + 34 + (i % 2) * 8, -588 + Math.floor(i / 2) * 7, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = "#c4ccd2";
        ctx.beginPath();
        ctx.arc(rx + 12, -566, 3.4, 0, Math.PI * 2);
        ctx.arc(rx + 26, -566, 3.4, 0, Math.PI * 2);
        ctx.fill();
      }
      // Провода по полу.
      ctx.strokeStyle = "#1a1f24";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(262, -562);
      ctx.quadraticCurveTo(250, -520, 290, -500);
      ctx.moveTo(326, -562);
      ctx.quadraticCurveTo(340, -520, 310, -500);
      ctx.stroke();
    }
    // Стол с картой, булавками и лампой.
    if (!furn(ctx, "maptable", 254, -500, 128)) {
      box(ctx, 258, -498, 120, 70, 12, "#8a6a40", "#654c2c");
      ctx.fillStyle = "#e6dcb8";
      ctx.beginPath();
      ctx.roundRect(268, -490, 100, 52, 3);
      ctx.fill();
      ctx.strokeStyle = "rgba(60,90,120,0.6)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(268, -468);
      ctx.bezierCurveTo(290, -480, 310, -450, 340, -462);
      ctx.lineTo(368, -452);
      ctx.moveTo(300, -490);
      ctx.lineTo(312, -438);
      ctx.stroke();
      for (const [px, py, col] of [
        [290, -472, "#c4483c"],
        [326, -458, "#c4483c"],
        [348, -478, "#4a7ab0"],
        [310, -448, "#e2b84a"],
      ] as const) {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(px, py, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Стулья.
    for (const [cx, cy] of [
      [290, -412],
      [346, -410],
    ] as const) {
      ctx.fillStyle = OUT;
      ctx.fillRect(cx - 9, cy - 9, 18, 18);
      ctx.fillStyle = "#59636b";
      ctx.fillRect(cx - 7.4, cy - 7.4, 14.8, 14.8);
    }
    // Огнетушитель и ящик с оборудованием.
    ctx.fillStyle = OUT;
    ctx.beginPath();
    ctx.ellipse(462, -306, 7.5, 5, 0, 0, Math.PI * 2);
    ctx.rect(454.5, -326, 15, 20);
    ctx.fill();
    ctx.fillStyle = "#c4483c";
    ctx.fillRect(456, -326, 12, 19);
    ctx.beginPath();
    ctx.ellipse(462, -306, 6, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2b333a";
    ctx.fillRect(459, -332, 6, 6);
    box(ctx, 420, -590, 52, 40, 14, "#5e6e46", "#445232");
    ctx.fillStyle = "#e2d9b0";
    ctx.fillRect(428, -578, 36, 3);
    ctx.fillRect(428, -571, 22, 2.4);
  }
}

function hall(ctx: Ctx, t: number, v?: View) {
  ctx.fillStyle = floorMetal(ctx, "hall");
  ctx.fillRect(-194, -254, 408, 874);
  // Разметка: жёлтые края и стрелки к выходу.
  ctx.fillStyle = "rgba(232, 185, 32, 0.8)";
  ctx.fillRect(-176, -240, 4, 800);
  ctx.fillRect(176, -240, 4, 800);
  ctx.fillStyle = "rgba(255, 244, 200, 0.6)";
  for (let y = -220; y < 500; y += 46) ctx.fillRect(-2, y, 4, 22);
  for (const ay of [360, 410, 460]) {
    ctx.fillStyle = "rgba(120, 230, 150, 0.8)";
    ctx.beginPath();
    ctx.moveTo(-26, ay);
    ctx.lineTo(0, ay + 22);
    ctx.lineTo(26, ay);
    ctx.lineTo(16, ay);
    ctx.lineTo(0, ay + 12);
    ctx.lineTo(-16, ay);
    ctx.closePath();
    ctx.fill();
  }
  if (vis(v, -194, 500, 408, 120)) {
    ctx.save();
    ctx.font = "700 22px Roboto, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(120, 230, 150, 0.75)";
    ctx.fillText("ВЫХОД", 0, 540);
    ctx.restore();
  }
  // Кровавый след к двери, брошенные вещи.
  stain(ctx, -20, 210, 16, 8, 0.4);
  stain(ctx, 10, 300, 14, 7, -0.3);
  stain(ctx, -6, 410, 22, 10, 0.2);
  stain(ctx, 30, 500, 28, 12, -0.1);
  stain(ctx, 80, 120, 12, 6, 0.8);
  if (vis(v, 40, 330, 150, 130)) {
    // Перевёрнутый стеллаж и разбросанные банки.
    ctx.save();
    ctx.translate(112, 392);
    ctx.rotate(0.35);
    box(ctx, -34, -14, 68, 26, 8, "#7d6a4a", "#5a4a32");
    ctx.restore();
    const cans = ["#c4483c", "#e2b84a", "#6a8a48", "#d8d2c4"];
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = cans[i % 4]!;
      ctx.beginPath();
      ctx.ellipse(
        60 + hash(i) * 110,
        420 + hash(i + 5) * 40,
        4.6,
        3.2,
        hash(i + 9) * 3,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
  }
  // Гильзы.
  ctx.fillStyle = "#d9b44a";
  for (let i = 0; i < 14; i++)
    ctx.fillRect(-60 + hash(i + 40) * 120, 420 + hash(i + 50) * 120, 3, 1.6);
  // Пороги в проёмах: металлические пластины.
  for (const [px, py, pw, ph] of [
    [-216, -20, 52, 96],
    [194, 86, 40, 104],
    [-56, -270, 112, 40],
  ] as const) {
    ctx.fillStyle = "#4e5860";
    ctx.fillRect(px, py, pw, ph);
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.fillRect(px + 1, py + 1, pw - 2, 3);
    ctx.strokeStyle = "rgba(20,26,32,0.6)";
    ctx.lineWidth = 1.4;
    ctx.strokeRect(px, py, pw, ph);
  }
  void t;
}

function storage(ctx: Ctx, t: number, v?: View) {
  ctx.fillStyle = floorConcrete(ctx);
  ctx.fillRect(214, -254, 306, 874);
  // Разметка проездов.
  ctx.fillStyle = "rgba(232, 185, 32, 0.7)";
  for (let y = -220; y < 580; y += 40) ctx.fillRect(302, y, 4, 22);
  stain(ctx, 330, 160, 24, 10, 0.2, "rgba(30,24,16,0.4)");
  stain(ctx, 400, 460, 20, 9, 0.5);
  // Стеллажи вдоль восточной стены.
  ctx.save();
  ctx.translate(-20, 0);
  for (let i = 0; i < 3; i++) {
    const sy = -216 + i * 176;
    if (!vis(v, 480, sy, 44, 150)) continue;
    const art = furn(ctx, "shelf", 458, sy - 4, 48);
    if (!art) box(ctx, 462, sy, 38, 150, 10, "#6d7a86", "#4a5560");
    for (let j = 0; j < (art ? 0 : 6); j++) {
      const by = sy + 6 + j * 24;
      const col = ["#8a6234", "#6a8a48", "#c4483c", "#4a7ab0", "#e2b84a", "#8a6234"][(i + j) % 6]!;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.roundRect(467, by, 12, 16, 2);
      ctx.roundRect(483, by + 2, 12, 14, 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.3)";
      ctx.fillRect(468, by + 2, 10, 2);
    }
  }
  ctx.restore();
  // Ящики и штабель у входа.
  if (vis(v, 232, -226, 130, 110) && !furn(ctx, "crates", 236, -232, 108)) {
    box(ctx, 238, -222, 56, 44, 18, "#a47a44", "#7a5a30");
    ctx.strokeStyle = "rgba(40,28,14,0.7)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(238, -222);
    ctx.lineTo(294, -178);
    ctx.moveTo(294, -222);
    ctx.lineTo(238, -178);
    ctx.stroke();
    box(ctx, 304, -214, 44, 36, 14, "#9a7040", "#6e5028");
    box(ctx, 250, -176, 40, 30, 12, "#b08650", "#82602f");
  }
  // Бочки.
  if (vis(v, 380, -230, 80, 80) && !furn(ctx, "barrels", 378, -226, 74)) {
    for (const [bx, by, col] of [
      [400, -200, "#3a6ea8"],
      [430, -190, "#c4483c"],
      [414, -164, "#c9a24a"],
    ] as const) {
      ctx.fillStyle = OUT;
      ctx.beginPath();
      ctx.ellipse(bx, by + 8, 13, 7, 0, 0, Math.PI * 2);
      ctx.rect(bx - 13, by - 2, 26, 10);
      ctx.ellipse(bx, by - 2, 13, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = col;
      ctx.fillRect(bx - 11.6, by - 2, 23.2, 10);
      ctx.beginPath();
      ctx.ellipse(bx, by + 8, 11.6, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.fillRect(bx - 9, by - 2, 4, 10);
      ctx.fillStyle = "rgba(0,0,0,0.25)";
      ctx.beginPath();
      ctx.ellipse(bx, by - 2, 11.6, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,0.3)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(bx - 11.6, by + 3);
      ctx.lineTo(bx + 11.6, by + 3);
      ctx.stroke();
    }
  }
  // Поддон с мешками.
  if (vis(v, 240, 270, 120, 80) && !furn(ctx, "pallet", 238, 262, 104)) {
    box(ctx, 244, 280, 92, 54, 8, "#8a6a40", "#654c2c");
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? "#d9cfa8" : "#cdc29a";
      ctx.beginPath();
      ctx.ellipse(262 + (i % 3) * 28, 296 + Math.floor(i / 3) * 24, 13, 9, 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(70,56,30,0.6)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
  // Ящики с патронами.
  if (vis(v, 360, 390, 120, 70) && !furn(ctx, "ammo", 366, 398, 100)) {
    for (const [ax, ay] of [
      [372, 400],
      [420, 408],
    ] as const) {
      box(ctx, ax, ay, 40, 26, 12, "#5e6e46", "#445232");
      ctx.fillStyle = "#e2d9b0";
      ctx.fillRect(ax + 6, ay + 8, 28, 3);
      ctx.fillRect(ax + 6, ay + 14, 18, 2.4);
    }
  }
  // Генератор с мигающей лампой и трубами.
  if (vis(v, 380, 490, 120, 100) && furn(ctx, "generator", 378, 494, 108)) {
    // нарисованный генератор: поверх только мигающая лампа
    const on = Math.sin(t * 5) > 0;
    ctx.fillStyle = on ? "rgba(255,122,46,0.95)" : "rgba(106,58,26,0.9)";
    // Лампа — на красной кнопке нарисованного генератора (доли ширины/высоты картинки).
    ctx.beginPath();
    ctx.arc(378 + 108 * 0.323, 494 + 108 * (198 / 266) * 0.65, 2.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (vis(v, 380, 490, 120, 100)) {
    box(ctx, 386, 500, 80, 56, 20, "#5a6a76", "#3c4852");
    ctx.fillStyle = "#e8b920";
    ctx.fillRect(392, 548, 68, 5);
    ctx.fillStyle = "#26231c";
    for (let i = 0; i < 6; i++) ctx.fillRect(396 + i * 11, 548, 5, 5);
    ctx.strokeStyle = "#8d979f";
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(466, 514);
    ctx.lineTo(486, 514);
    ctx.lineTo(486, 560);
    ctx.stroke();
    const on = Math.sin(t * 5) > 0;
    ctx.fillStyle = on ? "#ff7a2e" : "#6a3a1a";
    ctx.beginPath();
    ctx.arc(402, 512, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#58e07a";
    ctx.beginPath();
    ctx.arc(418, 512, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0b1410";
    ctx.fillRect(432, 506, 26, 14);
    ctx.fillStyle = "#58e07a";
    ctx.fillRect(434, 514, 5 + ((t * 3) % 1) * 18, 4);
  }
}

function dorm(ctx: Ctx, t: number, v?: View) {
  ctx.fillStyle = floorWood(ctx);
  ctx.fillRect(-504, 222, 312, 392);
  // Ковёр.
  ctx.fillStyle = "rgba(60, 96, 120, 0.7)";
  ctx.beginPath();
  ctx.roundRect(-410, 380, 150, 100, 8);
  ctx.fill();
  ctx.strokeStyle = "rgba(230, 205, 140, 0.8)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-402, 388, 134, 84, 5);
  ctx.stroke();
  ctx.strokeStyle = "rgba(230, 205, 140, 0.5)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-335, 392);
  ctx.lineTo(-335, 468);
  ctx.moveTo(-406, 430);
  ctx.lineTo(-264, 430);
  ctx.stroke();
  stain(ctx, -300, 300, 24, 10, 0.2);
  stain(ctx, -440, 560, 18, 8, -0.3);
  // Двухъярусные койки вдоль западной стены.
  ctx.save();
  ctx.translate(18, 0);
  for (let i = 0; i < 3; i++) {
    const by = 242 + i * 112;
    if (!vis(v, -494, by, 110, 100)) continue;
    if (!furn(ctx, "bunk", -488, by - 8, 100)) {
      box(ctx, -490, by, 64, 96, 16, "#6d7a86", "#4a5560");
      const blankets = ["#a8484a", "#4a7ab0", "#5a8a6a"];
      ctx.fillStyle = blankets[i]!;
      ctx.beginPath();
      ctx.roundRect(-484, by + 24, 52, 66, 4);
      ctx.fill();
      ctx.fillStyle = "#f2efe4";
      ctx.beginPath();
      ctx.roundRect(-482, by + 4, 28, 18, 5);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.fillRect(-482, by + 26, 48, 3);
      // Лесенка.
      ctx.strokeStyle = "#aab4ba";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-422, by + 20);
      ctx.lineTo(-422, by + 82);
      ctx.moveTo(-430, by + 20);
      ctx.lineTo(-430, by + 82);
      for (let k = 0; k < 4; k++) {
        ctx.moveTo(-430, by + 28 + k * 16);
        ctx.lineTo(-422, by + 28 + k * 16);
      }
      ctx.stroke();
    }
    scratches(ctx, -484, by + 100, i * 3);
  }
  ctx.restore();
  // Шкаф и сундук.
  if (vis(v, -330, 230, 130, 60) && !furn(ctx, "lockers", -336, 222, 126)) {
    box(ctx, -330, 238, 64, 40, 20, "#7d5a34", "#58401f");
    ctx.fillStyle = "#c9a24a";
    ctx.fillRect(-300, 246, 3, 22);
    ctx.fillRect(-296, 246, 3, 22);
    box(ctx, -252, 244, 46, 28, 10, "#8a6a40", "#654c2c");
    ctx.fillStyle = "#c9a24a";
    ctx.fillRect(-232, 250, 6, 6);
  }
  // Брошенная одежда.
  ctx.fillStyle = "#6a8a48";
  ctx.beginPath();
  ctx.ellipse(-350, 540, 12, 6, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#c4483c";
  ctx.beginPath();
  ctx.ellipse(-330, 552, 9, 5, -0.4, 0, Math.PI * 2);
  ctx.fill();
  void t;
}

// ───────── Дверь и друг ─────────

function drawDoor(ctx: Ctx, b: number, fix: number, t: number, v?: View) {
  const y = b - 20; // центр южной стены
  if (!vis(v, -140, y - 70, 280, 140)) return;
  // Дверь в 3/4 рисуется поверх героя (drawDoorFront): за ней прячутся те, кто стоит у двери внутри.
  if (door34Ready()) return;
  const shut = Math.min(1, fix / 1.8);
  // Бетонные косяки по краям проёма.
  const art = !!doorImgs.leaf && !!doorImgs["leaf-broken"] && !!doorImgs.jamb;
  if (art) for (const sx of [-1, 1]) doorArt(ctx, "jamb", sx * 66, y + 3, 17);
  else for (const sx of [-1, 1]) {
    ctx.fillStyle = OUT;
    ctx.fillRect(sx < 0 ? -76 : 56, y - 18, 20, 42);
    ctx.fillStyle = "#6d757d";
    ctx.fillRect(sx < 0 ? -74 : 58, y - 16, 16, 38);
    ctx.fillStyle = "#e8b920";
    for (let i = 0; i < 3; i++) ctx.fillRect(sx < 0 ? -74 : 58, y - 14 + i * 12, 16, 5);
  }
  // Завал снаружи: доски и обломки, пока дверь сломана.
  if (shut < 1 && doorImgs.rubble && doorImgs.rubble2) {
    ctx.globalAlpha = 1 - shut;
    doorArt(ctx, "rubble2", 26, y + 46, 76);
    doorArt(ctx, "rubble", -20, y + 40, 84);
    ctx.globalAlpha = 1;
  } else if (shut < 1) {
    ctx.globalAlpha = 1 - shut;
    ctx.strokeStyle = OUT;
    ctx.lineCap = "round";
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(-62, y + 26);
    ctx.lineTo(-8, y + 54);
    ctx.moveTo(52, y + 22);
    ctx.lineTo(6, y + 58);
    ctx.stroke();
    ctx.strokeStyle = "#8a6234";
    ctx.lineWidth = 6.4;
    ctx.beginPath();
    ctx.moveTo(-62, y + 26);
    ctx.lineTo(-8, y + 54);
    ctx.moveTo(52, y + 22);
    ctx.lineTo(6, y + 58);
    ctx.stroke();
    ctx.fillStyle = "#6d757d";
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.ellipse(
        -50 + i * 20 + hash(i) * 8,
        y + 36 + hash(i + 4) * 14,
        5 + hash(i + 8) * 4,
        3 + hash(i + 2) * 3,
        hash(i) * 3,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // Створки: сломаны и перекошены, пока друг не починит.
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.translate(side * 56, y);
    ctx.rotate(
      side * (0.75 * (1 - shut)) * -1 +
        (shut < 1 ? side * 0.06 * Math.sin(t * 7) * (fix > 0 ? 1 : 0) : 0),
    );
    if (art) {
      // Петля у края проёма; правая створка — зеркальная.
      if (side > 0) ctx.scale(-1, 1);
      const fixedK = Math.max(0, Math.min(1, (shut - 0.6) / 0.4));
      if (fixedK < 1) doorArt(ctx, "leaf-broken", 26, 0, 56);
      if (fixedK > 0) {
        ctx.globalAlpha = fixedK;
        doorArt(ctx, "leaf", 26, 0, 56);
        ctx.globalAlpha = 1;
      }
      ctx.restore();
      continue;
    }
    const x0 = side < 0 ? 0 : -52;
    ctx.fillStyle = OUT;
    ctx.beginPath();
    ctx.roundRect(x0 - 1.5, -9, 55, 18, 3);
    ctx.fill();
    const g = ctx.createLinearGradient(0, -7, 0, 7);
    g.addColorStop(0, shut > 0.85 ? "#8a98a4" : "#6a7680");
    g.addColorStop(1, shut > 0.85 ? "#56626c" : "#3e4850");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(x0, -7.5, 52, 15, 2);
    ctx.fill();
    ctx.fillStyle = "#e8b920";
    ctx.fillRect(x0 + 4, -1.4, 44, 2.8);
    ctx.fillStyle = "#2b333a";
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(x0 + 8 + i * 12, -4.6, 1.2, 0, Math.PI * 2);
      ctx.arc(x0 + 8 + i * 12, 4.6, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  // Сварка: искры, пока друг чинит дверь.
  if (fix > 0 && shut < 1) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const wx = -30;
    const wy = y + 2;
    const fl = 0.6 + Math.random() * 0.4;
    ctx.fillStyle = `rgba(150, 190, 255, ${(0.35 * fl).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(wx, wy, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(240, 248, 255, ${fl.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(wx, wy, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 214, 120, 0.9)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = 0; i < 9; i++) {
      const a = hash(Math.floor(t * 30) + i) * Math.PI * 2;
      const d = 6 + hash(Math.floor(t * 30) + i + 20) * 18;
      ctx.moveTo(wx, wy);
      ctx.lineTo(wx + Math.cos(a) * d, wy + Math.sin(a) * d * 0.8);
    }
    ctx.stroke();
    ctx.restore();
  }
  // Табло над дверью: красная мигающая лампа или зелёная, когда чинено.
  const blink = shut >= 1 ? true : Math.sin(t * 7) > 0;
  ctx.fillStyle = OUT;
  ctx.beginPath();
  ctx.roundRect(-30, y - 40, 60, 18, 4);
  ctx.fill();
  ctx.fillStyle = shut >= 1 ? "#1c4a2a" : "#4a1c1a";
  ctx.beginPath();
  ctx.roundRect(-28, y - 38, 56, 14, 3);
  ctx.fill();
  ctx.fillStyle = shut >= 1 ? "#58e07a" : blink ? "#ff5a4a" : "#7a2a24";
  ctx.beginPath();
  ctx.arc(-18, y - 31, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = shut >= 1 ? "rgba(88,224,122,0.95)" : "rgba(255,120,100,0.9)";
  ctx.fillRect(-9, y - 33, 30, 3.4);
  ctx.fillRect(-9, y - 28, 20, 2);
  if (shut < 1 && blink) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const rg = ctx.createRadialGradient(0, y - 31, 2, 0, y - 31, 110);
    rg.addColorStop(0, "rgba(255, 70, 50, 0.3)");
    rg.addColorStop(1, "rgba(255, 70, 50, 0)");
    ctx.fillStyle = rg;
    ctx.fillRect(-110, y - 141, 220, 220);
    ctx.restore();
  }
}

function door34Ready(): boolean {
  return !!doorImgs.door34 && !!doorImgs["door34-broken"] && !!doorImgs.rubble34;
}

/** Низ передней стороны южной стены и ширина проёма (как в стенах 3/4). */
const DOOR_BASE = 616;
const DOOR_W = 124;

/**
 * Дверь бункера в 3/4: вписана в проём южной стены, сломанная плавно сменяется целой по ходу ремонта.
 * Рисуется после героя и зомби. Сверху завал (пока дверь сломана), сварка и табло.
 */
export function drawDoorFront(ctx: Ctx, fix: number, t: number): void {
  if (!door34Ready()) return;
  const shut = Math.min(1, fix / 1.8);
  const whole = Math.max(0, Math.min(1, (shut - 0.6) / 0.4));
  const im = doorImgs.door34!;
  const h = (im.height / im.width) * DOOR_W;
  const top = DOOR_BASE - h;
  ctx.save();
  if (whole < 1) ctx.drawImage(doorImgs["door34-broken"]!, -DOOR_W / 2, top, DOOR_W, h);
  if (whole > 0) {
    ctx.globalAlpha = whole;
    ctx.drawImage(im, -DOOR_W / 2, top, DOOR_W, h);
    ctx.globalAlpha = 1;
  }
  // Завал перед дверью, пока она сломана.
  // Завал разбирают в начале ремонта, дальше видна сломанная дверь.
  const clear = Math.max(0, 1 - shut / 0.35);
  if (clear > 0) {
    const r = doorImgs.rubble34!;
    const rw = DOOR_W * 1.08;
    const rh = (r.height / r.width) * rw;
    ctx.globalAlpha = clear;
    ctx.drawImage(r, -rw / 2, DOOR_BASE + 8 - rh, rw, rh);
    ctx.globalAlpha = 1;
  }
  // Сварка: искры по шву посередине двери.
  if (fix > 0 && shut < 1) {
    ctx.globalCompositeOperation = "lighter";
    const wx = -4;
    const wy = top + h * 0.45;
    const fl = 0.6 + Math.random() * 0.4;
    ctx.fillStyle = `rgba(150, 190, 255, ${(0.35 * fl).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(wx, wy, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(240, 248, 255, ${fl.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(wx, wy, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 214, 120, 0.9)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = 0; i < 9; i++) {
      const a = hash(Math.floor(t * 30) + i) * Math.PI * 2;
      const d = 6 + hash(Math.floor(t * 30) + i + 20) * 18;
      ctx.moveTo(wx, wy);
      ctx.lineTo(wx + Math.cos(a) * d, wy + Math.sin(a) * d * 0.8);
    }
    ctx.stroke();
    ctx.globalCompositeOperation = "source-over";
  }
  // Табло над дверью: красная мигающая лампа или зелёная, когда починено.
  const ty = top - 2;
  const blink = shut >= 1 ? true : Math.sin(t * 7) > 0;
  ctx.fillStyle = OUT;
  ctx.beginPath();
  ctx.roundRect(-30, ty - 18, 60, 18, 4);
  ctx.fill();
  ctx.fillStyle = shut >= 1 ? "#1c4a2a" : "#4a1c1a";
  ctx.beginPath();
  ctx.roundRect(-28, ty - 16, 56, 14, 3);
  ctx.fill();
  ctx.fillStyle = shut >= 1 ? "#58e07a" : blink ? "#ff5a4a" : "#7a2a24";
  ctx.beginPath();
  ctx.arc(-18, ty - 9, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = shut >= 1 ? "rgba(88,224,122,0.95)" : "rgba(255,120,100,0.9)";
  ctx.fillRect(-9, ty - 11, 30, 3.4);
  ctx.fillRect(-9, ty - 6, 20, 2);
  if (shut < 1 && blink) {
    ctx.globalCompositeOperation = "lighter";
    const rg = ctx.createRadialGradient(0, ty - 9, 2, 0, ty - 9, 110);
    rg.addColorStop(0, "rgba(255, 70, 50, 0.3)");
    rg.addColorStop(1, "rgba(255, 70, 50, 0)");
    ctx.fillStyle = rg;
    ctx.fillRect(-110, ty - 119, 220, 220);
  }
  ctx.restore();
}

/** Когда механик начала ждать героя (для «задремала»). */
let waitSince = -1;

function drawFriend(ctx: Ctx, fix: number, wait: boolean, b: number, t: number, v?: View, danger = 1e9) {
  const work = fix > 0;
  const walk = Math.min(1, fix / 0.5);
  const x = -120 + 70 * walk;
  const y = b - 130 + (door34Ready() ? 18 : 56) * walk;
  if (!vis(v, x - 40, y - 60, 90, 100)) return;
  if (girlReady()) {
    // Девушка-механик: зовёт героя, бежит к двери, варит, радуется; в бою пугается и прячется.
    const feet = y + 17;
    if (work && fix >= 1.5) drawGirl(ctx, "cheer", Math.floor((fix - 1.5) * 12), x, feet, false, Math.floor((fix - 1.5) * 12) === 1 ? 5 : 0);
    else if (work && walk < 1) drawGirl(ctx, "walk", Math.floor(t * 8), x, feet);
    else if (work) drawGirl(ctx, "weld", Math.floor(t * 8), x, feet);
    else if (danger < 80) drawGirl(ctx, "hide", 2 + (Math.floor(t * 8) % 2), x, feet);
    else if (danger < 170) drawGirl(ctx, "scared", 2 + (Math.floor(t * 3) % 2), x, feet);
    else if (wait) {
      // Ждёт героя: сначала машет, потом садится и задрёмывает.
      if (waitSince < 0) waitSince = t;
      const w = t - waitSince;
      if (w < 7) drawGirl(ctx, "wave", Math.floor(t * 6), x, feet);
      else if (w < 8.2) drawGirl(ctx, "sit", w < 7.6 ? 0 : 1, x, feet);
      else drawGirl(ctx, "sleep", 0, x, feet);
    } else if (t % 9 < 2.2) drawGirl(ctx, "fidget", Math.floor(t * 4), x, feet);
    else drawGirl(ctx, "idle", Math.floor(t * 4), x, feet);
    if (!wait || work) waitSince = -1;
    return;
  }
  const bob = work
    ? Math.sin(t * 16) * 0.8
    : wait
      ? Math.sin(t * 2.4) * 1.1
      : Math.sin(t * 1.6) * 0.6;
  const face = work ? 1 : 0.4;
  ctx.save();
  ctx.translate(x, y);
  // Тень.
  ctx.fillStyle = "rgba(14, 12, 8, 0.32)";
  ctx.beginPath();
  ctx.ellipse(0, 17, 13, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(0, bob);
  // Ноги.
  ctx.fillStyle = OUT;
  ctx.fillRect(-7.5, 8, 6.6, 12);
  ctx.fillRect(0.9, 8, 6.6, 12);
  ctx.fillStyle = "#2a3a58";
  ctx.fillRect(-6.5, 8, 4.8, 10);
  ctx.fillRect(1.9, 8, 4.8, 10);
  ctx.fillStyle = "#3a2a22";
  ctx.fillRect(-7.5, 17, 6.6, 3.4);
  ctx.fillRect(0.9, 17, 6.6, 3.4);
  // Комбинезон.
  ctx.fillStyle = OUT;
  ctx.beginPath();
  ctx.roundRect(-10, -9, 20, 20, 5);
  ctx.fill();
  ctx.fillStyle = "#3a6ea8";
  ctx.beginPath();
  ctx.roundRect(-8.6, -7.6, 17.2, 17.2, 4);
  ctx.fill();
  ctx.fillStyle = "#e8b920";
  ctx.fillRect(-8.6, 3, 17.2, 3.2);
  ctx.fillStyle = "#2a4a78";
  ctx.fillRect(-5, -7.6, 3, 9);
  ctx.fillRect(2, -7.6, 3, 9);
  // Инструментальный пояс.
  ctx.fillStyle = "#6a4a2c";
  ctx.fillRect(-9, 5.4, 18, 3);
  ctx.fillStyle = "#c4ccd2";
  ctx.fillRect(6, 6, 3, 8);
  // Голова и каска.
  ctx.fillStyle = OUT;
  ctx.beginPath();
  ctx.arc(0, -16, 8.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e2c2a4";
  ctx.beginPath();
  ctx.arc(0, -16, 7, 0, Math.PI * 2);
  ctx.fill();
  if (work) {
    // Сварочная маска.
    ctx.fillStyle = "#2b333a";
    ctx.beginPath();
    ctx.roundRect(-7.4, -21, 14.8, 11, 3);
    ctx.fill();
    ctx.fillStyle = "#1a3a52";
    ctx.fillRect(-5.4, -18, 10.8, 4);
  } else {
    ctx.fillStyle = "#2a2a2e";
    ctx.fillRect(-4, -17, 2, 2.4);
    ctx.fillRect(2, -17, 2, 2.4);
    ctx.fillStyle = "#6a3a2a";
    ctx.fillRect(-3.4, -12, 6.8, 1.6);
  }
  ctx.fillStyle = OUT;
  ctx.beginPath();
  ctx.arc(0, -19.6, 8.4, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e8b920";
  ctx.beginPath();
  ctx.arc(0, -19.6, 7, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-8.6, -20, 17.2, 2.6);
  ctx.fillStyle = "rgba(255,255,255,0.45)";
  ctx.fillRect(-4, -25, 5, 2);
  // Руки.
  ctx.strokeStyle = OUT;
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  if (work) {
    ctx.moveTo(8, -4);
    ctx.lineTo(24, -3 + Math.sin(t * 22) * 0.8);
    ctx.moveTo(-8, -4);
    ctx.lineTo(10, 1);
  } else {
    ctx.moveTo(8, -3);
    ctx.lineTo(12, 8);
    ctx.moveTo(-8, -3);
    ctx.lineTo(-12, 8);
  }
  ctx.stroke();
  ctx.strokeStyle = "#3a6ea8";
  ctx.lineWidth = 3;
  ctx.beginPath();
  if (work) {
    ctx.moveTo(8, -4);
    ctx.lineTo(24, -3 + Math.sin(t * 22) * 0.8);
    ctx.moveTo(-8, -4);
    ctx.lineTo(10, 1);
  } else {
    ctx.moveTo(8, -3);
    ctx.lineTo(12, 8);
    ctx.moveTo(-8, -3);
    ctx.lineTo(-12, 8);
  }
  ctx.stroke();
  if (work) {
    // Сварочный аппарат: ручка и ярко-синий факел.
    ctx.fillStyle = "#2b333a";
    ctx.fillRect(22, -6, 10, 6);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = `rgba(150, 200, 255, ${(0.7 * face).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(34, -3, 3.4 + Math.random() * 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else {
    // Гаечный ключ в руке.
    ctx.fillStyle = "#c4ccd2";
    ctx.fillRect(10, 6, 3, 14);
    ctx.fillStyle = "#8d979f";
    ctx.beginPath();
    ctx.arc(11.5, 6, 3.2, 0, Math.PI * 2);
    ctx.fill();
    if (wait) {
      // Машет герою: восклицание над головой.
      const p = (Math.sin(t * 5) + 1) / 2;
      ctx.fillStyle = `rgba(255, 220, 90, ${(0.6 + p * 0.4).toFixed(3)})`;
      ctx.fillRect(-1.6, -44, 3.4, 9);
      ctx.beginPath();
      ctx.arc(0, -31, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** Койка с раненым: используется у входа снаружи и в лазарете. */
export function cot(ctx: Ctx, x: number, y: number, t: number, flip = false) {
  const s = flip ? -1 : 1;
  ctx.save();
  ctx.translate(x, y);
  // Тень.
  ctx.fillStyle = "rgba(14, 12, 8, 0.3)";
  ctx.beginPath();
  ctx.ellipse(0, 9, 25, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  if (doorImgs.cot34) {
    // Раскладушка в 3/4: не отражаем (у картинки есть перёд), подушка всегда слева.
    const w = 58;
    const im = doorImgs.cot34;
    const h = (im.height / im.width) * w;
    ctx.drawImage(im, -w / 2, 10 - h, w, h);
    ctx.restore();
    return;
  }
  if (doorImgs.cot) {
    // Раскладушка с раненым; одеяло чуть «дышит».
    ctx.scale(s, 1 + Math.sin(t * 2 + x) * 0.012);
    doorArt(ctx, "cot", 0, 1, 54);
    ctx.restore();
    return;
  }
  // Рама и матрас.
  ctx.fillStyle = OUT;
  ctx.beginPath();
  ctx.roundRect(-25, -9, 50, 20, 5);
  ctx.fill();
  ctx.fillStyle = "#aeb6ba";
  ctx.fillRect(-23, 5, 46, 5);
  ctx.fillStyle = "#eceff0";
  ctx.beginPath();
  ctx.roundRect(-23.4, -7.6, 46.8, 14, 4);
  ctx.fill();
  // Подушка и раненый под одеялом.
  ctx.fillStyle = "#f6f7f2";
  ctx.beginPath();
  ctx.roundRect(s * -21 - 4, -5.6, 11, 10, 3.4);
  ctx.fill();
  ctx.fillStyle = "#e2c2a4";
  ctx.beginPath();
  ctx.arc(s * -16, -0.6, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#d8d2c4";
  ctx.fillRect(s * -19.6, -3.6, 7, 2.4);
  ctx.fillStyle = "#4a7a98";
  ctx.beginPath();
  ctx.roundRect(s * -8 - (s < 0 ? 28 : 0), -6.6, 28, 12, 3);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.25)";
  ctx.fillRect(s * -8 - (s < 0 ? 28 : 0), -6, 28, 2.4);
  // Красный крест на одеяле и «дышит».
  ctx.fillStyle = "#c4483c";
  const br = 1 + Math.sin(t * 2 + x) * 0.04;
  ctx.fillRect(s * 3 - 1.4, -4.4 * br, 2.8, 8);
  ctx.fillRect(s * 3 - 4, -1.6, 8, 2.8);
  ctx.restore();
}

// ───────── Главная функция ─────────

/**
 * Интерьер бункера. box — размеры из world.ts, fix — прогресс ремонта двери,
 * wait — ждём героя у двери, view — видимый кусок мира (чтобы не рисовать лишнее).
 */
export function drawBunkerInside(
  ctx: Ctx,
  box: { l: number; r: number; t: number; b: number },
  fix: number,
  wait: boolean,
  t = 0,
  view?: View,
  loot?: { ration: boolean; crate: boolean; gunL?: boolean; gunR?: boolean },
  /** Расстояние от механика до ближайшего зомби. */
  danger = 1e9,
  /** Глубины бункера (6-й уровень): следы неудачной эвакуации и лаборатория. */
  lab = false,
) {
  const { l, r, t: top, b } = box;
  // Готовые куски закрывают весь экран сами (в них же тёмная подложка) — заливка нужна только без них.
  const baked = roomsTiled(ctx, t, view, () => {
    // Тёмная подложка далеко за стенами: ничего снаружи не просвечивает.
    ctx.fillStyle = "#0e0c0a";
    ctx.fillRect(l - 4000, top - 4000, r - l + 8000, b - top + 8000);
  });

  // Светлые пятна от ламп на полу (в готовых кусках они уже есть).
  if (!baked) lightPools(ctx, t, view);
  LAMPS.forEach(([lx, ly], i) => {
    if (vis(view, lx - 10, ly - 10, 20, 20)) lamp(ctx, lx, ly, t, i);
  });

  if (lab) labProps(ctx, t, view);
  drawDoor(ctx, b, fix, t, view);
  // Ящик с инструментами механика у двери (за ней, чтобы она стояла впереди).
  if (vis(view, -200, b - 160, 80, 70)) drawItem(ctx, "toolbox", -172, b - 122, 40);
  drawFriend(ctx, fix, wait, b, t, view, danger);
  if (loot?.ration) rationCan(ctx, -360, -8);
  if (loot?.crate) ammoCrate(ctx, 292, 4);
  if (loot?.gunL) floorGun(ctx, -460, -500);
  if (loot?.gunR) floorGun(ctx, 460, -500);
}

/**
 * Следы эвакуации и лаборатории (6-й уровень): капсулы, носилки, чемоданы у шлюза, терминал, перевёрнутый стол.
 * [картинка, x, y (низ), ширина, зеркально]. Капсула «01» — разбитая, пустая.
 */
const LAB_PROPS: [number, number, number, number, boolean][] = [
  [0, 300, -180, 46, false],
  [1, 350, -180, 46, false],
  [1, 400, -180, 46, false],
  [6, 455, -150, 40, false],
  [4, 300, 330, 64, false],
  [5, 420, 300, 62, true],
  [2, 40, 520, 64, false],
  [3, -90, 545, 56, false],
  [3, 110, 560, 50, true],
  [2, -400, 330, 60, true],
];

function labProps(ctx: Ctx, t: number, view?: View) {
  for (const [k, x, y, w, flip] of LAB_PROPS) {
    if (!vis(view, x - w, y - w * 2.2, w * 2, w * 2.4)) continue;
    // Тень под предметом.
    ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
    ctx.beginPath();
    ctx.ellipse(x, y - 2, w * 0.45, w * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
    drawCell(ctx, "lab", LAB[k]!, x, y, w, flip);
  }
  // Табличка «01» над разбитой капсулой и мигающий свет терминала.
  const [cx, cy] = [LAB_PROPS[0]![1], LAB_PROPS[0]![2]];
  if (vis(view, cx - 30, cy - 120, 60, 40)) {
    ctx.save();
    ctx.font = "700 11px Roboto, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(255, 210, 90, 0.9)";
    ctx.fillText("01", cx, cy - 98);
    ctx.restore();
  }
  const [tx, ty] = [LAB_PROPS[4]![1], LAB_PROPS[4]![2]];
  if (vis(view, tx - 60, ty - 90, 120, 100)) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const a = 0.18 + 0.12 * Math.sin(t * 5);
    const g = ctx.createRadialGradient(tx, ty - 50, 4, tx, ty - 50, 60);
    g.addColorStop(0, `rgba(90, 255, 140, ${a.toFixed(3)})`);
    g.addColorStop(1, "rgba(90, 255, 140, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(tx - 60, ty - 110, 120, 120);
    ctx.restore();
  }
}

/** Лампы на потолке: x, y и радиус светлого пятна на полу. */
const LAMPS: [number, number, number][] = [
  [0, -110, 200],
  [0, 250, 210],
  [0, 480, 190],
  [-345, -20, 190],
  [-150, -440, 230],
  [60, -440, 200],
  [350, 120, 230],
  [350, -430, 220],
  [350, 440, 190],
  [-345, 420, 190],
];

function lightPools(ctx: Ctx, t: number, view?: View) {
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  LAMPS.forEach(([lx, ly, lr], i) => {
    if (vis(view, lx - lr, ly - lr, lr * 2, lr * 2)) lightPool(ctx, lx, ly, lr, t, i);
  });
  ctx.restore();
}

/** Названия комнат — тихо, как краска на полу. */
function roomLabels(ctx: Ctx, view?: View) {
  ctx.save();
  ctx.font = "700 13px Roboto, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(255, 244, 220, 0.5)";
  for (const [txt, x, y] of [
    ["ЕДА", -345, -200],
    ["ЛАЗАРЕТ", -150, -380],
    ["СВЯЗЬ", 350, -290],
    ["СКЛАД", 360, -150],
    ["СПАЛЬНЯ", -345, 575],
  ] as const) {
    if (vis(view, x - 60, y - 14, 120, 28)) ctx.fillText(txt, x, y);
  }
  ctx.restore();
}

function rooms(ctx: Ctx, t: number, view?: View) {
  infirmary(ctx, t, view);
  kitchen(ctx, t, view);
  command(ctx, t, view);
  hall(ctx, t, view);
  storage(ctx, t, view);
  dorm(ctx, t, view);
}

// Комнаты бункера рисуются кодом — сотни фигур. Каждый кадр это дорого (телефон еле тянул),
// поэтому рисуем их один раз кусками 256×256 и дальше только накладываем готовые картинки.
const ROOM_TILE = 256;
/** Весь бункер — это 6×6 кусков; запас больше, чтобы нужные куски никогда не вытесняли друг друга. */
const ROOM_CAP = 72;
/** Куски, в которых вообще есть бункер (стены от −520 до 520 и от −640 до 620). Дальше — просто темнота. */
const ROOM_X0 = -3;
const ROOM_X1 = 2;
const ROOM_Y0 = -3;
const ROOM_Y1 = 2;
type RoomTile = { cv: HTMLCanvasElement; ver: string };
const roomTiles = new Map<string, RoomTile>();
/** Чёткость кусков: выбираем один раз. Экран на ходу меняет чёткость и зум (взрывы) — куски от этого не перестраиваем. */
let roomQ = 0;
/** В этом кадре стены уже нарисованы в готовых кусках — второй раз их рисовать не нужно. */
let wallsBaked = false;
export function bunkerWallsBaked(): boolean {
  return wallsBaked;
}

/** Рисует комнаты, лужи света от ламп и стены. true — всё взято из готовых кусков. */
function roomsTiled(ctx: Ctx, t: number, view: View | undefined, under: () => void): boolean {
  wallsBaked = false;
  if (!view || typeof document === "undefined") {
    under();
    rooms(ctx, t, view);
    roomLabels(ctx, view);
    return false;
  }
  const walls = bunkerWallArt();
  const m = ctx.getTransform();
  const px = Math.hypot(m.a, m.b);
  // Перестраиваем, только если масштаб изменился всерьёз (повернули телефон, растянули окно).
  if (!roomQ || px > roomQ * 1.5 || px < roomQ * 0.5) roomQ = Math.min(2.5, Math.max(1, Math.round(px * 4) / 4));
  const q = roomQ;
  const T = ROOM_TILE;
  const tx0 = Math.floor(view.x0 / T);
  const tx1 = Math.floor(view.x1 / T);
  const ty0 = Math.floor(view.y0 / T);
  const ty1 = Math.floor(view.y1 / T);
  const ver = `${q},${artVer},${walls}`;
  const inside = (tx: number, ty: number) => tx >= ROOM_X0 && tx <= ROOM_X1 && ty >= ROOM_Y0 && ty <= ROOM_Y1;
  const bake = (tx: number, ty: number) => {
    const tile = { cv: bakeRooms(tx, ty, q, walls), ver };
    roomTiles.set(`${tx},${ty}`, tile);
    return tile;
  };
  const sq = ctx.imageSmoothingQuality;
  ctx.imageSmoothingQuality = "low";
  const t0 = performance.now();
  let fresh = 0;
  for (let ty = ty0; ty <= ty1; ty++)
    for (let tx = tx0; tx <= tx1; tx++) {
      if (!inside(tx, ty)) {
        ctx.fillStyle = "#0e0c0a";
        ctx.fillRect(tx * T, ty * T, T + 0.6, T + 0.6);
        continue;
      }
      let tile = roomTiles.get(`${tx},${ty}`);
      // Куска нет — готовим сразу (один раз на весь бункер). Устарел (догрузилась картинка) —
      // пока показываем старый и обновляем понемногу.
      if (!tile) {
        tile = bake(tx, ty);
        fresh++;
      } else if (tile.ver !== ver && performance.now() - t0 < 4) {
        tile = bake(tx, ty);
        fresh++;
      }
      // Чуть внахлёст — без волосяных щелей между кусками.
      ctx.drawImage(tile.cv, tx * T, ty * T, T + 0.6, T + 0.6);
    }
  ctx.imageSmoothingQuality = sq;
  // Остальные куски бункера — по одному за кадр, чтобы при ходьбе не ждать. Готовы все — больше ничего не рисуем.
  if (fresh === 0) {
    outer: for (let ty = ROOM_Y0; ty <= ROOM_Y1; ty++)
      for (let tx = ROOM_X0; tx <= ROOM_X1; tx++) {
        if (roomTiles.get(`${tx},${ty}`)?.ver === ver) continue;
        bake(tx, ty);
        break outer;
      }
  }
  trimRooms();
  wallsBaked = walls > 0;
  return true;
}

/** Вышли из бункера: куски больше не нужны, освобождаем память телефона. */
export function dropBunkerRooms(): void {
  if (roomTiles.size) roomTiles.clear();
}

function trimRooms() {
  while (roomTiles.size > ROOM_CAP) {
    const first = roomTiles.keys().next().value;
    if (first === undefined) break;
    roomTiles.delete(first);
  }
}

function bakeRooms(tx: number, ty: number, q: number, walls: number): HTMLCanvasElement {
  const T = ROOM_TILE;
  const cv = document.createElement("canvas");
  cv.width = Math.ceil(T * q);
  cv.height = Math.ceil(T * q);
  const g = cv.getContext("2d", { alpha: false });
  if (!g) return cv;
  g.setTransform(q, 0, 0, q, -tx * T * q, -ty * T * q);
  g.fillStyle = "#0e0c0a";
  g.fillRect(tx * T, ty * T, T, T);
  // Мелкие анимации комнат (пар, мигание) в готовом куске застывают — это цена скорости.
  const v = { x0: tx * T - 8, y0: ty * T - 8, x1: (tx + 1) * T + 8, y1: (ty + 1) * T + 8 };
  rooms(g, 0, v);
  lightPools(g, 0, v);
  roomLabels(g, v);
  // Стены тоже неподвижны — запекаем вместе с комнатами (их передний проход рисуется отдельно, поверх героев).
  if (walls > 0) drawBunkerWalls(g);
  return cv;
}

function floorGun(ctx: Ctx, x: number, y: number) {
  ctx.save();
  // Лежит пулемёт (его и даёт): картинка пулемёта, а не автомата.
  if (itemShadow(ctx, x, y + 8, 24) && drawRot(ctx, "mg", x, y, 60, -0.35)) {
    ctx.restore();
    return;
  }
  ctx.translate(x, y);
  ctx.rotate(-0.35);
  ctx.fillStyle = "rgba(0,0,0,0.28)";
  ctx.beginPath();
  ctx.ellipse(2, 8, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1c242c";
  ctx.fillRect(-20, -4, 40, 8);
  ctx.fillStyle = "#3a4654";
  ctx.fillRect(-4, -8, 12, 16);
  ctx.fillStyle = "#d7a441";
  ctx.fillRect(10, -2, 12, 4);
  ctx.restore();
}

function itemShadow(ctx: Ctx, x: number, y: number, rx: number): boolean {
  ctx.fillStyle = "rgba(0,0,0,0.28)";
  ctx.beginPath();
  ctx.ellipse(x, y, rx, rx * 0.28, 0, 0, Math.PI * 2);
  ctx.fill();
  return true;
}

function drawRot(ctx: Ctx, n: "rifle" | "mg", x: number, y: number, w: number, a: number): boolean {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  const ok = drawItem(ctx, n, 0, 0, w);
  ctx.restore();
  return ok;
}

function rationCan(ctx: Ctx, x: number, y: number) {
  if (itemShadow(ctx, x, y + 10, 12) && drawItem(ctx, "ration", x, y - 2, 26)) return;
  ctx.fillStyle = "rgba(0,0,0,0.28)";
  ctx.beginPath();
  ctx.ellipse(x, y + 10, 12, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#c4483c";
  ctx.beginPath();
  ctx.roundRect(x - 8, y - 8, 16, 18, 3);
  ctx.fill();
  ctx.fillStyle = "#f4efe4";
  ctx.fillRect(x - 6, y - 2, 12, 4);
}

function ammoCrate(ctx: Ctx, x: number, y: number) {
  if (itemShadow(ctx, x + 18, y + 28, 20) && drawItem(ctx, "ammobox", x + 18, y + 12, 44)) return;
  ctx.fillStyle = "rgba(0,0,0,0.28)";
  ctx.beginPath();
  ctx.ellipse(x + 18, y + 28, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#c4a15a";
  ctx.fillRect(x, y, 36, 26);
  ctx.strokeStyle = "#3a2a18";
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, 36, 26);
  ctx.fillStyle = "#6a8a48";
  ctx.fillRect(x + 14, y + 6, 8, 14);
  ctx.fillRect(x + 8, y + 10, 20, 6);
}
