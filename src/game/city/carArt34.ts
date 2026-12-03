// Машины города в 3/4 (как герой): не поворачиваются, а показываются одним из 8 нарисованных направлений.
// На листе 5 видов: S (передом к нам), SE, E (боком), NE, N (задом); запад — отражение востока.
import { asset } from "../asset";
import { type Ctx, type PropType, SPEC } from "./model";

/** Атлас: вид → [x, y, ширина, высота] в пикселях; sk — пикселей на игровую единицу. */
const ATLAS = {"sk": 1.5, "cars": {"suv": {"SE": [0, 0, 157, 133], "S": [159, 0, 107, 131], "N": [657, 0, 107, 123], "E": [98, 135, 165, 108]}, "pickup": {"S": [268, 0, 109, 130], "SE": [379, 0, 164, 129], "N": [545, 0, 110, 128], "E": [265, 135, 171, 106]}, "police": {"SE": [766, 0, 149, 114], "S": [917, 0, 99, 111], "N": [0, 135, 96, 111], "E": [316, 248, 162, 96]}, "sedan": {"SE": [438, 135, 145, 104], "S": [732, 135, 98, 101], "N": [0, 248, 94, 100], "E": [814, 248, 159, 82]}, "taxi": {"SE": [585, 135, 145, 104], "S": [832, 135, 98, 101], "N": [96, 248, 94, 100], "E": [653, 248, 159, 84]}, "hatch": {"SE": [192, 248, 122, 99], "S": [480, 248, 86, 95], "N": [568, 248, 83, 92], "E": [0, 350, 135, 81]}}} as { sk: number; cars: Record<string, Partial<Record<View, [number, number, number, number]>>> };
type View = "S" | "SE" | "E" | "NE" | "N";

/** Глубина машины на экране: в виде 3/4 расстояния вдоль y сжаты примерно вдвое. */
export const CAR_DEPTH = 0.55;

let img: HTMLImageElement | null = null;
let started = false;
export function loadCarArt34(): void {
  if (started || typeof Image === "undefined") return;
  started = true;
  const im = new Image();
  im.onload = () => {
    void im
      .decode()
      .catch(() => {})
      .finally(() => {
        img = im;
      });
  };
  im.src = asset("sprites/city/cars34.webp");
}

export function car34Ready(type: PropType): boolean {
  return !!img && !!ATLAS.cars[type];
}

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

function pick(type: PropType, ang: number): { r: [number, number, number, number]; flip: number } | null {
  const set = ATLAS.cars[type];
  if (!set) return null;
  const sec = ((Math.round(ang / (Math.PI / 4)) % 8) + 8) % 8;
  let [v, flip] = SECT[sec]!;
  // Пока нет вида «задом наискосок» — боком.
  if (!set[v] && v === "NE") v = "E";
  const r = set[v];
  return r ? { r, flip } : null;
}

// Сгоревшие машины: та же картинка, затемнённая и с копотью (готовится один раз на вид).
const burnt = new Map<string, HTMLCanvasElement>();
function burntSprite(type: PropType, r: [number, number, number, number]): HTMLCanvasElement {
  const k = `${type}:${r[0]}:${r[1]}`;
  let cv = burnt.get(k);
  if (cv) return cv;
  cv = document.createElement("canvas");
  cv.width = r[2];
  cv.height = r[3];
  const g = cv.getContext("2d")!;
  g.drawImage(img!, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]);
  g.globalCompositeOperation = "source-atop";
  g.fillStyle = "rgba(26, 20, 16, 0.78)";
  g.fillRect(0, 0, r[2], r[3]);
  // Пятна ржавчины и пепла.
  for (let i = 0; i < 14; i++) {
    const x = ((i * 37) % 97) / 97 * r[2];
    const y = ((i * 53) % 89) / 89 * r[3];
    g.fillStyle = i % 3 ? "rgba(110, 60, 30, 0.35)" : "rgba(160, 150, 140, 0.25)";
    g.beginPath();
    g.ellipse(x, y, 6 + (i % 4) * 3, 4 + (i % 3) * 2, 0, 0, Math.PI * 2);
    g.fill();
  }
  burnt.set(k, cv);
  return cv;
}

/** Рисует машину в (x, y) — центр её места на земле. false — картинки нет. */
export function drawCar34(ctx: Ctx, type: PropType, x: number, y: number, ang: number, isBurnt: boolean): boolean {
  if (!img) return false;
  const pk = pick(type, ang);
  if (!pk) return false;
  const sp = SPEC[type]!;
  const { r, flip } = pk;
  const w = r[2] / ATLAS.sk;
  const h = r[3] / ATLAS.sk;
  // Место на земле в проекции: по x — как есть, по y — сжато.
  const c = Math.abs(Math.cos(ang));
  const s = Math.abs(Math.sin(ang));
  const fx = (c * sp.len + s * sp.wid) / 2;
  const fy = ((s * sp.len + c * sp.wid) / 2) * CAR_DEPTH;
  ctx.save();
  ctx.fillStyle = "rgba(10,10,8,0.34)";
  ctx.beginPath();
  ctx.ellipse(x + 3, y + 3, fx + 4, fy + 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Низ картинки (колёса) — у ближнего края места на земле.
  const bottom = y + fy + 4;
  ctx.translate(x, bottom - h / 2);
  ctx.scale(flip, 1);
  if (isBurnt) ctx.drawImage(burntSprite(type, r), -w / 2, -h / 2, w, h);
  else ctx.drawImage(img, r[0], r[1], r[2], r[3], -w / 2, -h / 2, w, h);
  ctx.restore();
  return true;
}
