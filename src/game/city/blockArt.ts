// Завалы на концах улиц и мусор между домами — картинками (вид 3/4, не поворачиваются).
import { asset } from "../asset";
import type { Ctx, CityProp } from "./model";

const NAMES = ["collapse-big", "collapse-small", "sinkhole", "trash", "junk"] as const;
type Name = (typeof NAMES)[number];
const imgs: Partial<Record<Name, HTMLImageElement>> = {};
let started = false;

export function loadBlockArt(): void {
  if (started || typeof Image === "undefined") return;
  started = true;
  for (const n of NAMES) {
    const im = new Image();
    im.onload = () => {
      // Распаковываем заранее: иначе первый показ картинки даёт рывок.
      void im
        .decode()
        .catch(() => {})
        .finally(() => {
          imgs[n] = im;
        });
    };
    im.onerror = () => {};
    im.src = asset(`sprites/city/${n}.webp`);
  }
}

function pick(p: CityProp): Name {
  if (p.type === "collapse") return p.hue === 1 ? "collapse-small" : "collapse-big";
  if (p.type === "sinkhole") return "sinkhole";
  return p.hue === 1 ? "junk" : "trash";
}

export function blockArtReady(p: CityProp): boolean {
  return !!imgs[pick(p)];
}

/** Размер картинки спрайта (ширина, высота) в игровых единицах. */
export function blockSize(p: CityProp): [number, number] {
  const w = p.size ?? 80;
  const im = imgs[pick(p)];
  const h = im ? (im.height / im.width) * w : w * 0.6;
  return [w + 40, h + 40];
}

/** Рисует завал в (0, 0). Пока картинки нет — простая заглушка. */
export function drawBlock(g: Ctx, p: CityProp): void {
  const w = p.size ?? 80;
  const im = imgs[pick(p)];
  if (im) {
    const h = (im.height / im.width) * w;
    g.drawImage(im, -w / 2, -h / 2, w, h);
    return;
  }
  const h = w * 0.6;
  if (p.type === "sinkhole") {
    g.fillStyle = "#2a2622";
    g.beginPath();
    g.ellipse(0, 0, w * 0.42, w * 0.3, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#0c0b0a";
    g.beginPath();
    g.ellipse(0, 4, w * 0.34, w * 0.22, 0, 0, Math.PI * 2);
    g.fill();
    return;
  }
  g.fillStyle = p.type === "collapse" ? "#6e6a62" : "#3a3430";
  g.beginPath();
  g.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = p.type === "collapse" ? "#9a5a44" : "#5a4a38";
  for (let i = 0; i < 6; i++) {
    g.beginPath();
    g.ellipse(Math.cos(i * 2.4) * w * 0.25, Math.sin(i * 1.7) * h * 0.25, w * 0.1, h * 0.12, i, 0, Math.PI * 2);
    g.fill();
  }
}
