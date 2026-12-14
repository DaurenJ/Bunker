// Подобранное летит в свой значок наверху экрана: опыт — в кольцо уровня, аптечка — в сердца, оружие — в плашку оружия.
// Рисуется в экранных координатах поверх мира; куда лететь, берём из HUD (data-fly) раз в полсекунды.
import type { Sim } from "../world";

const DUR = 0.55;
const targets: { x: number; y: number }[] = [
  { x: 0, y: 0 },
  { x: 0, y: 0 },
  { x: 0, y: 0 },
];
let readAt = -1;

function readTargets(canvas: HTMLCanvasElement, w: number, h: number) {
  const now = performance.now();
  if (now - readAt < 500) return;
  readAt = now;
  const base = canvas.getBoundingClientRect();
  const sx = w / Math.max(1, base.width);
  const sy = h / Math.max(1, base.height);
  (["xp", "heart", "gun"] as const).forEach((key, i) => {
    const el = typeof document !== "undefined" ? document.querySelector(`[data-fly="${key}"]`) : null;
    if (el) {
      const r = el.getBoundingClientRect();
      targets[i] = { x: (r.left + r.width / 2 - base.left) * sx, y: (r.top + r.height / 2 - base.top) * sy };
    } else targets[i] = { x: w - 40 - i * 50, y: 40 + (i === 2 ? 50 : 0) };
  });
}

const COLORS = ["#7dffb0", "#ff5a6e", "#ffd34a"];

export function drawFlyers(ctx: CanvasRenderingContext2D, sim: Sim, cam: { x: number; y: number; zoom: number }, w: number, h: number) {
  if (!sim.flyers.length) return;
  readTargets(ctx.canvas, w, h);
  const now = sim.player.time;
  ctx.save();
  for (const f of sim.flyers) {
    const k = (now - f.at) / DUR;
    if (k < 0 || k > 1.25) continue;
    const tg = targets[f.k]!;
    const sx = w / 2 + (f.x - cam.x) * cam.zoom;
    const sy = h / 2 + (f.y - cam.y) * cam.zoom;
    const col = COLORS[f.k]!;
    if (k >= 1) {
      // Долетел: вспышка-кольцо вокруг значка.
      const q = (k - 1) / 0.25;
      ctx.globalAlpha = 1 - q;
      ctx.strokeStyle = col;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(tg.x, tg.y, 10 + q * 16, 0, Math.PI * 2);
      ctx.stroke();
      continue;
    }
    // Дуга: сначала чуть вверх и в сторону, потом быстро в значок.
    const e = k * k * (3 - 2 * k);
    const cx = (sx + tg.x) / 2 + (sx < tg.x ? -60 : 60);
    const cy = Math.min(sy, tg.y) - 40;
    const u = 1 - e;
    const x = u * u * sx + 2 * u * e * cx + e * e * tg.x;
    const y = u * u * sy + 2 * u * e * cy + e * e * tg.y;
    const r = (f.k === 0 ? 5 : 8) * (1 - k * 0.3);
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(x, y, r * 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    if (f.k === 1) {
      // Сердечко.
      ctx.beginPath();
      ctx.moveTo(x, y + r);
      ctx.bezierCurveTo(x - r * 1.6, y - r * 0.2, x - r * 0.7, y - r * 1.4, x, y - r * 0.5);
      ctx.bezierCurveTo(x + r * 0.7, y - r * 1.4, x + r * 1.6, y - r * 0.2, x, y + r);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
