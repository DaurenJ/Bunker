// Листы героя от художника: ранение (herohurt), падение без сил (herofaint), посадка в машину (herocarin).
// Кадр: [x, y, w, h, центрX, земляY]; масштаб как у HERO8.
import { asset, keepDecoded, type Pic } from "../asset";
import { HERO8_PX } from "./heroArt";

type Fr = readonly (readonly [number, number, number, number, number, number])[];
const SHEETS: Record<"hurt" | "faint" | "car", { src: string; frames: Fr }> = {
  hurt: {
    src: "sprites/herohurt.webp",
    frames: [[2, 0, 113, 177, 56.4, 176.0], [117, 0, 131, 175, 65.5, 175.0], [250, 0, 120, 172, 53.1, 172.0], [372, 0, 119, 176, 59.4, 174.7]],
  },
  faint: {
    src: "sprites/herofaint.webp",
    frames: [[2, 0, 149, 213, 76.4, 212.3], [153, 0, 139, 181, 68.8, 180.1], [294, 0, 158, 161, 78.7, 160.5], [454, 0, 177, 128, 88.5, 127.8], [633, 0, 152, 131, 72.2, 129.6], [787, 0, 147, 144, 73.1, 142.1]],
  },
  car: {
    src: "sprites/herocarin.webp",
    frames: [[2, 0, 132, 188, 65.8, 187.2], [136, 0, 137, 182, 68.3, 181.4], [275, 0, 123, 194, 61.4, 191.3], [400, 0, 112, 174, 55.6, 173.9], [514, 0, 122, 166, 60.6, 165.6], [638, 0, 127, 167, 63.5, 166.4]],
  },
};
export type HeroSheet = keyof typeof SHEETS;

const pics: Partial<Record<HeroSheet, Pic>> = {};
let started = false;

export function loadHeroSheets(): void {
  if (started || typeof Image === "undefined") return;
  started = true;
  for (const k of Object.keys(SHEETS) as HeroSheet[]) {
    const img = new Image();
    img.onload = () => keepDecoded(img, (src) => (pics[k] = src));
    img.src = asset(SHEETS[k].src);
  }
}

export const sheetReady = (k: HeroSheet) => !!pics[k];
export const sheetLen = (k: HeroSheet) => SHEETS[k].frames.length;

/** Кадр f листа k ногами в (x, y), с тенью; flip — смотрит влево. */
export function drawHeroSheet(ctx: CanvasRenderingContext2D, k: HeroSheet, f: number, x: number, y: number, flip: boolean, shadow = 22): void {
  const pic = pics[k];
  if (!pic) return;
  const frames = SHEETS[k].frames;
  const fr = frames[Math.max(0, Math.min(frames.length - 1, Math.floor(f)))]!;
  const s = 1 / HERO8_PX;
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ctx.beginPath();
  ctx.ellipse(x, y - 2, shadow, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(pic, fr[0], fr[1], fr[2], fr[3], -fr[4] * s, -fr[5] * s, fr[2] * s, fr[3] * s);
  ctx.restore();
}
