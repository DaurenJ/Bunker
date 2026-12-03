import { Sim } from "../world";

// Виньетка — затемнение краёв экрана. Это не рисунок на холсте, а слой поверх него (CSS):
// видеокарта накладывает его бесплатно, а заливка всего холста каждый кадр стоила ~15% кадра.
let vigEl: HTMLDivElement | null = null;
let vigW = 0;
let vigH = 0;
let vigA = -1;

export function drawVignette(ctx: CanvasRenderingContext2D, w: number, h: number, shade: number) {
  const cv = ctx.canvas as HTMLCanvasElement;
  if (!vigEl || vigEl.parentElement !== cv.parentElement) {
    if (!cv.parentElement) return;
    vigEl?.remove();
    vigEl = document.createElement("div");
    vigEl.setAttribute("aria-hidden", "true");
    vigEl.style.cssText = "position:absolute;inset:0;pointer-events:none;z-index:0;";
    cv.after(vigEl);
    vigW = vigH = 0;
    vigA = -1;
  }
  const pw = Math.round(w);
  const ph = Math.round(h);
  if (pw !== vigW || ph !== vigH) {
    vigW = pw;
    vigH = ph;
    const r0 = Math.round(Math.min(pw, ph) * 0.28);
    const r1 = Math.round(Math.max(pw, ph) * 0.82);
    vigEl.style.background = `radial-gradient(circle ${r1}px at 50% 50%, rgba(6,8,14,0) ${r0}px, rgba(6,8,14,1) ${r1}px)`;
  }
  const a = Math.round(Math.max(0, Math.min(1, shade)) * 100) / 100;
  if (a !== vigA) {
    vigA = a;
    vigEl.style.opacity = String(a);
  }
}


export function nearView(sim: Sim, x: number, y: number) {
  return Math.abs(x - sim.player.x) < 620 && Math.abs(y - sim.player.y) < 1500;
}


// Экранные эффекты поверх мира: удар при ранении, пульс при низком здоровье, вспышки и «раж».
let edgeLayer: HTMLCanvasElement | null = null;
let edgeW = 0;
let edgeH = 0;

function edgeMask(w: number, h: number) {
  const pw = Math.max(1, Math.floor(w));
  const ph = Math.max(1, Math.floor(h));
  if (edgeLayer && edgeW === pw && edgeH === ph) return edgeLayer;
  edgeLayer = document.createElement("canvas");
  edgeLayer.width = pw;
  edgeLayer.height = ph;
  edgeW = pw;
  edgeH = ph;
  const g = edgeLayer.getContext("2d");
  if (!g) return edgeLayer;
  const grad = g.createRadialGradient(pw / 2, ph / 2, Math.min(pw, ph) * 0.34, pw / 2, ph / 2, Math.hypot(pw, ph) * 0.56);
  grad.addColorStop(0, "rgba(255,255,255,0)");
  grad.addColorStop(0.55, "rgba(255,255,255,0.35)");
  grad.addColorStop(1, "rgba(255,255,255,1)");
  g.fillStyle = grad;
  g.fillRect(0, 0, pw, ph);
  return edgeLayer;
}

function tintEdges(ctx: CanvasRenderingContext2D, w: number, h: number, color: string, a: number) {
  if (a <= 0.003) return;
  const mask = edgeMask(w, h);
  ctx.save();
  ctx.globalAlpha = Math.min(1, a);
  ctx.globalCompositeOperation = "source-over";
  // Цветная рамка: заливаем цветом через маску.
  const tmp = tintCache(color, mask);
  ctx.drawImage(tmp, 0, 0, w, h);
  ctx.restore();
}

const tinted = new Map<string, { c: HTMLCanvasElement; src: HTMLCanvasElement }>();
function tintCache(color: string, mask: HTMLCanvasElement) {
  const hit = tinted.get(color);
  if (hit && hit.src === mask) return hit.c;
  const c = document.createElement("canvas");
  c.width = mask.width;
  c.height = mask.height;
  const g = c.getContext("2d");
  if (g) {
    g.drawImage(mask, 0, 0);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = color;
    g.fillRect(0, 0, c.width, c.height);
  }
  tinted.set(color, { c, src: mask });
  return c;
}

export function drawScreenFx(ctx: CanvasRenderingContext2D, sim: Sim, w: number, h: number, t: number, reduced: boolean) {
  if (sim.attract) return;
  const p = sim.player;
  const ratio = p.maxHp > 0 ? p.hp / p.maxHp : 1;
  // Ранение: красная рамка вспыхивает и гаснет.
  const hurt = Math.min(1, p.hurtT / 0.42);
  if (hurt > 0) tintEdges(ctx, w, h, "#d0202a", hurt * 0.55);
  // Мало жизни: рамка бьётся как сердце.
  if (p.alive && !p.dying && ratio < 0.34) {
    const beat = reduced ? 0.5 : Math.pow(Math.max(0, Math.sin(t * (ratio < 0.18 ? 9 : 6.5))), 6);
    const danger = (0.34 - ratio) / 0.34;
    tintEdges(ctx, w, h, "#a3101c", 0.22 + danger * 0.35 + beat * 0.3 * (0.5 + danger));
  }
  // «Раж» после призового зомби: золотая рамка.
  if (sim.rush > 0) {
    const k = Math.min(1, sim.rush / 1.2);
    tintEdges(ctx, w, h, "#ffb52e", (0.18 + (reduced ? 0 : Math.sin(t * 8) * 0.06)) * k);
  }
  // Вспышка от взрывов и уровней.
  if (sim.flash > 0.01) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = Math.min(0.5, sim.flash * (reduced ? 0.4 : 1));
    ctx.fillStyle = "#fff1d6";
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
  // Смерть: мир выцветает в красное.
  if (p.dying) {
    const k = Math.min(1, 1 - p.deadT / 1.2);
    ctx.save();
    ctx.globalAlpha = k * 0.45;
    ctx.fillStyle = "#2a0306";
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
    tintEdges(ctx, w, h, "#7a0a10", k);
  }
}


// Цветокоррекция по времени суток: тёплые сумерки, тёмная ночь с кругом света вокруг героя.
let gradeLayer: HTMLCanvasElement | null = null;
let gradeK = 0;
let duskK = 0;

export function drawGrade(ctx: CanvasRenderingContext2D, sim: Sim, cam: { x: number; y: number; zoom: number }, w: number, h: number, t: number, reduced: boolean) {
  const night = sim.biome === "night" ? 1 : 0;
  const dusk = sim.biome === "dusk" ? 1 : 0;
  // Плавный переход между биомами.
  gradeK += (night - gradeK) * 0.03;
  duskK += (dusk - duskK) * 0.03;
  if (sim.attract || sim.indoors) return;
  if (duskK > 0.01) {
    ctx.save();
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "rgba(255,120,60,1)");
    g.addColorStop(0.55, "rgba(190,70,90,1)");
    g.addColorStop(1, "rgba(70,40,110,1)");
    ctx.globalCompositeOperation = "soft-light";
    ctx.globalAlpha = 0.8 * duskK;
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "multiply";
    ctx.globalAlpha = 0.3 * duskK;
    ctx.fillStyle = "#9a5a6a";
    ctx.fillRect(0, 0, w, h);
    // Низкое солнце: тёплый свет из верхнего угла.
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = 0.22 * duskK;
    const sun = ctx.createRadialGradient(w * 0.85, -h * 0.1, 0, w * 0.85, -h * 0.1, Math.max(w, h) * 0.9);
    sun.addColorStop(0, "#ffb060");
    sun.addColorStop(1, "rgba(255,120,40,0)");
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
  if (gradeK < 0.01) return;
  const pw = Math.max(1, Math.ceil(w / 2));
  const ph = Math.max(1, Math.ceil(h / 2));
  if (!gradeLayer || gradeLayer.width !== pw || gradeLayer.height !== ph) {
    gradeLayer = document.createElement("canvas");
    gradeLayer.width = pw;
    gradeLayer.height = ph;
  }
  const g = gradeLayer.getContext("2d");
  if (!g) return;
  const p = sim.player;
  const sx = (w / 2 + (p.x - cam.x) * cam.zoom) / 2;
  const sy = (h / 2 + (p.y - 14 - cam.y) * cam.zoom) / 2;
  const flick = reduced ? 1 : 1 + Math.sin(t * 7.3) * 0.012 + Math.sin(t * 13.1) * 0.008;
  const r0 = Math.min(pw, ph) * 0.2 * flick;
  const r1 = Math.min(pw, ph) * 0.62 * flick;
  g.globalCompositeOperation = "source-over";
  g.clearRect(0, 0, pw, ph);
  g.fillStyle = "rgba(6,10,26,0.8)";
  g.fillRect(0, 0, pw, ph);
  g.globalCompositeOperation = "destination-out";
  const hole = g.createRadialGradient(sx, sy, r0, sx, sy, r1);
  hole.addColorStop(0, "rgba(0,0,0,1)");
  hole.addColorStop(0.5, "rgba(0,0,0,0.55)");
  hole.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = hole;
  g.beginPath();
  g.arc(sx, sy, r1, 0, Math.PI * 2);
  g.fill();
  ctx.save();
  // Холодный лунный оттенок всего кадра.
  ctx.globalCompositeOperation = "multiply";
  ctx.globalAlpha = 0.5 * gradeK;
  ctx.fillStyle = "#5a6c9e";
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = gradeK;
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(gradeLayer, 0, 0, w, h);
  // Тёплое пятно фонаря у героя.
  ctx.globalCompositeOperation = "lighter";
  ctx.globalAlpha = 0.16 * gradeK;
  const warm = ctx.createRadialGradient(sx * 2, sy * 2, 0, sx * 2, sy * 2, r1 * 1.2);
  warm.addColorStop(0, "#ffb060");
  warm.addColorStop(1, "rgba(255,150,60,0)");
  ctx.fillStyle = warm;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}


// Стрелки на краю экрана к боссу и призовому зомби, если они за кадром.
export function drawPointers(ctx: CanvasRenderingContext2D, sim: Sim, cam: { x: number; y: number; zoom: number }, w: number, h: number, t: number) {
  if (sim.attract) return;
  const pad = 46;
  const top = 120;
  const bottom = 110;
  for (const e of sim.enemies) {
    if (!e.alive || !(e.boss || e.prize)) continue;
    const sx = w / 2 + (e.x - cam.x) * cam.zoom;
    const sy = h / 2 + (e.y - cam.y) * cam.zoom;
    const rr = e.r * cam.zoom * 0.8;
    if (sx > -rr && sx < w + rr && sy > -rr && sy < h + rr) continue;
    const cx = w / 2;
    const cy = h / 2;
    const ang = Math.atan2(sy - cy, sx - cx);
    // Точка на рамке экрана по лучу из центра.
    const hw = w / 2 - pad;
    const hhTop = cy - top;
    const hhBot = h - bottom - cy;
    const dx = Math.cos(ang);
    const dy = Math.sin(ang);
    const kx = Math.abs(dx) > 1e-4 ? hw / Math.abs(dx) : Infinity;
    const ky = dy < 0 ? hhTop / -dy : dy > 0 ? hhBot / dy : Infinity;
    const k = Math.min(kx, ky);
    const px = cx + dx * k;
    const py = cy + dy * k;
    const color = e.boss ? "#ff4b4b" : "#ffc247";
    const bob = Math.sin(t * 6) * 3;
    ctx.save();
    ctx.translate(px + dx * bob, py + dy * bob);
    ctx.rotate(ang);
    // Ореол — увеличенная полупрозрачная стрелка (shadowBlur дорогой на телефонах).
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.lineTo(-12, -16);
    ctx.lineTo(-6, 0);
    ctx.lineTo(-12, 16);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 0.92;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(16, 0);
    ctx.lineTo(-8, -11);
    ctx.lineTo(-3, 0);
    ctx.lineTo(-8, 11);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // Метка рядом со стрелкой.
    ctx.save();
    ctx.font = '400 11px "Russo One", Roboto, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(0,0,0,0.7)";
    const label = e.boss ? "☠" : "★";
    const lx = px - dx * 26;
    const ly = py - dy * 26;
    ctx.strokeText(label, lx, ly);
    ctx.fillStyle = color;
    ctx.fillText(label, lx, ly);
    ctx.restore();
  }
}
