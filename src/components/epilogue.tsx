// Финальная сцена после победы: вертолёт уходит в закат над мёртвым городом, короткий рассказ, «Конец».
import { useEffect, useRef, useState } from "react";

type Line = { at: number; text: string };

const END_AT = 12.2; // «Конец»
const BTN_AT = 13.4;

/** Детерминированный шум, чтобы город не менялся от кадра к кадру. */
function hash(n: number) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (k: number) => k * k * (3 - 2 * k);

export function Epilogue({ ru, kills, bosses, mins, onDone }: { ru: boolean; kills: number; bosses: number; mins: number; onDone: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const t0 = useRef(performance.now());
  const [t, setT] = useState(0);

  const lines: Line[] = ru
    ? [
        { at: 1.6, text: "Вертолёт поднялся над мёртвым городом." },
        { at: 4.6, text: `Внизу остались ${kills.toLocaleString("ru")} зомби, ${bosses} ${bosses % 10 === 1 && bosses % 100 !== 11 ? "босс" : bosses % 10 >= 2 && bosses % 10 <= 4 && (bosses % 100 < 10 || bosses % 100 >= 20) ? "босса" : "боссов"} и Сгусток, который больше не соберётся.` },
        { at: 7.8, text: `${mins} ${mins % 10 === 1 && mins % 100 !== 11 ? "минута" : mins % 10 >= 2 && mins % 10 <= 4 && (mins % 100 < 10 || mins % 100 >= 20) ? "минуты" : "минут"} огня — и впервые тишина. Механик уснул, так и не выпустив гаечный ключ.` },
        { at: 10.2, text: "Впереди — чистое небо." },
      ]
    : [
        { at: 1.6, text: "The helicopter rose above the dead city." },
        { at: 4.6, text: `Below: ${kills.toLocaleString("en")} zombies, ${bosses} bosses, and a Blob that will never pull itself together again.` },
        { at: 7.8, text: `${mins} minutes of fire — and finally, silence. The mechanic fell asleep still clutching a wrench.` },
        { at: 10.2, text: "Clear skies ahead." },
      ];

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    const embers = Array.from({ length: 46 }, (_, i) => ({ x: hash(i), y: hash(i + 99), s: 0.6 + hash(i + 7) * 1.6, v: 0.03 + hash(i + 3) * 0.06 }));
    const frame = (now: number) => {
      const time = (now - t0.current) / 1000;
      setT(time);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const W = cv.clientWidth;
      const H = cv.clientHeight;
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
        cv.width = Math.round(W * dpr);
        cv.height = Math.round(H * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawScene(ctx, W, H, time, embers);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  const skip = () => {
    const time = (performance.now() - t0.current) / 1000;
    if (time < END_AT) t0.current = performance.now() - END_AT * 1000;
    else if (time > BTN_AT - 0.6) onDone();
  };

  const cur = [...lines].reverse().find((l) => t >= l.at && t < END_AT);
  const next = cur ? lines[lines.indexOf(cur) + 1] : undefined;
  const lineAlpha = cur ? Math.min(clamp((t - cur.at) / 0.7), clamp(((next?.at ?? END_AT) - t) / 0.5)) : 0;
  const endK = clamp((t - END_AT) / 1.1);

  return (
    <div className="absolute inset-0 z-40 select-none overflow-hidden" onClick={skip} role="presentation">
      <canvas ref={canvasRef} className="absolute inset-0 size-full" />
      <div className="pointer-events-none absolute inset-x-0 bottom-[16%] flex justify-center px-6">
        {cur ? (
          <p
            key={cur.at}
            className="max-w-xl text-center font-cond text-lg leading-snug tracking-wide text-[#f6e7cf] sm:text-2xl"
            style={{ opacity: lineAlpha, transform: `translateY(${(1 - lineAlpha) * 8}px)`, textShadow: "0 2px 12px rgba(0,0,0,0.85)" }}
          >
            {cur.text}
          </p>
        ) : null}
      </div>
      {t >= END_AT ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center" style={{ opacity: endK }}>
          <div className="font-cond text-xs uppercase tracking-[0.5em] text-[#f3c58a]">{ru ? "Прорыв к бункеру" : "Bunker Breakthrough"}</div>
          <h2 className="title-fire mt-2 font-display text-6xl uppercase sm:text-8xl" style={{ transform: `scale(${1.08 - endK * 0.08})` }}>
            {ru ? "Конец" : "The End"}
          </h2>
          <button
            type="button"
            className="btn-game mt-8 min-w-48 transition-opacity duration-500"
            style={{ opacity: t >= BTN_AT ? 1 : 0, pointerEvents: t >= BTN_AT ? "auto" : "none" }}
            onClick={(e) => {
              e.stopPropagation();
              onDone();
            }}
          >
            {ru ? "Итоги" : "Results"}
          </button>
        </div>
      ) : (
        <div className="pointer-events-none absolute right-4 bottom-[calc(env(safe-area-inset-bottom)+0.75rem)] font-cond text-[11px] uppercase tracking-[0.2em] text-white/45" style={{ opacity: clamp((t - 2) / 1) }}>
          {ru ? "Нажми, чтобы пропустить" : "Tap to skip"}
        </div>
      )}
    </div>
  );
}

type Ember = { x: number; y: number; s: number; v: number };

function drawScene(ctx: CanvasRenderingContext2D, W: number, H: number, t: number, embers: Ember[]) {
  const horizon = H * 0.66;
  // Камера медленно поднимается вслед за вертолётом: всё внизу уходит вниз.
  const rise = ease(clamp(t / 12)) * H * 0.08;
  const pan = t * 14; // параллакс вправо

  // Небо: закат.
  const sky = ctx.createLinearGradient(0, 0, 0, horizon + rise);
  sky.addColorStop(0, "#140c26");
  sky.addColorStop(0.42, "#4a1f48");
  sky.addColorStop(0.75, "#c4503a");
  sky.addColorStop(1, "#ffb25c");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Звёзды проступают к концу.
  const starA = clamp((t - 5) / 6) * 0.8;
  if (starA > 0) {
    ctx.fillStyle = "#fff";
    for (let i = 0; i < 70; i++) {
      const sx = hash(i * 3.1) * W;
      const sy = hash(i * 7.7) * horizon * 0.55;
      ctx.globalAlpha = starA * (0.35 + 0.65 * hash(i + 0.5)) * (0.75 + 0.25 * Math.sin(t * 2 + i));
      ctx.fillRect(sx, sy, 1.4, 1.4);
    }
    ctx.globalAlpha = 1;
  }

  // Солнце садится.
  const sunX = W * 0.7;
  const sunY = horizon + rise - H * 0.07 + ease(clamp(t / 14)) * H * 0.06;
  const sunR = Math.min(W, H) * 0.09;
  const glow = ctx.createRadialGradient(sunX, sunY, sunR * 0.4, sunX, sunY, sunR * 6);
  glow.addColorStop(0, "rgba(255,214,140,0.75)");
  glow.addColorStop(0.25, "rgba(255,150,80,0.28)");
  glow.addColorStop(1, "rgba(255,120,60,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#ffe2a8";
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
  ctx.fill();

  // Длинные облака.
  for (let i = 0; i < 6; i++) {
    const cy = horizon * (0.25 + hash(i + 40) * 0.5);
    const cw = W * (0.3 + hash(i + 50) * 0.4);
    const cx = ((hash(i + 60) * (W + cw) + t * (6 + i * 2)) % (W + cw)) - cw * 0.5;
    ctx.fillStyle = `rgba(${i % 2 ? "255,140,110" : "120,60,110"},${0.18 + hash(i) * 0.15})`;
    ctx.beginPath();
    ctx.ellipse(cx, cy, cw * 0.5, 6 + hash(i + 70) * 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Дальние руины.
  skyline(ctx, W, horizon + rise, pan * 0.25, 18, 0.07 * H, "#5a2b4a", 1);
  // Дымные столбы от пожаров.
  for (let i = 0; i < 3; i++) {
    const bx = ((hash(i + 13) * W * 1.4 - pan * 0.5) % (W * 1.4) + W * 1.4) % (W * 1.4) - W * 0.2;
    const by = horizon + rise + H * 0.02;
    for (let k = 0; k < 14; k++) {
      const ph = (t * 0.35 + k / 14) % 1;
      const r = 8 + ph * 46;
      ctx.fillStyle = `rgba(40,22,36,${0.32 * (1 - ph)})`;
      ctx.beginPath();
      ctx.arc(bx + Math.sin(ph * 4 + i) * 10 + ph * 50, by - ph * H * 0.38, r, 0, Math.PI * 2);
      ctx.fill();
    }
    const fl = 0.7 + 0.3 * Math.sin(t * 9 + i * 2);
    const fg = ctx.createRadialGradient(bx, by, 0, bx, by, 34 * fl);
    fg.addColorStop(0, "rgba(255,170,60,0.9)");
    fg.addColorStop(1, "rgba(255,90,30,0)");
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(bx, by, 34 * fl, 0, Math.PI * 2);
    ctx.fill();
  }
  // Ближние руины с редкими огнями.
  skyline(ctx, W, horizon + rise + H * 0.05, pan * 0.55, 11, 0.14 * H, "#2a1428", 2, t);
  // Земля.
  const gy = horizon + rise + H * 0.12;
  const ground = ctx.createLinearGradient(0, gy, 0, H);
  ground.addColorStop(0, "#1a0d18");
  ground.addColorStop(1, "#07040a");
  ctx.fillStyle = ground;
  ctx.fillRect(0, gy, W, H - gy);
  // Мёртвые деревья на переднем плане.
  for (let i = 0; i < 7; i++) {
    const span = W * 1.6;
    const x = ((hash(i + 200) * span - pan * 1.3) % span + span) % span - W * 0.3;
    deadTree(ctx, x, gy + 6 + hash(i + 210) * H * 0.08, (0.12 + hash(i + 220) * 0.12) * H, i);
  }

  // Вертолёт: из переднего плана — к солнцу, всё меньше.
  const k = ease(clamp((t - 0.3) / 12.5));
  const hx = W * 0.14 + (sunX - W * 0.14) * k + Math.sin(t * 0.9) * 6;
  const hy = H * 0.6 + (sunY - H * 0.035 - H * 0.6) * k + Math.sin(t * 1.7) * 4;
  const hs = (Math.min(W, H) / 380) * (1.05 - 0.93 * k);
  heli(ctx, hx, hy, hs, t, -0.12 + k * 0.06);

  // Искры от пожаров.
  for (const e of embers) {
    const y = (((e.y - t * e.v) % 1) + 1) % 1;
    const x = e.x * W + Math.sin(t * 1.3 + e.x * 20) * 12;
    ctx.globalAlpha = 0.55 * Math.sin(y * Math.PI);
    ctx.fillStyle = "#ffb060";
    ctx.fillRect(x, H * (0.45 + y * 0.55), e.s, e.s);
  }
  ctx.globalAlpha = 1;

  // Виньетка и киношные полосы.
  const vig = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(0,0,0,0.6)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);
  const bar = H * 0.09 * ease(clamp(t / 1.2));
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, W, bar);
  ctx.fillRect(0, H - bar, W, bar);

  // Вход из игры через темноту, выход в «Конец» — снова в темноту.
  const fadeIn = 1 - clamp((t - 0.5) / 1.2);
  const fadeOut = clamp((t - END_AT + 0.6) / 1.4) * 0.72;
  const black = Math.max(fadeIn, fadeOut);
  if (black > 0) {
    ctx.fillStyle = `rgba(0,0,0,${black})`;
    ctx.fillRect(0, 0, W, H);
  }
}

function skyline(ctx: CanvasRenderingContext2D, W: number, base: number, pan: number, n: number, hMax: number, color: string, seed: number, t = -1) {
  const span = W * 1.5;
  const bw = span / n;
  ctx.fillStyle = color;
  for (let i = 0; i < n; i++) {
    const x = ((i * bw - pan) % span + span) % span - W * 0.25;
    const h = hMax * (0.35 + hash(i * 3 + seed * 17) * 0.65);
    const w = bw * (0.55 + hash(i + seed * 5) * 0.5);
    // Обломанный верх.
    ctx.beginPath();
    ctx.moveTo(x, base + 4);
    ctx.lineTo(x, base - h);
    const cuts = 3;
    for (let c = 1; c <= cuts; c++) {
      const cx = x + (w * c) / cuts;
      const drop = hash(i * 11 + c + seed) * h * 0.35;
      ctx.lineTo(cx - w / cuts / 2, base - h + drop * 0.5);
      ctx.lineTo(cx, base - h + drop);
    }
    ctx.lineTo(x + w, base + 4);
    ctx.closePath();
    ctx.fill();
    // Пара окон с огнём.
    if (t >= 0 && hash(i + 77 + seed) > 0.55) {
      const wx = x + w * (0.25 + hash(i + 3) * 0.4);
      const wy = base - h * (0.3 + hash(i + 5) * 0.3);
      const f = 0.55 + 0.45 * Math.sin(t * (5 + i) + i);
      ctx.fillStyle = `rgba(255,${140 + Math.round(f * 60)},70,${0.55 + f * 0.35})`;
      ctx.fillRect(wx, wy, 4, 5);
      ctx.fillStyle = color;
    }
  }
}

function deadTree(ctx: CanvasRenderingContext2D, x: number, y: number, h: number, seed: number) {
  ctx.strokeStyle = "#0b060c";
  ctx.lineCap = "round";
  const branch = (bx: number, by: number, len: number, ang: number, w: number, d: number) => {
    const ex = bx + Math.cos(ang) * len;
    const ey = by + Math.sin(ang) * len;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    if (d <= 0) return;
    branch(ex, ey, len * 0.68, ang - 0.45 - hash(seed + d) * 0.3, w * 0.62, d - 1);
    branch(ex, ey, len * 0.62, ang + 0.4 + hash(seed + d * 2) * 0.35, w * 0.6, d - 1);
  };
  branch(x, y, h * 0.42, -Math.PI / 2 + (hash(seed) - 0.5) * 0.2, Math.max(2, h * 0.045), 3);
}

/** Силуэт вертолёта, вид сбоку; нос вправо. */
function heli(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, t: number, tilt: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(s, s);
  const body = "#120a14";
  ctx.fillStyle = body;
  // Хвостовая балка.
  ctx.beginPath();
  ctx.moveTo(-20, -6);
  ctx.lineTo(-92, -12);
  ctx.lineTo(-92, -4);
  ctx.lineTo(-20, 6);
  ctx.closePath();
  ctx.fill();
  // Киль.
  ctx.beginPath();
  ctx.moveTo(-86, -10);
  ctx.lineTo(-100, -30);
  ctx.lineTo(-94, -30);
  ctx.lineTo(-80, -9);
  ctx.closePath();
  ctx.fill();
  // Хвостовой винт.
  ctx.globalAlpha = 0.5;
  ctx.beginPath();
  ctx.ellipse(-94, -16, 3, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  // Кабина.
  ctx.beginPath();
  ctx.moveTo(-28, -14);
  ctx.quadraticCurveTo(-24, -30, 10, -30);
  ctx.quadraticCurveTo(46, -28, 52, -4);
  ctx.quadraticCurveTo(50, 14, 22, 16);
  ctx.lineTo(-22, 14);
  ctx.quadraticCurveTo(-34, 4, -28, -14);
  ctx.fill();
  // Окно с тёплым отблеском заката.
  const g = ctx.createLinearGradient(20, -26, 48, -6);
  g.addColorStop(0, "rgba(255,170,100,0.55)");
  g.addColorStop(1, "rgba(255,120,80,0.15)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(18, -25);
  ctx.quadraticCurveTo(40, -24, 47, -6);
  ctx.lineTo(18, -6);
  ctx.closePath();
  ctx.fill();
  // Полозья.
  ctx.strokeStyle = body;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-26, 26);
  ctx.lineTo(40, 26);
  ctx.quadraticCurveTo(48, 26, 50, 21);
  ctx.moveTo(-10, 15);
  ctx.lineTo(-14, 26);
  ctx.moveTo(26, 15);
  ctx.lineTo(28, 26);
  ctx.stroke();
  // Мачта и несущий винт: размытый диск + мелькающая лопасть.
  ctx.fillStyle = body;
  ctx.fillRect(4, -38, 6, 9);
  ctx.globalAlpha = 0.28;
  ctx.beginPath();
  ctx.ellipse(7, -39, 96, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  const b = Math.cos(t * 31);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(7 - 96 * b, -39);
  ctx.lineTo(7 + 96 * b, -39);
  ctx.stroke();
  // Мигающий огонь.
  if (Math.sin(t * 6) > 0.6) {
    ctx.fillStyle = "#ff3b3b";
    ctx.shadowColor = "#ff3b3b";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(-96, -30, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
  ctx.restore();
}
