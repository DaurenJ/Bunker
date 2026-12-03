// Нарисованные машины города (вид сверху, на картинке передом вверх).
import { asset } from "../asset";
import type { Ctx, PropType } from "./model";

const CARS = ["hatch", "sedan", "suv", "pickup", "van", "taxi", "police", "ambulance", "truck", "bus"] as const;
const imgs: Partial<Record<string, HTMLImageElement>> = {};
let started = false;

export function loadCarArt(): void {
  if (started || typeof Image === "undefined") return;
  started = true;
  for (const n of CARS) {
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
    im.src = asset(`sprites/cars/${n}.webp`);
  }
}

/** Есть ли картинка для этого вида машины. */
export function carArtReady(type: PropType): boolean {
  return !!imgs[type];
}

/** Рисует машину длиной len и шириной до wid в (0, 0), передом по +x. false — картинки нет. */
export function drawCarArt(g: Ctx, type: PropType, len: number, wid: number): boolean {
  const im = imgs[type];
  if (!im) return false;
  const h = len * 1.04;
  // Длинные машины на картинке шире, чем в игре: слегка сужаем.
  const w = Math.min((im.width / im.height) * h, wid * 1.18);
  g.save();
  g.fillStyle = "rgba(10,10,8,0.36)";
  g.beginPath();
  g.ellipse(3, 5, h / 2 + 2, w / 2 + 1, 0, 0, Math.PI * 2);
  g.fill();
  g.rotate(Math.PI / 2);
  g.drawImage(im, -w / 2, -h / 2, w, h);
  g.restore();
  return true;
}
