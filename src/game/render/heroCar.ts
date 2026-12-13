// Машина героя из нарисованной картинки: фары, дым из-под капота и аварийка — кодом.
import { asset } from "../asset";

// Машина героя в 3/4, как машины города: 5 нарисованных видов (запад — отражение востока),
// у каждого вида есть вариант с открытой водительской дверью — когда герой садится или выходит.
type View = "S" | "SE" | "E" | "NE" | "N";
/** вид → [x, y, ширина, высота, точка центра машины по x] в пикселях атласа; sk — пикселей на игровую единицу. */
const ATLAS = {"sk": 2.5, "v": {"c": {"S": [0, 0, 159, 173, 79.5], "SE": [352, 0, 214, 174, 107.0], "E": [778, 0, 265, 140, 132.5], "NE": [261, 176, 205, 169, 102.5], "N": [681, 176, 149, 166, 74.5]}, "o": {"S": [161, 0, 189, 173, 81.0], "SE": [568, 0, 208, 174, 104.8], "E": [0, 176, 259, 140, 128.9], "NE": [468, 176, 211, 169, 100.9], "N": [832, 176, 188, 166, 111.4]}}} as { sk: number; v: Record<"c" | "o", Record<View, [number, number, number, number, number]>> };
// Сектор 45° (0 E, 1 SE, 2 S, 3 SW, 4 W, 5 NW, 6 N, 7 NE) → вид и отражение.
const SECT: [View, number][] = [
  ["E", 1],
  ["SE", 1],
  ["S", 1],
  ["SE", -1],
  ["E", -1],
  ["NE", -1],
  ["N", 1],
  ["NE", 1],
];
/** Глубина на экране: в виде 3/4 расстояния вдоль y сжаты (как у машин города). */
const DEPTH = 0.55;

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
  i.src = asset("sprites/herocar34.webp");
}

export function heroCarReady(): boolean {
  return !!img;
}

/** Длина и ширина машины в игровых единицах (как у седана в городе). */
const LEN = 106;
const WID = 48;

/**
 * Рисует машину. ang — направление капота (0 — вправо).
 * lights — горят фары (едет), stalled — заглохла: дым и аварийка, door — открыта водительская дверь.
 */
/** Побитая машина (вид сзади, едет вверх): поверх картинки дорисованы повреждения. Кэш по степени: 1 — побита, 2 — разбита. */
const wornCache: (HTMLCanvasElement | null)[] = [null, null, null];
function wornCar(src: HTMLImageElement, rect: readonly number[], wear: 1 | 2): HTMLCanvasElement | null {
  const have = wornCache[wear];
  if (have) return have;
  if (typeof document === "undefined") return null;
  const [rx, ry, rw, rh] = rect as [number, number, number, number];
  const cv = document.createElement("canvas");
  cv.width = rw;
  cv.height = rh;
  const g = cv.getContext("2d");
  if (!g) return null;
  g.drawImage(src, rx, ry, rw, rh, 0, 0, rw, rh);
  // Всё ниже рисуется только по кузову (source-atop), за край машины не вылезает.
  g.globalCompositeOperation = "source-atop";
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const blot = (n: number, col: string, r0: number, r1: number, y0: number, y1: number) => {
    for (let i = 0; i < n; i++) {
      g.fillStyle = col;
      g.beginPath();
      g.ellipse(14 + rnd() * (rw - 28), y0 + rnd() * (y1 - y0), r0 + rnd() * (r1 - r0), (r0 + rnd() * (r1 - r0)) * 0.7, rnd() * 3, 0, Math.PI * 2);
      g.fill();
    }
  };
  const claw = (x: number, y: number, a: number, len: number) => {
    g.lineCap = "round";
    for (let i = 0; i < 3; i++) {
      const ox = x + i * 4.6;
      g.strokeStyle = "rgba(40,8,6,0.95)";
      g.lineWidth = 2.6;
      g.beginPath();
      g.moveTo(ox, y);
      g.lineTo(ox + Math.cos(a) * len, y + Math.sin(a) * len);
      g.stroke();
      g.strokeStyle = "rgba(230,190,170,0.5)";
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(ox + 0.8, y);
      g.lineTo(ox + 0.8 + Math.cos(a) * len, y + Math.sin(a) * len);
      g.stroke();
    }
  };
  const cracks = (x: number, y: number, n: number, len: number) => {
    g.strokeStyle = "rgba(240,248,255,0.95)";
    g.lineWidth = 1.4;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rnd() * 0.5;
      const l = len * (0.5 + rnd() * 0.6);
      const mx = x + Math.cos(a + 0.2) * l * 0.5;
      const my = y + Math.sin(a + 0.2) * l * 0.5;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(mx, my);
      g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      g.stroke();
    }
  };
  // Побита: грязь и ржавые пятна, следы когтей, трещина на заднем стекле.
  blot(12, "rgba(52,30,14,0.5)", 4, 10, 40, 135);
  claw(24, 96, 1.2, 22);
  claw(108, 52, 1.75, 26);
  claw(86, 98, 1.35, 18);
  cracks(52, 72, 8, 22);
  if (wear === 2) {
    // Разбита: копоть, кровь, пробитое стекло, разбитый фонарь, вмятины.
    blot(10, "rgba(18,12,8,0.62)", 6, 13, 36, 140);
    g.fillStyle = "rgba(110,12,12,0.7)";
    for (const [bx, by] of [[40, 104], [120, 96], [70, 125], [22, 70]] as const) {
      g.beginPath();
      g.ellipse(bx, by, 7, 4.6, 0.3, 0, Math.PI * 2);
      g.fill();
      g.fillRect(bx - 1.5, by, 3, 8 + rnd() * 8);
    }
    // Дыра в заднем стекле с рваным краем.
    g.fillStyle = "rgba(8,10,14,0.92)";
    g.beginPath();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const r = (i % 2 ? 8 : 14) + rnd() * 4;
      const px = 90 + Math.cos(a) * r * 1.2;
      const py = 75 + Math.sin(a) * r * 0.8;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.closePath();
    g.fill();
    cracks(90, 75, 10, 28);
    cracks(70, 66, 5, 10);
    // Левый фонарь разбит.
    g.fillStyle = "rgba(30,10,8,0.85)";
    g.fillRect(16, 121, 22, 10);
    g.strokeStyle = "rgba(255,170,140,0.7)";
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(18, 122);
    g.lineTo(28, 127);
    g.lineTo(36, 122);
    g.moveTo(26, 131);
    g.lineTo(28, 127);
    g.stroke();
    // Вмятины на бампере и рваный багаж.
    g.fillStyle = "rgba(20,18,16,0.45)";
    g.beginPath();
    g.ellipse(52, 142, 9, 4, 0, 0, Math.PI * 2);
    g.ellipse(112, 140, 7, 3.5, 0, 0, Math.PI * 2);
    g.fill();
    blot(4, "rgba(18,16,12,0.55)", 3, 6, 10, 34);
  }
  wornCache[wear] = cv;
  return cv;
}

export function drawHeroCar(ctx: CanvasRenderingContext2D, x: number, y: number, ang: number, t: number, lights: boolean, stalled: boolean, door = false, wear: 0 | 1 | 2 = 0): boolean {
  if (!img) return false;
  const sec = ((Math.round(ang / (Math.PI / 4)) % 8) + 8) % 8;
  const [view, flip] = SECT[sec]!;
  const [rx, ry, rw, rh, ax] = ATLAS.v[door ? "o" : "c"][view];
  const k = 1 / ATLAS.sk;
  const ca = Math.cos(ang);
  const sa = Math.sin(ang);
  // Место на земле в проекции.
  const fx = (Math.abs(ca) * LEN + Math.abs(sa) * WID) / 2;
  const fy = ((Math.abs(sa) * LEN + Math.abs(ca) * WID) / 2) * DEPTH;
  // Нос и корма на земле (для фар и фонарей).
  const hx = ca * LEN * 0.48;
  const hy = sa * LEN * 0.48 * DEPTH;
  // тень
  ctx.fillStyle = "rgba(10,10,8,0.36)";
  ctx.beginPath();
  ctx.ellipse(x + 3, y + 3, fx + 5, fy + 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // фары: конус света вперёд по земле
  if (lights) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.translate(x + hx, y + hy);
    ctx.scale(1, DEPTH);
    ctx.rotate(ang);
    const g = ctx.createRadialGradient(0, 0, 4, 70, 0, 170);
    g.addColorStop(0, "rgba(255,244,190,0.5)");
    g.addColorStop(1, "rgba(255,244,190,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -WID * 0.35);
    ctx.arc(0, 0, 175, -0.36, 0.36);
    ctx.lineTo(0, WID * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // сама машина: низ картинки (колёса) — у ближнего края места на земле
  const w = rw * k;
  const h = rh * k;
  ctx.save();
  ctx.translate(x, y + fy + 4 - h);
  ctx.scale(flip, 1);
  const worn = wear && view === "N" && !door ? wornCar(img, ATLAS.v.c.N, wear) : null;
  if (worn) ctx.drawImage(worn, 0, 0, rw, rh, -ax * k, 0, w, h);
  else ctx.drawImage(img, rx, ry, rw, rh, -ax * k, 0, w, h);
  ctx.restore();
  // задние фонари (горят на ходу) и аварийка (мигает, заглохла)
  if (lights || stalled) {
    const on = !stalled || Math.sin(t * 9) > 0;
    if (on) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const col = stalled ? "255,150,40" : "255,40,40";
      // Два фонаря по углам кормы (и носа — у аварийки).
      const px0 = -sa * WID * 0.36;
      const py0 = ca * WID * 0.36 * DEPTH;
      const ends: Array<[number, number]> = [];
      // Корма видна, только если машина не едет прямо на нас (и нос — если не от нас).
      for (const sd of [-1, 1]) {
        if (sa < 0.4) ends.push([x - hx + px0 * sd, y - hy + py0 * sd - 12]);
        if (stalled && sa > -0.4) ends.push([x + hx + px0 * sd, y + hy + py0 * sd - 12]);
      }
      for (const [px, py] of ends) {
        const g = ctx.createRadialGradient(px, py, 0, px, py, 13);
        g.addColorStop(0, `rgba(${col},0.7)`);
        g.addColorStop(1, `rgba(${col},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(px - 13, py - 13, 26, 26);
      }
      ctx.restore();
    }
  }
  // дым из-под капота — поднимается вверх по экрану
  if (stalled) {
    const sx = x + hx * 0.6;
    const sy = y + hy * 0.6 - 18;
    for (let i = 0; i < 9; i++) {
      const q = (t * 0.55 + i / 9) % 1;
      const grey = 150 - q * 40;
      ctx.fillStyle = `rgba(${grey},${grey},${grey + 5},${((1 - q) * 0.7).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx + Math.sin(t * 2 + i * 1.7) * 10 * q, sy - q * 80, 7 + q * 22, 0, Math.PI * 2);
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
  b.src = asset("sprites/heli34.webp");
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

/** Вертолёт вполоборота (нос вправо). Длина в игровых единицах и точки картинки (доли её размера). */
const HELI_LEN = 250;
const HUB_X = 0.638;
const HUB_Y = 0.235;
/** Опорная точка — земля под открытой дверью (между полозьями). */
const DOOR_X = 0.587;
const SKID_Y = 0.97;
let heliFaceLeft = false;
let heliLastX = 0;

/** Корпус и винт. (x, y) — земля у двери, lift — высота над землёй, rotor — угол лопастей. false — картинки не готовы. */
export function drawHeliArt(ctx: CanvasRenderingContext2D, x: number, y: number, alt: number, rotor: number, lift = 0, pose?: { pitch: number; face: number }): boolean {
  if (!heliBody || !heliRotor) return false;
  // Нос туда, куда летит (по горизонтали).
  const dx = x - heliLastX;
  if (Math.abs(dx) > 0.4 && Math.abs(dx) < 60) heliFaceLeft = dx < 0;
  heliLastX = x;
  const w = HELI_LEN;
  const h = (heliBody.height / heliBody.width) * w;
  // Разворот: face от −1 до 1 (через узкий «вид в торец»), иначе — по последнему сдвигу.
  const face = pose ? (Math.abs(pose.face) < 0.18 ? 0.18 * (pose.face < 0 ? -1 : 1) : pose.face) : heliFaceLeft ? -1 : 1;
  const sx = face;
  ctx.save();
  ctx.translate(x, y + 26 - lift);
  // Наклон носа вокруг втулки винта: летит — нос вниз, тормозит — вверх.
  if (pose && pose.pitch) {
    const py = -h * SKID_Y + h * 0.5;
    ctx.translate(0, py);
    ctx.rotate(pose.pitch * (face >= 0 ? 1 : -1));
    ctx.translate(0, -py);
  }
  ctx.scale(sx, 1);
  ctx.drawImage(heliBody, -w * DOOR_X, -h * SKID_Y, w, h);
  // Винт: диск в перспективе (сплющен по высоте), два смазанных положения лопастей.
  const hx = -w * DOOR_X + w * HUB_X;
  const hy = -h * SKID_Y + h * HUB_Y;
  const d = w * 0.98;
  const blur = 0.35 + alt * 0.45;
  ctx.translate(hx, hy);
  ctx.scale(1, 0.4);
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

// Завал в туннеле — одна цельная картинка в 3/4 (раньше — десять машин сверху по отдельности).
let pile: HTMLImageElement | null = null;
let pileStarted = false;

export function loadTunnelPile(): void {
  if (pileStarted || typeof Image === "undefined") return;
  pileStarted = true;
  const im = new Image();
  im.onload = () => {
    // Распаковываем заранее: иначе первый показ картинки даёт рывок.
    void im
      .decode()
      .catch(() => {})
      .finally(() => {
        pile = im;
      });
  };
  im.src = asset("sprites/tunnelpile.webp");
}

/** Завал от стены до стены: cx — середина, w — ширина, bottom — где стоят передние колёса. false — картинка не готова. */
export function drawTunnelPile(ctx: CanvasRenderingContext2D, cx: number, w: number, bottom: number): boolean {
  if (!pile) return false;
  const h = (pile.height / pile.width) * w;
  // Мягкая тень под завалом.
  ctx.fillStyle = "rgba(8, 8, 6, 0.42)";
  ctx.beginPath();
  ctx.ellipse(cx, bottom - h * 0.4, w * 0.48, h * 0.36, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.drawImage(pile, cx - w / 2, bottom - h, w, h);
  return true;
}
