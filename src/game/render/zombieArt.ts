// Обычный зомби из нарисованных кадров (вид сбоку, лицом вправо; влево — отражение).
// Кадр: [x, y, w, h, центрX, земляY] в пикселях атласа.
import { asset } from "../asset";

export const ZOMBIE1 = {"idle": [[342, 2, 99, 151, 48.8, 150.9], [549, 2, 90, 150, 44.5, 150.0], [2, 156, 89, 149, 44.0, 149.1], [641, 2, 90, 150, 44.5, 150.0], [93, 156, 87, 149, 43.2, 149.1]], "shamble": [[733, 2, 99, 150, 48.8, 150.0], [513, 156, 102, 148, 50.6, 148.3], [182, 156, 98, 149, 48.4, 149.1], [502, 307, 108, 145, 53.6, 144.8], [398, 457, 92, 143, 45.8, 143.0]], "walk": [[617, 156, 112, 148, 55.4, 148.3], [385, 307, 115, 146, 57.1, 145.6], [612, 307, 105, 145, 51.9, 144.8], [719, 307, 112, 145, 55.8, 144.8], [833, 307, 103, 145, 51.0, 144.8], [144, 457, 109, 144, 54.1, 143.9], [284, 604, 121, 139, 60.2, 138.7], [492, 457, 123, 143, 61.0, 143.0], [226, 307, 157, 147, 78.1, 146.5]], "run": [[255, 457, 141, 144, 70.2, 143.9], [617, 457, 125, 143, 61.9, 143.0], [2, 604, 159, 140, 78.9, 140.4], [731, 156, 148, 148, 73.7, 148.3], [163, 604, 119, 140, 59.3, 140.4], [2, 2, 119, 152, 58.9, 151.7]], "hurt": [[407, 604, 109, 137, 54.1, 136.9], [863, 457, 142, 142, 70.6, 142.2], [744, 457, 117, 143, 58.0, 143.0]], "death": [[2, 457, 140, 145, 69.3, 144.8], [635, 604, 140, 133, 69.3, 137.8], [2, 746, 140, 115, 69.3, 118.6], [256, 746, 151, 97, 75.0, 107.3], [521, 746, 155, 91, 77.2, 102.9], [678, 746, 149, 91, 74.1, 101.2], [2, 863, 164, 65, 81.5, 75.0], [168, 863, 165, 58, 82.0, 68.0]], "attack": [[282, 156, 107, 149, 53.2, 149.4], [123, 2, 107, 152, 53.2, 151.7], [881, 156, 117, 148, 58.0, 147.7], [391, 156, 120, 149, 60.0, 149.4], [232, 2, 108, 152, 53.8, 151.7], [443, 2, 104, 151, 51.5, 151.1], [2, 307, 112, 148, 55.5, 148.3], [116, 307, 108, 148, 53.5, 147.7]], "rise": [[335, 863, 110, 53, 54.3, 54.3], [409, 746, 110, 93, 54.6, 93.4], [829, 746, 122, 86, 60.6, 86.6], [144, 746, 110, 105, 54.6, 105.3], [892, 604, 109, 118, 54.1, 118.3], [777, 604, 113, 119, 56.3, 120.0], [518, 604, 115, 136, 57.2, 135.8], [834, 2, 99, 150, 49.2, 150.0]]} as const;
type Anim = keyof typeof ZOMBIE1;

/** Стоящий зомби в атласе ≈ 150 px; в игре его рост ≈ r * 2.3 (с героя ростом при r = 26). */
const STAND = 150;

let atlas: HTMLImageElement | null = null;
let started = false;

export function loadZombieArt(): void {
  if (started || typeof Image === "undefined") return;
  started = true;
  const im = new Image();
  im.onload = () => {
    atlas = im;
  };
  im.src = asset("sprites/zombie1.webp");
}

export function zombieArtReady(): boolean {
  return !!atlas;
}

function frame(a: Anim, i: number) {
  const list = ZOMBIE1[a];
  return list[((Math.floor(i) % list.length) + list.length) % list.length]!;
}

/** Рисует кадр ногами в (x, y). r — радиус зомби в игре, flip — смотрит влево. */
export function drawZombieFrame(ctx: CanvasRenderingContext2D, a: Anim, i: number, x: number, y: number, r: number, flip: boolean, alpha = 1, flash = 0): void {
  if (!atlas) return;
  const [fx, fy, fw, fh, ax, ay] = frame(a, i);
  const s = (r * 2.3) / STAND;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.scale(flip ? -s : s, s);
  ctx.drawImage(atlas, fx, fy, fw, fh, -ax, -ay, fw, fh);
  if (flash > 0) {
    // Вспышка попадания: светлый силуэт поверх.
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha *= Math.min(1, flash * 4) * 0.55;
    ctx.drawImage(atlas, fx, fy, fw, fh, -ax, -ay, fw, fh);
  }
  ctx.restore();
}

// Память на время жизни зомби: куда смотрел (чтобы не дёргался при vx ≈ 0).
const facing = new WeakMap<object, boolean>();

type Z = { x: number; y: number; vx: number; vy: number; r: number; speed: number; flash: number; phase: number; bite: number; hide: number; burn: number };

/**
 * Живой обычный зомби. near — 0..1 насколько он вплотную к герою (атака).
 * Возвращает false, если атлас ещё не загружен.
 */
export function drawZombie1(ctx: CanvasRenderingContext2D, e: Z, t: number, px: number, py: number, near: number): boolean {
  if (!atlas) return false;
  const spd = Math.hypot(e.vx, e.vy);
  let left = facing.get(e) ?? px < e.x;
  if (spd > 6) left = e.vx < -2 ? true : e.vx > 2 ? false : left;
  if (near > 0.3) left = px < e.x;
  facing.set(e, left);
  const pace = e.speed || 78;
  const seed = (e.x * 0.37 + e.y * 0.11) % 7;
  // Тень.
  ctx.fillStyle = "rgba(10, 10, 8, 0.3)";
  ctx.beginPath();
  ctx.ellipse(e.x, e.y + 2, e.r * 0.62, e.r * 0.2, 0, 0, Math.PI * 2);
  ctx.fill();
  const feet = e.y + e.r * 0.25;
  const alpha = e.hide ? 0.14 : 1;
  if (e.flash > 0.05 && near < 0.3) {
    drawZombieFrame(ctx, "hurt", (0.16 - e.flash) * 25, e.x, feet, e.r, left, alpha, e.flash);
  } else if (near > 0.3 || e.bite > 0) {
    drawZombieFrame(ctx, "attack", t * 11 + seed, e.x, feet, e.r, left, alpha, e.flash);
  } else if (spd > pace * 1.3) {
    drawZombieFrame(ctx, "run", e.phase * 9, e.x, feet, e.r, left, alpha, e.flash);
  } else if (spd > 10) {
    drawZombieFrame(ctx, "walk", e.phase * (4 + spd / 40), e.x, feet, e.r, left, alpha, e.flash);
  } else {
    drawZombieFrame(ctx, "idle", t * 5 + seed, e.x, feet, e.r, left, alpha, e.flash);
  }
  if (e.burn > 0) {
    ctx.save();
    ctx.globalCompositeOperation = "multiply";
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = "#3a2010";
    ctx.beginPath();
    ctx.ellipse(e.x, feet - e.r * 1.1, e.r * 0.6, e.r * 1.15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  return true;
}

/** Труп обычного зомби: падает (кадры смерти), лежит, тает. */
export function drawZombie1Corpse(ctx: CanvasRenderingContext2D, c: { x: number; y: number; r: number; age: number; life: number; dir: number; seed: number }): boolean {
  if (!atlas) return false;
  const fallT = 0.55;
  const k = Math.min(1, c.age / fallT);
  const i = Math.min(ZOMBIE1.death.length - 1, Math.floor(k * ZOMBIE1.death.length));
  // Падает от героя: удар справа — падает влево.
  const left = Math.cos(c.dir) < 0 || (Math.abs(Math.cos(c.dir)) < 0.25 && c.seed % 2 < 1);
  const alpha = Math.max(0, Math.min(1, (c.life - c.age) / 0.7));
  drawZombieFrame(ctx, "death", i, c.x, c.y + c.r * 0.25, c.r, left, alpha);
  return true;
}
