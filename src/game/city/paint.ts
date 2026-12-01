import { type CityProp, hash, PAINT } from "./model";

// Палитра, окраска и оттенки машин, хэш
export function hashSeed(s: number) {
  return hash(s * 0.0137);
}


// ───────── Рисование: общее ─────────

export const OUT = "#1d252d";


export function paintOf(p: CityProp) {
  const type = p.type;
  if (type === "taxi") return "#e8b920";
  if (type === "police") return "#e8ecef";
  if (type === "ambulance") return "#f0f2f2";
  if (type === "bus") return ["#d8a02a", "#c0453a", "#3b6ea8", "#4a8a58"][p.hue % 4]!;
  if (type === "truck") return ["#d8d4c8", "#3b6ea8", "#c0453a", "#8f949c"][p.hue % 4]!;
  return PAINT[p.hue % PAINT.length]!;
}


export function shadeHex(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, Math.round(((n >> 16) & 255) * k)));
  const g = Math.max(0, Math.min(255, Math.round(((n >> 8) & 255) * k)));
  const b = Math.max(0, Math.min(255, Math.round((n & 255) * k)));
  return `rgb(${r},${g},${b})`;
}
