

// Общие типы и мелкие помощники отрисовки
export type Cam = { x: number; y: number; trauma: number; zoom: number };


/** Мировых единиц на короткую сторону кадра. Герой и зомби без вертикального сжатия. */
export const CAM_SPAN = 540;


export function glow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string, a: number) {
  ctx.globalAlpha = a;
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}


export function shadow(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number) {
  ctx.fillStyle = "rgba(28, 24, 12, 0.38)";
  ctx.beginPath();
  ctx.ellipse(x, y + 8, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}
