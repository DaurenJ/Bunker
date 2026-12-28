/** Путь к файлу из public/. Относительный, чтобы работало и на сайте, и внутри YouTube Playables. */
export function asset(path: string): string {
  const base = import.meta.env.BASE_URL || "/";
  return base + path.replace(/^\/+/, "");
}

/** Картинка, готовая к рисованию: обычная или уже распакованная. */
export type Pic = HTMLImageElement | ImageBitmap;

/**
 * Распаковывает картинку и держит её распакованной (ImageBitmap). Обычную картинку браузер
 * может выбросить из памяти, пока она не видна (герой в машине), и первый показ дал бы рывок.
 * Только для частых больших картинок: всё подряд так держать — много памяти на телефоне.
 */
export function keepDecoded(im: HTMLImageElement, put: (src: Pic) => void) {
  void im
    .decode()
    .then((): Pic | Promise<Pic> => (typeof createImageBitmap === "function" ? createImageBitmap(im) : im))
    .then(put, () => put(im));
}

// Большие листы (зомби, чайки, предметы поля): держим распакованными, только пока их рисуют.
// Обычную картинку браузер выбрасывает из памяти и распаковывает заново прямо посреди боя — отсюда рывки,
// а держать распакованными сразу все листы — слишком много памяти для телефона.
type Hot = { bmp: ImageBitmap | null; busy: boolean; at: number };
const hotPics = new Map<HTMLImageElement, Hot>();
const HOT_IDLE = 40000;
let hotSweep = 0;

/** Распакованная копия картинки, если уже готова; иначе сама картинка (копия готовится в фоне). */
export function hot(im: HTMLImageElement): Pic {
  if (typeof createImageBitmap !== "function") return im;
  const now = performance.now();
  let h = hotPics.get(im);
  if (!h) {
    h = { bmp: null, busy: false, at: now };
    hotPics.set(im, h);
  }
  h.at = now;
  if (!h.bmp && !h.busy) {
    h.busy = true;
    const slot = h;
    createImageBitmap(im).then(
      (b) => {
        slot.bmp = b;
        slot.busy = false;
      },
      // Не вышло — остаёмся на обычной картинке и больше не пробуем (busy не сбрасываем).
      () => {},
    );
  }
  if (now - hotSweep > 5000) {
    hotSweep = now;
    for (const [k, v] of hotPics) {
      if (!v.bmp || now - v.at < HOT_IDLE) continue;
      v.bmp.close();
      hotPics.delete(k);
    }
  }
  return h.bmp ?? im;
}

/** Обгоревшая копия картинки: фильтр считается один раз, а не каждый кадр (на телефоне он очень тяжёлый). */
const burntPics = new WeakMap<object, HTMLCanvasElement>();
export function burntPic(im: Pic, filter: string): Pic | HTMLCanvasElement {
  const hit = burntPics.get(im);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = im.width;
  c.height = im.height;
  const g = c.getContext("2d");
  if (!g) return im;
  g.filter = filter;
  g.drawImage(im, 0, 0);
  burntPics.set(im, c);
  return c;
}
