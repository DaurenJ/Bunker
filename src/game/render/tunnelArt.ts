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
  // Только то, что на экране: туннель длинный, раньше каждый кадр рисовались все плитки на всю глубину.
  const m = ctx.getTransform();
  const vt = -m.f / m.d - 40;
  const vb = vt + ctx.canvas.height / m.d + 80;
  const rs = rh - 0.5;
  const ws = wh - 0.5;
  const ry0 = y0 + Math.max(0, Math.floor((vt - y0 - rh) / rs)) * rs;
  const wy0 = y0 + Math.max(0, Math.floor((vt - y0 - wh * 1.3) / ws)) * ws;
  const end = Math.min(y1, vb + wh);
  for (let y = ry0; y < Math.min(y1, vb); y += rs) ctx.drawImage(road, -ROAD_HALF, y, ROAD_HALF * 2, rh);
  for (let y = wy0; y < end; y += ws) {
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


let beyond: CanvasPattern | null = null;

/**
 * Бетон за стенами: гладкая часть стены (без ламп и трубы) уходит дальше в стороны,
 * чуть темнея, — будто стена продолжается, а что за ней, не видно.
 */
export function drawTunnelBeyond(ctx: CanvasRenderingContext2D, y0: number, y1: number): boolean {
  if (!road || !wall) return false;
  const k = (ROAD_HALF * 2) / road.width;
  if (!beyond) {
    // Полоса гладкого бетона и её зеркало рядом — плитка без шва.
    const sx = Math.round(wall.width * 0.5);
    const sw = wall.width - sx;
    const c = document.createElement("canvas");
    c.width = sw * 2;
    c.height = wall.height;
    const g = c.getContext("2d");
    if (!g) return false;
    g.drawImage(wall, sx, 0, sw, wall.height, 0, 0, sw, wall.height);
    g.save();
    g.translate(sw * 2, 0);
    g.scale(-1, 1);
    g.drawImage(wall, sx, 0, sw, wall.height, 0, 0, sw, wall.height);
    g.restore();
    beyond = ctx.createPattern(c, "repeat");
    if (!beyond) return false;
  }
  const edge = TUNNEL_ART_HALF;
  // По высоте — только видимая часть экрана, по ширине — до края экрана.
  const m = ctx.getTransform();
  const vt = -m.f / m.d - 20;
  const vb = vt + ctx.canvas.height / m.d + 40;
  y0 = Math.max(y0, vt);
  y1 = Math.min(y1, vb);
  if (y1 <= y0) return true;
  const span = Math.max(440, Math.min(3000, Math.abs(-m.e / m.a) + ctx.canvas.width / m.a));
  beyond.setTransform(new DOMMatrix().translate(edge, 0).scale(k, k));
  ctx.fillStyle = beyond;
  ctx.fillRect(edge - 1, y0, span, y1 - y0);
  ctx.fillRect(-edge - span, y0, span + 1, y1 - y0);
  // Чем дальше от дороги, тем темнее.
  for (const side of [-1, 1]) {
    const x0 = side * edge;
    const x1 = side * (edge + 420);
    const gr = ctx.createLinearGradient(x0, 0, x1, 0);
    gr.addColorStop(0, "rgba(8, 7, 6, 0)");
    gr.addColorStop(1, "rgba(8, 7, 6, 0.55)");
    ctx.fillStyle = gr;
    ctx.fillRect(Math.min(x0, x1), y0, 420, y1 - y0);
    ctx.fillStyle = "rgba(8, 7, 6, 0.55)";
    ctx.fillRect(side > 0 ? edge + 420 : -edge - span, y0, span - 420, y1 - y0);
  }
  return true;
}
