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
