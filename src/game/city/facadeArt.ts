// Фасады домов из повторяющихся этажей: внизу первый этаж (магазин, подъезд), выше — одинаковые этажи.
import { asset } from "../asset";
import type { Ctx } from "./model";

const STYLES = ["brick", "panel", "plaster", "office"] as const;
type Style = (typeof STYLES)[number];
const imgs: Partial<Record<string, HTMLImageElement>> = {};
let started = false;

export function loadFacadeArt(): void {
  if (started || typeof Image === "undefined") return;
  started = true;
  for (const s of STYLES) {
    for (const n of [s, `${s}-g`]) {
      const im = new Image();
      im.onload = () => {
        imgs[n] = im;
      };
      im.src = asset(`sprites/city/facade/${n}.webp`);
    }
  }
}

export function facadeReady(): boolean {
  return STYLES.every((s) => imgs[s] && imgs[`${s}-g`]);
}

// Цвет здания (tone) → стиль фасада.
const BY_TONE: Style[] = ["brick", "plaster", "panel", "brick", "office", "plaster"];

const patterns = new WeakMap<HTMLImageElement, CanvasPattern>();
function pattern(ctx: Ctx, im: HTMLImageElement): CanvasPattern | null {
  let p = patterns.get(im);
  if (!p) {
    p = ctx.createPattern(im, "repeat") ?? undefined;
    if (!p) return null;
    patterns.set(im, p);
  }
  return p;
}

/** Рисует фасад: левый край x, низ стены y, ширина w, высота h. */
export function drawFacade(ctx: Ctx, tone: number, seed: number, x: number, y: number, w: number, h: number): boolean {
  const style = BY_TONE[tone % BY_TONE.length]!;
  const up = imgs[style];
  const gr = imgs[`${style}-g`];
  if (!up || !gr) return false;
  const pu = pattern(ctx, up);
  const pg = pattern(ctx, gr);
  if (!pu || !pg) return false;
  // Этаж примерно с героя (герой ≈ 64): так дома не кажутся игрушечными.
  const floors = Math.max(1, Math.round(h / 66));
  const F = h / floors;
  const sc = F / up.height;
  // Сдвиг рисунка у каждого дома свой, чтобы соседние дома не повторяли друг друга.
  const off = (seed % 997) / 997 * up.width * sc;
  const top = y - h;
  if (floors > 1) {
    pu.setTransform(new DOMMatrix([sc, 0, 0, sc, x - off, top]));
    ctx.fillStyle = pu;
    ctx.fillRect(x, top, w, h - F);
  }
  const sg = F / gr.height;
  pg.setTransform(new DOMMatrix([sg, 0, 0, sg, x - off * 0.7, y - F]));
  ctx.fillStyle = pg;
  ctx.fillRect(x, y - F, w, F);
  ctx.strokeStyle = "#1d2228";
  ctx.lineWidth = 2;
  ctx.strokeRect(x, top, w, h);
  return true;
}
