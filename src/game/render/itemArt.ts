// Нарисованные предметы: оружие на полу, аптечка, укрытия (бочка, бетонный блок, ящик).
import { asset } from "../asset";

const NAMES = ["mg", "gl", "medkit", "barrel", "barrier", "crate", "ration", "ammobox", "rifle", "toolbox"] as const;
export type ItemName = (typeof NAMES)[number];

const imgs: Partial<Record<ItemName, HTMLImageElement>> = {};
let started = false;

export function loadItemArt(): void {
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
    im.src = asset(`sprites/items/${n}.webp`);
  }
}

/** Рисует предмет шириной w с центром в (x, y). false — картинка ещё не загружена. */
export function drawItem(ctx: CanvasRenderingContext2D, name: ItemName, x: number, y: number, w: number): boolean {
  const im = imgs[name];
  if (!im) return false;
  const h = (im.height / im.width) * w;
  ctx.drawImage(im, x - w / 2, y - h / 2, w, h);
  return true;
}

/** Какое укрытие стоит в этом месте: одно и то же при каждом кадре. */
export function coverKind(x: number, y: number): { name: ItemName; w: number } {
  const k = Math.abs(Math.floor(x * 0.37 + y * 0.61)) % 10;
  if (k < 5) return { name: "barrel", w: 1.8 };
  if (k < 8) return { name: "crate", w: 2.2 };
  return { name: "barrier", w: 2.4 };
}
