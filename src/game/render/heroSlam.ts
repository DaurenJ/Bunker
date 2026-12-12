// Супер-удар героя (лист heroslam): присел, прыжок, верх прыжка, падение кулаком вниз, удар с пылью, встаёт с ухмылкой.
// Кадр: [x, y, w, h, центрX, земляY] — точка на земле под героем (на кадре удара — под кулаком). Масштаб как у HERO8.
import { asset, keepDecoded, type Pic } from "../asset";
import { HERO8_PX } from "./heroArt";

const FRAMES = [
  [2, 0, 115, 137, 52.3, 125.1],
  [119, 0, 117, 161, 58.5, 160.2],
  [238, 0, 125, 159, 62.5, 159.0],
  [365, 0, 116, 177, 54.8, 171.0],
  [483, 0, 152, 146, 89.6, 125.5],
  [637, 0, 105, 160, 57.1, 159.4],
] as const;

let pic: Pic | null = null;
let started = false;

export function loadHeroSlam(): void {
  if (started || typeof Image === "undefined") return;
  started = true;
  const img = new Image();
  img.onload = () => keepDecoded(img, (src) => (pic = src));
  img.src = asset("sprites/heroslam.webp");
}

export const heroSlamReady = () => pic !== null;

/** Рисует кадр f: ноги в (x, y), поднят на lift, flip — зеркально (герой смотрит влево). */
export function drawHeroSlam(ctx: CanvasRenderingContext2D, f: number, x: number, y: number, lift: number, flip: boolean, squash = 0): void {
  if (!pic) return;
  const fr = FRAMES[Math.max(0, Math.min(FRAMES.length - 1, f))]!;
  const k = 1 / HERO8_PX;
  ctx.save();
  ctx.translate(x, y - lift);
  if (squash) ctx.scale(1 + squash * 0.5, 1 - squash);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(pic, fr[0], fr[1], fr[2], fr[3], -fr[4] * k, -fr[5] * k, fr[2] * k, fr[3] * k);
  ctx.restore();
}
