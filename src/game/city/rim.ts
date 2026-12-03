import { type Ctx, type P, type City, mulberry, hash } from "./model";
import { OUT } from "./paint";
import { drawFacade, drawRoof, facadeReady, roofReady } from "./facadeArt";

// Дома по краю и заборы
// ───────── Рисование: здания по краю арены ─────────

const WALLS = [
  ["#a4604a", "#7e4a38"],
  ["#c9b88a", "#a2926a"],
  ["#8a9098", "#6a7078"],
  ["#b07a52", "#8a5e3c"],
  ["#7a8a86", "#5c6a66"],
  ["#c4a89a", "#9c8274"],
];

const ROOFS = ["#4a4e54", "#5a4a42", "#3e4a46", "#58585c", "#4e463e"];

/** Здания: крыша, видимая южная стена с окнами, у каждого своя высота, цвет и повреждения. */
export function paintCityRim(
  ctx: Ctx,
  city: City,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  light: number,
  t: number,
) {
  const list = city.blocks.filter(
    (b) => b.x > x0 - 400 && b.x < x1 + 400 && b.y > y0 - 500 && b.y < y1 + 400,
  );
  list.sort((a, b) => a.y - b.y);
  if (rimGen !== city.gen) {
    rimCache.clear();
    rimBytes = 0;
    rimGen = city.gen;
  }
  const art = facadeReady() && roofReady();
  let built = 0;
  // Видимая область (границы списка взяты с запасом под высокие дома).
  const vx0 = x0 + 400;
  const vx1 = x1 - 400;
  const vy0 = y0 + 500;
  const vy1 = y1 - 500;
  for (const b of list) {
    // Дом целиком вне экрана — не рисуем вовсе.
    if (b.x + b.w / 2 + 60 < vx0 || b.x - b.w / 2 - 60 > vx1 || b.y + b.d / 2 + 60 < vy0 || b.y - b.d / 2 - b.h - 120 > vy1) continue;
    // Дом с картинками не меняется: рисуем его один раз в свою картинку и дальше копируем.
    if (art && b.rot === 0) {
      let c = rimCache.get(b);
      if (c) {
        // Недавно виденные — в конец очереди, вытесняются самые давние.
        rimCache.delete(b);
        rimCache.set(b, c);
      } else if (built < 2) {
        built++;
        c = bakeBuilding(b, light, t);
        rimCache.set(b, c);
        rimBytes += c.cv.width * c.cv.height * 4;
        while (rimBytes > RIM_MEM && rimCache.size > 1) {
          const [k, old] = rimCache.entries().next().value!;
          rimCache.delete(k);
          rimBytes -= old.cv.width * old.cv.height * 4;
        }
      }
      if (c) {
        // Готовая картинка дома чуть крупнее экранной: простого сглаживания хватает,
        // а "medium"/"high" пересчитывают уменьшенные копии холста при каждом рисовании.
        const q = ctx.imageSmoothingQuality;
        ctx.imageSmoothingQuality = "low";
        ctx.drawImage(c.cv, c.x, c.y, c.w, c.h);
        ctx.imageSmoothingQuality = q;
        buildingSmoke(ctx, b, t);
        continue;
      }
    }
    drawBuilding(ctx, b, light, t);
    buildingSmoke(ctx, b, t);
  }
}

type Building = City["blocks"][number];
// Готовые картинки домов держим в пределах ~30 МБ (а не 24 штуки): в городе ~130 домов,
// и при малом запасе одни и те же дома перерисовывались при каждом проходе мимо.
const RIM_MEM = 30e6;
let rimBytes = 0;
const rimCache = new Map<Building, { cv: HTMLCanvasElement; x: number; y: number; w: number; h: number }>();
let rimGen = -1;

/** Дом в отдельную картинку (масштаб 1: дома крупные, а память на телефоне дорога). */
function bakeBuilding(b: Building, light: number, t: number) {
  const pad = 40;
  const x = b.x - b.w / 2 - pad;
  const y = b.y - b.d / 2 - b.h - pad;
  const w = b.w + pad * 2 + 20;
  const h = b.d + b.h + pad * 2 + 14;
  const cv = document.createElement("canvas");
  cv.width = Math.ceil(w);
  cv.height = Math.ceil(h);
  const g = cv.getContext("2d")!;
  g.translate(-x, -y);
  drawBuilding(g, b, light, t);
  return { cv, x, y, w: cv.width, h: cv.height };
}

/** Дым над горящими домами (меняется каждый кадр, поэтому не в картинке). */
function buildingSmoke(ctx: Ctx, b: Building, t: number) {
  if (b.seed % 7 !== 0) return;
  for (let i = 0; i < 3; i++) {
    const k = (t * 0.2 + i / 3) % 1;
    ctx.fillStyle = `rgba(70,70,74,${((1 - k) * 0.35).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(b.x + Math.sin(t + i) * 6, b.y - b.h - k * 70, 8 + k * 20, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBuilding(ctx: Ctx, b: Building, light: number, t: number) {
  void t;
  {
    const rnd = mulberry(b.seed);
    const cos = Math.cos(b.rot);
    const sin = Math.sin(b.rot);
    const hw = b.w / 2;
    const hd = b.d / 2;
    const corners: P[] = [
      [-hw, -hd],
      [hw, -hd],
      [hw, hd],
      [-hw, hd],
    ].map(([px, py]) => [b.x + px! * cos - py! * sin, b.y + px! * sin + py! * cos] as P);
    const roofC = corners.map(([px, py]) => [px, py - b.h] as P);
    const [wallLit, wallDark] = WALLS[b.tone % WALLS.length]!;
    // Тень на земле от здания вправо-вниз.
    ctx.fillStyle = "rgba(8,8,6,0.3)";
    ctx.beginPath();
    corners.forEach(([px, py], i) =>
      i === 0 ? ctx.moveTo(px + 20, py + 14) : ctx.lineTo(px + 20, py + 14),
    );
    ctx.closePath();
    ctx.fill();
    // Стены: те, что смотрят на нас (южные), рисуем с окнами.
    for (let i = 0; i < 4; i++) {
      const a = corners[i]!;
      const c = corners[(i + 1) % 4]!;
      const ex = c[0] - a[0];
      const ey = c[1] - a[1];
      const nxn = ey;
      const nyn = -ex;
      // Нормаль наружу: сравним с центром.
      const mx = (a[0] + c[0]) / 2 - b.x;
      const my = (a[1] + c[1]) / 2 - b.y;
      const out = nxn * mx + nyn * my > 0 ? 1 : -1;
      if (nyn * out <= 0) continue;
      const sh = Math.abs(nxn) / (Math.hypot(nxn, nyn) || 1);
      // Нарисованный фасад: этажи из картинок (дома не повёрнуты, стена ровная).
      if (
        Math.abs(ey) < 0.5 &&
        drawFacade(ctx, b.tone, b.seed, Math.min(a[0], c[0]), a[1], Math.abs(ex), b.h)
      )
        continue;
      ctx.fillStyle = OUT;
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(c[0], c[1]);
      ctx.lineTo(c[0], c[1] - b.h);
      ctx.lineTo(a[0], a[1] - b.h);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = sh > 0.5 ? wallDark : wallLit;
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(c[0], c[1]);
      ctx.lineTo(c[0], c[1] - b.h + 2);
      ctx.lineTo(a[0], a[1] - b.h + 2);
      ctx.closePath();
      ctx.fill();
      // Окна: сетка, часть разбита или светится.
      const len = Math.hypot(ex, ey);
      const cols = Math.max(2, Math.floor(len / 26));
      const rows = Math.max(2, Math.floor(b.h / 30));
      const lit = new Path2D();
      const dark = new Path2D();
      const broken = new Path2D();
      for (let rw = 0; rw < rows; rw++) {
        for (let cl = 0; cl < cols; cl++) {
          const u0 = (cl + 0.2) / cols;
          const u1 = (cl + 0.78) / cols;
          const v0 = (rw + 0.62) / rows;
          const v1 = (rw + 0.2) / rows;
          const q = hash(b.seed + rw * 17 + cl * 5);
          const pathW = q > 0.82 ? broken : q > 0.78 - light * 0.28 ? lit : dark;
          const P0: P = [a[0] + ex * u0, a[1] + ey * u0 - b.h * v0 * 1];
          const P1: P = [a[0] + ex * u1, a[1] + ey * u1 - b.h * v0];
          const P2: P = [a[0] + ex * u1, a[1] + ey * u1 - b.h * v1];
          const P3: P = [a[0] + ex * u0, a[1] + ey * u0 - b.h * v1];
          pathW.moveTo(P0[0], P0[1]);
          pathW.lineTo(P1[0], P1[1]);
          pathW.lineTo(P2[0], P2[1]);
          pathW.lineTo(P3[0], P3[1]);
          pathW.closePath();
        }
      }
      ctx.fillStyle = "#2a3440";
      ctx.fill(dark);
      ctx.fillStyle = light > 0.3 ? "#ffd070" : "#6f8ea0";
      ctx.fill(lit);
      ctx.fillStyle = "#0a0c10";
      ctx.fill(broken);
      // Козырёк магазина на первом этаже у части зданий.
      if (rnd() < 0.5) {
        const stripes = 5;
        for (let k = 0; k < stripes; k++) {
          const u0 = k / stripes;
          const u1 = (k + 1) / stripes;
          ctx.fillStyle = k % 2 ? "#f4efd8" : ["#c4483c", "#3b6ea8", "#4a8a58"][b.tone % 3]!;
          ctx.beginPath();
          ctx.moveTo(a[0] + ex * u0, a[1] + ey * u0 - 14);
          ctx.lineTo(a[0] + ex * u1, a[1] + ey * u1 - 14);
          ctx.lineTo(a[0] + ex * u1, a[1] + ey * u1 - 4);
          ctx.lineTo(a[0] + ex * u0, a[1] + ey * u0 - 4);
          ctx.closePath();
          ctx.fill();
        }
      }
    }
    // Крыша с парапетом, кондиционерами, баками и антеннами.
    const rxs = roofC.map((q) => q[0]);
    const rys = roofC.map((q) => q[1]);
    const roofArt =
      b.rot === 0 &&
      drawRoof(
        ctx,
        b.roof,
        Math.min(...rxs),
        Math.min(...rys),
        Math.max(...rxs) - Math.min(...rxs),
        Math.max(...rys) - Math.min(...rys),
        rnd,
      );
    if (!roofArt) {
      ctx.fillStyle = OUT;
      ctx.beginPath();
      roofC.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = ROOFS[b.roof % ROOFS.length]!;
      ctx.beginPath();
      roofC.forEach(([px, py], i) => {
        const cxr = b.x;
        const cyr = b.y - b.h;
        const k = 0.94;
        const qx = cxr + (px - cxr) * k;
        const qy = cyr + (py - cyr) * k;
        if (i === 0) ctx.moveTo(qx, qy);
        else ctx.lineTo(qx, qy);
      });
      ctx.closePath();
      ctx.fill();
      for (let i = 0; i < 2 + Math.floor(rnd() * 4); i++) {
        const lx = (rnd() - 0.5) * (b.w - 40);
        const ly = (rnd() - 0.5) * (b.d - 40);
        const rx = b.x + lx * cos - ly * sin;
        const ry = b.y + lx * sin + ly * cos - b.h;
        const k = rnd();
        if (k < 0.45) {
          ctx.fillStyle = "#7c868e";
          ctx.fillRect(rx - 10, ry - 8, 20, 16);
          ctx.fillStyle = "#4a5560";
          ctx.beginPath();
          ctx.arc(rx, ry, 5.4, 0, Math.PI * 2);
          ctx.fill();
        } else if (k < 0.7) {
          ctx.fillStyle = "#6a4a34";
          ctx.beginPath();
          ctx.arc(rx, ry, 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#8a6446";
          ctx.beginPath();
          ctx.arc(rx - 2, ry - 2, 8, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.strokeStyle = "#aab4ba";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx + 3, ry - 26);
          ctx.moveTo(rx - 8, ry - 18);
          ctx.lineTo(rx + 8, ry - 14);
          ctx.stroke();
        }
      }
    }
    // Часть зданий повреждена: обвал угла и копоть.
    if (b.seed % 5 === 0) {
      ctx.fillStyle = "rgba(6,6,8,0.5)";
      const p0 = roofC[0]!;
      ctx.beginPath();
      ctx.moveTo(p0[0], p0[1]);
      ctx.lineTo(p0[0] + 40 * cos, p0[1] + 40 * sin);
      ctx.lineTo(p0[0] - 22 * sin + 20 * cos, p0[1] + 22 * cos + 20 * sin);
      ctx.closePath();
      ctx.fill();
    }
  }
}

// ───────── Рисование: забор по границе и ворота ─────────

/** Забор по краю карты: бетон, кирпич, сетка, профнастил — у каждого куска свой, где-то дыры и граффити. */
export function paintCityWalls(
  ctx: Ctx,
  city: City,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  t: number,
) {
  ctx.lineCap = "butt";
  for (const w of city.walls) {
    const mx = (w.x0 + w.x1) / 2;
    const my = (w.y0 + w.y1) / 2;
    if (mx < x0 - 160 || mx > x1 + 160 || my < y0 - 160 || my > y1 + 160) continue;
    const dx = w.x1 - w.x0;
    const dy = w.y1 - w.y0;
    const len = Math.hypot(dx, dy);
    const ux = dx / len;
    const uy = dy / len;
    const rnd = mulberry(w.seed);
    const thick = w.kind === 2 ? 5 : 15;
    // Тень.
    ctx.strokeStyle = "rgba(8,8,6,0.35)";
    ctx.lineWidth = thick + 2;
    ctx.beginPath();
    ctx.moveTo(w.x0 + 3, w.y0 + 6);
    ctx.lineTo(w.x1 + 3, w.y1 + 6);
    ctx.stroke();
    // Контур и тело.
    ctx.strokeStyle = OUT;
    ctx.lineWidth = thick + 3;
    ctx.beginPath();
    ctx.moveTo(w.x0, w.y0);
    ctx.lineTo(w.x1, w.y1);
    ctx.stroke();
    if (w.kind === 0) {
      // Бетонные плиты со швами.
      ctx.strokeStyle = "#8f8d84";
      ctx.lineWidth = thick;
      ctx.beginPath();
      ctx.moveTo(w.x0, w.y0);
      ctx.lineTo(w.x1, w.y1);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(w.x0, w.y0 - thick * 0.28);
      ctx.lineTo(w.x1, w.y1 - thick * 0.28);
      ctx.stroke();
      ctx.strokeStyle = "rgba(30,28,24,0.6)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let s = 30; s < len; s += 34 + rnd() * 10) {
        ctx.moveTo(w.x0 + ux * s - uy * thick * 0.5, w.y0 + uy * s + ux * thick * 0.5);
        ctx.lineTo(w.x0 + ux * s + uy * thick * 0.5, w.y0 + uy * s - ux * thick * 0.5);
      }
      ctx.stroke();
    } else if (w.kind === 1) {
      // Кирпич.
      ctx.strokeStyle = "#a4604a";
      ctx.lineWidth = thick;
      ctx.beginPath();
      ctx.moveTo(w.x0, w.y0);
      ctx.lineTo(w.x1, w.y1);
      ctx.stroke();
      ctx.strokeStyle = "rgba(60,30,22,0.5)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let k = -1; k <= 1; k += 2) {
        ctx.moveTo(w.x0 + -uy * k * thick * 0.18, w.y0 + ux * k * thick * 0.18);
        ctx.lineTo(w.x1 + -uy * k * thick * 0.18, w.y1 + ux * k * thick * 0.18);
      }
      for (let s = 6; s < len; s += 11) {
        ctx.moveTo(w.x0 + ux * s - uy * thick * 0.5, w.y0 + uy * s + ux * thick * 0.5);
        ctx.lineTo(w.x0 + ux * s + uy * thick * 0.5, w.y0 + uy * s - ux * thick * 0.5);
      }
      ctx.stroke();
    } else if (w.kind === 2) {
      // Сетка на столбах, местами провисшая.
      ctx.strokeStyle = "rgba(170,180,188,0.85)";
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(w.x0, w.y0);
      ctx.lineTo(w.x1, w.y1);
      ctx.stroke();
      ctx.strokeStyle = "rgba(60,66,72,0.8)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let s = 0; s < len; s += 6) {
        ctx.moveTo(w.x0 + ux * s, w.y0 + uy * s - 2);
        ctx.lineTo(w.x0 + ux * (s + 6), w.y0 + uy * (s + 6) + 2);
      }
      ctx.stroke();
      for (let s = 0; s <= len; s += 28) {
        ctx.fillStyle = OUT;
        ctx.fillRect(w.x0 + ux * s - 2.4, w.y0 + uy * s - 7, 4.8, 12);
        ctx.fillStyle = "#7c868e";
        ctx.fillRect(w.x0 + ux * s - 1.4, w.y0 + uy * s - 6, 2.8, 10);
      }
    } else {
      // Профнастил в ржавчине и граффити.
      ctx.strokeStyle = ["#6a7a86", "#7a6a5a", "#5a6a62"][w.seed % 3]!;
      ctx.lineWidth = thick;
      ctx.beginPath();
      ctx.moveTo(w.x0, w.y0);
      ctx.lineTo(w.x1, w.y1);
      ctx.stroke();
      ctx.strokeStyle = "rgba(0,0,0,0.22)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let s = 4; s < len; s += 8) {
        ctx.moveTo(w.x0 + ux * s - uy * thick * 0.5, w.y0 + uy * s + ux * thick * 0.5);
        ctx.lineTo(w.x0 + ux * s + uy * thick * 0.5, w.y0 + uy * s - ux * thick * 0.5);
      }
      ctx.stroke();
      ctx.fillStyle = "rgba(150,80,32,0.5)";
      for (let k = 0; k < 4; k++) {
        const s = rnd() * len;
        ctx.beginPath();
        ctx.ellipse(
          w.x0 + ux * s,
          w.y0 + uy * s,
          4 + rnd() * 8,
          2 + rnd() * 3,
          rnd() * 3,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
    }
    // Колючая проволока поверх каждого третьего куска.
    if (w.seed % 3 === 0) {
      ctx.strokeStyle = "rgba(40,44,48,0.9)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let s = 0; s < len; s += 5) {
        const o = Math.sin(s * 0.9) * 3;
        const px = w.x0 + ux * s - uy * o;
        const py = w.y0 + uy * s + ux * o - thick * 0.6;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  }
  // Ворота.
  for (const g of city.gates) {
    // Ворота только у выезда: остальные концы улиц перекрыты завалами.
    if (!g.exit) continue;
    if (g.x < x0 - 220 || g.x > x1 + 220 || g.y < y0 - 220 || g.y > y1 + 220) continue;
    const horizontal = g.side < 2;
    const half = g.w / 2;
    const open = g.open;
    ctx.save();
    ctx.translate(g.x, g.y);
    if (!horizontal) ctx.rotate(Math.PI / 2);
    // Столбы.
    for (const sd of [-1, 1]) {
      ctx.fillStyle = OUT;
      ctx.fillRect(sd * half - 11, -14, 22, 28);
      ctx.fillStyle = "#8f8d84";
      ctx.fillRect(sd * half - 9, -12, 18, 24);
      ctx.fillStyle = "#e8b920";
      for (let i = 0; i < 3; i++) ctx.fillRect(sd * half - 9, -10 + i * 8, 18, 4);
    }
    // Створки: закрытые встречаются посередине, открытые уходят вдоль забора.
    for (const sd of [-1, 1]) {
      const leaf = half - 10;
      const ang = open * 1.45 * sd;
      ctx.save();
      ctx.translate(sd * (half - 10), 0);
      ctx.rotate(sd < 0 ? ang : -ang);
      const x = sd < 0 ? 0 : -leaf;
      ctx.fillStyle = OUT;
      ctx.fillRect(x - 1.5, -8, leaf + 3, 16);
      ctx.fillStyle = g.exit ? "#5e8a6a" : "#56626c";
      ctx.fillRect(x, -6.4, leaf, 12.8);
      ctx.fillStyle = "rgba(255,255,255,0.18)";
      ctx.fillRect(x, -6.4, leaf, 3);
      ctx.strokeStyle = "rgba(0,0,0,0.4)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let k = 1; k < 6; k++) {
        ctx.moveTo(x + (leaf * k) / 6, -6);
        ctx.lineTo(x + (leaf * k) / 6, 6);
      }
      ctx.stroke();
      ctx.restore();
    }
    if (g.exit) {
      // Зелёная табличка «ВЫЕЗД» над воротами; в финале мигает.
      const blink = open > 0.05 ? (Math.sin(t * 9) > 0 ? 1 : 0.4) : 0.8;
      ctx.fillStyle = OUT;
      ctx.fillRect(-34, -34, 68, 18);
      ctx.fillStyle = `rgba(40, 120, 70, ${blink})`;
      ctx.fillRect(-32, -32, 64, 14);
      ctx.fillStyle = `rgba(210, 255, 220, ${blink})`;
      ctx.font = "700 11px Roboto, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("ВЫЕЗД", 0, -25);
    } else {
      // Цепь и замок на закрытых воротах.
      ctx.strokeStyle = "#c9a24a";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.quadraticCurveTo(0, 8, 14, 0);
      ctx.stroke();
      ctx.fillStyle = "#c4483c";
      ctx.fillRect(-3, 1, 6, 7);
    }
    ctx.restore();
  }
}

/** Забыть картинки домов (ушли из города — память нужнее другому). */
export function dropCityRim(): void {
  rimCache.clear();
  rimBytes = 0;
  rimGen = -1;
}
