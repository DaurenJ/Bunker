import { Sim } from "../world";
import { shadow } from "./common";
import { nearView } from "./light";

// Пули врагов и героя
export function drawEnemyBullets(ctx: CanvasRenderingContext2D, sim: Sim) {
  for (const b of sim.bullets) {
    if (!b.alive || b.friend || !nearView(sim, b.x, b.y)) continue;
    const a = Math.atan2(b.vy, b.vx);
    const wob = Math.sin(b.age * 22 + b.nid) * 0.35;
    const len = b.r * 4.4;
    const fat = b.r * 1.35;
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(a);
    // Плевок кислоты: яркий, с тёмной обводкой и свечением — его видно на любой земле и в темноте.
    ctx.fillStyle = "rgba(170, 255, 60, 0.22)";
    ctx.beginPath();
    ctx.arc(0, 0, fat * 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(150, 230, 40, 0.45)";
    ctx.beginPath();
    ctx.moveTo(-len * 1.2, wob);
    ctx.quadraticCurveTo(-len * 0.4, fat * 0.9, len * 0.15, wob * 0.4);
    ctx.quadraticCurveTo(-len * 0.4, -fat * 0.7, -len * 1.2, wob);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#1c2a08";
    ctx.fillStyle = "#b6f03a";
    ctx.beginPath();
    ctx.moveTo(len * 0.6, 0);
    ctx.quadraticCurveTo(len * 0.1, fat * 1.05, -len * 0.45, fat * 0.5 + wob);
    ctx.quadraticCurveTo(-len * 0.7, 0, -len * 0.45, -fat * 0.45 + wob);
    ctx.quadraticCurveTo(len * 0.05, -fat * 0.9, len * 0.6, 0);
    ctx.stroke();
    ctx.fill();
    ctx.fillStyle = "#f4ffc0";
    ctx.beginPath();
    ctx.ellipse(len * 0.15, -fat * 0.15, fat * 0.42, fat * 0.24, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}


function drawFriendBullet(ctx: CanvasRenderingContext2D, b: Sim["bullets"][number], t: number) {
    if (!b.kind) {
      const a = Math.atan2(b.vy, b.vx);
      ctx.fillStyle = "rgba(255, 150, 40, 0.4)";
      ctx.beginPath();
      ctx.arc(b.x, b.y, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ff9a28";
      ctx.beginPath();
      ctx.arc(b.x, b.y, 3.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff4d0";
      ctx.beginPath();
      ctx.arc(b.x + Math.cos(a) * 8, b.y + Math.sin(a) * 8, 2.1, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    const a = Math.atan2(b.vy, b.vx);
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(a);
    if (b.kind === 5) {
      const arc = Math.sin(Math.min(1, (0.62 - b.ttl) / 0.62) * Math.PI) * 18;
      ctx.translate(0, -arc);
      ctx.fillStyle = "rgba(255, 120, 40, 0.35)";
      ctx.beginPath();
      ctx.arc(-10, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#3a4630";
      ctx.beginPath();
      ctx.ellipse(0, 0, 12, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#e8c070";
      ctx.fillRect(4, -3, 8, 6);
    } else if (b.kind === 4) {
      const arc = Math.sin(Math.min(1, (0.78 - b.ttl) / 0.78) * Math.PI) * 26;
      ctx.translate(0, -arc);
      ctx.rotate(t * 8);
      shadow(ctx, 0, arc + 4, 7, 3);
      ctx.fillStyle = "#3a4630";
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1c140c";
      ctx.fillRect(-1.2, -10, 2.4, 6);
      ctx.fillStyle = "#ffb040";
      ctx.beginPath();
      ctx.arc(0, -11, 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (b.kind === 3) {
      ctx.fillStyle = "rgba(210, 90, 40, 0.35)";
      ctx.beginPath();
      ctx.arc(-8, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#e8c070";
      ctx.fillRect(-14, -4, 22, 8);
      ctx.fillStyle = "#c45a32";
      ctx.beginPath();
      ctx.moveTo(8, 0);
      ctx.lineTo(-4, -6);
      ctx.lineTo(-4, 6);
      ctx.fill();
    } else if (b.kind === 7) {
      ctx.fillStyle = "rgba(176, 120, 255, 0.4)";
      ctx.beginPath();
      ctx.arc(-10, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#d8b4ff";
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff8ff";
      ctx.beginPath();
      ctx.arc(1.4, -1.4, 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (b.kind === 6) {
      ctx.fillStyle = "rgba(120, 230, 255, 0.35)";
      ctx.fillRect(-28, -5, 56, 10);
      ctx.fillStyle = "#f4feff";
      ctx.fillRect(-22, -2, 48, 4);
    } else {
      ctx.fillStyle = "rgba(255, 230, 140, 0.45)";
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffe56a";
      ctx.beginPath();
      ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
}


export function drawFriendBullets(ctx: CanvasRenderingContext2D, sim: Sim, t: number) {
  for (const b of sim.bullets) {
    if (!b.alive || !b.friend || !nearView(sim, b.x, b.y)) continue;
    const k = 1 - Math.min(1, b.age / 0.11);
    if (k > 0 && (b.ox !== 0 || b.oy !== 0)) {
      const e = k * k;
      ctx.save();
      ctx.translate(b.ox * e, b.oy * e);
      drawFriendBullet(ctx, b, t);
      ctx.restore();
    } else {
      drawFriendBullet(ctx, b, t);
    }
  }
}
