// Машины города в 3/4 (как герой): не поворачиваются, а показываются одним из 8 нарисованных направлений.
// На листе 5 видов: S (передом к нам), SE, E (боком), NE, N (задом); запад — отражение востока.
import { asset } from "../asset";
import { type Ctx, type PropType, SPEC } from "./model";

/** Атлас: вид → [x, y, ширина, высота] в пикселях; sk — пикселей на игровую единицу. */
const ATLAS = {"sk": 1.5, "cars": {"truck": {"SE": [0, 0, 250, 215], "S": [252, 0, 163, 213], "N": [417, 0, 162, 196], "E": [915, 0, 264, 176]}, "bus": {"S": [581, 0, 113, 178], "SE": [696, 0, 217, 178], "N": [1181, 0, 92, 176], "E": [287, 217, 306, 139]}, "ambulance": {"SE": [0, 217, 170, 143], "S": [172, 217, 113, 141], "N": [754, 217, 115, 132], "E": [607, 362, 189, 116]}, "suv": {"SE": [595, 217, 157, 133], "S": [871, 217, 107, 131], "N": [389, 362, 107, 123], "E": [1148, 362, 165, 108]}, "van": {"SE": [980, 217, 161, 131], "S": [278, 362, 109, 127], "N": [498, 362, 107, 119], "E": [467, 493, 177, 103]}, "pickup": {"S": [1143, 217, 109, 130], "SE": [0, 362, 164, 129], "N": [166, 362, 110, 128], "E": [0, 493, 171, 106]}, "police": {"SE": [798, 362, 149, 114], "S": [949, 362, 99, 111], "N": [1050, 362, 96, 111], "E": [1162, 493, 162, 96]}, "sedan": {"SE": [173, 493, 145, 104], "S": [646, 493, 98, 101], "N": [846, 493, 94, 100], "E": [334, 601, 159, 82]}, "taxi": {"SE": [320, 493, 145, 104], "S": [746, 493, 98, 101], "N": [942, 493, 94, 100], "E": [173, 601, 159, 84]}, "hatch": {"SE": [1038, 493, 122, 99], "S": [0, 601, 86, 95], "N": [88, 601, 83, 92], "E": [495, 601, 135, 81]}}} as { sk: number; cars: Record<string, Partial<Record<View, [number, number, number, number]>>> };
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
