// Мультяшные надписи над убитыми зомби («БАМ!», «ПИУ-У-У!»): выскакивают с пружинкой, чуть поднимаются, гаснут.
import type { Sim } from "../world";
import { POP_LIFE } from "../sim/comic";
import { tx } from "../i18n";

/** Заливка надписей: жёлтый, оранжевый, розовый, голубой, лаймовый. */
const FILL = ["#ffe14a", "#ff9a3c", "#ff6fb0", "#6fd8ff", "#b6f05a", "#ff3b3b"];

export function drawPops(ctx: CanvasRenderingContext2D, sim: Sim): void {
  // Герой в слизи от плевка: зелёные капли и лужица вокруг ног, пока замедлен.
  if (sim.goo > 0) {
    const p = sim.player;
    const a = Math.min(1, sim.goo / 0.4);
    ctx.save();
    ctx.globalAlpha = a * 0.8;
    ctx.fillStyle = "#9be83a";
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 4, 24, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#c8ff6a";
    for (let i = 0; i < 4; i++) {
      const k = (sim.player.time * 1.6 + i / 4) % 1;
      ctx.beginPath();
      ctx.ellipse(p.x - 14 + i * 9, p.y - 46 + k * 40, 3, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  // Откуда ударили: красное кольцо расходится от места удара.
  const hf = sim.hurtFrom;
  if (hf) {
    const k = 1 - hf.t / 0.7;
    ctx.save();
    ctx.strokeStyle = `rgba(255, 50, 50, ${(1 - k).toFixed(3)})`;
    ctx.lineWidth = 5 * (1 - k) + 1.5;
    ctx.beginPath();
    ctx.ellipse(hf.x, hf.y, 16 + k * 34, (16 + k * 34) * 0.6, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  if (!sim.pops.length) return;
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  for (const p of sim.pops) {
    const u = p.t / POP_LIFE;
    // Пружинка: вырастает с перелётом, потом держится; в конце гаснет.
    const grow = p.t < 0.14 ? (p.t / 0.14) * 1.35 : p.t < 0.24 ? 1.35 - ((p.t - 0.14) / 0.1) * 0.35 : 1;
    const a = u > 0.7 ? Math.max(0, 1 - (u - 0.7) / 0.3) : 1;
    const size = (p.big ? 34 : 22) * grow;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(p.x, p.y - p.t * 26);
    ctx.rotate(p.rot);
    ctx.font = `900 ${size.toFixed(1)}px "Arial Black", Impact, sans-serif`;
    // Комиксная «взрывная» подложка у больших надписей.
    if (p.big) {
      ctx.fillStyle = "#fff4c4";
      ctx.strokeStyle = "#1b1410";
      ctx.lineWidth = 3;
      ctx.beginPath();
      const R = size * 2.2;
      for (let i = 0; i < 24; i++) {
        const ang = (i / 24) * Math.PI * 2;
        const rr = i % 2 === 0 ? R : R * 0.68;
        ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr * 0.62);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.lineWidth = size * 0.22;
    ctx.strokeStyle = "#1b1410";
    const txt = tx(p.text);
    ctx.strokeText(txt, 0, 0);
    ctx.fillStyle = FILL[p.hue] ?? FILL[0]!;
    ctx.fillText(txt, 0, 0);
    ctx.restore();
  }
  ctx.restore();
}
