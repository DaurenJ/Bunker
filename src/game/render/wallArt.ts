// Нарисованные стены бункера: длинные полосы бетона и колонны на концах и в проёмах.
import { asset } from "../asset";
import { BUNKER_WALL_LINES, WALL_R, WALL_STEP } from "../sim/shared";

type WallImg = "h" | "v" | "pillar";
const imgs: Partial<Record<WallImg, HTMLImageElement>> = {};
let started = false;

export function loadWallArt(): void {
  if (started || typeof Image === "undefined") return;
  started = true;
  for (const n of ["h", "v", "pillar"] as const) {
    const im = new Image();
    im.onload = () => {
      imgs[n] = im;
    };
    im.src = asset(`sprites/walls/${n}.webp`);
  }
}

/** Толщина нарисованной стены в игровых единицах. */
const T = WALL_R * 2 + 4;

type Run = { x0: number; y0: number; x1: number; y1: number };

// Куски стен без проёмов — так же, как их раскладывает wallLine.
let runs: Run[] | null = null;
function wallRuns(): Run[] {
  if (runs) return runs;
  runs = [];
  for (const [x0, y0, x1, y1, gx, gy, gap] of BUNKER_WALL_LINES) {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / WALL_STEP));
    let start = -1;
    let last = -1;
    const flush = () => {
      if (start < 0) return;
      runs!.push({
        x0: x0 + ((x1 - x0) * start) / n,
        y0: y0 + ((y1 - y0) * start) / n,
        x1: x0 + ((x1 - x0) * last) / n,
        y1: y0 + ((y1 - y0) * last) / n,
      });
      start = -1;
    };
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n;
      const y = y0 + ((y1 - y0) * i) / n;
      if (gap > 0 && Math.hypot(x - gx, y - gy) < gap) {
        flush();
        continue;
      }
      if (start < 0) start = i;
      last = i;
    }
    flush();
  }
  return runs;
}

const patterns = new WeakMap<HTMLImageElement, CanvasPattern>();
function pattern(ctx: CanvasRenderingContext2D, im: HTMLImageElement): CanvasPattern | null {
  let p = patterns.get(im);
  if (!p) {
    p = ctx.createPattern(im, "repeat") ?? undefined;
    if (!p) return null;
    patterns.set(im, p);
  }
  return p;
}

/** Рисует все стены бункера. false — картинки ещё не загрузились (тогда рисуются старые блоки). */
export function drawBunkerWalls(ctx: CanvasRenderingContext2D): boolean {
  const h = imgs.h;
  const v = imgs.v;
  const pil = imgs.pillar;
  if (!h || !v || !pil) return false;
  const ph = pattern(ctx, h);
  const pv = pattern(ctx, v);
  if (!ph || !pv) return false;
  const half = T / 2;
  const ends: [number, number][] = [];
  ctx.save();
  for (const r of wallRuns()) {
    const horiz = Math.abs(r.y1 - r.y0) <= Math.abs(r.x1 - r.x0);
    const xa = Math.min(r.x0, r.x1);
    const xb = Math.max(r.x0, r.x1);
    const ya = Math.min(r.y0, r.y1);
    const yb = Math.max(r.y0, r.y1);
    if (horiz) {
      const sc = T / h.height;
      ph.setTransform(new DOMMatrix([sc, 0, 0, sc, xa - half, r.y0 - half]));
      ctx.fillStyle = ph;
      ctx.fillRect(xa - half, r.y0 - half, xb - xa + T, T);
    } else {
      const sc = T / v.width;
      pv.setTransform(new DOMMatrix([sc, 0, 0, sc, r.x0 - half, ya - half]));
      ctx.fillStyle = pv;
      ctx.fillRect(r.x0 - half, ya - half, T, yb - ya + T);
    }
    ends.push([r.x0, r.y0], [r.x1, r.y1]);
  }
  // Колонны на концах кусков: закрывают углы, стыки и края проёмов.
  const seen = new Set<string>();
  const pw = T + 6;
  const phh = (pil.height / pil.width) * pw;
  for (const [x, y] of ends) {
    const key = `${Math.round(x)},${Math.round(y)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    ctx.drawImage(pil, x - pw / 2, y - phh / 2, pw, phh);
  }
  ctx.restore();
  return true;
}
