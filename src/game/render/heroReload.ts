// Замена батарейки в бластере (лист heroreload): смотрит на бластер, батарейка выпадает, достаёт новую,
// вставляет, бластер загорается — довольно кивает, снова наготове. Кадр: [x, y, w, h, центрX, земляY].
import { asset, keepDecoded, type Pic } from "../asset";
import { HERO8_PX } from "./heroArt";

const FRAMES = [
  [2, 0, 113, 162, 47.3, 161.6],
  [117, 0, 120, 161, 50.2, 160.9],
  [239, 0, 129, 162, 50.0, 161.6],
  [370, 0, 109, 162, 45.5, 161.3],
  [481, 0, 118, 161, 48.8, 160.9],
  [601, 0, 109, 161, 45.5, 160.2],
] as const;

let pic: Pic | null = null;
let started = false;

export function loadHeroReload(): void {
  if (started || typeof Image === "undefined") return;
  started = true;
  const img = new Image();
  img.onload = () => keepDecoded(img, (src) => (pic = src));
  img.src = asset("sprites/heroreload.webp");
}

export const heroReloadReady = () => pic !== null;

export function drawHeroReload(ctx: CanvasRenderingContext2D, f: number, x: number, y: number, flip: boolean): void {
  if (!pic) return;
  const fr = FRAMES[Math.max(0, Math.min(FRAMES.length - 1, f))]!;
  const k = 1 / HERO8_PX;
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(pic, fr[0], fr[1], fr[2], fr[3], -fr[4] * k, -fr[5] * k, fr[2] * k, fr[3] * k);
  ctx.restore();
}
