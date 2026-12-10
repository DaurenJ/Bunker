import { drawGunIcon, drawIntroCrate, gearHasCrate } from "./heroSprite";
import { GEAR_TIME, INTRO_CRATE_DX } from "../sim/shared";
import { Sim } from "../world";
import { art, drawGround } from "../sprites";
import { glow, shadow } from "./common";
import { nearView } from "./light";
import { drawItem } from "./itemArt";

// Колодцы огня, кристаллы, сердца, дропы


export function drawWells(ctx: CanvasRenderingContext2D, sim: Sim, t: number) {
  for (const well of sim.wells) {
    if (!well.alive || !nearView(sim, well.x, well.y)) continue;
    shadow(ctx, well.x, well.y + 4, well.r * 0.42, well.r * 0.16);
    ctx.beginPath();
    ctx.ellipse(well.x, well.y + 6, well.r * 0.38, well.r * 0.14, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(28, 16, 10, 0.55)";
    ctx.fill();
    ctx.strokeStyle = "rgba(90, 48, 24, 0.7)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(well.x - 14, well.y + 4);
    ctx.lineTo(well.x + 12, well.y + 8);
    ctx.moveTo(well.x - 8, well.y + 8);
    ctx.lineTo(well.x + 16, well.y + 2);
    ctx.stroke();
    const tongues = 6;
    for (let i = 0; i < tongues; i++) {
      const flick = Math.sin(t * 14 + i * 1.7) * 6;
      const h = 18 + (i % 3) * 8 + Math.sin(t * 11 + i) * 6;
      const x = well.x + Math.sin(t * 3 + i) * 7 + (i - 2.5) * 4;
      const y = well.y - h + flick;
      const hot = i % 2 === 0;
      ctx.fillStyle = hot ? "rgba(255, 210, 90, 0.95)" : "rgba(230, 90, 28, 0.9)";
      ctx.beginPath();
      ctx.moveTo(x - 5, well.y + 2);
      ctx.quadraticCurveTo(x - 7 + flick * 0.2, y + h * 0.45, x, y);
      ctx.quadraticCurveTo(x + 7, y + h * 0.4, x + 5, well.y + 2);
      ctx.fill();
    }
    glow(ctx, well.x, well.y - 10, 16 + Math.sin(t * 9) * 3, "rgba(255, 170, 60, 0.55)", 1);
    glow(ctx, well.x, well.y - 4, well.r * 0.55, "rgba(255, 90, 30, 0.18)", 1);
  }
}


export function drawGems(ctx: CanvasRenderingContext2D, sim: Sim, _t: number) {
  for (const g of sim.gems) {
    if (!g.alive || !nearView(sim, g.x, g.y)) continue;
    if (g.heart) {
      drawHeart(ctx, g.x, g.y - 1);
      continue;
    }
    const pop = g.age < 0.22 ? 0.55 + (g.age / 0.22) * 0.6 : 1;
    const lift = g.age < 0.32 ? Math.sin((g.age / 0.32) * Math.PI) * 8 : 0;
    shadow(ctx, g.x, g.y, g.bag ? 10 : 7, g.bag ? 4.5 : 3.2);
    const img = g.bag ? art.sack : art.coin;
    const col = Math.abs(Math.floor(g.x * 0.17 + g.y * 0.09)) % 4;
    const cc = col % 2;
    const cr = Math.floor(col / 2);
    if (img?.complete && img.width > 0) {
      const w = (g.bag ? 30 : 22) * pop;
      const h = (g.bag ? 28 : 22) * pop;
      drawGround(ctx, img, 2, 2, cc, cr, g.x, g.y - lift, w, h);
    } else {
      ctx.fillStyle = g.bag ? "#c4a56a" : "#e2c45a";
      ctx.beginPath();
      ctx.arc(g.x, g.y, g.bag ? 8 : 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}


function drawHeart(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const s = 11;
  shadow(ctx, x, y + 4, 9, 3.4);
  if (drawItem(ctx, "medkit", x, y - 5, 30)) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "#d63a48";
  ctx.beginPath();
  ctx.moveTo(0, s * 0.72);
  ctx.bezierCurveTo(-s * 1.05, s * 0.05, -s * 0.72, -s * 0.85, 0, -s * 0.22);
  ctx.bezierCurveTo(s * 0.72, -s * 0.85, s * 1.05, s * 0.05, 0, s * 0.72);
  ctx.fill();
  ctx.fillStyle = "#ff8b96";
  ctx.beginPath();
  ctx.ellipse(-s * 0.28, -s * 0.22, s * 0.18, s * 0.1, -0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}


export function drawDrops(ctx: CanvasRenderingContext2D, sim: Sim, t: number) {
  // Армейский ящик на блокпосту: лежит на улице, пока не уехали. В кадрах переодевания он уже нарисован.
  const crate = sim.introCrate;
  const inFrames = sim.intro === 4 && gearHasCrate(sim.introT / GEAR_TIME);
  let crateDrawn = false;
  if (crate && sim.street && !inFrames) crateDrawn = drawIntroCrate(ctx, crate.x - INTRO_CRATE_DX, crate.y);
  for (const d of sim.drops) {
    if (!d.alive) continue;
    // Дробовик лежит в ящике — отдельно его не рисуем.
    if (crateDrawn && sim.intro === 1 && d.kind === "lance") continue;
    const bob = Math.sin(t * 5 + d.x) * 2;
    shadow(ctx, d.x, d.y, 12, 5);
    ctx.save();
    ctx.translate(d.x, d.y + bob);
    const pulse = 0.35 + Math.sin(t * 4) * 0.15;
    const art = d.kind === "mg" || d.kind === "gl" ? drawItem(ctx, d.kind, 0, -4, d.kind === "mg" ? 60 : 48) : drawGunIcon(ctx, d.kind, 0, -6, 52);
    if (art) {
      ctx.strokeStyle = `rgba(215, 164, 65, ${pulse})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 6, 30, 12, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      continue;
    }
    if (d.kind === "mg") {
      ctx.strokeStyle = `rgba(215, 164, 65, ${pulse})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 4, 28, 12, -0.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.rotate(-0.18);
      ctx.fillStyle = "#14181e";
      ctx.fillRect(-6, 6, 4, 10);
      ctx.fillRect(10, 6, 4, 10);
      ctx.fillStyle = "#2a2418";
      ctx.fillRect(-22, -2, 10, 9);
      ctx.fillStyle = "#1c242c";
      ctx.fillRect(-16, -4, 34, 9);
      ctx.fillStyle = "#3e4c5c";
      ctx.fillRect(-4, -10, 12, 16);
      ctx.fillStyle = "#8a939e";
      ctx.fillRect(16, -3, 18, 5);
      ctx.fillStyle = "#d7a441";
      ctx.fillRect(30, -2, 6, 3);
      ctx.fillStyle = "#6a5428";
      ctx.fillRect(-2, 4, 3, 8);
      ctx.fillRect(2, 8, 8, 2);
    } else {
      ctx.fillStyle = "#2a2418";
      ctx.fillRect(-16, -8, 32, 14);
      ctx.fillStyle = "#6a5a38";
      ctx.fillRect(-14, -18, 10, 12);
      ctx.fillStyle = "#c45a28";
      ctx.fillRect(-3, -6, 18, 7);
      ctx.fillStyle = "#f2e2b0";
      ctx.font = "700 9px Roboto, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("5", 6, -2);
    }
    ctx.restore();
  }
}
