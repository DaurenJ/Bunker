// Девушка-механик в бункере: кадры из нарисованного атласа (вид 3/4).
// Кадр: [x, y, w, h, центрX, земляY] в пикселях атласа.
import { asset } from "../asset";

export const GIRL = {"idle": [[2, 2, 91, 140, 45.3, 140.0], [95, 2, 89, 140, 44.5, 140.0], [186, 2, 89, 140, 44.2, 140.0], [277, 2, 89, 140, 44.5, 140.0]], "wave": [[368, 2, 96, 140, 47.5, 140.0], [466, 2, 96, 140, 47.5, 140.0], [564, 2, 95, 140, 47.3, 140.0], [661, 2, 90, 140, 44.9, 140.0]], "run": [[178, 144, 87, 137, 43.1, 136.9], [898, 144, 87, 135, 43.1, 134.7], [267, 144, 87, 136, 43.1, 135.6], [356, 144, 87, 136, 43.1, 135.6], [90, 285, 88, 132, 43.8, 132.1], [445, 144, 88, 136, 44.0, 135.6], [753, 2, 89, 139, 44.5, 138.7], [844, 2, 87, 139, 43.4, 138.7]], "weld": [[180, 285, 78, 125, 39.0, 125.0], [260, 285, 78, 125, 38.7, 125.0], [340, 285, 77, 125, 38.5, 125.0], [419, 285, 77, 125, 38.5, 124.6]], "hide": [[498, 285, 83, 113, 41.2, 113.1], [583, 285, 84, 113, 41.6, 112.7], [669, 285, 83, 112, 41.4, 112.3], [754, 285, 81, 111, 40.5, 111.4]], "scared": [[535, 144, 86, 136, 42.7, 136.0], [933, 2, 86, 139, 43.1, 138.7], [2, 144, 84, 139, 41.8, 139.1], [88, 144, 88, 138, 43.6, 137.8]], "cheer": [[623, 144, 87, 136, 43.1, 136.5], [712, 144, 96, 136, 48.2, 136.5], [2, 285, 86, 135, 42.7, 134.7], [810, 144, 86, 136, 42.7, 135.6]]} as const;
export type GirlAnim = keyof typeof GIRL;

/** Пикселей атласа на игровую единицу: стоящая девушка ≈ 60 единиц. */
const PX = 140 / 60;

let atlas: HTMLImageElement | null = null;
let started = false;

export function loadGirlArt(): void {
  if (started || typeof Image === "undefined") return;
  started = true;
  const im = new Image();
  im.onload = () => {
    atlas = im;
  };
  im.src = asset("sprites/girl.webp");
}

export function girlReady(): boolean {
  return !!atlas;
}

/** Рисует кадр i анимации a ногами в (x, y). flip — отразить (бег влево). */
export function drawGirl(ctx: CanvasRenderingContext2D, a: GirlAnim, i: number, x: number, y: number, flip = false, lift = 0): boolean {
  if (!atlas) return false;
  const list = GIRL[a];
  const f = list[((i % list.length) + list.length) % list.length]!;
  const [fx, fy, fw, fh, ax, ay] = f;
  const s = 1 / PX;
  ctx.save();
  ctx.fillStyle = "rgba(14, 12, 8, 0.32)";
  ctx.beginPath();
  ctx.ellipse(x, y + 1, 13, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(x, y - lift);
  ctx.scale(flip ? -s : s, s);
  ctx.drawImage(atlas, fx, fy, fw, fh, -ax, -ay, fw, fh);
  ctx.restore();
  return true;
}
