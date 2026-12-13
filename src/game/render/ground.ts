import { drawFieldObj, fieldPattern } from "./fieldArt";
import { arenaShape, Sim } from "../world";
import { BIOME_GROUND } from "../stages";
import { paintCinemaPicture } from "../cinema";
import { paintBush, paintFlowers, paintTree, paintTuft } from "../flora";
import { shadow } from "./common";
import { nearView } from "./light";
import { drawBlaze } from "./fire";
import { asset, keepDecoded, type Pic } from "../asset";
import { SHORE_PROPS, STRIP, shorePic, waterPattern, type ShoreProp, type ShoreStrip } from "./shoreArt";

// Нарисованные озёра: [картинка, центр воды X/Y и полуоси воды — доли размера картинки].
const POND_ART = [
  { src: "sprites/pond-1.webp", cx: 0.492, cy: 0.507, hw: 0.397, hh: 0.363, ar: 506 / 768 },
  { src: "sprites/pond-2.webp", cx: 0.496, cy: 0.502, hw: 0.42, hh: 0.378, ar: 469 / 768 },
] as const;
const pondPics: (Pic | null)[] = [null, null];
let pondStarted = false;
function loadPondArt() {
  if (pondStarted || typeof Image === "undefined") return;
  pondStarted = true;
  POND_ART.forEach((a, i) => {
    const im = new Image();
    im.onload = () => keepDecoded(im, (src) => (pondPics[i] = src));
    im.src = asset(a.src);
  });
}

/** Озеро картинкой: вода ложится на эллипс пруда, сверху бегут блики. */
function drawPondArt(ctx: CanvasRenderingContext2D, p: Sim["ponds"][number], which: number, now: number): boolean {
  const pic = pondPics[which];
  if (!pic) return false;
  const a = POND_ART[which]!;
  const w = p.rx / a.hw;
  const h = w * a.ar;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rot);
  ctx.drawImage(pic, -a.cx * w, -a.cy * h, w, h);
  // Блики на воде: медленно плывут и мерцают.
  ctx.globalCompositeOperation = "lighter";
  ctx.lineCap = "round";
  for (let i = 0; i < 7; i++) {
    const ph = now * 0.35 + i * 1.7;
    const k = (ph % 1 + 1) % 1;
    const gx = Math.sin(i * 2.3 + 0.7) * p.rx * 0.55 + Math.sin(now * 0.3 + i) * 8;
    const gy = Math.cos(i * 1.9) * p.ry * 0.5 + (k - 0.5) * 6;
    const al = Math.sin(k * Math.PI) * 0.22;
    ctx.strokeStyle = `rgba(200, 245, 255, ${al.toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(gx - 7 - k * 4, gy);
    ctx.lineTo(gx + 7 + k * 4, gy);
    ctx.stroke();
  }
  ctx.restore();
  return true;
}

// Земля, пруды, декорации, кинотеатр, край арены
const bakedGround = new Map<string, HTMLCanvasElement>();


function paintGrass(g: CanvasRenderingContext2D, w: number, h: number, kind: string) {
  const desert = kind === "desert";
  const meadow = kind === "meadow";
  const base = desert ? "#c4a15c" : meadow ? "#4f8a38" : "#5a8a3a";
  const dark = desert ? "#b48b45" : meadow ? "#3f7630" : "#4a7832";
  const lite = desert ? "#d2b56e" : meadow ? "#6ea24a" : "#6d9a48";
  g.fillStyle = base;
  g.fillRect(0, 0, w, h);
  g.lineCap = "round";
  g.lineWidth = 1.3;
  const step = 4;
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      const n = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
      const jx = (n * 5) % 1 * 3 - 1.5;
      const jy = ((n * 7) % 1) * 3 - 1.5;
      const hgt = 3.5 + n * 3;
      g.globalAlpha = 0.45;
      g.strokeStyle = n > 0.72 ? lite : dark;
      g.beginPath();
      g.moveTo(x + jx, y + jy + 1);
      g.lineTo(x + jx + (n - 0.5) * 1.2, y + jy - hgt);
      g.stroke();
    }
  }
  g.globalAlpha = 1;
}


function groundTile(kind: Sim["ground"]) {
  const key = `paint:${kind}`;
  const cached = bakedGround.get(key);
  if (cached) return cached;
  const c = document.createElement("canvas");
  c.width = 320;
  c.height = 320;
  const g = c.getContext("2d");
  if (!g) return null;
  paintGrass(g, 320, 320, kind);
  bakedGround.set(key, c);
  return c;
}


export function drawPonds(ctx: CanvasRenderingContext2D, sim: Sim) {
  const now = performance.now() / 1000;
  loadPondArt();
  for (const p of sim.ponds) {
    if (!nearView(sim, p.x, p.y)) continue;
    if (drawPondArt(ctx, p, sim.stageN % 2, now)) continue;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    const bank = pondPath(p.rx + 18, p.ry + 14);
    ctx.fillStyle = "#6d8a46";
    ctx.fill(bank);
    ctx.fillStyle = "#8f7348";
    ctx.fill(pondPath(p.rx + 8, p.ry + 6));
    const water = pondPath(p.rx, p.ry);
    const deep = ctx.createRadialGradient(-p.rx * 0.15, -p.ry * 0.1, p.rx * 0.1, 0, 0, p.rx);
    deep.addColorStop(0, "#0e4c58");
    deep.addColorStop(0.55, "#1a7c86");
    deep.addColorStop(1, "#7ec8b0");
    ctx.fillStyle = deep;
    ctx.fill(water);
    ctx.save();
    ctx.clip(water);
    ctx.strokeStyle = "rgba(220, 245, 240, 0.28)";
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) {
      const k = ((now * 0.15 + i * 0.33) % 1);
      ctx.beginPath();
      ctx.ellipse(-10, -6, p.rx * (0.25 + k * 0.6), p.ry * (0.18 + k * 0.5), -0.3, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.beginPath();
    ctx.ellipse(-p.rx * 0.32, -p.ry * 0.28, p.rx * 0.28, p.ry * 0.1, -0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    const pads = [
      [p.rx * 0.28, p.ry * 0.12, 16, 0.4],
      [-p.rx * 0.05, p.ry * 0.28, 12, -0.2],
      [p.rx * 0.42, -p.ry * 0.05, 10, 0.8],
    ] as const;
    for (const [px, py, pr, rot] of pads) {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);
      ctx.fillStyle = "#2f8a42";
      ctx.beginPath();
      ctx.ellipse(0, 0, pr, pr * 0.72, 0, 0.35, Math.PI * 2 - 0.15);
      ctx.fill();
      ctx.fillStyle = "#67b85a";
      ctx.beginPath();
      ctx.ellipse(-pr * 0.2, -pr * 0.15, pr * 0.35, pr * 0.18, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = "#7d756c";
    const stones = [
      [-p.rx * 0.7, p.ry * 0.55, 11, 7],
      [p.rx * 0.15, p.ry * 0.82, 8, 5],
      [p.rx * 0.78, p.ry * 0.15, 13, 8],
      [-p.rx * 0.85, -p.ry * 0.1, 9, 6],
    ] as const;
    for (const [sx, sy, sw, sh] of stones) {
      ctx.beginPath();
      ctx.ellipse(sx, sy, sw, sh, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.25)";
      ctx.beginPath();
      ctx.ellipse(sx - 2, sy - 2, sw * 0.35, sh * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#7d756c";
    }
    ctx.restore();
    ctx.strokeStyle = "#245c30";
    ctx.lineWidth = 1.7;
    ctx.lineCap = "round";
    for (let i = 0; i < 11; i++) {
      const a = 1.7 + (i - 5) * 0.16;
      const wob = 1 + (i % 3) * 0.04;
      const bx = p.x + Math.cos(p.rot) * Math.cos(a) * p.rx * wob - Math.sin(p.rot) * Math.sin(a) * p.ry * wob;
      const by = p.y + Math.sin(p.rot) * Math.cos(a) * p.rx * wob + Math.cos(p.rot) * Math.sin(a) * p.ry * wob;
      const sway = Math.sin(now * 1.3 + i * 0.7) * 2.4;
      const h = 16 + (i % 4) * 4;
      ctx.strokeStyle = i % 2 ? "#1f6a34" : "#3d8a48";
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx + sway * 0.45, by - h * 0.55, bx + sway, by - h);
      ctx.stroke();
    }
  }
}


function pondPath(rx: number, ry: number) {
  const path = new Path2D();
  const n = 22;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const wob = 1 + Math.sin(a * 3) * 0.07 + Math.cos(a * 5) * 0.04;
    const x = Math.cos(a) * rx * wob;
    const y = Math.sin(a) * ry * wob;
    if (i === 0) path.moveTo(x, y);
    else path.lineTo(x, y);
  }
  path.closePath();
  return path;
}


export function drawScenery(ctx: CanvasRenderingContext2D, sim: Sim) {
  const now = performance.now() / 1000;
  for (const bit of sim.scenery) {
    if (!bit.alive || !nearView(sim, bit.x, bit.y)) continue;
    const sway = Math.sin(now * 1.7 + bit.x * 0.02) * (bit.burn > 0 ? 2.6 : 1.15);
    const jolt = bit.hit > 0 ? Math.sin(bit.hit * 70) * 3.2 : 0;
    const x = bit.x + jolt + sway * 0.35;
    const y = bit.y;
    const s = bit.s;
    // какой из двух рисунков и в какую сторону — постоянно для каждого предмета
    const alt = Math.abs(Math.round(bit.x * 0.37 + bit.y * 0.11)) % 3 === 0;
    const flipA = Math.abs(Math.round(bit.x * 0.21)) % 2 === 1;
    if (bit.k === 0 || bit.k === 1) {
      paintBush(ctx, bit.x + jolt * 0.4, y, s, now, { burn: bit.burn > 0, hit: bit.hit, seed: bit.x * 0.13 + bit.y * 0.07, blossom: bit.k === 1 });
    } else if ((bit.k === 2 || bit.k === 3) && drawFieldObj(ctx, "rocks", bit.x + jolt, y + 6 * s, (bit.k === 3 ? 30 : 22) * s, 0, false, bit.x % 2 > 1)) {
      // нарисованные камни
    } else if (bit.k === 2 || bit.k === 3) {
      shadow(ctx, x, y + 4, 12 * s, 4);
      ctx.fillStyle = "#8d8a84";
      ctx.beginPath();
      ctx.ellipse(x, y, 14 * s, 9 * s, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#b7b4ac";
      ctx.beginPath();
      ctx.ellipse(x - 3 * s, y - 3 * s, 7 * s, 4 * s, -0.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (bit.k === 4 && drawFieldObj(ctx, alt ? "flowers-2" : "flowers-1", bit.x, y + 6, 24 * s, sway * 1.6, bit.burn > 0, flipA)) {
      // нарисованные цветы
    } else if (bit.k === 4) {
      paintFlowers(ctx, bit.x, y, s, now, bit.burn > 0);
    } else if (bit.k === 8) {
      shadow(ctx, x, y + 4, 28, 6);
      ctx.fillStyle = bit.burn > 0 ? "#5a3218" : "#3a2c20";
      ctx.fillRect(x - 46, y - 4, 92, 9);
      ctx.fillStyle = "#241c16";
      ctx.fillRect(x - 44, y + 4, 5, 7);
      ctx.fillRect(x + 39, y + 4, 5, 7);
    } else if (bit.k === 7) {
      drawCinema(ctx, x, y, bit.burn > 0, now);
    } else if (bit.k === 5 && drawFieldObj(ctx, alt ? "firebarrel" : "brazier", x, y + 8, 34, 0, false, flipA)) {
      // столб с огнём: огонь сверху рисует код
      drawFire(ctx, x, y + 8 - 34 * 0.82, 1, Math.sin(now * 14 + bit.x));
    } else if (bit.k === 5) {
      const flick = Math.sin(now * 14 + bit.x);
      shadow(ctx, x, y + 8, 10, 4);
      ctx.fillStyle = "#6d675f";
      ctx.fillRect(x - 5, y - 16, 10, 22);
      ctx.fillStyle = "#4e4942";
      ctx.fillRect(x - 7, y + 4, 14, 5);
      drawFire(ctx, x, y - 18, 1, flick);
    } else if (drawFieldObj(ctx, alt ? "fence-broken" : "fence", x, y + 8, 30 * s, 0, bit.burn > 0, flipA)) {
      // нарисованный заборчик
    } else {
      ctx.save();
      ctx.translate(jolt, 0);
      ctx.fillStyle = bit.burn > 0 ? "#5a3218" : "#6a5336";
      ctx.fillRect(x - 22 * s, y - 3, 44 * s, 5);
      ctx.fillRect(x - 22 * s, y + 6, 44 * s, 4);
      ctx.fillStyle = "#4a3824";
      ctx.fillRect(x - 18 * s, y - 8, 4, 20);
      ctx.fillRect(x + 14 * s, y - 8, 4, 20);
      ctx.restore();
    }
    if (bit.burn > 0 && bit.k !== 5 && bit.k !== 7) drawFire(ctx, x, y - 10 * s, s, Math.sin(now * 16 + bit.y));
  }
}


// Нарисованный экран кинотеатра и лавки. Белое поле экрана — доли размера картинки.
const CIN_W = 688;
const CIN_WHITE = [0.1219, 0.2148, 0.8781, 0.7681] as const;
const cinPics: { screen: Pic | null; bench: Pic | null } = { screen: null, bench: null };
let cinStarted = false;
function loadCinemaArt() {
  if (cinStarted || typeof Image === "undefined") return;
  cinStarted = true;
  for (const [key, src] of [["screen", "sprites/cinema-screen.webp"], ["bench", "sprites/bench-1.webp"]] as const) {
    const im = new Image();
    im.onload = () => keepDecoded(im, (pic) => (cinPics[key] = pic));
    im.src = asset(src);
  }
}

function drawCinemaArt(ctx: CanvasRenderingContext2D, x: number, y: number, burning: boolean, now: number): boolean {
  const scr = cinPics.screen;
  const bench = cinPics.bench;
  if (!scr || !bench) return false;
  shadow(ctx, x, y + 20, 330, 90);
  ctx.fillStyle = "rgba(92, 78, 48, 0.3)";
  ctx.beginPath();
  ctx.ellipse(x, y + 20, 350, 200, 0, 0, Math.PI * 2);
  ctx.fill();
  const h = CIN_W * (scr.height / scr.width);
  const left = x - CIN_W / 2;
  const top = y + 14 - h;
  if (burning) ctx.filter = "brightness(0.45) sepia(0.7)";
  ctx.drawImage(scr, left, top, CIN_W, h);
  ctx.filter = "none";
  const px = left + CIN_WHITE[0] * CIN_W;
  const py = top + CIN_WHITE[1] * h;
  const pw = (CIN_WHITE[2] - CIN_WHITE[0]) * CIN_W;
  const ph = (CIN_WHITE[3] - CIN_WHITE[1]) * h;
  paintCinemaPicture(ctx, px - 1, py - 1, pw + 2, ph + 2, now, burning);
  if (burning) {
    for (let i = 0; i < 6; i++) drawFire(ctx, px + 40 + i * (pw - 80) / 5, py + ph - 10 - (i % 2) * 14, 1.6, Math.sin(now * 14 + i));
  } else {
    // Свет экрана ложится на землю перед зрителями.
    const gl = ctx.createLinearGradient(0, y - 10, 0, y + 170);
    gl.addColorStop(0, "rgba(255, 236, 170, 0.16)");
    gl.addColorStop(1, "rgba(255, 236, 170, 0)");
    ctx.fillStyle = gl;
    ctx.beginPath();
    ctx.moveTo(px, y - 10);
    ctx.lineTo(px + pw, y - 10);
    ctx.lineTo(px + pw + 70, y + 170);
    ctx.lineTo(px - 70, y + 170);
    ctx.closePath();
    ctx.fill();
  }
  // Лавки рядами, проход посередине.
  const bw = 112;
  const bh = bw * (bench.height / bench.width);
  if (burning) ctx.filter = "brightness(0.5) sepia(0.6)";
  for (let row = 0; row < 4; row++) {
    const by = y + 34 + row * 42;
    for (const cx of [x - 74, x + 74]) {
      shadow(ctx, cx, by + bh * 0.42, bw * 0.46, 6);
      ctx.drawImage(bench, cx - bw / 2, by - bh / 2, bw, bh);
    }
  }
  ctx.filter = "none";
  return true;
}

export function drawCinema(ctx: CanvasRenderingContext2D, x: number, y: number, burning: boolean, now: number) {
  loadCinemaArt();
  if (drawCinemaArt(ctx, x, y, burning, now)) return;
  // Площадка: тень и утоптанная земля вокруг экрана и мест.
  shadow(ctx, x, y + 20, 330, 90);
  ctx.fillStyle = "rgba(92, 78, 48, 0.3)";
  ctx.beginPath();
  ctx.ellipse(x, y + 20, 350, 200, 0, 0, Math.PI * 2);
  ctx.fill();

  const wood = burning ? "#4a3018" : "#4e3a28";
  const woodLite = burning ? "#5a3a20" : "#6a5038";
  // Столбы и перекладины рамки.
  ctx.fillStyle = wood;
  ctx.fillRect(x - 282, y - 372, 24, 342);
  ctx.fillRect(x + 258, y - 372, 24, 342);
  ctx.fillRect(x - 288, y - 388, 576, 26);
  ctx.fillRect(x - 282, y - 58, 564, 22);
  ctx.fillStyle = woodLite;
  ctx.fillRect(x - 282, y - 372, 5, 342);
  ctx.fillRect(x + 258, y - 372, 5, 342);
  ctx.fillRect(x - 288, y - 388, 576, 5);
  // Опорные подпорки.
  ctx.strokeStyle = wood;
  ctx.lineWidth = 12;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - 270, y - 36);
  ctx.lineTo(x - 300, y + 10);
  ctx.moveTo(x + 270, y - 36);
  ctx.lineTo(x + 300, y + 10);
  ctx.stroke();

  // Сам экран: чёрная окантовка и картинка 16:9.
  const pw = 520;
  const ph = 292;
  const px = x - pw / 2;
  const py = y - 58 - ph + 8;
  ctx.fillStyle = burning ? "#2a140c" : "#0a0d14";
  ctx.fillRect(px - 8, py - 8, pw + 16, ph + 16);
  paintCinemaPicture(ctx, px, py, pw, ph, now, burning);
  if (burning) {
    for (let i = 0; i < 6; i++) drawFire(ctx, px + 40 + i * 88, py + ph - 10 - (i % 2) * 14, 1.6, Math.sin(now * 14 + i));
  } else {
    // Свет экрана ложится на землю перед зрителями.
    const gl = ctx.createLinearGradient(0, y - 30, 0, y + 150);
    gl.addColorStop(0, "rgba(255, 236, 170, 0.16)");
    gl.addColorStop(1, "rgba(255, 236, 170, 0)");
    ctx.fillStyle = gl;
    ctx.beginPath();
    ctx.moveTo(px, y - 30);
    ctx.lineTo(px + pw, y - 30);
    ctx.lineTo(px + pw + 70, y + 150);
    ctx.lineTo(px - 70, y + 150);
    ctx.closePath();
    ctx.fill();
  }

  // Скамьи для зрителей.
  ctx.fillStyle = "#3a2c20";
  for (let row = 0; row < 4; row++) {
    const by = y + 24 + row * 28;
    ctx.fillRect(x - 120, by, 96, 10);
    ctx.fillRect(x + 24, by, 96, 10);
  }

  // Кабина проектора и луч.
  ctx.fillStyle = "#2a221c";
  ctx.fillRect(x - 22, y - 18, 44, 22);
  ctx.fillStyle = "rgba(255, 226, 150, 0.1)";
  ctx.beginPath();
  ctx.moveTo(x - 18, y - 18);
  ctx.lineTo(x - 200, y - 54);
  ctx.lineTo(x + 200, y - 54);
  ctx.lineTo(x + 18, y - 18);
  ctx.fill();
}


/** Огонь на горящем (зомби, куст, укрытие): (x, y) — середина пламени, s — размер. */
export function drawFire(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, _flick: number) {
  drawBlaze(ctx, x, y + 8 * s, s, performance.now() / 1000, x * 0.071 + y * 0.037);
}


export function paintTiles(
  ctx: CanvasRenderingContext2D,
  kind: Sim["ground"],
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  tile: number,
) {
  const art = fieldPattern(ctx, kind, 300);
  if (art) {
    ctx.fillStyle = art;
    ctx.fillRect(x0, y0, x1 - x0 + tile, y1 - y0 + tile);
    return;
  }
  const baked = groundTile(kind);
  if (!baked) {
    ctx.fillStyle = kind === "desert" ? "#c6a15a" : kind === "meadow" ? "#2d6a34" : BIOME_GROUND.day;
    ctx.fillRect(x0, y0, x1 - x0 + tile, y1 - y0 + tile);
    return;
  }
  for (let x = x0; x < x1; x += tile) {
    for (let y = y0; y < y1; y += tile) ctx.drawImage(baked, x, y, tile + 1, tile + 1);
  }
}


export function edgeRad(r: number, a: number) {
  return r * arenaShape(a) + Math.sin(a * 31 + 0.7) * 2.5 + Math.sin(a * 53) * 1.5;
}


export function traceEdge(ctx: CanvasRenderingContext2D, r: number) {
  const n = 260;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = edgeRad(r, a);
    if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
    else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  ctx.closePath();
}


function hash1(i: number) {
  const n = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return n - Math.floor(n);
}


// Край арены не меняется, пока не сжимается зона: контур и точки декораций считаем один раз на радиус.
type RimCache = { r: number; edge: Path2D; outside: Path2D; tufts: Float32Array; items: Float32Array };
let rimCache: RimCache | null = null;
function rimFor(r: number): RimCache {
  const key = Math.round(r);
  if (rimCache && rimCache.r === key) return rimCache;
  const edge = new Path2D();
  const n = 260;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = edgeRad(r, a);
    if (i === 0) edge.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
    else edge.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  edge.closePath();
  const outside = new Path2D();
  outside.rect(-4200, -4200, 8400, 8400);
  outside.addPath(edge);
  const tufts = new Float32Array(170 * 2);
  for (let i = 0; i < 170; i++) {
    const a = hash1(i) * Math.PI * 2;
    const rr = edgeRad(r, a) - 4 - hash1(i + 400) * 46;
    tufts[i * 2] = Math.cos(a) * rr;
    tufts[i * 2 + 1] = Math.sin(a) * rr;
  }
  const items = new Float32Array(150 * 3);
  for (let i = 0; i < 150; i++) {
    const a = ((i + hash1(i) * 0.8) / 150) * Math.PI * 2;
    const kind = hash1(i + 50);
    const out = kind < 0.58 ? hash1(i + 70) * 12 - 4 : kind < 0.9 ? 14 + hash1(i + 70) * 26 : 26 + hash1(i + 70) * 40;
    const rr = edgeRad(r, a) + out;
    items[i * 3] = Math.cos(a) * rr;
    items[i * 3 + 1] = Math.sin(a) * rr;
    items[i * 3 + 2] = a;
  }
  rimCache = { r: key, edge, outside, tufts, items };
  return rimCache;
}

/** Красная заливка за сжатой зоной (готовый контур из кэша). */
export function fillOutsideZone(ctx: CanvasRenderingContext2D, r: number, color: string) {
  const rim = rimFor(r);
  ctx.fillStyle = color;
  ctx.fill(rim.outside, "evenodd");
}

export function drawRim(ctx: CanvasRenderingContext2D, sim: Sim, r: number, t: number) {
  const rim = rimFor(r);
  ctx.save();
  ctx.fillStyle = "rgba(22, 28, 14, 0.55)";
  ctx.fill(rim.outside, "evenodd");
  ctx.lineJoin = "round";
  for (const [w, al] of [
    [64, 0.06],
    [38, 0.08],
    [20, 0.1],
  ] as const) {
    ctx.strokeStyle = `rgba(30, 40, 16, ${al})`;
    ctx.lineWidth = w;
    ctx.stroke(rim.edge);
  }
  ctx.strokeStyle = "rgba(58, 44, 26, 0.9)";
  ctx.lineWidth = 12;
  ctx.stroke(rim.edge);
  ctx.strokeStyle = "rgba(150, 122, 74, 0.8)";
  ctx.lineWidth = 3;
  ctx.stroke(rim.edge);

  for (let i = 0; i < 170; i++) {
    const x = rim.tufts[i * 2]!;
    const y = rim.tufts[i * 2 + 1]!;
    if (!nearView(sim, x, y)) continue;
    paintTuft(ctx, x, y + 3, i * 1.7, t, sim.ground);
  }

  const n = 150;
  for (let i = 0; i < n; i++) {
    const x = rim.items[i * 3]!;
    const y = rim.items[i * 3 + 1]!;
    if (!nearView(sim, x, y)) continue;
    const a = rim.items[i * 3 + 2]!;
    const kind = hash1(i + 50);
    const sz = 0.7 + hash1(i + 90) * 0.9;
    if (kind < 0.58 && drawFieldObj(ctx, "rocks", x, y + 6 * sz, 30 * sz, 0, false, i % 2 === 1)) {
      // нарисованные камни
    } else if (kind < 0.58) {
      shadow(ctx, x, y + 5, 15 * sz, 5 * sz);
      ctx.fillStyle = i % 2 ? "#6e6860" : "#4a453e";
      ctx.beginPath();
      ctx.ellipse(x, y, (14 + (i % 3) * 5) * sz, 10 * sz, a + 1.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.18)";
      ctx.beginPath();
      ctx.ellipse(x - 3, y - 3, 6 * sz, 3 * sz, a + 1.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind < 0.9) {
      paintBush(ctx, x, y, sz * 1.05, t, { seed: i * 3.7, blossom: i % 5 === 0 });
    } else {
      paintTree(ctx, x, y, 26 * sz, t, { seed: i * 2.9 });
    }
  }
  ctx.restore();
}


/**
 * Остров: вокруг вода (плитка, медленно течёт; дальше от берега темнее). Вдоль кромки тянется
 * полоса берега из картинки: пляж, а местами скалы; по берегу — камни, коряги, камыш, дюны.
 * Пока картинки не загрузились — простой берег кодом (песок, пена).
 */
type ShoreCache = { r: number; x: Float32Array; y: Float32Array; s: Float32Array; ang: Float32Array; cliff: Float32Array; props: { kind: ShoreProp; x: number; y: number; w: number; flip: boolean }[] };
let shoreCache: ShoreCache | null = null;
/** Скалы там, где синус от угла высок; у моста (юг) — всегда пляж. */
function cliffAt(a: number): number {
  const v = 0.5 + 0.5 * Math.sin(a * 2 + 2.2);
  let k = Math.max(0, Math.min(1, (v - 0.55) / 0.2));
  const dB = Math.abs(Math.atan2(Math.sin(a - Math.PI / 2), Math.cos(a - Math.PI / 2)));
  if (dB < 0.7) k *= Math.max(0, (dB - 0.45) / 0.25);
  return k;
}
function shoreFor(r: number): ShoreCache {
  const key = Math.round(r);
  if (shoreCache && shoreCache.r === key) return shoreCache;
  const n = 300;
  const x = new Float32Array(n + 1);
  const y = new Float32Array(n + 1);
  const s = new Float32Array(n + 1);
  const ang = new Float32Array(n + 1);
  const cliff = new Float32Array(n + 1);
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = edgeRad(r, a);
    x[i] = Math.cos(a) * rr;
    y[i] = Math.sin(a) * rr;
    if (i > 0) s[i] = s[i - 1]! + Math.hypot(x[i]! - x[i - 1]!, y[i]! - y[i - 1]!);
    cliff[i] = cliffAt(a);
  }
  for (let i = 0; i < n; i++) ang[i] = Math.atan2(y[i]! - y[i + 1]!, x[i]! - x[i + 1]!);
  ang[n] = ang[0]!;
  const props: ShoreCache["props"] = [];
  const W: Record<ShoreProp, number> = { rockwater: 84, pebbles: 52, log: 74, reeds: 56, weedrock: 54, plank: 64, grass: 46, dune: 80 };
  for (let i = 0; i < 110; i++) {
    const a = ((i + hash1(i + 600) * 0.7) / 110) * Math.PI * 2;
    const dB = Math.abs(Math.atan2(Math.sin(a - Math.PI / 2), Math.cos(a - Math.PI / 2)));
    if (dB < 0.16) continue;
    const c = cliffAt(a) > 0.5;
    const h = hash1(i + 700);
    let kind: ShoreProp;
    let off: number;
    if (c) {
      if (h < 0.5) [kind, off] = [h < 0.25 ? "rockwater" : "weedrock", 150 + hash1(i + 800) * 40];
      else [kind, off] = [h < 0.75 ? "grass" : "reeds", -30 - hash1(i + 800) * 60];
    } else if (h < 0.3) [kind, off] = [h < 0.12 ? "rockwater" : h < 0.22 ? "pebbles" : "weedrock", 40 + hash1(i + 800) * 50];
    else if (h < 0.7) [kind, off] = [h < 0.45 ? "log" : h < 0.58 ? "plank" : "dune", -50 - hash1(i + 800) * 90];
    else [kind, off] = [h < 0.85 ? "reeds" : "grass", -175 - hash1(i + 800) * 40];
    const rr = edgeRad(r, a) + off;
    props.push({ kind, x: Math.cos(a) * rr, y: Math.sin(a) * rr, w: W[kind] * (0.85 + hash1(i + 900) * 0.3), flip: hash1(i + 950) < 0.5 });
  }
  props.sort((p, q) => p.y - q.y);
  shoreCache = { r: key, x, y, s, ang, cliff, props };
  return shoreCache;
}

/** Мировых единиц на пиксель полосы берега (полоса ≈ 300 единиц поперёк). */
const STRIP_K = 300 / STRIP.beach.h;

function drawStripSeg(ctx: CanvasRenderingContext2D, im: Pic, kind: ShoreStrip, sh: ShoreCache, i: number) {
  const st = STRIP[kind];
  const len = sh.s[i + 1]! - sh.s[i]!;
  const u = ((sh.s[sh.s.length - 1]! - sh.s[i + 1]!) / STRIP_K) % st.w;
  const pw = (len / STRIP_K) * 1.12;
  const hW = st.h * STRIP_K;
  ctx.save();
  ctx.translate(sh.x[i + 1]!, sh.y[i + 1]!);
  ctx.rotate(sh.ang[i]!);
  const top = -st.coast * hW;
  const first = Math.min(pw, st.w - u);
  ctx.drawImage(im as CanvasImageSource, u, 0, first, st.h, -len * 0.06, top, first * STRIP_K, hW);
  if (first < pw) ctx.drawImage(im as CanvasImageSource, 0, 0, pw - first, st.h, -len * 0.06 + first * STRIP_K, top, (pw - first) * STRIP_K, hW);
  ctx.restore();
}

// ───────── Берег кусками ─────────
const SCH = 512;
const SPAD = 1;
const SCAP = 12;
/** Пикселей на единицу мира в кусках берега (резкость против памяти: ~1.7 МБ на кусок). */
const SSK = 1.25;
const shoreChunks = new Map<string, HTMLCanvasElement | null>();
let shoreChunkR = 0;

/** Все куски полосы берега, задевающие квадрат (x, y, SCH). */
function paintStrips(g: CanvasRenderingContext2D, sh: ShoreCache, beach: Pic, cliffIm: Pic, x: number, y: number): number {
  let n = 0;
  const last = sh.x.length - 1;
  for (let i = 0; i < last; i++) {
    const sx = (sh.x[i]! + sh.x[i + 1]!) / 2;
    const sy = (sh.y[i]! + sh.y[i + 1]!) / 2;
    if (sx < x - 240 || sx > x + SCH + 240 || sy < y - 240 || sy > y + SCH + 240) continue;
    const c = (sh.cliff[i]! + sh.cliff[i + 1]!) / 2;
    if (c < 0.99) drawStripSeg(g, beach, "beach", sh, i);
    if (c > 0.01) {
      g.globalAlpha = c;
      drawStripSeg(g, cliffIm, "cliff", sh, i);
      g.globalAlpha = 1;
    }
    n++;
  }
  return n;
}

/** Готовит кусок берега; null — в этом квадрате берега нет. */
function buildShoreChunk(sh: ShoreCache, beach: Pic, cliffIm: Pic, cx: number, cy: number): HTMLCanvasElement | null {
  if (sh.r !== shoreChunkR) {
    shoreChunks.clear();
    shoreChunkR = sh.r;
  }
  const x = cx * SCH;
  const y = cy * SCH;
  const cv = document.createElement("canvas");
  cv.width = Math.ceil((SCH + SPAD * 2) * SSK);
  cv.height = Math.ceil((SCH + SPAD * 2) * SSK);
  const g = cv.getContext("2d")!;
  g.scale(SSK, SSK);
  g.translate(SPAD - x, SPAD - y);
  const n = paintStrips(g, sh, beach, cliffIm, x, y);
  return n ? cv : null;
}

let waterLayer: HTMLCanvasElement | null = null;

export function drawShore(ctx: CanvasRenderingContext2D, sim: Sim, r: number, t: number) {
  const rim = rimFor(r);
  ctx.save();
  // Вода: плитка течёт; поверх — темнее вдали от берега.
  // Это две заливки на весь экран — самое дорогое на поле. Поэтому: если воды на экране нет — не рисуем вовсе,
  // а если есть — рисуем в слой вдвое меньшего разрешения и растягиваем (вода мягкая, разницы не видно).
  const m = ctx.getTransform();
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  const vx0 = -m.e / m.a;
  const vy0 = -m.f / m.d;
  const vx1 = vx0 + W / m.a;
  const vy1 = vy0 + H / m.d;
  const dry = (x: number, y: number) => Math.hypot(x, y) < edgeRad(r, Math.atan2(y, x)) - 40;
  const mx = (vx0 + vx1) / 2;
  const my = (vy0 + vy1) / 2;
  const waterSeen = !(dry(vx0, vy0) && dry(vx1, vy0) && dry(vx0, vy1) && dry(vx1, vy1) && dry(mx, vy0) && dry(mx, vy1) && dry(vx0, my) && dry(vx1, my));
  (window as any).__ws = ((window as any).__ws || 0) + (waterSeen ? 1 : 0); (window as any).__wv = [vx0, vy0, vx1, vy1, r, m.a, m.d, W, H].map(Math.round);
  const OFF = (window as any).__off || {};
  if (waterSeen && !OFF.water) {
    // Где на экране вода: сетка проб, рамка вокруг мокрых клеток — заливаем и переносим только её.
    const GX = 8;
    const GY = 14;
    let bx0 = GX;
    let by0 = GY;
    let bx1 = -1;
    let by1 = -1;
    for (let j = 0; j <= GY; j++) {
      for (let i = 0; i <= GX; i++) {
        if (dry(vx0 + ((vx1 - vx0) * i) / GX, vy0 + ((vy1 - vy0) * j) / GY)) continue;
        if (i < bx0) bx0 = i;
        if (i > bx1) bx1 = i;
        if (j < by0) by0 = j;
        if (j > by1) by1 = j;
      }
    }
    if (bx1 < 0) {
      // Кромка между пробами: берём весь экран.
      bx0 = 0;
      by0 = 0;
      bx1 = GX;
      by1 = GY;
    }
    bx0 = Math.max(0, bx0 - 1);
    by0 = Math.max(0, by0 - 1);
    bx1 = Math.min(GX, bx1 + 1);
    by1 = Math.min(GY, by1 + 1);
    const lw = Math.max(1, Math.ceil(W / 2));
    const lh = Math.max(1, Math.ceil(H / 2));
    const cx0 = Math.floor((bx0 / GX) * lw);
    const cy0 = Math.floor((by0 / GY) * lh);
    const cw = Math.max(1, Math.ceil((bx1 / GX) * lw) - cx0);
    const chh = Math.max(1, Math.ceil((by1 / GY) * lh) - cy0);
    if (!waterLayer || waterLayer.width !== lw || waterLayer.height !== lh) {
      waterLayer = document.createElement("canvas");
      waterLayer.width = lw;
      waterLayer.height = lh;
    }
    const g = waterLayer.getContext("2d")!;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(cx0, cy0, cw, chh);
    g.save();
    g.beginPath();
    g.rect(cx0, cy0, cw, chh);
    g.clip();
    g.setTransform(m.a / 2, 0, 0, m.d / 2, m.e / 2, m.f / 2);
    const pat = waterPattern(g);
    if (pat) {
      const k = 0.82;
      pat.setTransform(new DOMMatrix([k, 0, 0, k, (t * 7) % (512 * k), (t * 3.5) % (512 * k)]));
      g.fillStyle = pat;
    } else g.fillStyle = "#2f86a0";
    g.fill(rim.outside, "evenodd");
    const deep = g.createRadialGradient(0, 0, r * 0.95, 0, 0, r + 1100);
    deep.addColorStop(0, "rgba(10, 60, 90, 0)");
    deep.addColorStop(0.35, "rgba(10, 50, 85, 0.25)");
    deep.addColorStop(1, "rgba(8, 30, 60, 0.7)");
    g.fillStyle = deep;
    g.fill(rim.outside, "evenodd");
    g.restore();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(waterLayer, cx0, cy0, cw, chh, cx0 * 2, cy0 * 2, cw * 2, chh * 2);
    ctx.setTransform(m);
  }
  const beach = shorePic("beach");
  const cliffIm = shorePic("cliff");
  if (OFF.strips) { ctx.restore(); return; }
  if (beach && cliffIm) {
    // Полоса берега неподвижна: рисуем её кусками в запас (картинки по 512×512) и дальше только копируем.
    // Раньше каждый кадр — десятки повёрнутых картинок вдоль кромки.
    const sh = shoreFor(r);
    const c0 = Math.floor((vx0 - 4) / SCH);
    const c1 = Math.floor((vx1 + 4) / SCH);
    const r0 = Math.floor((vy0 - 4) / SCH);
    const r1 = Math.floor((vy1 + 4) / SCH);
    let budget = 2;
    for (let cy = r0; cy <= r1; cy++) {
      for (let cx = c0; cx <= c1; cx++) {
        const key = `${cx},${cy}`;
        let ch = shoreChunks.get(key);
        if (ch === undefined && budget > 0) {
          budget--;
          ch = buildShoreChunk(sh, beach, cliffIm, cx, cy);
          shoreChunks.set(key, ch);
          if (shoreChunks.size > SCAP) shoreChunks.delete(shoreChunks.keys().next().value!);
        }
        if (ch === null) continue;
        if (ch) ctx.drawImage(ch, cx * SCH - SPAD, cy * SCH - SPAD, SCH + SPAD * 2, SCH + SPAD * 2);
        else {
          // Ещё не готов — этот кадр рисуем по-старому, только внутри куска.
          ctx.save();
          ctx.beginPath();
          ctx.rect(cx * SCH, cy * SCH, SCH, SCH);
          ctx.clip();
          paintStrips(ctx, sh, beach, cliffIm, cx * SCH, cy * SCH);
          ctx.restore();
        }
      }
    }
    // Мелочи на берегу.
    const props = shorePic("props");
    if (props) {
      for (const p of sh.props) {
        if (p.x < vx0 - 150 || p.x > vx1 + 150 || p.y < vy0 - 60 || p.y > vy1 + 200) continue;
        const [sx, sy, sw, shh] = SHORE_PROPS[p.kind];
        const h = (shh / sw) * p.w;
        ctx.save();
        ctx.translate(p.x, p.y);
        if (p.flip) ctx.scale(-1, 1);
        ctx.drawImage(props as CanvasImageSource, sx, sy, sw, shh, -p.w / 2, -h * 0.85, p.w, h);
        ctx.restore();
      }
    }
    ctx.restore();
    return;
  }
  // Запасной берег кодом: песок со стороны суши и пена.
  ctx.save();
  ctx.clip(rim.edge);
  ctx.strokeStyle = "rgba(222, 202, 146, 0.95)";
  ctx.lineWidth = 78;
  ctx.stroke(rim.edge);
  ctx.restore();
  ctx.strokeStyle = "rgba(250, 254, 255, 0.8)";
  ctx.lineWidth = 5;
  ctx.stroke(rim.edge);
  ctx.restore();
}
