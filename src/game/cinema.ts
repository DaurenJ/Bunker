// Картинка на экране кинотеатра: короткие мультяшные «фильмы» по кругу.
// Если положить файл public/cinema.png (или cinema.jpg), на экране покажут его.

import { asset } from "./asset";
import { yt } from "./yt";

type Ctx = CanvasRenderingContext2D;

const SCENE_LEN = 7.5;
const FADE = 0.9;

function hash(i: number) {
  const n = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return n - Math.floor(n);
}

// ───────── Нарисованные кадры «фильма» (public/sprites/cinema-1..N.webp) ─────────

/** Сколько кадров у фильма; идут по кругу по порядку. */
const FRAME_COUNT = 12;
const frames: (HTMLImageElement | null)[] = Array.from({ length: FRAME_COUNT }, () => null);
let framesTried = false;
function movieFrames(): HTMLImageElement[] | null {
  if (typeof Image === "undefined") return null;
  if (!framesTried) {
    framesTried = true;
    frames.forEach((_, i) => {
      const im = new Image();
      im.onload = () => {
        void im.decode().catch(() => {}).finally(() => (frames[i] = im));
      };
      im.src = asset(`sprites/cinema-${i + 1}.webp`);
    });
  }
  // Показываем то, что уже загрузилось: первые кадры не ждут последних.
  const ready = frames.filter((f): f is HTMLImageElement => !!f);
  return ready.length ? ready : null;
}

/** Кадр с медленным наездом камеры: каждый следующий плывёт в свою сторону. */
function drawMovieFrame(ctx: Ctx, im: HTMLImageElement, i: number, w: number, h: number, local: number) {
  const k0 = Math.max(w / im.naturalWidth, h / im.naturalHeight);
  const z = 1.04 + 0.1 * (local / SCENE_LEN);
  const iw = im.naturalWidth * k0 * z;
  const ih = im.naturalHeight * k0 * z;
  const dir = i % 2 ? 1 : -1;
  const px = (w - iw) / 2 + dir * (iw - w) * 0.3 * (local / SCENE_LEN - 0.5);
  ctx.drawImage(im, px, (h - ih) / 2, iw, ih);
}

// ───────── Своя картинка ─────────

let custom: HTMLImageElement | null = null;
let customTried = 0;
let customOk = false;

function customImage(): HTMLImageElement | null {
  if (typeof Image === "undefined" || yt()) return null;
  if (customTried === 0) {
    customTried = 1;
    const img = new Image();
    img.onload = () => {
      if (img.naturalWidth > 8) customOk = true;
    };
    img.onerror = () => {
      if (customTried === 1) {
        customTried = 2;
        img.src = asset("cinema.jpg");
      }
    };
    img.src = asset("cinema.png");
    custom = img;
  }
  return customOk ? custom : null;
}

// ───────── Сцены ─────────

function sky(ctx: Ctx, w: number, h: number, top: string, bottom: string) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function hills(ctx: Ctx, w: number, h: number, base: number, amp: number, freq: number, phase: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let x = 0; x <= w; x += 8) {
    const y = h * base + Math.sin(x * freq + phase) * amp + Math.sin(x * freq * 2.3 + phase * 1.7) * amp * 0.35;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();
}

function cloud(ctx: Ctx, x: number, y: number, s: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, 34 * s, 13 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 20 * s, y + 3 * s, 20 * s, 10 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 22 * s, y + 3 * s, 22 * s, 10 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 2 * s, y - 9 * s, 20 * s, 12 * s, 0, 0, Math.PI * 2);
  ctx.fill();
}

function zombieSil(ctx: Ctx, x: number, y: number, s: number, t: number, color: string, eye: string) {
  const step = Math.sin(t * 6);
  ctx.save();
  ctx.translate(x, y - Math.abs(step) * 2 * s);
  ctx.fillStyle = color;
  // ноги
  ctx.fillRect(-6 * s + step * 2 * s, 14 * s, 5 * s, 16 * s);
  ctx.fillRect(1 * s - step * 2 * s, 14 * s, 5 * s, 16 * s);
  // туловище
  ctx.beginPath();
  ctx.roundRect(-9 * s, -4 * s, 18 * s, 22 * s, 4 * s);
  ctx.fill();
  // голова
  ctx.beginPath();
  ctx.arc(0, -12 * s, 8 * s, 0, Math.PI * 2);
  ctx.fill();
  // руки вперёд
  ctx.fillRect(6 * s, -2 * s + step * s, 20 * s, 4 * s);
  ctx.fillRect(6 * s, 5 * s - step * s, 18 * s, 4 * s);
  ctx.fillStyle = eye;
  ctx.fillRect(1 * s, -14 * s, 2.4 * s, 2.4 * s);
  ctx.fillRect(4.6 * s, -14 * s, 2.4 * s, 2.4 * s);
  ctx.restore();
}

function heroSil(ctx: Ctx, x: number, y: number, s: number, t: number) {
  const step = Math.sin(t * 9);
  ctx.save();
  ctx.translate(x, y - Math.abs(step) * 3 * s);
  ctx.fillStyle = "#1c2230";
  ctx.fillRect(-5 * s + step * 4 * s, 14 * s, 5 * s, 17 * s);
  ctx.fillRect(1 * s - step * 4 * s, 14 * s, 5 * s, 17 * s);
  ctx.fillStyle = "#d17a2c";
  ctx.beginPath();
  ctx.roundRect(-9 * s, -4 * s, 18 * s, 21 * s, 4 * s);
  ctx.fill();
  ctx.fillStyle = "#e8b58a";
  ctx.beginPath();
  ctx.arc(0, -12 * s, 7.5 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2b3550";
  ctx.beginPath();
  ctx.arc(0, -13 * s, 8 * s, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(2 * s, -14 * s, 11 * s, 3 * s);
  ctx.fillStyle = "#2a2e36";
  ctx.fillRect(4 * s, 2 * s, 26 * s, 4 * s);
  ctx.fillStyle = "#ffd66a";
  if (Math.sin(t * 30) > 0.3) ctx.fillRect(30 * s, 2 * s, 6 * s, 4 * s);
  ctx.restore();
}

function scene0(ctx: Ctx, w: number, h: number, t: number) {
  sky(ctx, w, h, "#68b8f2", "#e8f6ff");
  const sx = w * 0.78;
  const sy = h * 0.26;
  const halo = 1 + Math.sin(t * 2) * 0.05;
  ctx.fillStyle = "rgba(255, 244, 170, 0.35)";
  ctx.beginPath();
  ctx.arc(sx, sy, 62 * halo, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff0a0";
  ctx.beginPath();
  ctx.arc(sx, sy, 34, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 3; i++) {
    const cx = ((t * (9 + i * 4) + i * w * 0.42) % (w + 160)) - 80;
    cloud(ctx, cx, h * (0.16 + i * 0.1), 0.9 + i * 0.25, "rgba(255,255,255,0.92)");
  }
  hills(ctx, w, h, 0.55, 16, 0.012, 0.8, "#7fb86a");
  hills(ctx, w, h, 0.68, 20, 0.009, 2.4, "#5aa04a");
  hills(ctx, w, h, 0.82, 14, 0.015, 4.1, "#3f8a3c");
  // деревца на холмах
  for (let i = 0; i < 9; i++) {
    const x = (i + 0.4 + hash(i) * 0.4) * (w / 9);
    const y = h * 0.7 + Math.sin(x * 0.009 + 2.4) * 20 + 8;
    ctx.fillStyle = "#6a4a2a";
    ctx.fillRect(x - 2, y - 2, 4, 14);
    ctx.fillStyle = i % 2 ? "#2f7a34" : "#3f9040";
    ctx.beginPath();
    ctx.arc(x, y - 8 + Math.sin(t * 2 + i) * 0.8, 11, 0, Math.PI * 2);
    ctx.fill();
  }
  // птицы
  for (let i = 0; i < 3; i++) {
    const bx = ((t * 26 + i * 90) % (w + 60)) - 30;
    const by = h * 0.3 + Math.sin(t * 1.5 + i) * 10 + i * 14;
    const flap = Math.sin(t * 9 + i) * 4;
    ctx.strokeStyle = "#2a3a4a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx - 9, by - flap);
    ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 5, bx + 9, by - flap);
    ctx.stroke();
  }
  // цветы на переднем плане
  for (let i = 0; i < 22; i++) {
    const fx = hash(i + 3) * w;
    const fy = h * (0.86 + hash(i + 9) * 0.13);
    ctx.fillStyle = ["#fff6fa", "#ffc2d8", "#ffe27a"][i % 3]!;
    ctx.beginPath();
    ctx.arc(fx + Math.sin(t * 2 + i) * 1.2, fy, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function scene1(ctx: Ctx, w: number, h: number, t: number) {
  sky(ctx, w, h, "#080e24", "#2a3562");
  for (let i = 0; i < 70; i++) {
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * (0.8 + hash(i + 40)) + i));
    ctx.fillStyle = `rgba(255, 252, 220, ${tw * 0.9})`;
    ctx.fillRect(hash(i) * w, hash(i + 7) * h * 0.6, 1.6 + (i % 5 === 0 ? 1 : 0), 1.6);
  }
  const mx = w * 0.22;
  const my = h * 0.27;
  ctx.fillStyle = "rgba(230, 240, 255, 0.18)";
  ctx.beginPath();
  ctx.arc(mx, my, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f2f2dc";
  ctx.beginPath();
  ctx.arc(mx, my, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(170, 170, 150, 0.45)";
  ctx.beginPath();
  ctx.arc(mx - 10, my - 8, 7, 0, Math.PI * 2);
  ctx.arc(mx + 12, my + 8, 5, 0, Math.PI * 2);
  ctx.arc(mx + 4, my - 16, 4, 0, Math.PI * 2);
  ctx.fill();
  hills(ctx, w, h, 0.64, 18, 0.011, 1.2, "#161d3a");
  hills(ctx, w, h, 0.78, 14, 0.014, 3.6, "#0d1226");
  // кресты на кладбище
  for (let i = 0; i < 7; i++) {
    const x = w * (0.08 + i * 0.14) + hash(i + 11) * 20;
    const y = h * 0.72 + hash(i + 21) * 18;
    ctx.fillStyle = "#1a1f3c";
    ctx.fillRect(x - 2, y - 18, 4, 20);
    ctx.fillRect(x - 8, y - 13, 16, 4);
  }
  // зомби бредут слева направо
  for (let i = 0; i < 4; i++) {
    const sp = 14 + i * 5;
    const x = ((t * sp + i * w * 0.31) % (w + 120)) - 60;
    const y = h * (0.7 + (i % 2) * 0.06);
    zombieSil(ctx, x, y, 1.15 + (i % 2) * 0.2, t + i, "#0a0e1c", "#8aff6a");
  }
  // туман
  for (let i = 0; i < 3; i++) {
    const fx = ((t * (6 + i * 3) + i * 200) % (w + 240)) - 120;
    ctx.fillStyle = "rgba(190, 205, 235, 0.07)";
    ctx.beginPath();
    ctx.ellipse(fx, h * (0.8 + i * 0.05), 150, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function scene2(ctx: Ctx, w: number, h: number, t: number) {
  sky(ctx, w, h, "#f26a3a", "#ffd88a");
  const sx = w * 0.5;
  const sy = h * 0.5;
  ctx.fillStyle = "rgba(255, 236, 160, 0.4)";
  ctx.beginPath();
  ctx.arc(sx, sy, 92, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff4c0";
  ctx.beginPath();
  ctx.arc(sx, sy, 56, 0, Math.PI * 2);
  ctx.fill();
  hills(ctx, w, h, 0.66, 20, 0.008, 0.4, "#c9833c");
  hills(ctx, w, h, 0.8, 16, 0.011, 2.9, "#a8662c");
  // кактусы
  for (let i = 0; i < 4; i++) {
    const x = w * (0.12 + i * 0.27) + hash(i + 5) * 24;
    const y = h * 0.78 + hash(i + 15) * 10;
    ctx.fillStyle = "#3a6a2a";
    ctx.fillRect(x - 4, y - 36, 8, 38);
    ctx.fillRect(x - 15, y - 26, 6, 14);
    ctx.fillRect(x - 15, y - 28, 14, 5);
    ctx.fillRect(x + 9, y - 22, 6, 12);
    ctx.fillRect(x + 1, y - 24, 14, 5);
  }
  // погоня: зомби гонятся за героем
  const run = (t * 60) % (w + 260);
  const gy = h * 0.74;
  heroSil(ctx, run - 40, gy, 1.5, t);
  for (let i = 0; i < 3; i++) zombieSil(ctx, run - 130 - i * 46, gy + (i % 2) * 6, 1.4, t + i * 0.7, "#2a1a14", "#ff6a3a");
  // пыль
  for (let i = 0; i < 6; i++) {
    const p = (t * 1.4 + i * 0.17) % 1;
    ctx.fillStyle = `rgba(230, 190, 120, ${(1 - p) * 0.35})`;
    ctx.beginPath();
    ctx.arc(run - 60 - p * 60 - i * 6, gy + 24 - p * 10, 4 + p * 10, 0, Math.PI * 2);
    ctx.fill();
  }
}

function scene3(ctx: Ctx, w: number, h: number, t: number) {
  ctx.fillStyle = "#0b0a12";
  ctx.fillRect(0, 0, w, h);
  // луч прожектора
  const g = ctx.createRadialGradient(w / 2, h * 0.1, 10, w / 2, h * 0.55, w * 0.55);
  g.addColorStop(0, "rgba(255, 240, 190, 0.55)");
  g.addColorStop(1, "rgba(255, 240, 190, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 20, 0);
  ctx.lineTo(w / 2 + 20, 0);
  ctx.lineTo(w * 0.9, h);
  ctx.lineTo(w * 0.1, h);
  ctx.closePath();
  ctx.fill();
  // киноплёнка с перфорацией, ползёт
  for (const yy of [h * 0.05, h * 0.87]) {
    ctx.fillStyle = "#15131c";
    ctx.fillRect(0, yy, w, h * 0.08);
    ctx.fillStyle = "#d8d2b8";
    for (let i = -1; i < w / 22 + 1; i++) {
      const px = i * 22 - ((t * 40) % 22);
      ctx.beginPath();
      ctx.roundRect(px, yy + h * 0.02, 12, h * 0.04, 2);
      ctx.fill();
    }
  }
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const pulse = 1 + Math.sin(t * 3) * 0.02;
  ctx.save();
  ctx.translate(w / 2, h * 0.42);
  ctx.scale(pulse, pulse);
  ctx.font = `900 ${Math.round(h * 0.2)}px Roboto, sans-serif`;
  ctx.lineWidth = 6;
  ctx.strokeStyle = "#5a1a14";
  ctx.strokeText("ЗОМБИ-КИНО", 0, 0);
  ctx.fillStyle = "#ffd25a";
  ctx.fillText("ЗОМБИ-КИНО", 0, 0);
  ctx.restore();
  ctx.font = `700 ${Math.round(h * 0.07)}px Roboto, sans-serif`;
  ctx.fillStyle = Math.sin(t * 5) > -0.2 ? "#f4efd8" : "#7a7668";
  ctx.fillText("СЕАНС НАЧИНАЕТСЯ", w / 2, h * 0.63);
  ctx.textAlign = "start";
  ctx.textBaseline = "alphabetic";
}

const SCENES = [scene0, scene1, scene2, scene3];

/** Рисует картинку фильма в прямоугольник (x, y, w, h). */
export function paintCinemaPicture(ctx: Ctx, x: number, y: number, w: number, h: number, now: number, burning: boolean) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.translate(x, y);
  const img = burning ? null : customImage();
  if (img) {
    // Своя картинка: растягиваем с обрезкой по краям, без искажения.
    const k = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const iw = img.naturalWidth * k;
    const ih = img.naturalHeight * k;
    ctx.drawImage(img, (w - iw) / 2, (h - ih) / 2, iw, ih);
  } else if (burning) {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#1c0d08");
    g.addColorStop(1, "#7a2e12");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#0a0504";
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.ellipse(hash(i + 60) * w, hash(i + 70) * h, 16 + hash(i + 80) * 38, 10 + hash(i + 90) * 26, hash(i) * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (movieFrames()) {
    const list = movieFrames()!;
    const phase = (now / SCENE_LEN) % list.length;
    const idx = Math.floor(phase);
    const local = (phase - idx) * SCENE_LEN;
    drawMovieFrame(ctx, list[idx]!, idx, w, h, local);
    if (local > SCENE_LEN - FADE) {
      ctx.save();
      ctx.globalAlpha = (local - (SCENE_LEN - FADE)) / FADE;
      const nx = (idx + 1) % list.length;
      drawMovieFrame(ctx, list[nx]!, nx, w, h, 0);
      ctx.restore();
    }
  } else {
    const phase = (now / SCENE_LEN) % SCENES.length;
    const idx = Math.floor(phase);
    const local = (phase - idx) * SCENE_LEN;
    ctx.save();
    SCENES[idx]!(ctx, w, h, now);
    ctx.restore();
    if (local > SCENE_LEN - FADE) {
      ctx.save();
      ctx.globalAlpha = (local - (SCENE_LEN - FADE)) / FADE;
      SCENES[(idx + 1) % SCENES.length]!(ctx, w, h, now);
      ctx.restore();
    }
  }
  if (!burning) {
    // Плёночное зерно, царапина и мерцание проектора.
    const fr = Math.floor(now * 24);
    ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
    for (let i = 0; i < 26; i++) ctx.fillRect(hash(fr * 31 + i) * w, hash(fr * 17 + i + 5) * h, 1.6, 1.6);
    if (hash(fr * 3.7) > 0.86) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
      ctx.fillRect(hash(fr) * w, 0, 1.2, h);
    }
    ctx.fillStyle = `rgba(0, 0, 0, ${0.03 + (Math.sin(now * 47) + 1) * 0.025})`;
    ctx.fillRect(0, 0, w, h);
  }
  // Виньетка по краям и блик на стекле.
  const v = ctx.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, w * 0.62);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(0,0,0,0.42)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "rgba(255, 255, 255, 0.07)";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w * 0.34, 0);
  ctx.lineTo(w * 0.1, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
