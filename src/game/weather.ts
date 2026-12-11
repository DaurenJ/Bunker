// Погода и атмосфера: дождь, туман, гроза, закатный свет, птицы днём и светлячки ночью.
// Погода считается из номера этапа и его времени, поэтому у всех игроков в кооперативе
// она одинаковая и ничего не нужно пересылать по сети.

type Ctx = CanvasRenderingContext2D;

export type Weather = { rain: number; fog: number; wind: number; storm: number };

import { asset } from "./asset";

/**
 * Чайки для острова. Есть картинка sprites/gull.webp (как у вороны: 2 ряда по 4 кадра, клюв вправо) — берём её;
 * пока нет — кадры вороны, перекрашенные в белый с серой спинкой и тёмными кончиками крыльев.
 * Считаются один раз, когда загрузилась ворона.
 */
let gullImg: HTMLCanvasElement | null = null;
let gullArt: HTMLImageElement | null = null;
let gullStarted = false;
function gull(): HTMLCanvasElement | HTMLImageElement | null {
  if (!gullStarted && typeof Image !== "undefined") {
    gullStarted = true;
    const im = new Image();
    im.onload = () => (gullArt = im);
    im.src = asset("sprites/gull.webp");
  }
  if (gullArt) return gullArt;
  if (gullImg || !crowImg || typeof document === "undefined") return gullImg;
  const c = document.createElement("canvas");
  c.width = crowImg.width;
  c.height = crowImg.height;
  const g = c.getContext("2d");
  if (!g) return null;
  g.drawImage(crowImg, 0, 0);
  // Тело белое: заливаем силуэт.
  g.globalCompositeOperation = "source-atop";
  g.fillStyle = "#f4f3ee";
  g.fillRect(0, 0, c.width, c.height);
  // Тени и перья с оригинала — слабо, чтобы читался рисунок крыльев.
  g.globalCompositeOperation = "multiply";
  g.globalAlpha = 0.2;
  g.drawImage(crowImg, 0, 0);
  // Тёмный контур и кончики крыльев: края силуэта, сдвинутые копии.
  g.globalAlpha = 1;
  g.globalCompositeOperation = "destination-over";
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) g.drawImage(crowImg, dx, dy);
  // Жёлтый клюв: справа у головы в каждом кадре не вычислить — оставляем без него.
  gullImg = c;
  return c;
}

/** Вороны: 2 ряда по 4 кадра (взмахи, парение), клюв вправо. */
let crowImg: HTMLImageElement | null = null;
let crowStarted = false;
function loadCrow() {
  if (crowStarted || typeof Image === "undefined") return;
  crowStarted = true;
  const im = new Image();
  im.onload = () => {
    void im.decode().catch(() => {}).finally(() => {
      crowImg = im;
    });
  };
  im.src = asset("sprites/crow.webp");
}

const SEG = 70; // секунд на один «кусок» погоды
const BLEND = 0.2; // доля куска, за которую погода плавно меняется

function hash(i: number) {
  const n = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return n - Math.floor(n);
}

function kindOf(stage: number, seg: number) {
  if (seg < 0) return 0;
  if (stage <= 1 && seg === 0) return 0;
  const r = hash(stage * 17.3 + seg * 5.1 + 0.37);
  if (r < 0.45) return 0; // ясно
  if (r < 0.72) return 1; // дождь
  if (r < 0.87) return 2; // туман
  return 3; // гроза
}

const KIND: Weather[] = [
  { rain: 0, fog: 0, wind: 0.15, storm: 0 },
  { rain: 0.8, fog: 0.15, wind: 0.4, storm: 0 },
  { rain: 0, fog: 0.85, wind: 0.05, storm: 0 },
  { rain: 1, fog: 0.2, wind: 1, storm: 1 },
];

function smooth(x: number) {
  const k = Math.max(0, Math.min(1, x));
  return k * k * (3 - 2 * k);
}

/** Погода в момент t этапа stage. Плавно перетекает из предыдущей в следующую. */
export function weatherAt(stage: number, t: number): Weather {
  const f = Math.max(0, t) / SEG;
  const seg = Math.floor(f);
  const u = f - seg;
  const a = KIND[kindOf(stage, seg - 1)]!;
  const b = KIND[kindOf(stage, seg)]!;
  const k = smooth(u / BLEND);
  return {
    rain: 0,
    fog: 0,
    wind: a.wind + (b.wind - a.wind) * k + Math.sin(t * 0.07 + stage) * 0.05,
    storm: 0,
  };
}

const BOLT = 3.7;

/** Вспышка молнии 0..1: двойная, только в грозу. */
export function lightningAt(stage: number, t: number, storm: number) {
  if (storm < 0.55) return 0;
  const s = Math.floor(t / BOLT);
  if (hash(stage * 3.1 + s * 1.7) < 0.45) return 0;
  const p = t - s * BOLT - hash(s * 2.3 + stage) * 2;
  if (p < 0 || p > 0.7) return 0;
  const a = Math.exp(-p * 14);
  const q = p - 0.2;
  const b = q > 0 ? Math.exp(-q * 11) * 0.7 : 0;
  return Math.min(1, Math.max(a, b)) * Math.min(1, (storm - 0.55) * 3);
}

// ───────── Рисование ─────────

let fogSprite: HTMLCanvasElement | null = null;

function getFog() {
  if (fogSprite) return fogSprite;
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d");
  if (!g) return null;
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, "rgba(255,255,255,0.9)");
  gr.addColorStop(0.5, "rgba(255,255,255,0.4)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
  fogSprite = c;
  return c;
}

/**
 * Атмосфера поверх мира (в экранных координатах).
 * light — «темнота» из игры (0 день, 1 ночь), cx/cy/zoom — камера для параллакса.
 */
export function drawWeather(
  ctx: Ctx,
  w: number,
  h: number,
  wx: Weather,
  flash: number,
  light: number,
  cx: number,
  cy: number,
  zoom: number,
  t: number,
  reduced: boolean,
  /** На острове вместо ворон — чайки. */
  island = false,
) {
  const calm = reduced ? 0.5 : 1;

  // Закат и рассвет: пока свет меняется, мир теплеет.
  const dusk = Math.max(0, Math.sin(((light - 0.1) / 0.5) * Math.PI));
  if (light > 0.1 && light < 0.6 && dusk > 0.02) {
    ctx.fillStyle = `rgba(255, 138, 64, ${(dusk * 0.13).toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
  }

  // Туман: большие мягкие облака, плывут и сдвигаются вслед за камерой.
  if (wx.fog > 0.02) {
    const sp = getFog();
    const day = 1 - Math.min(1, light * 1.4);
    const r = Math.round(92 + 124 * day);
    const g = Math.round(102 + 120 * day);
    const b = Math.round(124 + 102 * day);
    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${(wx.fog * 0.2).toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
    if (sp) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, wx.fog * 0.34);
      for (let i = 0; i < 8; i++) {
        const size = 420 + hash(i + 3) * 380;
        const period = w + size * 2;
        const drift = t * (6 + (i % 3) * 3) + hash(i) * period - cx * zoom * (0.25 + (i % 3) * 0.12);
        const x = (((drift % period) + period) % period) - size;
        const y = h * (0.1 + hash(i + 9) * 0.85) + Math.sin(t * 0.2 + i) * 14 - cy * zoom * 0.1;
        ctx.drawImage(sp, x - size / 2, y - size * 0.35, size, size * 0.7);
      }
      ctx.restore();
    }
  }

  // Дождь: косые штрихи и круги на земле.
  if (wx.rain > 0.02) {
    ctx.fillStyle = `rgba(52, 72, 104, ${(wx.rain * 0.14 + wx.storm * 0.08).toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
    const n = Math.round(230 * wx.rain * calm);
    const lean = 0.18 + wx.wind * 0.3;
    ctx.strokeStyle = `rgba(206, 224, 255, ${(0.3 + wx.rain * 0.25).toFixed(3)})`;
    ctx.lineWidth = 1.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const sp = 900 + hash(i + 1) * 520;
      const len = 14 + hash(i + 2) * 14;
      const yy = ((t * sp + hash(i + 3) * (h + 80)) % (h + 80)) - 40;
      const xx = (((hash(i + 4) * (w + 160) + t * lean * sp * 0.4) % (w + 160)) + (w + 160)) % (w + 160) - 80;
      ctx.moveTo(xx, yy);
      ctx.lineTo(xx + len * lean, yy + len);
    }
    ctx.stroke();
    const ring = Math.round(26 * wx.rain * calm);
    ctx.lineWidth = 1;
    for (let i = 0; i < ring; i++) {
      const slot = Math.floor(t * 3.2 + hash(i) * 5);
      const p = (t * 3.2 + hash(i) * 5) - slot;
      const rx = hash(slot * 13 + i) * w;
      const ry = h * 0.3 + hash(slot * 7 + i + 50) * h * 0.7;
      ctx.strokeStyle = `rgba(220, 235, 255, ${((1 - p) * 0.3).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(rx, ry, 2 + p * 9, 1 + p * 3.6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Молния: короткая белая вспышка (в режиме «меньше движения» отключена).
  if (flash > 0.02 && !reduced) {
    ctx.fillStyle = `rgba(232, 238, 255, ${(flash * 0.42).toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
  }

  // Птицы днём, пока ясно: вороны (на острове — чайки), машут крыльями и парят; без картинки — чёрточки.
  const dayK = Math.max(0, 1 - light * 2.4) * Math.max(0, 1 - wx.rain * 2) * Math.max(0, 1 - wx.fog * 1.4);
  if (dayK > 0.05) {
    loadCrow();
    // Длинный круг за экраном: птица пролетает и надолго пропадает.
    const period = w * 5 + 360;
    const periodY = h + 240;
    const cell = crowImg ? crowImg.width / 4 : 0;
    const size = Math.max(30, 56 * zoom);
    // Две вороны — фон не должен отвлекать от боя.
    for (let i = 0; i < 2; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      // Птицы летят над миром, а не прилипли к экрану: камера сдвинулась — сдвинулись и они (чуть медленнее земли, они выше).
      const bx = (((dir * t * (40 + i * 8) + i * period * 0.5 - cx * zoom * 0.85) % period) + period) % period - 180;
      const by = (((h * (0.1 + (i % 3) * 0.1) + i * periodY * 0.29 - cy * zoom * 0.85) % periodY) + periodY) % periodY - 120 + Math.sin(t * 1.1 + i * 2) * 10;
      if (crowImg) {
        // Несколько взмахов, потом парит; у каждой птицы свой ритм.
        const ph = (t * 0.22 + hash(i + 3)) % 1;
        const fr = ph < 0.4 ? Math.floor(t * 11 + i) % 4 : 4 + (Math.floor(t * 2.5 + i) % 4);
        const sx = (fr % 4) * cell;
        const sy = Math.floor(fr / 4) * cell;
        // Тень на земле — ниже и правее, бледная.
        ctx.fillStyle = `rgba(10, 14, 10, ${(0.14 * dayK).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(bx + size * 0.5, by + size * 1.6, size * 0.34, size * 0.1, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.save();
        ctx.globalAlpha = Math.min(1, dayK * 1.4);
        ctx.translate(bx, by);
        if (dir < 0) ctx.scale(-1, 1);
        ctx.drawImage((island && gull()) || crowImg, sx, sy, cell, cell, -size / 2, -size / 2, size, size);
        ctx.restore();
        continue;
      }
      ctx.strokeStyle = `rgba(36, 46, 58, ${(0.55 * dayK).toFixed(3)})`;
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      const flap = Math.sin(t * 10 + i * 1.7) * 5;
      ctx.beginPath();
      ctx.moveTo(bx - 10, by - flap);
      ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
      ctx.quadraticCurveTo(bx + 4, by - 5, bx + 10, by - flap);
      ctx.stroke();
    }
  }

  // Светлячки ночью, если нет дождя.
  const nightK = Math.max(0, Math.min(1, (light - 0.4) / 0.4)) * Math.max(0, 1 - wx.rain * 2.2);
  if (nightK > 0.05) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const n = Math.round(20 * calm);
    for (let i = 0; i < n; i++) {
      const bx = hash(i + 1) * w + Math.sin(t * 0.4 + i * 1.3) * 46 - cx * zoom * 0.2;
      const by = h * (0.2 + hash(i + 5) * 0.75) + Math.cos(t * 0.5 + i * 2.1) * 34 - cy * zoom * 0.2;
      const x = ((bx % (w + 80)) + (w + 80)) % (w + 80) - 40;
      const y = ((by % (h + 80)) + (h + 80)) % (h + 80) - 40;
      const blink = Math.max(0, Math.sin(t * 1.8 + i * 3.1));
      const a = blink * nightK;
      if (a < 0.04) continue;
      ctx.fillStyle = `rgba(210, 255, 120, ${(a * 0.2).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(236, 255, 170, ${(a * 0.95).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
