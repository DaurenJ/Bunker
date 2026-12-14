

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
  sunShadow(ctx, x, y + 8, rx, ry, 0.38);
}

/**
 * Солнце на улице (город, поле днём): низкое, слева сверху — тени длинные и косые, вправо-вниз, как на обложке.
 * В туннеле, бункере и ночью свет от ламп — круглое пятно под ногами. Ставит renderWorld каждый кадр.
 */
export const SUN = { on: false, dx: 0.86, dy: 0.5, len: 3.6 };
const SUN_ANG = Math.atan2(0.5 * 0.55, 0.86);

/** Тень под телом шириной rx: днём на улице — короткое тёмное пятно у ног и длинный косой след от солнца. */
export function sunShadow(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, alpha = 0.3) {
  if (!SUN.on || rx < 7) {
    ctx.fillStyle = `rgba(20, 18, 10, ${alpha})`;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  const L = rx * SUN.len;
  ctx.fillStyle = `rgba(30, 20, 40, ${alpha * 0.85})`;
  ctx.beginPath();
  ctx.ellipse(x + SUN.dx * L * 0.5, y + SUN.dy * L * 0.3, L * 0.55 + rx * 0.35, Math.max(ry * 1.05, rx * 0.42), SUN_ANG, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `rgba(20, 14, 24, ${alpha * 0.75})`;
  ctx.beginPath();
  ctx.ellipse(x, y, rx * 0.8, ry * 0.85, 0, 0, Math.PI * 2);
  ctx.fill();
}
