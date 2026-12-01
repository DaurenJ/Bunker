import { Sim } from "../world";

// Ночь и виньетка
let vigLayer: HTMLCanvasElement | null = null;

let vigW = 0;

let vigH = 0;


export function drawVignette(ctx: CanvasRenderingContext2D, w: number, h: number, shade: number) {
  const pw = Math.max(1, Math.floor(w));
  const ph = Math.max(1, Math.floor(h));
  if (!vigLayer || vigW !== pw || vigH !== ph) {
    vigLayer = document.createElement("canvas");
    vigLayer.width = pw;
    vigLayer.height = ph;
    vigW = pw;
    vigH = ph;
    const gctx = vigLayer.getContext("2d");
    if (!gctx) return;
    const g = gctx.createRadialGradient(pw / 2, ph / 2, Math.min(pw, ph) * 0.28, pw / 2, ph / 2, Math.max(pw, ph) * 0.82);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(6, 8, 14, 1)");
    gctx.fillStyle = g;
    gctx.fillRect(0, 0, pw, ph);
  }
  ctx.globalAlpha = shade;
  ctx.drawImage(vigLayer, 0, 0, w, h);
  ctx.globalAlpha = 1;
}


export function nearView(sim: Sim, x: number, y: number) {
  return Math.abs(x - sim.player.x) < 620 && Math.abs(y - sim.player.y) < 1500;
}
