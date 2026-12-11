// Картинки сюжета: находки на земле, лаборатория в бункере, укрепления у бункера, Вера с гаечным ключом.
import { asset, keepDecoded, type Pic } from "../asset";
import type { Sim } from "../world";

type Ctx = CanvasRenderingContext2D;

/** [x, y, w, h] в атласах. */
export const ITEMS = [[0, 0, 97, 110], [99, 0, 95, 110], [196, 0, 98, 110], [296, 0, 70, 110], [368, 0, 110, 102], [480, 0, 103, 110], [585, 0, 110, 101], [697, 0, 98, 110]] as const;
/** Лаборатория: 0 капсула разбитая, 1 капсула с жидкостью, 2 носилки, 3 чемоданы, 4 терминал, 5 перевёрнутый стол, 6 шкафчик. */
export const LAB = [[0, 0, 107, 212], [109, 0, 107, 212], [218, 0, 151, 163], [371, 0, 153, 148], [526, 0, 158, 176], [686, 0, 164, 165], [852, 0, 106, 198]] as const;
/** Укрепления: 0 мешки, 1 мешки порваны, 2 забор, 3 забор повален, 4 сломанная турель. */
export const FORT = [[0, 0, 187, 130], [189, 0, 189, 136], [380, 0, 189, 165], [571, 0, 216, 128], [789, 0, 169, 232]] as const;
/** Вера с ключом: [x, y, w, h, центрX, низ]; 0–1 стоит, 2–5 замах. */
export const WRENCH = [[0, 0, 128, 177, 50.8, 176.8], [130, 0, 159, 171, 81.2, 171.0], [291, 0, 163, 180, 55.6, 180.0], [456, 0, 163, 178, 71.8, 177.3], [621, 0, 163, 172, 76.7, 171.5], [786, 0, 147, 168, 89.8, 167.8]] as const;

const pics: Partial<Record<"items" | "lab" | "fort" | "wrench", Pic>> = {};
let started = false;
export function loadStoryArt(): void {
  if (started || typeof Image === "undefined") return;
  started = true;
  const files = { items: "story-items", lab: "story-lab", fort: "story-fort", wrench: "vera-wrench" } as const;
  for (const [k, f] of Object.entries(files) as [keyof typeof files, string][]) {
    const im = new Image();
    im.onload = () => keepDecoded(im, (src) => (pics[k] = src));
    im.src = asset(`sprites/story/${f}.webp`);
  }
}
function pic(k: "items" | "lab" | "fort" | "wrench"): Pic | null {
  loadStoryArt();
  return pics[k] ?? null;
}

/** Картинка из атласа: низ по центру в (x, y), ширина w мировых единиц. */
export function drawCell(ctx: Ctx, k: "items" | "lab" | "fort", cell: readonly number[], x: number, y: number, w: number, flip = false): boolean {
  const im = pic(k);
  if (!im) return false;
  const [sx, sy, sw, sh] = cell as [number, number, number, number];
  const h = (sh / sw) * w;
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(im as CanvasImageSource, sx, sy, sw, sh, -w / 2, -h, w, h);
  ctx.restore();
  return true;
}

/** Находки на земле: покачиваются, вокруг тёплое свечение и луч, чтобы их было видно в бою. */
export function drawFinds(ctx: Ctx, sim: Sim, t: number): void {
  for (const f of sim.finds) {
    const bob = Math.sin(t * 3 + f.x) * 2.5;
    const pulse = 0.5 + 0.5 * Math.sin(t * 4 + f.y);
    const g = ctx.createRadialGradient(f.x, f.y, 2, f.x, f.y, 30);
    g.addColorStop(0, `rgba(255, 220, 130, ${(0.35 + pulse * 0.25).toFixed(3)})`);
    g.addColorStop(1, "rgba(255, 220, 130, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, 30, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(255, 236, 170, ${(0.12 + pulse * 0.1).toFixed(3)})`;
    ctx.fillRect(f.x - 2, f.y - 70, 4, 62);
    drawCell(ctx, "items", ITEMS[f.icon]!, f.x, f.y + 4 + bob - 4, 26);
  }
}

/** Вера с ключом: кадр по замаху, низ по центру в (x, y), рост ≈ 58 единиц. */
export function drawVeraWrench(ctx: Ctx, frame: number, x: number, y: number, flip: boolean): boolean {
  const im = pic("wrench");
  if (!im) return false;
  const [sx, sy, sw, sh, ax, ay] = WRENCH[((frame % 6) + 6) % 6]!;
  const k = 58 / 177;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -k : k, k);
  ctx.drawImage(im as CanvasImageSource, sx, sy, sw, sh, -ax, -ay, sw, sh);
  ctx.restore();
  return true;
}
