// Радость после босса (лист herowin): вытирает пот, кулаки, прыжок «да!», танец в две стороны, руки скрещены с подмигиванием.
// Кадр: [x, y, w, h, центрX, земляY]; на кадре прыжка ноги выше земли. Масштаб как у HERO8.
import { asset, keepDecoded, type Pic } from "../asset";
import { HERO8_PX } from "./heroArt";

const FRAMES = [
  [2, 0, 109, 169, 47.6, 167.2],
  [113, 0, 115, 172, 55.0, 170.9],
  [230, 0, 134, 174, 66.2, 204.9],
  [366, 0, 102, 171, 53.6, 169.1],
  [470, 0, 109, 168, 55.6, 166.2],
  [581, 0, 94, 172, 45.0, 170.9],
] as const;
/** Порядок кадров: пот, кулаки, прыжок, танец туда-сюда дважды, финальная поза. По 0.2 с. */
export const WIN_SEQ = [0, 1, 2, 3, 4, 3, 4, 5, 5] as const;
export const WIN_TIME = WIN_SEQ.length * 0.2;

let pic: Pic | null = null;
let started = false;

export function loadHeroWin(): void {
  if (started || typeof Image === "undefined") return;
  started = true;
  const img = new Image();
  img.onload = () => keepDecoded(img, (src) => (pic = src));
  img.src = asset("sprites/herowin.webp");
}

export const heroWinReady = () => pic !== null;

/** Рисует кадр f: ноги в (x, y), flip — зеркально (герой смотрит влево). */
export function drawHeroWin(ctx: CanvasRenderingContext2D, f: number, x: number, y: number, lift: number, flip: boolean, squash = 0): void {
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
