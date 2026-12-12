// Герой скучает (лист heroidle): стоит, косится влево, вправо, зевает, чешет каску, потягивается.
// Кадр: [x, y, w, h, центрX, земляY]. Масштаб как у HERO8.
import { asset, keepDecoded, type Pic } from "../asset";
import { HERO8_PX } from "./heroArt";

const FRAMES = [
  [2, 0, 97, 174, 48.9, 172.7],
  [101, 0, 95, 172, 50.7, 170.9],
  [198, 0, 95, 174, 51.0, 172.3],
  [295, 0, 94, 173, 52.1, 171.6],
  [391, 0, 110, 174, 65.5, 172.3],
  [503, 0, 108, 174, 49.6, 172.7],
] as const;
/** Сколько стоять без дела, прежде чем заскучать (с). */
export const IDLE_AFTER = 3;
/** Цикл скуки: смотрит по сторонам, зевает, чешет каску, потягивается. По 0.4 с на шаг. */
const IDLE_SEQ = [0, 1, 1, 0, 2, 2, 0, 0, 3, 3, 3, 0, 4, 4, 0, 0, 5, 5, 5, 0, 0, 0] as const;
export function idleFrame(t: number): number {
  return IDLE_SEQ[Math.floor(t / 0.4) % IDLE_SEQ.length]!;
}

let pic: Pic | null = null;
let started = false;

export function loadHeroIdle(): void {
  if (started || typeof Image === "undefined") return;
  started = true;
  const img = new Image();
  img.onload = () => keepDecoded(img, (src) => (pic = src));
  img.src = asset("sprites/heroidle.webp");
}

export const heroIdleReady = () => pic !== null;

/** Рисует кадр f: ноги в (x, y), flip — зеркально (герой смотрит влево). */
export function drawHeroIdle(ctx: CanvasRenderingContext2D, f: number, x: number, y: number, lift: number, flip: boolean, squash = 0): void {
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
