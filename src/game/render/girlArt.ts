// Девушка-механик в бункере: кадры из нарисованного атласа (вид 3/4).
// Кадр: [x, y, w, h, центрX, земляY] в пикселях атласа.
import { asset, keepDecoded, type Pic } from "../asset";

export const GIRL = {"idle": [[422, 2, 91, 140, 45.3, 140.0], [515, 2, 89, 140, 44.5, 140.0], [606, 2, 89, 140, 44.2, 140.0], [697, 2, 89, 140, 44.5, 140.0]], "wave": [[788, 2, 96, 140, 47.5, 140.0], [886, 2, 96, 140, 47.5, 140.0], [2, 154, 95, 140, 47.3, 140.0], [99, 154, 90, 140, 44.9, 140.0]], "run": [[193, 296, 87, 137, 43.1, 136.9], [913, 296, 87, 135, 43.1, 134.7], [282, 296, 87, 136, 43.1, 135.6], [371, 296, 87, 136, 43.1, 135.6], [90, 436, 88, 132, 43.8, 132.1], [460, 296, 88, 136, 44.0, 135.6], [608, 154, 89, 139, 44.5, 138.7], [699, 154, 87, 139, 43.4, 138.7]], "weld": [[284, 436, 78, 125, 39.0, 125.0], [364, 436, 78, 125, 38.7, 125.0], [444, 436, 77, 125, 38.5, 125.0], [523, 436, 77, 125, 38.5, 124.6]], "hide": [[602, 436, 83, 113, 41.2, 113.1], [687, 436, 84, 113, 41.6, 112.7], [773, 436, 83, 112, 41.4, 112.3], [858, 436, 81, 111, 40.5, 111.4]], "scared": [[550, 296, 86, 136, 42.7, 136.0], [788, 154, 86, 139, 43.1, 138.7], [876, 154, 84, 139, 41.8, 139.1], [2, 296, 88, 138, 43.6, 137.8]], "cheer": [[638, 296, 87, 136, 43.1, 136.5], [727, 296, 96, 136, 48.2, 136.5], [2, 436, 86, 135, 42.7, 134.7], [825, 296, 86, 136, 42.7, 135.6]], "walk": [[106, 2, 104, 149, 51.9, 148.8], [2, 2, 102, 150, 50.9, 150.1], [316, 2, 104, 148, 51.6, 148.2], [212, 2, 102, 149, 50.9, 148.8]], "fidget": [[191, 154, 102, 140, 50.9, 140.3], [295, 154, 102, 140, 50.9, 139.7], [399, 154, 103, 140, 51.2, 139.7], [504, 154, 102, 140, 50.9, 140.3]], "sit": [[92, 296, 99, 138, 49.0, 137.7], [180, 436, 102, 131, 50.6, 131.8]], "sleep": [[2, 573, 107, 110, 53.2, 111.0]]} as const;
export type GirlAnim = keyof typeof GIRL;

/** Пикселей атласа на игровую единицу: стоящая девушка ≈ 60 единиц. */
const PX = 140 / 60;

let atlas: Pic | null = null;
let started = false;

export function loadGirlArt(): void {
  if (started || typeof Image === "undefined") return;
  started = true;
  const im = new Image();
  im.onload = () => {
    keepDecoded(im, (src) => {
      atlas = src;
    });
  };
  im.src = asset("sprites/girl.webp");
}

export function girlReady(): boolean {
  return !!atlas;
}

/** Рисует кадр i анимации a ногами в (x, y). flip — отразить (бег влево). */
export function drawGirl(ctx: CanvasRenderingContext2D, a: GirlAnim, i: number, x: number, y: number, flip = false, lift = 0, shadow = true): boolean {
  if (!atlas) return false;
  const list = GIRL[a];
  const f = list[((i % list.length) + list.length) % list.length]!;
  const [fx, fy, fw, fh, ax, ay] = f;
  const s = 1 / PX;
  ctx.save();
  if (shadow) {
    ctx.fillStyle = "rgba(14, 12, 8, 0.32)";
    ctx.beginPath();
    ctx.ellipse(x, y + 1, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.translate(x, y - lift);
  ctx.scale(flip ? -s : s, s);
  ctx.drawImage(atlas, fx, fy, fw, fh, -ax, -ay, fw, fh);
  ctx.restore();
  return true;
}
