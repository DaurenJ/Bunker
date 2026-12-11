// Механик за турелью: сидит на табурете, держит ручки. Вид со спины (турель смотрит вверх) и спереди.
// Кадр: [x, y, w, h, центрX, низY] в пикселях атласа. 0–1 — покой, 2–5 — отдача, 6–7 — оглядывается.
// Вид сбоку (side, лицом вправо): 0–1 — покой, 2–5 — стрельба (трясёт, кричит).
import { asset, keepDecoded, type Pic } from "../asset";

export const GUNNER = {"back": [[0, 0, 83, 143, 45.7, 143.0], [85, 0, 82, 143, 45.3, 143.0], [169, 0, 88, 143, 50.4, 143.0], [259, 0, 92, 150, 55.3, 150.0], [353, 0, 88, 143, 51.2, 143.0], [443, 0, 87, 143, 49.7, 143.0], [532, 0, 80, 142, 39.2, 141.6], [614, 0, 79, 144, 40.3, 143.4]], "front": [[695, 0, 87, 146, 44.6, 145.2], [784, 0, 88, 146, 44.9, 145.2], [874, 0, 87, 146, 44.4, 145.2], [0, 152, 89, 150, 46.2, 150.0], [91, 152, 88, 147, 45.0, 146.9], [181, 152, 87, 146, 44.6, 145.2], [270, 152, 91, 148, 43.7, 147.8], [363, 152, 86, 146, 44.2, 145.2]], "side": [[0, 304, 99, 146, 62.1, 146.0], [101, 304, 100, 146, 63.1, 146.0], [203, 304, 98, 145, 61.6, 145.0], [303, 304, 101, 147, 67.1, 147.0], [406, 304, 103, 146, 67.8, 146.0], [511, 304, 99, 149, 68.2, 149.0]]};

/** Пикселей атласа на игровую единицу: сидящая механик ≈ 46 единиц. */
const PX = 150 / 46;

let atlas: Pic | null = null;
let started = false;

export function loadGunnerArt(): void {
  if (started || typeof Image === "undefined") return;
  started = true;
  const im = new Image();
  im.onload = () => {
    keepDecoded(im, (src) => {
      atlas = src;
    });
  };
  im.src = asset("sprites/gunner.webp");
}

/** Рисует кадр i вида view низом (табуретом) в (x, y), k — масштаб. */
export function drawGunner(ctx: CanvasRenderingContext2D, view: "back" | "front" | "side", i: number, x: number, y: number, k = 1, flip = false): boolean {
  if (!atlas) return false;
  const list = GUNNER[view];
  const f = list[((i % list.length) + list.length) % list.length]!;
  const [fx, fy, fw, fh, ax, ay] = f as [number, number, number, number, number, number];
  const s = k / PX;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -s : s, s);
  ctx.drawImage(atlas, fx, fy, fw, fh, -ax, -ay, fw, fh);
  ctx.restore();
  return true;
}

// Механик вместе с пулемётом одной картинкой (лист turretgunner): 6 направлений ствола на правую сторону,
// левая — зеркально. Кадры 0–1 — покой, 2–5 — стрельба. Кадр: [x, y, w, h, центрX, центрY] — центр основания.
export const TURRET_GUNNER = {"N":[[0,0,191,240,89.5,202.0],[193,0,194,240,92.2,202.0],[389,0,194,261,92.2,223.6],[585,0,193,278,92.2,241.3],[780,0,194,276,92.2,238.7],[976,0,184,291,92.2,253.8]],"NE":[[1162,0,196,205,84.5,168.2],[1360,0,200,205,87.2,168.2],[1562,0,200,209,87.2,172.2],[1764,0,199,223,87.2,185.7],[0,293,200,249,87.2,212.7],[202,293,176,252,87.2,215.4]],"E":[[380,293,239,258,101.8,221.4],[621,293,241,258,103.1,221.4],[864,293,241,258,103.1,222.1],[1107,293,241,257,103.1,220.7],[1350,293,241,256,103.1,219.4],[1593,293,241,259,103.1,222.7]],"SE":[[1836,293,187,314,79.9,276.4],[0,609,208,312,90.0,274.3],[210,609,212,311,93.5,273.6],[424,609,211,304,93.5,266.4],[637,609,212,304,93.5,266.4],[851,609,212,302,93.5,264.3]],"S":[[1065,609,136,275,64.8,229.8],[1203,609,148,275,81.2,229.8],[1353,609,175,279,84.8,229.2],[1530,609,180,291,83.6,224.5],[1712,609,187,296,83.6,223.4],[0,923,186,297,79.5,223.4]],"E2":[[188,923,215,283,100.4,246.1],[405,923,219,280,106.5,243.4],[626,923,238,276,109.9,239.3],[866,923,246,273,117.4,236.6],[1114,923,246,274,117.4,237.3],[1362,923,237,271,117.4,234.5]]} as const;
/** Куда смотрит ствол в каждом листе (радианы, экранные, вправо = 0, вниз = +). */
const TG_ANGLE: Record<keyof typeof TURRET_GUNNER, number> = { N: -1.15, NE: -0.6, E: 0, E2: 0.26, SE: 0.7, S: Math.PI / 2 };
/** Пикселей листа на игровую единицу (основание ≈ 52 единицы в поперечнике). */
const TG_PX = 2.6;
let tgAtlas: Pic | null = null;
let tgStarted = false;
export function loadTurretGunnerArt(): void {
  if (tgStarted || typeof Image === "undefined") return;
  tgStarted = true;
  const im = new Image();
  im.onload = () => keepDecoded(im, (src) => (tgAtlas = src));
  im.src = asset("sprites/turretgunner.webp");
}
export function turretGunnerReady(): boolean {
  loadTurretGunnerArt();
  return tgAtlas !== null;
}
/** Механик с пулемётом: ствол в сторону ang (ближайший из листов), основание по центру в (x, y). */
export function drawTurretGunner(ctx: CanvasRenderingContext2D, ang: number, frame: number, x: number, y: number, k = 1): boolean {
  if (!tgAtlas) return false;
  const c = Math.cos(ang);
  const flip = c < 0;
  const a = Math.atan2(Math.sin(ang), Math.abs(c));
  let best: keyof typeof TURRET_GUNNER = "E";
  let bd = 9;
  for (const n of Object.keys(TG_ANGLE) as (keyof typeof TURRET_GUNNER)[]) {
    const d = Math.abs(TG_ANGLE[n] - a);
    if (d < bd) [bd, best] = [d, n];
  }
  const list = TURRET_GUNNER[best];
  const [fx, fy, fw, fh, ax, ay] = list[((frame % list.length) + list.length) % list.length]! as readonly number[] as [number, number, number, number, number, number];
  const s = k / TG_PX;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -s : s, s);
  ctx.drawImage(tgAtlas as CanvasImageSource, fx, fy, fw, fh, -ax, -ay, fw, fh);
  ctx.restore();
  return true;
}
