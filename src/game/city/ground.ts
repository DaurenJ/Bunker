import { asset } from "../asset";
import { type Ctx, type P, type Road, type City, mulberry, hash, roadAt, distToRoad } from "./model";

// Земля: дороги, чанки
const ASPHALT = "#3c3f45";

// Нарисованные текстуры земли (вид строго сверху).
const GROUND = ["grass", "asphalt", "sidewalk"] as const;
const groundImgs: Partial<Record<(typeof GROUND)[number], HTMLImageElement>> = {};
let groundStarted = false;

export function loadGroundArt(): void {
  if (groundStarted || typeof Image === "undefined") return;
  groundStarted = true;
  for (const n of GROUND) {
    const im = new Image();
    im.onload = () => {
      // Распаковываем заранее: иначе первый показ картинки даёт рывок.
      void im
        .decode()
        .catch(() => {})
        .finally(() => {
          groundImgs[n] = im;
        });
    };
    im.src = asset(`sprites/city/ground/${n}.webp`);
  }
}

function groundReady(): boolean {
  return GROUND.every((n) => !!groundImgs[n]);
}

/** Узор текстуры в мировых координатах: size — сторона плитки в игровых единицах. */
function groundPattern(g: Ctx, n: (typeof GROUND)[number], size: number): CanvasPattern | string {
  const im = groundImgs[n]!;
  const p = g.createPattern(im, "repeat");
  if (!p) return ASPHALT;
  const k = size / im.width;
  p.setTransform(new DOMMatrix([k, 0, 0, k, 0, 0]));
  return p;
}

const CURB = "#b8b4a8";


/** Серый бетон городских участков: пятна, трещины, пыль. */
export function paintCityBase(g: Ctx, w: number, h: number) {
  g.fillStyle = "#8a8982";
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) {
    g.fillStyle = hash(i + 5) > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(30,28,24,0.07)";
    g.beginPath();
    g.ellipse(hash(i) * w, hash(i + 40) * h, 4 + hash(i + 90) * 14, 3 + hash(i + 120) * 9, hash(i + 3) * 3, 0, Math.PI * 2);
    g.fill();
  }
}


// ───────── Рисование: дороги кусками, один раз ─────────

const CH = 512;

const chunks = new Map<string, { cv: HTMLCanvasElement; s: number; art: boolean }>();

const chunkOrder: string[] = [];

const CHUNK_CAP = 16;

let chunkGen = -1;


function strokeRoad(g: Ctx, road: Road, width: number, color: string | CanvasPattern) {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineJoin = "round";
  g.lineCap = "round";
  g.beginPath();
  road.pts.forEach((p, i) => (i === 0 ? g.moveTo(p[0], p[1]) : g.lineTo(p[0], p[1])));
  g.stroke();
}


function offsetLine(road: Road, off: number, s0: number, s1: number, step = 18): P[] {
  const out: P[] = [];
  for (let s = s0; s <= s1; s += step) {
    const c = roadAt(road, s);
    out.push([c.x - c.ty * off, c.y + c.tx * off]);
  }
  return out;
}


function nearCrossing(city: City, x: number, y: number, pad = 0) {
  for (const c of city.crossings) if (Math.hypot(c.x - x, c.y - y) < c.r + pad) return c;
  return null;
}


function paintChunk(city: City, cx: number, cy: number, s: number): HTMLCanvasElement {
  const pad = 40;
  const cv = document.createElement("canvas");
  cv.width = Math.ceil((CH + pad * 2) * s);
  cv.height = Math.ceil((CH + pad * 2) * s);
  const g = cv.getContext("2d")!;
  g.scale(s, s);
  g.translate(pad - cx * CH, pad - cy * CH);
  const x0 = cx * CH - pad;
  const y0 = cy * CH - pad;
  const x1 = x0 + CH + pad * 2;
  const y1 = y0 + CH + pad * 2;
  const inView = (x: number, y: number, r = 0) => x > x0 - r && x < x1 + r && y > y0 - r && y < y1 + r;
  const rr = mulberry(city.seed * 31 + cx * 7919 + cy * 104729);

  const art = groundReady();
  // Трава картинкой; поверх неё «фактура» из кода не нужна.
  if (art) {
    g.fillStyle = groundPattern(g, "grass", 230);
    g.fillRect(x0, y0, x1 - x0, y1 - y0);
  }
  // Неповторимая «фактура» участка: у каждого куска карты свои трещины, пятна, лужи и плиты.
  if (!art) {
    g.lineCap = "round";
    for (let i = 0; i < 16; i++) {
      let x = x0 + rr() * (x1 - x0);
      let y = y0 + rr() * (y1 - y0);
      let a = rr() * 6;
      g.strokeStyle = `rgba(36,34,30,${(0.22 + rr() * 0.3).toFixed(3)})`;
      g.lineWidth = 0.9 + rr() * 1.2;
      g.beginPath();
      g.moveTo(x, y);
      const steps = 4 + Math.floor(rr() * 7);
      for (let k = 0; k < steps; k++) {
        a += (rr() - 0.5) * 1.1;
        x += Math.cos(a) * (10 + rr() * 22);
        y += Math.sin(a) * (10 + rr() * 22);
        g.lineTo(x, y);
      }
      g.stroke();
    }
    for (let i = 0; i < 26; i++) {
      const x = x0 + rr() * (x1 - x0);
      const y = y0 + rr() * (y1 - y0);
      const q = rr();
      g.save();
      g.translate(x, y);
      g.rotate(rr() * 3);
      if (q < 0.4) {
        g.fillStyle = rr() < 0.5 ? "rgba(30,28,24,0.12)" : "rgba(255,255,255,0.07)";
        g.beginPath();
        g.ellipse(0, 0, 10 + rr() * 34, 6 + rr() * 20, 0, 0, Math.PI * 2);
        g.fill();
      } else if (q < 0.55) {
        g.fillStyle = "rgba(90,70,40,0.16)";
        g.beginPath();
        g.ellipse(0, 0, 14 + rr() * 30, 8 + rr() * 16, 0, 0, Math.PI * 2);
        g.fill();
      } else if (q < 0.68) {
        // Лужа: тёмная вода с бликом неба.
        const pr = 10 + rr() * 22;
        g.fillStyle = "rgba(40,56,70,0.55)";
        g.beginPath();
        g.ellipse(0, 0, pr, pr * 0.6, 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "rgba(170,200,220,0.32)";
        g.beginPath();
        g.ellipse(-pr * 0.25, -pr * 0.15, pr * 0.5, pr * 0.2, 0, 0, Math.PI * 2);
        g.fill();
      } else if (q < 0.84) {
        // Битая плита: контур и осколки.
        g.strokeStyle = "rgba(40,38,34,0.4)";
        g.lineWidth = 1.2;
        const sw = 24 + rr() * 30;
        const sh = 18 + rr() * 24;
        g.strokeRect(-sw / 2, -sh / 2, sw, sh);
        g.beginPath();
        g.moveTo(-sw / 2, -sh / 2);
        g.lineTo(sw * 0.1, sh * 0.1);
        g.lineTo(sw / 2, sh / 2);
        g.stroke();
      } else {
        // Гравий и листья.
        for (let k = 0; k < 7; k++) {
          g.fillStyle = k % 3 ? "rgba(70,68,62,0.5)" : "rgba(130,100,50,0.5)";
          g.fillRect((rr() - 0.5) * 24, (rr() - 0.5) * 16, 1.8 + rr() * 2, 1.6 + rr() * 1.6);
        }
      }
      g.restore();
    }
    for (let i = 0; i < 6; i++) {
      const x = x0 + rr() * (x1 - x0);
      const y = y0 + rr() * (y1 - y0);
      g.strokeStyle = i % 2 ? "#5a8a3a" : "#7aa04a";
      g.lineWidth = 1.4;
      g.beginPath();
      for (let k = 0; k < 6; k++) {
        g.moveTo(x, y);
        g.lineTo(x + (k - 2.5) * 2.6, y - 4 - rr() * 5);
      }
      g.stroke();
    }
  }

  for (const road of city.roads) {
    // Тротуар и бордюр.
    strokeRoad(g, road, road.w + 70, art ? groundPattern(g, "sidewalk", 150) : "rgba(120, 118, 108, 0.35)");
    strokeRoad(g, road, road.w + 14, CURB);
    strokeRoad(g, road, road.w + 6, "#6a6a64");
    strokeRoad(g, road, road.w, art ? groundPattern(g, "asphalt", 260) : ASPHALT);
  }
  for (const road of city.roads) {
    // Заплатки, пятна, колдобины, трещины.
    const n = Math.floor(road.len / 120);
    for (let i = 0; i < n; i++) {
      const c = roadAt(road, (i + hash(i + road.len)) * 120);
      if (!inView(c.x, c.y, 80)) continue;
      const lat = (hash(i * 3 + road.len) - 0.5) * road.w * 0.8;
      const px = c.x - c.ty * lat;
      const py = c.y + c.tx * lat;
      const q = hash(i * 7 + road.w);
      g.save();
      g.translate(px, py);
      g.rotate(Math.atan2(c.ty, c.tx));
      if (q < 0.3) {
        g.fillStyle = hash(i) > 0.5 ? "rgba(20,22,26,0.28)" : "rgba(80,84,90,0.25)";
        g.fillRect(-18 - q * 40, -10, 36 + q * 80, 20 + q * 10);
      } else if (q < 0.55) {
        g.fillStyle = "rgba(14,14,16,0.4)";
        g.beginPath();
        g.ellipse(0, 0, 14 + q * 20, 9 + q * 10, 0, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = "rgba(160,160,150,0.3)";
        g.lineWidth = 1.6;
        g.stroke();
      } else if (q < 0.8) {
        g.fillStyle = "rgba(10,10,12,0.18)";
        g.beginPath();
        g.ellipse(0, 0, 30 + q * 24, 12 + q * 6, 0, 0, Math.PI * 2);
        g.fill();
      } else {
        g.strokeStyle = "rgba(10,10,12,0.5)";
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(-30, 0);
        for (let k = 1; k < 6; k++) g.lineTo(-30 + k * 12, (hash(i * 5 + k) - 0.5) * 16);
        g.stroke();
      }
      g.restore();
    }
    // Люки.
    for (let s = 180; s < road.len; s += 330 + hash(s) * 120) {
      const c = roadAt(road, s);
      if (!inView(c.x, c.y, 20)) continue;
      const lat = (hash(s * 3) - 0.5) * road.w * 0.5;
      const mx = c.x - c.ty * lat;
      const my = c.y + c.tx * lat;
      g.fillStyle = "rgba(20,22,26,0.7)";
      g.beginPath();
      g.arc(mx, my, 11, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = "rgba(120,124,128,0.6)";
      g.lineWidth = 1.4;
      g.beginPath();
      g.arc(mx, my, 8, 0, Math.PI * 2);
      g.moveTo(mx - 8, my);
      g.lineTo(mx + 8, my);
      g.moveTo(mx, my - 8);
      g.lineTo(mx, my + 8);
      g.stroke();
    }
  }

  // Разметка: потёртая, с пропусками и разной яркостью.
  for (const road of city.roads) {
    const lanes = road.main ? [-0.25, 0.25] : [];
    const dash = (off: number, yellow: boolean, dashed: boolean) => {
      g.strokeStyle = yellow ? "rgba(232,188,52,0.9)" : "rgba(236,234,224,0.85)";
      g.lineWidth = yellow ? 2.8 : 2.4;
      g.lineCap = "butt";
      for (let s = 0; s < road.len; s += dashed ? 64 : 40) {
        const c = roadAt(road, s);
        if (!inView(c.x, c.y, 70)) continue;
        if (nearCrossing(city, c.x, c.y, 8)) continue;
        if (hash(s * 1.7 + off * 9 + road.len) < 0.14) continue;
        g.globalAlpha = 0.3 + hash(s + off * 5) * 0.7;
        const seg = offsetLine(road, off, s, s + (dashed ? 30 : 40), 14);
        g.beginPath();
        seg.forEach((p, i) => (i === 0 ? g.moveTo(p[0], p[1]) : g.lineTo(p[0], p[1])));
        g.stroke();
      }
      g.globalAlpha = 1;
    };
    if (road.main) {
      dash(-3, true, false);
      dash(3, true, false);
      for (const l of lanes) dash(l * road.w, false, true);
    } else {
      dash(0, hash(road.w) > 0.5, true);
    }
    for (const sd of [-1, 1]) dash(sd * (road.w / 2 - 6), false, false);
  }

  // Пешеходные переходы у пересечений: затёртые полоски.
  for (const cr of city.crossings) {
    if (!inView(cr.x, cr.y, cr.r + 60)) continue;
    for (const road of city.roads) {
      const d = distToRoad(road, cr.x, cr.y);
      if (d > 12) continue;
      for (const sd of [-1, 1]) {
        for (let k = -4; k <= 4; k++) {
          if (hash(k * 7 + sd * 3 + cr.x) < 0.2) continue;
          let best = 0;
          let sFound = 0;
          for (let s = 0; s < road.len; s += 10) {
            const c = roadAt(road, s);
            const dd = Math.hypot(c.x - cr.x, c.y - cr.y);
            if (best === 0 || dd < best) {
              best = dd;
              sFound = s;
            }
          }
          const c = roadAt(road, sFound + sd * (cr.r + 28));
          const lat = (k / 4) * road.w * 0.42;
          g.fillStyle = `rgba(236,232,220,${(0.25 + hash(k + sd + cr.y) * 0.5).toFixed(3)})`;
          g.save();
          g.translate(c.x - c.ty * lat, c.y + c.tx * lat);
          g.rotate(Math.atan2(c.ty, c.tx));
          g.fillRect(-14, -5, 28, 10);
          g.restore();
        }
      }
    }
  }

  // Следы торможения, гарь и осколки у аварий.
  for (const d of city.decals) {
    if (!inView(d.x, d.y, d.len + 30)) continue;
    g.save();
    g.translate(d.x, d.y);
    g.rotate(d.a);
    if (d.kind === "skid") {
      g.strokeStyle = "rgba(8,8,10,0.45)";
      g.lineWidth = 3.4;
      g.lineCap = "round";
      for (const off of [-9, 9]) {
        g.beginPath();
        g.moveTo(0, off);
        g.quadraticCurveTo(d.len * 0.5, off + (d.seed % 7) - 3, d.len, off + ((d.seed * 3) % 11) - 5);
        g.stroke();
      }
    } else if (d.kind === "scorch") {
      g.fillStyle = "rgba(6,6,8,0.38)";
      g.beginPath();
      g.ellipse(0, 0, d.len, d.len * 0.62, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "rgba(6,6,8,0.22)";
      g.beginPath();
      g.ellipse(d.len * 0.2, 0, d.len * 1.3, d.len * 0.85, 0, 0, Math.PI * 2);
      g.fill();
    } else if (d.kind === "glass") {
      g.fillStyle = "rgba(190,230,240,0.7)";
      g.fillRect(0, 0, d.len, d.len * 0.6);
    }
    g.restore();
  }

  // Сорняки в трещинах вдоль бордюров.
  g.lineCap = "round";
  for (const road of city.roads) {
    for (let s = 0; s < road.len; s += 26) {
      if (hash(s * 1.3 + road.w) > 0.16) continue;
      const c = roadAt(road, s);
      if (!inView(c.x, c.y, 30)) continue;
      const sd = hash(s * 2.1) > 0.5 ? 1 : -1;
      const lat = sd * (road.w / 2 + 1 + hash(s) * 3);
      const x = c.x - c.ty * lat;
      const y = c.y + c.tx * lat;
      g.strokeStyle = hash(s + 3) > 0.5 ? "#5a8a3a" : "#7aa04a";
      g.lineWidth = 1.5;
      g.beginPath();
      for (let k = 0; k < 4; k++) {
        g.moveTo(x, y);
        g.lineTo(x + (k - 1.5) * 2.4, y - 5 - hash(k + s) * 4);
      }
      g.stroke();
    }
  }
  // За краем карты — притемнённый асфальт дворов и улицы, уходящие дальше. Рисуем один раз в кусок,
  // а не каждый кадр: на краю города это было самым дорогим в кадре.
  if (x0 < -city.hw || y0 < -city.hh || x1 > city.hw || y1 > city.hh) {
    g.save();
    g.beginPath();
    g.rect(x0, y0, x1 - x0, y1 - y0);
    g.rect(-city.hw, -city.hh, city.hw * 2, city.hh * 2);
    g.fillStyle = cityOutside(g);
    g.fill("evenodd");
    g.save();
    g.clip("evenodd");
    paintRoadsOutside(g, city, x0, y0, x1, y1);
    g.restore();
    g.fillStyle = "rgba(14, 16, 20, 0.35)";
    g.fill("evenodd");
    g.restore();
  }
  void rr;
  return cv;
}


/** Дороги и участки под ногами. Куски строятся один раз и дальше просто копируются. */
export function paintCityGround(ctx: Ctx, city: City, x0: number, y0: number, x1: number, y1: number, alpha: number, pxPerWorld: number, budget = 2) {
  if (chunkGen !== city.gen) {
    chunks.clear();
    chunkOrder.length = 0;
    chunkGen = city.gen;
  }
  // Масштаб кусков не выше 1.25: на телефонах крупные куски съедают память.
  const s = Math.max(0.75, Math.min(1.25, Math.round(pxPerWorld * 4) / 4));
  const pad = 40;
  const cx0 = Math.floor(x0 / CH);
  const cx1 = Math.floor(x1 / CH);
  const cy0 = Math.floor(y0 / CH);
  const cy1 = Math.floor(y1 / CH);
  let built = 0;
  const first = chunks.size === 0;
  ctx.save();
  ctx.globalAlpha = alpha;
  for (let cy = cy0; cy <= cy1; cy++) {
    for (let cx = cx0; cx <= cx1; cx++) {
      const key = `${cx},${cy}`;
      let ch = chunks.get(key);
      if (!ch || ch.s !== s || ch.art !== groundReady()) {
        if (built >= (first ? 9 : Math.min(1, budget))) continue;
        ch = { cv: paintChunk(city, cx, cy, s), s, art: groundReady() };
        chunks.set(key, ch);
        chunkOrder.push(key);
        built++;
        while (chunkOrder.length > CHUNK_CAP) chunks.delete(chunkOrder.shift()!);
      }
      ctx.drawImage(ch.cv, cx * CH - pad, cy * CH - pad, CH + pad * 2, CH + pad * 2);
    }
  }
  ctx.restore();
}


/** Асфальт за краем карты (дворы и проезды между домами). Строка — пока картинка не загружена. */
export function cityOutside(g: Ctx): CanvasPattern | string {
  // Узор создаём один раз, а не каждый кадр.
  if (!groundReady()) return "#17191c";
  return groundPattern(g, "asphalt", 260);
}


/** Освободить куски земли города (герой ушёл из города — память нужнее полю). */
export function dropCityGround(): void {
  chunks.clear();
  chunkOrder.length = 0;
  chunkGen = -1;
}



/** Улицы за краем карты: продолжаются через проезды между домами (рисуются под затемнением). */
export function paintRoadsOutside(g: Ctx, city: City, x0: number, y0: number, x1: number, y1: number): void {
  if (!groundReady()) return;
  const roadPats = { side: groundPattern(g, "sidewalk", 150), asph: groundPattern(g, "asphalt", 260) };
  for (const road of city.roads) {
    const pts = road.pts;
    if (pts.length < 2) continue;
    // Только дороги, которые выходят за край рядом с этим куском.
    const a = pts[0]!;
    const z = pts[pts.length - 1]!;
    const near = (q: P) => q[0] > x0 - 1000 && q[0] < x1 + 1000 && q[1] > y0 - 1000 && q[1] < y1 + 1000;
    if (!near(a) && !near(z)) continue;
    const ext = (a: P, b: P): P => {
      const dx = a[0] - b[0];
      const dy = a[1] - b[1];
      const d = Math.hypot(dx, dy) || 1;
      return [a[0] + (dx / d) * 900, a[1] + (dy / d) * 900];
    };
    const line: P[] = [ext(pts[0]!, pts[1]!), ...pts, ext(pts[pts.length - 1]!, pts[pts.length - 2]!)];
    const ext2: Road = { ...road, pts: line };
    strokeRoad(g, ext2, road.w + 70, roadPats.side);
    strokeRoad(g, ext2, road.w + 14, CURB);
    strokeRoad(g, ext2, road.w + 6, "#6a6a64");
    strokeRoad(g, ext2, road.w, roadPats.asph);
  }
}
