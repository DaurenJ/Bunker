// Машина героя из нарисованной картинки: фары, дым из-под капота и аварийка — кодом.
import { asset } from "../asset";

let img: HTMLImageElement | null = null;
let started = false;

export function loadHeroCar(): void {
  if (started || typeof Image === "undefined") return;
  started = true;
  const i = new Image();
  i.onload = () => {
    // Распаковываем заранее: иначе первый показ картинки даёт рывок.
    void i
      .decode()
      .catch(() => {})
      .finally(() => {
        img = i;
      });
  };
  i.src = asset("sprites/herocar.webp");
}

export function heroCarReady(): boolean {
  return !!img;
}

/** Длина машины в игровых единицах (как у седана в городе). */
const LEN = 106;

/**
 * Рисует машину. ang — направление капота (0 — вправо).
 * lights — горят фары (едет), stalled — заглохла: дым и аварийка.
 */
export function drawHeroCar(ctx: CanvasRenderingContext2D, x: number, y: number, ang: number, t: number, lights: boolean, stalled: boolean): boolean {
  if (!img) return false;
  const k = LEN / img.height;
  const w = img.width * k;
  const h = LEN;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  // тень
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.ellipse(4, 6, h * 0.52, w * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();
  // фары: конусы света вперёд
  if (lights) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const side of [-1, 1]) {
      const fx = h * 0.48;
      const fy = side * w * 0.3;
      const g = ctx.createRadialGradient(fx, fy, 2, fx + 70, fy, 150);
      g.addColorStop(0, "rgba(255,244,190,0.55)");
      g.addColorStop(1, "rgba(255,244,190,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.arc(fx, fy, 160, -0.32, 0.32);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
  // сама машина: картинка смотрит капотом вверх, а «вперёд» в игре — по +x
  ctx.save();
  ctx.rotate(Math.PI / 2);
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
  ctx.restore();
  // задние фонари
  if (lights || stalled) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const side of [-1, 1]) {
      const on = !stalled || Math.sin(t * 9) > 0;
      if (!on) continue;
      const col = stalled ? "255,150,40" : "255,40,40";
      for (const [px, a] of [[-h * 0.47, 0.9], [h * 0.47, stalled ? 0.9 : 0]] as const) {
        if (a <= 0) continue;
        const g = ctx.createRadialGradient(px, side * w * 0.32, 0, px, side * w * 0.32, 16);
        g.addColorStop(0, `rgba(${col},${a})`);
        g.addColorStop(1, `rgba(${col},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(px - 16, side * w * 0.32 - 16, 32, 32);
      }
    }
    ctx.restore();
  }
  ctx.restore();
  // дым из-под капота — поднимается вверх по экрану, не вращается с машиной
  if (stalled) {
    const hx = x + Math.cos(ang) * h * 0.3;
    const hy = y + Math.sin(ang) * h * 0.3;
    for (let i = 0; i < 9; i++) {
      const q = (t * 0.55 + i / 9) % 1;
      const grey = 150 - q * 40;
      ctx.fillStyle = `rgba(${grey},${grey},${grey + 5},${((1 - q) * 0.7).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(hx + Math.sin(t * 2 + i * 1.7) * 10 * q, hy - 6 - q * 80, 7 + q * 22, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return true;
}

// Вертолёт эвакуации: корпус и лопасти отдельными картинками (нос смотрит вверх).
let heliBody: HTMLImageElement | null = null;
let heliRotor: HTMLImageElement | null = null;
let heliStarted = false;

export function loadHeli(): void {
  if (heliStarted || typeof Image === "undefined") return;
  heliStarted = true;
  const b = new Image();
  b.onload = () => {
    // Распаковываем заранее: иначе первый показ картинки даёт рывок.
    void b
      .decode()
      .catch(() => {})
      .finally(() => {
        heliBody = b;
      });
  };
  b.src = asset("sprites/heli.webp");
  const r = new Image();
  r.onload = () => {
    // Распаковываем заранее: иначе первый показ картинки даёт рывок.
    void r
      .decode()
      .catch(() => {})
      .finally(() => {
        heliRotor = r;
      });
  };
  r.src = asset("sprites/rotor.webp");
}

/** Длина вертолёта в игровых единицах; втулка винта — на трети длины от носа. */
const HELI_LEN = 150;
const HUB_X = 0.496;
const HUB_Y = 0.328;

/** Корпус и винт над тенью. alt — высота (0 — на земле), rotor — угол лопастей. false — картинки не готовы. */
export function drawHeliArt(ctx: CanvasRenderingContext2D, x: number, y: number, alt: number, rotor: number): boolean {
  if (!heliBody || !heliRotor) return false;
  const h = HELI_LEN * (1 + alt * 0.12);
  const w = (heliBody.width / heliBody.height) * h;
  const left = x - w * HUB_X;
  const top = y - h * HUB_Y;
  ctx.drawImage(heliBody, left, top, w, h);
  const d = h * 0.95;
  const blur = 0.35 + alt * 0.45;
  ctx.save();
  ctx.translate(x, y);
  // два полупрозрачных положения лопастей — винт крутится смазанно
  for (const [da, a] of [
    [0, 0.55 + blur * 0.4],
    [0.22, blur * 0.45],
  ] as const) {
    ctx.save();
    ctx.rotate(rotor + da);
    ctx.globalAlpha = a;
    ctx.drawImage(heliRotor, -d / 2, -d / 2, d, d);
    ctx.restore();
  }
  ctx.restore();
  return true;
}

// Разбитые машины в туннеле: пикап, внедорожник, хэтчбек с открытыми дверями, седан.
const wrecks: (HTMLImageElement | null)[] = [null, null, null, null];
let wrecksStarted = false;

export function loadWrecks(): void {
  if (wrecksStarted || typeof Image === "undefined") return;
  wrecksStarted = true;
  wrecks.forEach((_, i) => {
    const im = new Image();
    im.onload = () => {
      // Распаковываем заранее: иначе первый показ картинки даёт рывок.
      void im
        .decode()
        .catch(() => {})
        .finally(() => {
          wrecks[i] = im;
        });
    };
    im.src = asset(`sprites/wrecks/w${i}.webp`);
  });
}

/** Какая картинка у какого остова (по номеру в завале) — чтобы одинаковые не стояли рядом. */
const PICK = [3, 1, 0, 0, 1, 3, 1, 2, 0, 3];

/** Рисует остов картинкой. ang — направление капота (0 — вправо), len — длина. false — картинка не готова. */
/** Загружены ли остовы машин. */
export function wreckArtReady(): boolean {
  return PICK.every((i) => !!wrecks[i]);
}

export function drawWreckArt(ctx: CanvasRenderingContext2D, i: number, x: number, y: number, ang: number, len: number): boolean {
  const im = wrecks[PICK[i % PICK.length]];
  if (!im) return false;
  const h = len * 1.08;
  const w = (im.width / im.height) * h;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.fillStyle = "rgba(8, 8, 6, 0.4)";
  ctx.beginPath();
  ctx.ellipse(6, 8, h * 0.5, Math.min(w, h * 0.55) * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.rotate(Math.PI / 2);
  ctx.drawImage(im, -w / 2, -h / 2, w, h);
  ctx.restore();
  return true;
}
