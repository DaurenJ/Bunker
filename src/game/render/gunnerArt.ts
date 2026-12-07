// Механик за турелью: сидит на табурете, держит ручки. Вид со спины (турель смотрит вверх) и спереди.
// Кадр: [x, y, w, h, центрX, низY] в пикселях атласа. 0–1 — покой, 2–5 — отдача, 6–7 — оглядывается.
import { asset, keepDecoded, type Pic } from "../asset";

export const GUNNER = {"back": [[0, 0, 83, 143, 45.7, 143.0], [85, 0, 82, 143, 45.3, 143.0], [169, 0, 88, 143, 50.4, 143.0], [259, 0, 92, 150, 55.3, 150.0], [353, 0, 88, 143, 51.2, 143.0], [443, 0, 87, 143, 49.7, 143.0], [532, 0, 80, 142, 39.2, 141.6], [614, 0, 79, 144, 40.3, 143.4]], "front": [[695, 0, 87, 146, 44.6, 145.2], [784, 0, 88, 146, 44.9, 145.2], [874, 0, 87, 146, 44.4, 145.2], [0, 152, 89, 150, 46.2, 150.0], [91, 152, 88, 147, 45.0, 146.9], [181, 152, 87, 146, 44.6, 145.2], [270, 152, 91, 148, 43.7, 147.8], [363, 152, 86, 146, 44.2, 145.2]]};

/** Пикселей атласа на игровую единицу: сидящая механик ≈ 46 единиц. */
const PX = 150 / 46;

let atlas: Pic | null = null;
let started = false;

export function loadGunnerArt(): void {
  if (started || typeof Image === "undefined") return;
  started = true;
  const im = new Image();
  im.onload = () => {
    keepDecoded(im, (src) => {
      atlas = src;
    });
  };
  im.src = asset("sprites/gunner.webp");
}

/** Рисует кадр i вида view низом (табуретом) в (x, y), k — масштаб. */
export function drawGunner(ctx: CanvasRenderingContext2D, view: "back" | "front", i: number, x: number, y: number, k = 1, flip = false): boolean {
  if (!atlas) return false;
  const list = GUNNER[view];
  const f = list[((i % list.length) + list.length) % list.length]!;
  const [fx, fy, fw, fh, ax, ay] = f as [number, number, number, number, number, number];
  const s = k / PX;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -s : s, s);
  ctx.drawImage(atlas, fx, fy, fw, fh, -ax, -ay, fw, fh);
  ctx.restore();
  return true;
}
