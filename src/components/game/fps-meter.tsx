import { useEffect, useRef } from "react";

/** Счётчик кадров: средние кадры в секунду за полсекунды и самый долгий кадр (мс). Обновляет текст сам, без React. */
export function FpsMeter() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    let n = 0;
    let worst = 0;
    const loop = (now: number) => {
      const dt = now - last;
      last = now;
      acc += dt;
      n++;
      worst = Math.max(worst, dt);
      if (acc >= 500) {
        const fps = Math.round((n * 1000) / acc);
        const el = ref.current;
        if (el) {
          el.textContent = `${fps} к/с · ${Math.round(worst)} мс`;
          el.style.color = fps >= 55 ? "#7dff9a" : fps >= 40 ? "#ffd25a" : "#ff6b5a";
        }
        acc = 0;
        n = 0;
        worst = 0;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <div
      ref={ref}
      className="pointer-events-none fixed right-3 z-50 rounded-md bg-black/60 px-2 py-0.5 font-mono text-[11px] leading-tight tabular-nums"
      style={{ top: "calc(env(safe-area-inset-top, 0px) + 60px)" }}
    >
      … к/с
    </div>
  );
}
