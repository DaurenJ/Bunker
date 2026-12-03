// Нарисованные дорога и стены туннеля. Обе картинки бесшовные по вертикали — кладём плиткой.
import { asset } from "../asset";

let road: HTMLImageElement | null = null;
let wall: HTMLImageElement | null = null;
let started = false;

export function loadTunnelArt(): void {
  if (started || typeof Image === "undefined") return;
  started = true;
  const r = new Image();
  r.onload = () => {
    // Распаковываем заранее: иначе первый показ картинки даёт рывок.
    void r
      .decode()
      .catch(() => {})
      .finally(() => {
        road = r;
      });
  };
  r.src = asset("sprites/tunnel/road.webp");
  const w = new Image();
  w.onload = () => {
    // Распаковываем заранее: иначе первый показ картинки даёт рывок.
    void w
      .decode()
      .catch(() => {})
      .finally(() => {
        wall = w;
      });
  };
  w.src = asset("sprites/tunnel/wall.webp");
}

/** Половина ширины дороги с тротуарами: стена начинается сразу за ней. */
export const ROAD_HALF = 130;
/** Половина ширины вместе со стенами (стена — 128 px картинки в масштабе дороги). */
export const TUNNEL_ART_HALF = ROAD_HALF + Math.round((128 * ROAD_HALF * 2) / 396);

/** Рисует дорогу и стены от y0 до y1. false — картинки ещё не загружены. */
export function drawTunnelArt(ctx: CanvasRenderingContext2D, y0: number, y1: number): boolean {
  if (!road || !wall) return false;
  const k = (ROAD_HALF * 2) / road.width;
  const rh = road.height * k;
  const ww = wall.width * k;
  const wh = wall.height * k;
  ctx.save();
  ctx.beginPath();
  ctx.rect(-ROAD_HALF - ww, y0, (ROAD_HALF + ww) * 2, y1 - y0);
  ctx.clip();
  for (let y = y0; y < y1; y += rh - 0.5) ctx.drawImage(road, -ROAD_HALF, y, ROAD_HALF * 2, rh);
  for (let y = y0; y < y1; y += wh - 0.5) {
    ctx.drawImage(wall, ROAD_HALF, y, ww, wh);
    // левая стена — зеркально, со сдвигом, чтобы лампы не стояли друг напротив друга
    ctx.save();
    ctx.scale(-1, 1);
    ctx.drawImage(wall, ROAD_HALF, y - wh * 0.78, ww, wh);
    ctx.drawImage(wall, ROAD_HALF, y + wh * 0.22, ww, wh);
    ctx.restore();
  }
  ctx.restore();
  return true;
}
