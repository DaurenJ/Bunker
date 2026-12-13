// Приколы: банановые шкурки на земле и в полёте, сигнализация (мигающие фары), ноты из машин с музыкой,
// зомби, лежащий после шкурки (со звёздочками), и пританцовывающий зомби.
import type { Sim } from "../world";

const TAU = Math.PI * 2;

/** Банановая шкурка: жёлтые лепестки с коричневыми кончиками. */
function peel(ctx: CanvasRenderingContext2D, x: number, y: number, rot: number, s: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(s, s);
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = "#3a2a10";
  for (const a of [-2.2, -0.9, 0.5, 1.9]) {
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = "#f5d33a";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(4, -5, 2, -12);
    ctx.quadraticCurveTo(-1, -9, -3, -3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#6b4a1a";
    ctx.beginPath();
    ctx.arc(1.8, -11.2, 1.4, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = "#e8b92a";
  ctx.beginPath();
  ctx.ellipse(0, 0, 3.4, 2.6, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawPeels(ctx: CanvasRenderingContext2D, sim: Sim, t: number) {
  for (const q of sim.peels) {
    if (!q.alive) continue;
    if (q.fly < 1) {
      // Летит дугой, крутится; тень на земле.
      const h = Math.sin(q.fly * Math.PI) * 60;
      ctx.fillStyle = "rgba(0,0,0,0.25)";
      ctx.beginPath();
      ctx.ellipse(q.x, q.y, 7, 3, 0, 0, TAU);
      ctx.fill();
      peel(ctx, q.x, q.y - h, q.t * 14 * (q.spin >= 0 ? 1 : -1), 1);
    } else {
      // Лежит; к концу жизни бледнеет.
      const fade = Math.min(1, (22 - q.t) / 2);
      ctx.save();
      ctx.globalAlpha = Math.max(0, fade);
      ctx.fillStyle = "rgba(0,0,0,0.22)";
      ctx.beginPath();
      ctx.ellipse(q.x + 1, q.y + 2, 9, 4, 0, 0, TAU);
      ctx.fill();
      ctx.translate(q.x, q.y);
      ctx.scale(1, 0.62);
      peel(ctx, 0, 0, q.spin, 1.05 + Math.sin(t * 3 + q.x) * 0.02);
      ctx.restore();
    }
  }
}

/** Сигнализация и музыка — поверх машин. */
export function drawGagFx(ctx: CanvasRenderingContext2D, sim: Sim, t: number) {
  for (const a of sim.alarms) {
    if (a.t <= 0) continue;
    const on = Math.floor(t * 4) % 2 === 0;
    if (!on) continue;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const [dx, dy] of [[-22, -18], [22, -18], [-22, 18], [22, 18]] as const) {
      const g = ctx.createRadialGradient(a.x + dx, a.y + dy - 8, 0, a.x + dx, a.y + dy - 8, 34);
      g.addColorStop(0, "rgba(255,190,60,0.85)");
      g.addColorStop(1, "rgba(255,140,20,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(a.x + dx, a.y + dy - 8, 34, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }
  for (const m of sim.music) {
    // Ноты поднимаются из открытой двери, покачиваясь.
    ctx.save();
    ctx.font = "bold 18px sans-serif";
    ctx.textAlign = "center";
    for (let i = 0; i < 3; i++) {
      const k = (t * 0.6 + i / 3) % 1;
      const x = m.x + Math.sin((k + i) * 6) * 14 + (i - 1) * 12;
      const y = m.y - 30 - k * 70;
      ctx.globalAlpha = Math.sin(k * Math.PI);
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#1d130d";
      ctx.fillStyle = ["#ffd84a", "#7dffb0", "#ff8ad0"][i]!;
      const ch = i === 1 ? "♫" : "♪";
      ctx.strokeText(ch, x, y);
      ctx.fillText(ch, x, y);
    }
    ctx.restore();
  }
}

/**
 * Поза зомби для приколов: лежит после шкурки (переворот набок, звёздочки) или пританцовывает.
 * Возвращает true, если нужно ctx.restore() после рисования зомби.
 */
export function gagPose(ctx: CanvasRenderingContext2D, e: { x: number; y: number; r: number; fall?: number; fallDir?: number; dance?: number; gid: number; lift?: number; spin?: number }, t: number): boolean {
  if (e.lift && e.lift > 0) {
    // Держат над головой или летит: тень на земле, сам выше и крутится.
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    ctx.beginPath();
    ctx.ellipse(e.x, e.y, e.r * 0.9, e.r * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(e.x, e.y - e.lift - e.r);
    ctx.rotate(e.spin ?? 0);
    ctx.translate(-e.x, -e.y + e.r);
    return true;
  }
  if (e.fall && e.fall > 0) {
    const left = e.fall;
    // Падает за 0.2 с, встаёт за последние 0.25 с.
    const k = left > 1.3 ? (1.5 - left) / 0.2 : left < 0.25 ? left / 0.25 : 1;
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.rotate((e.fallDir ?? 1) * k * Math.PI * 0.5);
    ctx.translate(-e.x, -e.y + k * e.r * 0.5);
    return true;
  }
  if (e.dance && e.dance > 0) {
    const w = t * 9 + e.gid;
    ctx.save();
    ctx.translate(e.x, e.y - Math.abs(Math.sin(w)) * 6);
    ctx.rotate(Math.sin(w) * 0.22);
    ctx.translate(-e.x, -e.y);
    return true;
  }
  return false;
}

/** Звёздочки над лежащим зомби и ноты над танцующим. */
export function gagAfter(ctx: CanvasRenderingContext2D, e: { x: number; y: number; r: number; fall?: number; fallDir?: number; dance?: number; gid: number }, t: number) {
  if (e.fall && e.fall > 0.25) {
    const cx = e.x + (e.fallDir ?? 1) * e.r * 1.4;
    const cy = e.y - 8;
    ctx.save();
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "center";
    for (let i = 0; i < 3; i++) {
      const a = t * 5 + (i / 3) * TAU;
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#1d130d";
      ctx.fillStyle = "#ffe14a";
      ctx.strokeText("★", cx + Math.cos(a) * 14, cy + Math.sin(a) * 5);
      ctx.fillText("★", cx + Math.cos(a) * 14, cy + Math.sin(a) * 5);
    }
    ctx.restore();
  } else if (e.dance && e.dance > 0 && (Math.floor(t * 2 + e.gid) % 3 === 0)) {
    ctx.save();
    ctx.font = "bold 15px sans-serif";
    ctx.textAlign = "center";
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#1d130d";
    ctx.fillStyle = "#ffd84a";
    const y = e.y - e.r * 3 - ((t * 30) % 20);
    ctx.strokeText("♪", e.x + 10, y);
    ctx.fillText("♪", e.x + 10, y);
    ctx.restore();
  }
}
