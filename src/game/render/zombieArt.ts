// Обычный зомби из нарисованных кадров (вид сбоку, лицом вправо; влево — отражение).
// Кадр: [x, y, w, h, центрX, земляY] в пикселях атласа.
import { asset } from "../asset";

type Frame = readonly [number, number, number, number, number, number];
type Anim = "idle" | "walk" | "run" | "attack" | "hurt" | "death" | "roar" | "swell" | "spit";
type Set = { file: string; frames: Partial<Record<string, readonly Frame[]>> };

/** Нарисованные виды зомби: обычный и бегунья. Ключ — вид зомби в игре. */
const SETS: Record<string, Set> = {
  wisp: { file: "zombie1", frames: {"idle": [[342, 2, 99, 151, 48.8, 150.9], [549, 2, 90, 150, 44.5, 150.0], [2, 156, 89, 149, 44.0, 149.1], [641, 2, 90, 150, 44.5, 150.0], [93, 156, 87, 149, 43.2, 149.1]], "shamble": [[733, 2, 99, 150, 48.8, 150.0], [513, 156, 102, 148, 50.6, 148.3], [182, 156, 98, 149, 48.4, 149.1], [502, 307, 108, 145, 53.6, 144.8], [398, 457, 92, 143, 45.8, 143.0]], "walk": [[617, 156, 112, 148, 55.4, 148.3], [385, 307, 115, 146, 57.1, 145.6], [612, 307, 105, 145, 51.9, 144.8], [719, 307, 112, 145, 55.8, 144.8], [833, 307, 103, 145, 51.0, 144.8], [144, 457, 109, 144, 54.1, 143.9], [284, 604, 121, 139, 60.2, 138.7], [492, 457, 123, 143, 61.0, 143.0], [226, 307, 157, 147, 78.1, 146.5]], "run": [[255, 457, 141, 144, 70.2, 143.9], [617, 457, 125, 143, 61.9, 143.0], [2, 604, 159, 140, 78.9, 140.4], [731, 156, 148, 148, 73.7, 148.3], [163, 604, 119, 140, 59.3, 140.4], [2, 2, 119, 152, 58.9, 151.7]], "hurt": [[407, 604, 109, 137, 54.1, 136.9], [863, 457, 142, 142, 70.6, 142.2], [744, 457, 117, 143, 58.0, 143.0]], "death": [[2, 457, 140, 145, 69.3, 144.8], [635, 604, 140, 133, 69.3, 137.8], [2, 746, 140, 115, 69.3, 118.6], [256, 746, 151, 97, 75.0, 107.3], [521, 746, 155, 91, 77.2, 102.9], [678, 746, 149, 91, 74.1, 101.2], [2, 863, 164, 65, 81.5, 75.0], [168, 863, 165, 58, 82.0, 68.0]], "attack": [[282, 156, 107, 149, 53.2, 149.4], [123, 2, 107, 152, 53.2, 151.7], [881, 156, 117, 148, 58.0, 147.7], [391, 156, 120, 149, 60.0, 149.4], [232, 2, 108, 152, 53.8, 151.7], [443, 2, 104, 151, 51.5, 151.1], [2, 307, 112, 148, 55.5, 148.3], [116, 307, 108, 148, 53.5, 147.7]], "rise": [[335, 863, 110, 53, 54.3, 54.3], [409, 746, 110, 93, 54.6, 93.4], [829, 746, 122, 86, 60.6, 86.6], [144, 746, 110, 105, 54.6, 105.3], [892, 604, 109, 118, 54.1, 118.3], [777, 604, 113, 119, 56.3, 120.0], [518, 604, 115, 136, 57.2, 135.8], [834, 2, 99, 150, 49.2, 150.0]]} as unknown as Set["frames"] },
  dart: { file: "zombie2", frames: {"idle": [[2, 2, 109, 150, 54.1, 150.0], [443, 2, 104, 149, 51.7, 149.2], [113, 2, 106, 150, 52.5, 150.0], [549, 2, 105, 149, 52.1, 149.2]], "walk": [[656, 2, 105, 149, 52.1, 149.2], [221, 2, 107, 150, 53.3, 150.0], [330, 2, 111, 150, 55.3, 150.0], [880, 2, 109, 148, 54.1, 148.4], [763, 2, 115, 149, 57.0, 149.2]], "run": [[2, 154, 111, 144, 55.3, 143.6], [115, 154, 110, 142, 54.1, 142.0], [227, 154, 109, 140, 54.1, 140.4], [338, 154, 111, 140, 54.9, 140.4], [451, 154, 107, 139, 52.9, 138.8], [697, 154, 109, 138, 54.1, 138.0], [808, 154, 108, 138, 53.7, 138.0], [274, 300, 111, 136, 54.9, 136.4], [387, 300, 125, 136, 62.2, 136.4]], "attack": [[514, 300, 136, 136, 67.4, 136.4], [2, 300, 130, 138, 64.6, 138.0], [560, 154, 135, 139, 67.0, 138.8], [134, 300, 138, 138, 68.6, 138.0]], "hurt": [[765, 300, 115, 124, 57.0, 124.3], [882, 300, 115, 124, 57.0, 123.5], [2, 440, 111, 120, 54.9, 120.3]], "death": [[652, 300, 111, 125, 54.9, 125.1], [115, 440, 127, 113, 63.0, 115.5], [244, 440, 142, 106, 70.6, 105.9], [388, 440, 152, 103, 75.4, 103.5], [542, 440, 149, 101, 74.2, 102.7], [693, 440, 151, 86, 75.0, 85.8], [846, 440, 149, 79, 74.2, 78.6], [2, 562, 134, 54, 66.6, 53.7]]} as unknown as Set["frames"] },
  brute: { file: "zombie3", frames: {"idle": [[268, 178, 134, 150, 66.8, 149.6], [404, 178, 131, 150, 65.3, 149.6], [537, 178, 135, 150, 67.2, 150.4], [674, 178, 134, 150, 66.4, 150.4]], "walk": [[529, 334, 131, 146, 64.9, 145.6], [272, 334, 132, 148, 65.6, 148.0], [406, 334, 121, 147, 60.1, 147.2], [662, 334, 131, 146, 65.3, 145.6], [136, 178, 130, 152, 64.5, 152.0], [2, 334, 131, 149, 65.3, 148.8], [135, 334, 135, 149, 67.2, 148.8], [810, 178, 123, 150, 61.3, 149.6]], "attack": [[2, 2, 139, 174, 69.2, 174.3], [143, 2, 133, 174, 66.0, 174.3], [795, 334, 177, 136, 87.9, 136.1], [2, 178, 132, 154, 65.6, 154.4]], "hurt": [[584, 2, 148, 167, 74.0, 167.1], [278, 2, 142, 168, 70.4, 167.9]], "roar": [[422, 2, 160, 168, 80.0, 167.9], [734, 2, 213, 167, 106.2, 167.1]], "death": [[2, 485, 133, 134, 66.0, 140.8], [137, 485, 132, 119, 65.6, 124.9], [271, 485, 157, 103, 78.0, 103.4], [430, 485, 153, 76, 76.0, 77.2]]} as unknown as Set["frames"] },
  bomber: { file: "zombie4", frames: {"idle": [[893, 2, 113, 152, 56.0, 152.2], [2, 177, 111, 151, 55.2, 150.7], [320, 177, 113, 149, 56.0, 149.3], [435, 177, 113, 149, 56.0, 149.3]], "walk": [[115, 177, 103, 151, 51.2, 150.7], [220, 177, 98, 151, 48.7, 150.7], [893, 177, 111, 146, 55.2, 146.3], [2, 330, 113, 146, 56.0, 146.3], [550, 177, 105, 149, 52.3, 149.3], [657, 177, 116, 149, 57.4, 149.3], [775, 177, 116, 149, 57.4, 149.3], [641, 2, 122, 154, 60.7, 154.4]], "swell": [[2, 2, 131, 173, 65.1, 173.4], [262, 2, 127, 171, 63.3, 171.2], [135, 2, 125, 172, 62.2, 172.0], [391, 2, 125, 170, 62.2, 170.5]], "hurt": [[765, 2, 126, 154, 62.6, 153.7], [518, 2, 121, 156, 60.0, 155.9]], "death": [[117, 330, 127, 110, 62.9, 119.3], [246, 330, 132, 94, 65.5, 106.1], [380, 330, 126, 82, 62.6, 87.1], [508, 330, 124, 76, 61.5, 82.0], [634, 330, 127, 72, 63.3, 78.3], [763, 330, 133, 72, 66.2, 75.4]]} as unknown as Set["frames"] },
  crawler: { file: "zombie5", frames: {"idle": [[2, 211, 115, 76, 56.9, 82.3], [119, 211, 115, 76, 56.9, 82.3], [813, 120, 115, 80, 56.9, 86.9], [121, 120, 113, 88, 56.3, 91.5]], "walk": [[585, 120, 112, 84, 55.6, 87.5], [2, 120, 117, 89, 57.9, 88.9], [846, 2, 107, 90, 53.0, 91.5], [699, 120, 112, 84, 55.6, 91.5], [470, 120, 113, 86, 56.3, 100.7], [236, 120, 114, 87, 56.6, 100.7], [113, 2, 115, 111, 56.9, 114.5], [2, 2, 109, 116, 54.3, 121.1]], "attack": [[230, 2, 119, 108, 59.2, 144.8], [600, 2, 123, 103, 61.2, 132.3], [468, 2, 130, 104, 64.5, 104.0], [236, 211, 114, 75, 56.6, 84.9]], "hurt": [[351, 2, 115, 108, 57.3, 107.9], [725, 2, 119, 103, 59.2, 103.3]], "death": [[352, 120, 116, 87, 57.6, 86.9], [352, 211, 114, 70, 56.6, 73.7], [468, 211, 117, 65, 58.3, 67.1], [587, 211, 114, 59, 56.6, 61.2], [703, 211, 118, 56, 58.6, 57.3], [823, 211, 118, 51, 58.9, 54.0]]} as unknown as Set["frames"] },
  spitter: { file: "zombie6", frames: {"idle": [[736, 2, 104, 150, 51.7, 150.0], [842, 2, 105, 150, 52.3, 150.0], [2, 166, 105, 150, 52.0, 150.0], [109, 166, 103, 150, 51.0, 150.0]], "walk": [[325, 166, 105, 149, 52.3, 149.3], [432, 166, 107, 149, 53.0, 149.3], [541, 166, 106, 149, 52.7, 148.7], [914, 166, 105, 147, 52.0, 146.7], [649, 166, 109, 149, 54.0, 149.3], [404, 2, 108, 152, 53.7, 152.0], [214, 166, 109, 150, 54.0, 150.0], [514, 2, 109, 152, 54.3, 152.0]], "spit": [[101, 2, 97, 159, 48.3, 158.7], [2, 2, 97, 162, 48.0, 162.0], [760, 166, 152, 149, 75.7, 149.3], [200, 2, 99, 159, 49.0, 159.3]], "hurt": [[301, 2, 101, 157, 50.3, 156.7], [625, 2, 109, 152, 54.0, 152.0]], "death": [[2, 318, 96, 142, 47.7, 142.7], [100, 318, 123, 110, 61.3, 110.7], [225, 318, 128, 71, 63.7, 76.0], [355, 318, 131, 66, 65.0, 70.7], [488, 318, 80, 55, 40.0, 54.7], [570, 318, 125, 54, 62.3, 54.7]]} as unknown as Set["frames"] },
};

/** Стоящий зомби в атласе ≈ 150 px; в игре его рост ≈ r * 2.3 (с героя ростом при r = 26). */
const STAND = 150;

const atlases: Record<string, HTMLImageElement> = {};
let started = false;

export function loadZombieArt(): void {
  if (started || typeof Image === "undefined") return;
  started = true;
  for (const [kind, set] of Object.entries(SETS)) {
    const im = new Image();
    im.onload = () => {
      atlases[kind] = im;
    };
    im.src = asset(`sprites/${set.file}.webp`);
  }
}

/** Есть ли нарисованный зомби этого вида (и загружен ли он). */
export function zombieArtFor(kind: string): boolean {
  return !!atlases[kind];
}

function frame(kind: string, a: Anim, i: number): Frame {
  const fr = SETS[kind]!.frames;
  const list = fr[a] ?? fr.walk ?? fr.idle!;
  return list[((Math.floor(i) % list.length) + list.length) % list.length]!;
}

/** Рисует кадр ногами в (x, y). r — радиус зомби в игре, flip — смотрит влево. */
export function drawZombieFrame(ctx: CanvasRenderingContext2D, kind: string, a: Anim, i: number, x: number, y: number, r: number, flip: boolean, alpha = 1, flash = 0): void {
  const atlas = atlases[kind];
  if (!atlas) return;
  const [fx, fy, fw, fh, ax, ay] = frame(kind, a, i);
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

type Z = { x: number; y: number; vx: number; vy: number; r: number; speed: number; flash: number; phase: number; bite: number; hide: number; burn: number; mark?: number };

/**
 * Живой обычный зомби. near — 0..1 насколько он вплотную к герою (атака).
 * Возвращает false, если атлас ещё не загружен.
 */
export function drawZombie1(ctx: CanvasRenderingContext2D, kind: string, e: Z, t: number, px: number, py: number, near: number): boolean {
  if (!atlases[kind]) return false;
  const n = (a: Anim) => SETS[kind]!.frames[a]?.length ?? 1;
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
  if (kind === "bomber" && (e.mark ?? 0) > 0.02) {
    // Взрывник раздувается перед взрывом: кадр по запалу, дрожь.
    const m = Math.min(1, e.mark ?? 0);
    const jit = Math.sin(t * 60) * m * e.r * 0.06;
    drawZombieFrame(ctx, kind, "swell", m * n("swell") * 0.999, e.x + jit, feet, e.r, left, alpha, e.flash);
  } else if (kind === "spitter" && (e.mark ?? 0) > 0.02) {
    // Плевака набирает кислоту: горло раздувается, в конце — плевок.
    const m = Math.min(1, e.mark ?? 0);
    drawZombieFrame(ctx, kind, "spit", m > 0.9 ? 2 : m > 0.45 ? 1 : 0, e.x, feet, e.r, px < e.x, alpha, e.flash);
  } else if (e.flash > 0.05 && near < 0.3) {
    drawZombieFrame(ctx, kind, "hurt", ((0.16 - e.flash) / 0.16) * n("hurt"), e.x, feet, e.r, left, alpha, e.flash);
  } else if (near > 0.3 || e.bite > 0) {
    drawZombieFrame(ctx, kind, "attack", t * 11 + seed, e.x, feet, e.r, left, alpha, e.flash);
  } else if (spd > (kind === "dart" ? 40 : pace * 1.3)) {
    drawZombieFrame(ctx, kind, "run", e.phase * 9, e.x, feet, e.r, left, alpha, e.flash);
  } else if (spd > 10) {
    drawZombieFrame(ctx, kind, "walk", e.phase * (4 + spd / 40), e.x, feet, e.r, left, alpha, e.flash);
  } else {
    drawZombieFrame(ctx, kind, "idle", t * 5 + seed, e.x, feet, e.r, left, alpha, e.flash);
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
export function drawZombie1Corpse(ctx: CanvasRenderingContext2D, c: { kind: string; x: number; y: number; r: number; age: number; life: number; dir: number; seed: number }): boolean {
  if (!atlases[c.kind]) return false;
  const fallT = 0.55;
  const k = Math.min(1, c.age / fallT);
  const total = SETS[c.kind]!.frames.death?.length ?? 1;
  const i = Math.min(total - 1, Math.floor(k * total));
  // Падает от героя: удар справа — падает влево.
  const left = Math.cos(c.dir) < 0 || (Math.abs(Math.cos(c.dir)) < 0.25 && c.seed % 2 < 1);
  const alpha = Math.max(0, Math.min(1, (c.life - c.age) / 0.7));
  drawZombieFrame(ctx, c.kind, "death", i, c.x, c.y + c.r * 0.25, c.r, left, alpha);
  return true;
}
