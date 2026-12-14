import { tx } from "../i18n";
// Граффити краской из баллончика на асфальте: в городе вдоль дорог, в туннеле у стен.
// Каждая надпись рисуется один раз в свой холст (с подтёками и размытым ореолом), потом только копируется.
import type { Sim } from "../world";
import type { City } from "../city/model";

const RU = ["ЗОМБИ, ИДИТЕ ДОМОЙ", "ТУТ БЫЛ ВАСЯ", "БЕНЗИНА НЕТ", "МОЗГИ НЕ ДАЁМ", "ОБНИМИ ЗОМБИ (НЕТ)", "КРЕЧЕТ ЖДЁТ", "КОТ — ГЛАВНЫЙ", "НЕ КОРМИТЬ ЗОМБИ", "БЕГИ!", "МАМА, Я ГЕРОЙ"];
const EN = ["ZOMBIES GO HOME", "VASYA WAS HERE", "NO GAS", "NO BRAINS HERE", "HUG A ZOMBIE (NO)", "KRECHET WAITS", "CAT IS THE BOSS", "DON'T FEED ZOMBIES", "RUN!", "MOM, I'M A HERO"];
const PAINT = ["#ff5a7a", "#59d6ff", "#ffd23f", "#8cff5a", "#c58cff", "#ff8a3d"];

type Tag = { x: number; y: number; rot: number; text: number; color: number };
const cache = new Map<string, HTMLCanvasElement>();
let cityTags: { city: City; tags: Tag[] } | null = null;

function rnd(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function tagCanvas(text: string, color: string): HTMLCanvasElement | null {
  const key = text + color;
  const hit = cache.get(key);
  if (hit) return hit;
  if (typeof document === "undefined") return null;
  const font = "900 30px 'Arial Black', Impact, sans-serif";
  const m = document.createElement("canvas").getContext("2d")!;
  m.font = font;
  const w = Math.ceil(m.measureText(text).width) + 40;
  const h = 70;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  g.font = font;
  g.textAlign = "center";
  g.textBaseline = "middle";
  // Ореол распыла.
  g.shadowColor = color;
  g.shadowBlur = 8;
  g.fillStyle = color;
  g.globalAlpha = 0.9;
  g.fillText(text, w / 2, h / 2 - 6);
  g.shadowBlur = 0;
  // Подтёки краски вниз.
  const r = rnd(text.length * 977 + color.charCodeAt(1));
  g.globalAlpha = 0.8;
  g.fillStyle = color;
  for (let i = 0; i < 6; i++) {
    const x = 24 + r() * (w - 48);
    const len = 6 + r() * 16;
    g.fillRect(x, h / 2 + 4, 2, len);
    g.beginPath();
    g.arc(x + 1, h / 2 + 4 + len, 1.8, 0, Math.PI * 2);
    g.fill();
  }
  // Краска стёрлась колёсами и ногами: выбоины по всей надписи и неровный край.
  // Так тег читается как рисунок на асфальте, а не как всплывающая надпись игры.
  g.globalCompositeOperation = "destination-out";
  g.globalAlpha = 1;
  for (let i = 0; i < (w * h) / 26; i++) {
    const x = r() * w;
    const y = r() * h;
    const rr = 0.6 + r() * r() * 3.2;
    g.globalAlpha = 0.35 + r() * 0.65;
    g.beginPath();
    g.arc(x, y, rr, 0, Math.PI * 2);
    g.fill();
  }
  // Пара широких потёртостей поперёк — как след шин.
  g.globalAlpha = 0.45;
  for (let i = 0; i < 2; i++) {
    g.save();
    g.translate(r() * w, h / 2);
    g.rotate(-0.4 + r() * 0.8);
    g.fillRect(-4 - r() * 6, -h, 8 + r() * 10, h * 2);
    g.restore();
  }
  g.globalCompositeOperation = "source-over";
  g.globalAlpha = 1;
  cache.set(key, c);
  return c;
}

function tagsForCity(city: City): Tag[] {
  if (cityTags && cityTags.city === city) return cityTags.tags;
  const r = rnd(4242);
  const tags: Tag[] = [];
  let n = 0;
  for (const road of city.roads) {
    for (let d = 260; d < road.len - 160 && tags.length < 12; d += 520 + r() * 240) {
      // Точка на дороге на расстоянии d и направление.
      let i = 0;
      while (i < road.cum.length - 2 && road.cum[i + 1]! < d) i++;
      const a = road.pts[i]!;
      const b = road.pts[i + 1]!;
      const seg = (road.cum[i + 1]! - road.cum[i]!) || 1;
      const k = (d - road.cum[i]!) / seg;
      const ux = (b[0] - a[0]) / seg;
      const uy = (b[1] - a[1]) / seg;
      const side = r() < 0.5 ? -1 : 1;
      const off = road.w / 2 - 34;
      tags.push({ x: a[0] + (b[0] - a[0]) * k - uy * off * side, y: a[1] + (b[1] - a[1]) * k + ux * off * side, rot: (r() - 0.5) * 0.24, text: n++ % RU.length, color: Math.floor(r() * PAINT.length) });
    }
  }
  cityTags = { city, tags };
  return tags;
}

// В туннеле — посередине дороги, между стоящими у стен машинами.
const TUNNEL_TAGS: Tag[] = [
  { x: -10, y: 380, rot: -0.05, text: 2, color: 1 },
  { x: 12, y: 150, rot: 0.06, text: 1, color: 2 },
  { x: -6, y: -90, rot: -0.04, text: 8, color: 0 },
];

export function drawGraffiti(ctx: CanvasRenderingContext2D, sim: Sim, l: number, t: number, r: number, b: number) {
  const tags = sim.street && sim.city ? tagsForCity(sim.city) : sim.tunnel ? TUNNEL_TAGS : null;
  if (!tags) return;
  const words = sim.lang === "en" ? EN : RU;
  for (const g of tags) {
    if (g.x < l - 200 || g.x > r + 200 || g.y < t - 60 || g.y > b + 60) continue;
    const c = tagCanvas(tx(words[g.text]!), PAINT[g.color]!);
    if (!c) continue;
    ctx.save();
    ctx.translate(g.x, g.y);
    ctx.rotate(g.rot);
    // Лежит на асфальте: чуть сплюснута по высоте, полупрозрачная.
    const s = sim.tunnel ? 0.55 : 0.8;
    ctx.scale(s, s * 0.8);
    ctx.globalAlpha = sim.tunnel ? 0.5 : 0.62;
    ctx.drawImage(c, -c.width / 2, -c.height / 2);
    ctx.restore();
  }
}
