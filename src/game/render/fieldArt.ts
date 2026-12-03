// Нарисованная земля поля (вид строго сверху): трава трёх видов и грязь для проплешин.
import { asset } from "../asset";

const NAMES = ["field", "meadow", "desert", "mud", "water"] as const;
export type FieldTex = (typeof NAMES)[number];
const imgs: Partial<Record<FieldTex, HTMLImageElement>> = {};
// Объекты поля в 3/4: бункер, деревья, кусты, камни.
const OBJS = ["bunker", "tree", "pine", "dead", "bush", "bush-small", "rocks", "ship"] as const;
export type FieldObj = (typeof OBJS)[number];
const objs: Partial<Record<FieldObj, HTMLImageElement>> = {};

export function fieldObj(n: FieldObj): HTMLImageElement | null {
  return objs[n] ?? null;
}
let started = false;

export function loadFieldArt(): void {
  if (started || typeof Image === "undefined") return;
  started = true;
  for (const n of NAMES) {
    const im = new Image();
    im.onload = () => {
      // Распаковываем заранее: иначе первый показ картинки даёт рывок.
      void im
        .decode()
        .catch(() => {})
        .finally(() => {
          imgs[n] = im;
        });
    };
    im.src = asset(`sprites/field/${n}.webp`);
  }
  for (const n of OBJS) {
    const im = new Image();
    im.onload = () => {
      // Распаковываем заранее: иначе первый показ картинки даёт рывок.
      void im
        .decode()
        .catch(() => {})
        .finally(() => {
          objs[n] = im;
        });
    };
    im.src = asset(`sprites/field/${n}.webp`);
  }
}

/**
 * Рисует объект основанием в (x, y), высотой h. lean — наклон верхушки (ветер), burn — обгорел.
 * false — картинка не готова.
 */
export function drawFieldObj(ctx: CanvasRenderingContext2D, n: FieldObj, x: number, y: number, h: number, lean = 0, burn = false, flip = false): boolean {
  const im = objs[n];
  if (!im) return false;
  const w = (im.width / im.height) * h;
  ctx.save();
  ctx.fillStyle = "rgba(10, 10, 8, 0.28)";
  ctx.beginPath();
  ctx.ellipse(x + 3, y + 2, w * 0.36, w * 0.11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(x, y);
  // Наклон: низ стоит, верх качается.
  ctx.transform(flip ? -1 : 1, 0, -lean / h, 1, 0, 0);
  if (burn) ctx.filter = "brightness(0.42) sepia(0.5)";
  ctx.drawImage(im, -w / 2, -h, w, h);
  ctx.restore();
  return true;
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
