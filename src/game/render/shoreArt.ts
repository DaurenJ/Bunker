// Картинки берега острова: вода (плитка), полоса пляжа и полоса скал (тянутся вдоль кромки), мелочи на берегу.
import { asset, keepDecoded, type Pic } from "../asset";

export type ShoreStrip = "beach" | "cliff";

/** Полосы берега: ширина и высота в пикселях, coast — где кромка воды (доля высоты сверху). */
export const STRIP: Record<ShoreStrip, { w: number; h: number; coast: number }> = {
  beach: { w: 884, h: 341, coast: 0.68 },
  cliff: { w: 884, h: 341, coast: 0.4 },
};

/** Мелочи на берегу: [x, y, w, h] в атласе shore-props. */
export const SHORE_PROPS = {"rockwater": [0, 0, 149, 126], "pebbles": [151, 0, 102, 88], "log": [255, 0, 130, 86], "reeds": [387, 0, 114, 146], "weedrock": [503, 0, 110, 92], "plank": [615, 0, 128, 93], "grass": [745, 0, 119, 102], "dune": [866, 0, 140, 122]} as const;
export type ShoreProp = keyof typeof SHORE_PROPS;

const pics: Partial<Record<"water" | "beach" | "cliff" | "props", Pic>> = {};
let started = false;

export function loadShoreArt(): void {
  if (started || typeof Image === "undefined") return;
  started = true;
  for (const n of ["water", "beach", "cliff", "props"] as const) {
    const im = new Image();
    im.onload = () => {
      keepDecoded(im, (src) => {
        pics[n] = src;
      });
    };
    im.src = asset(`sprites/shore/shore-${n}.webp`);
  }
}

export function shorePic(n: "water" | "beach" | "cliff" | "props"): Pic | null {
  loadShoreArt();
  return pics[n] ?? null;
}

let waterPat: { ctx: CanvasRenderingContext2D; pat: CanvasPattern } | null = null;
/** Узор воды для этого холста (создаётся один раз). */
export function waterPattern(ctx: CanvasRenderingContext2D): CanvasPattern | null {
  if (waterPat && waterPat.ctx === ctx) return waterPat.pat;
  const im = shorePic("water");
  if (!im) return null;
  const pat = ctx.createPattern(im as CanvasImageSource, "repeat");
  if (!pat) return null;
  waterPat = { ctx, pat };
  return pat;
}
