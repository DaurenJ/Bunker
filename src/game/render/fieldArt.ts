// Нарисованная земля поля (вид строго сверху): трава трёх видов и грязь для проплешин.
import { asset, burntPic, hot } from "../asset";

const NAMES = ["field", "meadow", "desert", "mud", "water"] as const;
export type FieldTex = (typeof NAMES)[number];
const imgs: Partial<Record<FieldTex, HTMLImageElement | HTMLCanvasElement>> = {};

/** Дневной свет: картинки земли тёмные, осветляем их один раз при загрузке (в кадре это ничего не стоит). */
function brighten(im: HTMLImageElement): HTMLImageElement | HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = im.naturalWidth || im.width;
  c.height = im.naturalHeight || im.height;
  const g = c.getContext("2d", { willReadFrequently: true });
  if (!g || !c.width || !c.height) return im;
  g.drawImage(im, 0, 0);
  try {
    const d = g.getImageData(0, 0, c.width, c.height);
    const a = d.data;
    for (let i = 0; i < a.length; i += 4) {
      a[i] = Math.min(255, a[i]! * 1.22 + 16);
      a[i + 1] = Math.min(255, a[i + 1]! * 1.22 + 16);
      a[i + 2] = Math.min(255, a[i + 2]! * 1.16 + 12);
    }
    g.putImageData(d, 0, 0);
  } catch {
    return im;
  }
  return c;
}
// Объекты поля в 3/4: бункер, деревья, кусты, камни.
const OBJS = ["bunker", "tree", "pine", "dead", "bush", "bush-small", "rocks", "ship", "fence", "fence-broken", "brazier", "firebarrel", "flowers-1", "flowers-2"] as const;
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
          imgs[n] = n === "water" ? im : brighten(im);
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
  ctx.drawImage(burn ? burntPic(im, "brightness(0.42) sepia(0.5)") : hot(im), -w / 2, -h, w, h);
  ctx.restore();
  return true;
}

/** Картинка земли загружена: ею закрывается весь экран. */
export function fieldGroundReady(n: FieldTex): boolean {
  return !!imgs[n];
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
