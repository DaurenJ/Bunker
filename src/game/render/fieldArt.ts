// Нарисованная земля поля (вид строго сверху): трава трёх видов и грязь для проплешин.
import { asset } from "../asset";

const NAMES = ["field", "meadow", "desert", "mud"] as const;
export type FieldTex = (typeof NAMES)[number];
const imgs: Partial<Record<FieldTex, HTMLImageElement>> = {};
let started = false;

export function loadFieldArt(): void {
  if (started || typeof Image === "undefined") return;
  started = true;
  for (const n of NAMES) {
    const im = new Image();
    im.onload = () => {
      imgs[n] = im;
    };
    im.src = asset(`sprites/field/${n}.webp`);
  }
}

const cache = new Map<string, CanvasPattern>();

/** Узор в мировых координатах: size — сторона плитки в игровых единицах. null — картинка не готова. */
export function fieldPattern(ctx: CanvasRenderingContext2D, n: FieldTex, size: number): CanvasPattern | null {
  const im = imgs[n];
  if (!im) return null;
  const key = `${n}:${size}`;
  let p = cache.get(key);
  if (!p) {
    p = ctx.createPattern(im, "repeat") ?? undefined;
    if (!p) return null;
    const k = size / im.width;
    p.setTransform(new DOMMatrix([k, 0, 0, k, 0, 0]));
    cache.set(key, p);
  }
  return p;
}
