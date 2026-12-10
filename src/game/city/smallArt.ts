// Мелочи города картинками (вид 3/4, не поворачиваются): фонари, скамейки, урны, гидранты, барьеры, кусты.
import { asset } from "../asset";
import type { Ctx, CityProp } from "./model";

const NAMES = ["lamp", "bench-h", "bench-v", "bin", "hydrant", "barrier-h", "barrier-v", "bush", "bush-small", "stump"] as const;
const BLOCK = ["shop", "house", "gas", "kiosk", "busstop", "parking", "planters", "slide", "swing", "sandbox"] as const;
type Name = (typeof NAMES)[number];
const imgs: Partial<Record<Name, HTMLImageElement>> = {};
/** Блокпост: порядок как в hue предмета «post». */
const POST = ["sandbags", "sandbag-nest", "boom", "booth", "tent", "armytruck", "crates", "radio", "chair", "helmet", "shells", "sandbag-torn", "backpack", "blood"] as const;
/** Лужа крови на блокпосту — плоская, без тени, лежит под всеми. */
const POST_FLAT = 13;
const postImgs: (HTMLImageElement | undefined)[] = [];
let started = false;

export function loadSmallArt(): void {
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
    im.src = asset(`sprites/city/small/${n}.webp`);
  }
  POST.forEach((n, i) => {
    const im = new Image();
    im.onload = () => {
      void im
        .decode()
        .catch(() => {})
        .finally(() => {
          postImgs[i] = im;
        });
    };
    im.src = asset(`sprites/city/post/${n}.webp`);
  });
  for (const n of BLOCK) {
    const im = new Image();
    im.onload = () => {
      // Распаковываем заранее: иначе первый показ картинки даёт рывок.
      void im
        .decode()
        .catch(() => {})
        .finally(() => {
          blockImgs[n] = im;
        });
    };
    im.src = asset(`sprites/city/block/${n}.webp`);
  }
}

const blockImgs: Partial<Record<(typeof BLOCK)[number], HTMLImageElement>> = {};

/** Постройка квартала: основанием (нижним краем) в точке предмета, шириной p.size. */
function drawBlockProp(ctx: Ctx, p: CityProp): boolean {
  const im = blockImgs[p.type as (typeof BLOCK)[number]];
  if (!im) return false;
  const w = p.size ?? im.width;
  const h = (im.height / im.width) * w;
  if (p.type !== "parking" && p.type !== "sandbox") {
    ctx.fillStyle = "rgba(10,10,8,0.28)";
    ctx.beginPath();
    ctx.ellipse(p.x + 6, p.y + 2, w * 0.5, Math.min(14, h * 0.12), 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.drawImage(im, p.x - w / 2, p.y - h, w, h);
  return true;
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
  if (p.type === "post") {
    // Пока картинка грузится — ничего (и не рисовать запасной вариант).
    const im = postImgs[p.hue];
    if (!im) return true;
    const w = p.size ?? im.width;
    const h = (im.height / im.width) * w;
    if (p.hue === POST_FLAT) {
      // Плоское пятно: целиком ниже точки предмета, чтобы стоящие на нём рисовались поверх.
      ctx.globalAlpha *= 0.85;
      ctx.drawImage(im, p.x - w / 2, p.y, w, h);
      ctx.globalAlpha /= 0.85;
      return true;
    }
    ctx.fillStyle = "rgba(10,10,8,0.28)";
    ctx.beginPath();
    ctx.ellipse(p.x + 5, p.y - 2, w * 0.48, Math.min(16, h * 0.16), 0, 0, Math.PI * 2);
    ctx.fill();
    if (Math.cos(p.ang) < 0) {
      // Отражённый (шлагбаум справа от дороги).
      ctx.save();
      ctx.translate(p.x, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(im, -w / 2, p.y - h, w, h);
      ctx.restore();
    } else ctx.drawImage(im, p.x - w / 2, p.y - h, w, h);
    return true;
  }
  if ((BLOCK as readonly string[]).includes(p.type)) return drawBlockProp(ctx, p);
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
