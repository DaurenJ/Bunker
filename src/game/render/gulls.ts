// Чайки над водой у моста (у «причала» острова): кружат по своим кругам в мире, видны, только когда камера рядом.
import { asset, hot } from "../asset";
import { BRIDGE_X, BRIDGE_Y0 } from "../sim/shared";
import type { Sim } from "../world";

let img: HTMLImageElement | null = null;
let started = false;
function load() {
  if (started || typeof Image === "undefined") return;
  started = true;
  const im = new Image();
  im.onload = () => (img = im);
  im.src = asset("sprites/gull.webp");
}

/** Круги: центр (смещение от устья моста), радиус по x/y, скорость, сдвиг фазы. */
const LOOPS: [number, number, number, number, number, number][] = [
  [-230, 150, 120, 60, 0.42, 0],
  [210, 190, 140, 70, -0.36, 2.1],
  [-40, 280, 170, 80, 0.3, 4.2],
];

export function drawGulls(ctx: CanvasRenderingContext2D, sim: Sim, t: number): void {
  if (sim.indoors || sim.ship || sim.light > 0.45) return;
  load();
  if (!img) return;
  const cell = img.width / 4;
  const size = 46;
  const view = sim.view;
  for (const [i, [ox, oy, rx, ry, sp, ph]] of LOOPS.entries()) {
    const a = t * sp + ph;
    const x = BRIDGE_X + ox + Math.cos(a) * rx;
    const y = BRIDGE_Y0 + oy + Math.sin(a) * ry + Math.sin(t * 1.3 + i) * 6;
    // За экраном не рисуем вовсе (с запасом на тень).
    if (view && (Math.abs(x - view.x) > view.hw + 60 || Math.abs(y - view.y) > view.hh + 110)) continue;
    // Направление полёта — касательная к кругу.
    const vx = -Math.sin(a) * rx * sp;
    // Несколько взмахов, потом парит.
    const cyc = (t * 0.25 + i * 0.37) % 1;
    const fr = cyc < 0.45 ? Math.floor(t * 10 + i) % 4 : 4 + (Math.floor(t * 2.5 + i) % 4);
    ctx.fillStyle = "rgba(10, 30, 40, 0.16)";
    ctx.beginPath();
    ctx.ellipse(x + 20, y + 70, size * 0.3, size * 0.09, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(x, y);
    if (vx < 0) ctx.scale(-1, 1);
    ctx.drawImage(hot(img), (fr % 4) * cell, Math.floor(fr / 4) * cell, cell, cell, -size / 2, -size / 2, size, size);
    ctx.restore();
  }
}
