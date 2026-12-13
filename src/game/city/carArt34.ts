// Машины города в 3/4 (как герой): не поворачиваются, а показываются одним из 8 нарисованных направлений.
// На листе 5 видов: S (передом к нам), SE, E (боком), NE, N (задом); запад — отражение востока.
import { asset } from "../asset";
import { type Ctx, type PropType, SPEC } from "./model";

/** Атлас: вид → [x, y, ширина, высота] в пикселях; sk — пикселей на игровую единицу. */
const ATLAS = {"sk": 1.5, "cars": {"truck": {"NE": [0, 0, 250, 216], "SE": [252, 0, 250, 215], "S": [504, 0, 163, 213], "N": [888, 0, 162, 196], "E": [0, 218, 264, 176]}, "bus": {"NE": [669, 0, 217, 199], "S": [1052, 0, 113, 178], "SE": [1167, 0, 217, 178], "N": [266, 218, 92, 176], "E": [647, 218, 306, 139]}, "ambulance": {"SE": [360, 218, 170, 143], "S": [532, 218, 113, 141], "N": [1114, 218, 115, 132], "E": [1040, 396, 189, 116]}, "suv": {"SE": [955, 218, 157, 133], "S": [1231, 218, 107, 131], "NE": [552, 396, 157, 128], "N": [822, 396, 107, 123], "E": [199, 529, 165, 108]}, "van": {"SE": [0, 396, 161, 131], "S": [711, 396, 109, 127], "N": [931, 396, 107, 119], "E": [980, 529, 177, 103]}, "pickup": {"S": [163, 396, 109, 130], "SE": [274, 396, 164, 129], "N": [440, 396, 110, 128], "E": [366, 529, 171, 106]}, "police": {"SE": [1231, 396, 149, 114], "S": [0, 529, 99, 111], "N": [101, 529, 96, 111], "E": [440, 642, 162, 96]}, "sedan": {"SE": [539, 529, 145, 104], "NE": [833, 529, 145, 104], "S": [1159, 529, 98, 101], "N": [0, 642, 94, 100], "E": [938, 642, 159, 82]}, "taxi": {"SE": [686, 529, 145, 104], "S": [1259, 529, 98, 101], "N": [96, 642, 94, 100], "E": [777, 642, 159, 84]}, "hatch": {"SE": [192, 642, 122, 99], "NE": [316, 642, 122, 98], "S": [604, 642, 86, 95], "N": [692, 642, 83, 92], "E": [1099, 642, 135, 81]}}} as { sk: number; cars: Record<string, Partial<Record<View, [number, number, number, number]>>> };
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
export function drawCar34(ctx: Ctx, type: PropType, x: number, y: number, ang: number, isBurnt: boolean, fx2?: { lift?: number; roll?: number; squash?: number; jig?: number; tilt?: number; stain?: number }): boolean {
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
  const lift = fx2?.lift ?? 0;
  // Тень остаётся на земле и съёживается, когда машина в воздухе.
  const sh = 1 / (1 + lift / 70);
  ctx.save();
  // Под частью брошенных машин — масляное пятно (не у летящих и не у той, что едет).
  const seed = fx2?.stain ?? 1;
  if (seed < 0.45) {
    const ox = (seed - 0.22) * fx * 1.6;
    ctx.fillStyle = "rgba(14,12,18,0.42)";
    ctx.beginPath();
    ctx.ellipse(x + ox, y + fy * 0.5 + 6, 12 + seed * 30, 5 + seed * 10, seed * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(120,140,190,0.12)";
    ctx.beginPath();
    ctx.ellipse(x + ox - 3, y + fy * 0.5 + 4, 5 + seed * 12, 2 + seed * 3, seed * 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = `rgba(10,10,8,${(0.34 * sh).toFixed(3)})`;
  ctx.beginPath();
  ctx.ellipse(x + 3, y + 3, (fx + 4) * sh, (fy + 5) * sh, 0, 0, Math.PI * 2);
  ctx.fill();
  // Низ картинки (колёса) — у ближнего края места на земле.
  const bottom = y + fy + 4;
  const jig = fx2?.jig ? Math.sin(performance.now() * 0.07 + x) * fx2.jig : 0;
  ctx.translate(x + jig, bottom - lift);
  const sq = fx2?.squash ?? 0;
  if (sq) ctx.scale(1 + sq * 0.6, 1 - sq);
  ctx.translate(0, -h / 2);
  // Нарисованных видов 8 (через 45°); остаток угла — лёгким наклоном картинки, чтобы машины не стояли «по линейке».
  const resid = ang - Math.round(ang / (Math.PI / 4)) * (Math.PI / 4);
  const askew = Math.max(-0.16, Math.min(0.16, resid * 0.6));
  const roll = (fx2?.roll ?? 0) + (fx2?.tilt ?? 0) + askew;
  if (roll) ctx.rotate(roll);
  ctx.scale(flip, 1);
  if (isBurnt) ctx.drawImage(burntSprite(type, r), -w / 2, -h / 2, w, h);
  else ctx.drawImage(img, r[0], r[1], r[2], r[3], -w / 2, -h / 2, w, h);
  ctx.restore();
  return true;
}
