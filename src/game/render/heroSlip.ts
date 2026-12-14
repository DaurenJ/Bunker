// Падение на банане (лист heroslip): нога уехала, летит (бластер вверх), шлёпнулся с пылью, лежит со звёздами,
// садится и трёт каску, встаёт на колено и хватает бластер. Кадр: [x, y, w, h, центрX, земляY].
import { asset, keepDecoded, type Pic } from "../asset";
import { HERO8_PX } from "./heroArt";

const FRAMES = [
  [2, 0, 151, 185, 70.3, 185.0],
  [155, 0, 220, 218, 78.7, 217.8],
  [377, 0, 179, 124, 89.1, 121.7],
  [558, 0, 178, 146, 88.9, 145.4],
  [738, 0, 144, 153, 72.0, 152.6],
  [884, 0, 147, 149, 73.2, 148.3],
] as const;
/** Когда (с от начала падения) начинается каждый кадр. */
export const SLIP_AT = [0, 0.16, 0.3, 0.5, 1.08, 1.32] as const;

let pic: Pic | null = null;
let started = false;

export function loadHeroSlip(): void {
  if (started || typeof Image === "undefined") return;
  started = true;
  const img = new Image();
  img.onload = () => keepDecoded(img, (src) => (pic = src));
  img.src = asset("sprites/heroslip.webp");
}

export const heroSlipReady = () => pic !== null;

/** Кадр по времени от начала падения. */
export function slipFrame(e: number): number {
  let f = 0;
  for (let i = 0; i < SLIP_AT.length; i++) if (e >= SLIP_AT[i]!) f = i;
  return f;
}

export function drawHeroSlip(ctx: CanvasRenderingContext2D, f: number, x: number, y: number, flip: boolean, squash = 0): void {
  if (!pic) return;
  const fr = FRAMES[Math.max(0, Math.min(FRAMES.length - 1, f))]!;
  const k = 1 / HERO8_PX;
  ctx.save();
  ctx.translate(x, y);
  if (squash) ctx.scale(1 + squash * 0.4, 1 - squash);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(pic, fr[0], fr[1], fr[2], fr[3], -fr[4] * k, -fr[5] * k, fr[2] * k, fr[3] * k);
  ctx.restore();
}
