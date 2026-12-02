// Мелочи города картинками (вид 3/4, не поворачиваются): фонари, скамейки, урны, гидранты, барьеры, кусты.
import { asset } from "../asset";
import type { Ctx, CityProp } from "./model";

const NAMES = ["lamp", "bench-h", "bench-v", "bin", "hydrant", "barrier-h", "barrier-v", "bush", "bush-small", "stump"] as const;
type Name = (typeof NAMES)[number];
const imgs: Partial<Record<Name, HTMLImageElement>> = {};
let started = false;

export function loadSmallArt(): void {
  if (started || typeof Image === "undefined") return;
  started = true;
  for (const n of NAMES) {
    const im = new Image();
    im.onload = () => {
      imgs[n] = im;
    };
    im.src = asset(`sprites/city/small/${n}.webp`);
  }
}

/** Картинка, ширина в игровых единицах и точка опоры (доля ширины от левого края). */
function pick(p: CityProp): [Name, number, number] | null {
  const along = Math.abs(Math.cos(p.ang)) >= Math.abs(Math.sin(p.ang));
  switch (p.type) {
    case "lamp":
      return ["lamp", 90, 0.14];
    case "bench":
      return along ? ["bench-h", 58, 0.5] : ["bench-v", 32, 0.5];
    case "bin":
      return ["bin", 22, 0.5];
    case "hydrant":
      return ["hydrant", 17, 0.5];
    case "barrier":
      return along ? ["barrier-h", 62, 0.5] : ["barrier-v", 26, 0.5];
    case "weeds": {
      const k = p.seed % 3;
      return k === 0 ? ["bush", 54, 0.5] : k === 1 ? ["bush-small", 44, 0.5] : ["stump", 44, 0.5];
    }
    default:
      return null;
  }
}

/** Рисует предмет картинкой, основанием в точке предмета. false — нет картинки. */
export function drawSmallArt(ctx: Ctx, p: CityProp): boolean {
  const k = pick(p);
  if (!k) return false;
  const [name, w, anchor] = k;
  const im = imgs[name];
  if (!im) return false;
  const h = (im.height / im.width) * w;
  // Фонарь смотрит рукой к дороге: если «лицом» влево — отражаем.
  const flip = p.type === "lamp" && Math.cos(p.ang) < 0;
  const base = p.y + (p.type === "barrier" || p.type === "bench" ? h * 0.18 : 4);
  ctx.save();
  ctx.fillStyle = "rgba(10,10,8,0.28)";
  ctx.beginPath();
  ctx.ellipse(p.x + 3, base - 2, p.type === "lamp" ? 10 : w * 0.45, p.type === "lamp" ? 4 : w * 0.14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(p.x, base);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(im, -w * anchor, -h, w, h);
  ctx.restore();
  return true;
}
