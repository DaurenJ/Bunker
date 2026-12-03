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
        // Распаковываем заранее: иначе первый показ картинки даёт рывок.
        void im
          .decode()
          .catch(() => {})
          .finally(() => {
            imgs[n] = im;
          });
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

// ───────── Крыши: текстура и предметы ─────────

const ROOF_TEX = ["tar", "gravel", "felt"] as const;
const ROOF_OBJ = ["ac", "tank", "hut", "dish", "antenna", "vent", "debris"] as const;
type RoofObj = (typeof ROOF_OBJ)[number];
/** Ширина предмета на крыше в игровых единицах. */
const OBJ_W: Record<RoofObj, number> = { ac: 50, tank: 44, hut: 66, dish: 36, antenna: 18, vent: 18, debris: 64 };
const roofImgs: Partial<Record<string, HTMLImageElement>> = {};
let roofStarted = false;

export function loadRoofArt(): void {
  if (roofStarted || typeof Image === "undefined") return;
  roofStarted = true;
  for (const n of [...ROOF_TEX, ...ROOF_OBJ]) {
    const im = new Image();
    im.onload = () => {
      // Распаковываем заранее: иначе первый показ картинки даёт рывок.
      void im
        .decode()
        .catch(() => {})
        .finally(() => {
          roofImgs[n] = im;
        });
    };
    im.src = asset(`sprites/city/roof/${n}.webp`);
  }
}

export function roofReady(): boolean {
  return [...ROOF_TEX, ...ROOF_OBJ].every((n) => !!roofImgs[n]);
}

/** Крыша: прямоугольник (x, y — левый верх, w, h), с бортиком и предметами. rnd — свой генератор дома. */
export function drawRoof(ctx: Ctx, roof: number, x: number, y: number, w: number, h: number, rnd: () => number): boolean {
  const tex = roofImgs[ROOF_TEX[roof % ROOF_TEX.length]!];
  if (!tex || !roofReady()) return false;
  const p = pattern(ctx, tex);
  if (!p) return false;
  // Бортик (парапет): тёмный контур и светлая кромка.
  ctx.fillStyle = "#1d2228";
  ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  ctx.fillStyle = "#8a8a84";
  ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  const m = 7;
  const sc = 180 / tex.width;
  p.setTransform(new DOMMatrix([sc, 0, 0, sc, x + rnd() * 100, y + rnd() * 100]));
  ctx.fillStyle = p;
  ctx.fillRect(x + m, y + m, w - m * 2, h - m * 2);
  // Тень бортика на крыше сверху и слева.
  ctx.fillStyle = "rgba(10,10,12,0.25)";
  ctx.fillRect(x + m, y + m, w - m * 2, 4);
  ctx.fillRect(x + m, y + m, 4, h - m * 2);
  // Предметы на крыше: стоят по низу своей картинки, сначала дальние.
  const n = 2 + Math.floor(rnd() * 3);
  const list: { k: RoofObj; px: number; py: number }[] = [];
  for (let i = 0; i < n; i++) {
    const k = ROOF_OBJ[Math.floor(rnd() * ROOF_OBJ.length)]!;
    const ow = OBJ_W[k];
    const px = x + m + ow / 2 + rnd() * Math.max(1, w - m * 2 - ow);
    const py = y + m + 44 + rnd() * Math.max(1, h - m * 2 - 50);
    if (list.some((q) => Math.abs(q.px - px) < 60 && Math.abs(q.py - py) < 50)) continue;
    list.push({ k, px, py });
  }
  list.sort((a, b) => a.py - b.py);
  for (const { k, px, py } of list) {
    const im = roofImgs[k]!;
    const ow = OBJ_W[k];
    const oh = (im.height / im.width) * ow;
    ctx.fillStyle = "rgba(10,10,12,0.28)";
    ctx.beginPath();
    ctx.ellipse(px + 4, py - 2, ow * 0.5, ow * 0.18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.drawImage(im, px - ow / 2, py - oh, ow, oh);
  }
  return true;
}
