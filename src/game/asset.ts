/** Путь к файлу из public/. Относительный, чтобы работало и на сайте, и внутри YouTube Playables. */
export function asset(path: string): string {
  const base = import.meta.env.BASE_URL || "/";
  return base + path.replace(/^\/+/, "");
}
