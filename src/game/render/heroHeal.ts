// Аптечка (лист heroheal): достаёт, открывает, клеит пластырь, бросает аптечку, потягивается с сердечками, большой палец.
// Кадр: [x, y, w, h, центрX, земляY]. Масштаб как у HERO8.
import { asset, keepDecoded, type Pic } from "../asset";
import { HERO8_PX } from "./heroArt";

const FRAMES = [
  [2, 0, 96, 162, 53.2, 160.4],
  [100, 0, 90, 161, 44.9, 160.0],
  [192, 0, 94, 162, 36.7, 160.4],
  [288, 0, 157, 180, 48.9, 178.1],
  [447, 0, 112, 183, 47.4, 181.7],
  [561, 0, 102, 162, 40.7, 160.4],
] as const;
/** Сколько длится вся анимация (с). */
export const HEAL_TIME = 0.9;

let pic: Pic | null = null;
let started = false;

export function loadHeroHeal(): void {
  if (started || typeof Image === "undefined") return;
  started = true;
  const img = new Image();
  img.onload = () => keepDecoded(img, (src) => (pic = src));
  img.src = asset("sprites/heroheal.webp");
}

export const heroHealReady = () => pic !== null;

/** Рисует кадр f: ноги в (x, y), flip — зеркально (герой смотрит влево). */
export function drawHeroHeal(ctx: CanvasRenderingContext2D, f: number, x: number, y: number, lift: number, flip: boolean, squash = 0): void {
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
