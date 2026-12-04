// Нарисованные стены бункера: длинные полосы бетона и колонны на концах и в проёмах.
import { asset } from "../asset";
import { BUNKER_WALL_LINES, WALL_R, WALL_STEP } from "../sim/shared";

type WallImg = "h" | "v" | "pillar" | "h3" | "v3" | "vend3";
const imgs: Partial<Record<WallImg, HTMLImageElement>> = {};
let started = false;

export function loadWallArt(): void {
  if (started || typeof Image === "undefined") return;
  started = true;
  for (const n of ["h", "v", "pillar", "h3", "v3", "vend3"] as const) {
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
    im.src = asset(`sprites/walls/${n}.webp`);
  }
}

/** Толщина нарисованной стены в игровых единицах. */
const T = WALL_R * 2 + 4;

type Run = { x0: number; y0: number; x1: number; y1: number; gapBefore: boolean };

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
        gapBefore: start > 0,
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

/** Глубина верха стены и высота её передней стороны (вид 3/4). */
const T3 = 34;
const F3 = Math.round((T3 * 104) / 81);

/**
 * Стены в 3/4: стена растёт вверх от пола. У горизонтальных видна передняя сторона и верх над ней,
 * у вертикальных — только верх (поднят на высоту стены) и торец там, где стена обрывается.
 */
function drawWalls34(ctx: CanvasRenderingContext2D): boolean {
  const h = imgs.h3;
  const v = imgs.v3;
  const end = imgs.vend3;
  if (!h || !v || !end) return false;
  const ph = pattern(ctx, h);
  const pv = pattern(ctx, v);
  if (!ph || !pv) return false;
  const half = WALL_R;
  const all = wallRuns();
  const isH = (r: Run) => Math.abs(r.y1 - r.y0) <= Math.abs(r.x1 - r.x0);
  ctx.save();
  // Сначала вертикальные: их нижние концы закроют горизонтальные стены.
  for (const r of all) {
    if (isH(r)) continue;
    const ya = Math.min(r.y0, r.y1);
    const yb = Math.max(r.y0, r.y1);
    // Верх после прохода не поднимаем — иначе проход «закроется».
    const top = r.gapBefore ? ya - half : ya - half - F3;
    const bottom = yb + half - F3;
    const sc = T3 / v.width;
    pv.setTransform(new DOMMatrix([sc, 0, 0, sc, r.x0 - T3 / 2, top]));
    ctx.fillStyle = pv;
    ctx.fillRect(r.x0 - T3 / 2, top, T3, bottom - top);
    ctx.drawImage(end, r.x0 - T3 / 2, bottom, T3, F3);
    ctx.strokeStyle = "#1d2228";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(r.x0 - T3 / 2, top, T3, bottom + F3 - top);
  }
  const hs = all.filter(isH).sort((a, b) => a.y0 - b.y0);
  for (const r of hs) {
    const xa = Math.min(r.x0, r.x1) - half;
    const xb = Math.max(r.x0, r.x1) + half;
    const base = r.y0 + half;
    const top = base - F3 - T3;
    const sc = (T3 + F3) / h.height;
    ph.setTransform(new DOMMatrix([sc, 0, 0, sc, xa, top]));
    ctx.fillStyle = ph;
    ctx.fillRect(xa, top, xb - xa, T3 + F3);
    ctx.strokeStyle = "#1d2228";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(xa, top, xb - xa, T3 + F3);
  }
  ctx.restore();
  return true;
}

/**
 * Второй проход после героя и зомби: горизонтальные стены закрывают тех, кто стоит за ними (севернее),
 * но не тех, кто стоит перед стеной — их прямоугольники вырезаются из клипа.
 */
export function drawBunkerWallsFront(ctx: CanvasRenderingContext2D, bodies: { x: number; y: number }[]): void {
  const h = imgs.h3;
  if (!h || !imgs.v3 || !imgs.vend3) return;
  const ph = pattern(ctx, h);
  if (!ph) return;
  const half = WALL_R;
  const sc = (T3 + F3) / h.height;
  for (const r of wallRuns()) {
    if (Math.abs(r.y1 - r.y0) > Math.abs(r.x1 - r.x0)) continue;
    const xa = Math.min(r.x0, r.x1) - half;
    const xb = Math.max(r.x0, r.x1) + half;
    const base = r.y0 + half;
    const top = base - F3 - T3;
    // Есть ли кто-то за стеной, кого она должна закрыть.
    if (!bodies.some((b) => b.y < base && b.y > top - 10 && b.x > xa - 40 && b.x < xb + 40)) continue;
    ctx.save();
    ctx.beginPath();
    ctx.rect(xa, top, xb - xa, T3 + F3);
    for (const b of bodies) {
      if (b.y >= base && b.y - 90 < base && b.x > xa - 40 && b.x < xb + 40) ctx.rect(b.x - 40, b.y - 90, 80, 96);
    }
    ctx.clip("evenodd");
    ph.setTransform(new DOMMatrix([sc, 0, 0, sc, xa, top]));
    ctx.fillStyle = ph;
    ctx.fillRect(xa, top, xb - xa, T3 + F3);
    ctx.strokeStyle = "#1d2228";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(xa, top, xb - xa, T3 + F3);
    ctx.restore();
  }
}

/** Рисует все стены бункера. false — картинки ещё не загрузились (тогда рисуются старые блоки). */
/** Какие картинки стен готовы: 2 — в 3/4, 1 — старые сверху, 0 — никакие. */
export function bunkerWallArt(): number {
  if (imgs.h3 && imgs.v3 && imgs.vend3) return 2;
  return imgs.h && imgs.v && imgs.pillar ? 1 : 0;
}

export function drawBunkerWalls(ctx: CanvasRenderingContext2D): boolean {
  if (drawWalls34(ctx)) return true;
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
