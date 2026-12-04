import { Sim } from "../world";
import { paintTree } from "../flora";
import { shadow } from "./common";
import { drawFire } from "./ground";
import { coverKind, drawItem } from "./itemArt";
import { drawBunkerWalls } from "./wallArt";
import { bunkerWallsBaked } from "../bunkerInterior";

// Укрытия и деревья
export function drawCovers(ctx: CanvasRenderingContext2D, sim: Sim) {
  const now = performance.now() / 1000;
  // В бункере стены рисуются картинкой целиком, блоки-столкновения не видны.
  const artWalls = sim.indoors && !sim.street && !sim.tunnel && (bunkerWallsBaked() || drawBunkerWalls(ctx));
  for (const c of sim.covers) {
    if (!c.alive || c.prop !== undefined) continue;
    if (c.tree) {
      drawTree(ctx, c, now);
      continue;
    }
    if (c.wall) {
      if (artWalls) continue;
      ctx.fillStyle = "#4e555c";
      ctx.beginPath();
      ctx.roundRect(c.x - c.r, c.y - c.r * 0.72, c.r * 2, c.r * 1.44, 3);
      ctx.fill();
      ctx.fillStyle = "#8b939c";
      ctx.fillRect(c.x - c.r + 2, c.y - c.r * 0.72, c.r * 2 - 4, 4);
      continue;
    }
    const jolt = c.hit > 0 ? Math.sin(c.hit * 70) * 2.4 : 0;
    shadow(ctx, c.x + jolt, c.y + 4, c.r * 0.8, c.r * 0.28);
    const kind = coverKind(c.x, c.y);
    if (drawItem(ctx, kind.name, c.x + jolt, c.y - c.r * 0.35, c.r * kind.w)) {
      if (c.burn > 0) {
        ctx.fillStyle = "rgba(30, 14, 6, 0.45)";
        ctx.beginPath();
        ctx.ellipse(c.x, c.y - c.r * 0.35, c.r * 0.9, c.r * 0.9, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      coverHp(ctx, c);
      continue;
    }
    ctx.fillStyle = c.burn > 0 ? "#5a3218" : "#6a4a2c";
    ctx.beginPath();
    ctx.ellipse(c.x + jolt, c.y, c.r, c.r * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#3e2a18";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(c.x, c.y - 2, c.r * 0.86, c.r * 0.28, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "#c4a06a";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(c.x, c.y + 3, c.r * 0.7, c.r * 0.22, 0, 0, Math.PI * 2);
    ctx.stroke();
    coverHp(ctx, c);
  }
}


function coverHp(ctx: CanvasRenderingContext2D, c: { x: number; y: number; r: number; hp: number; max: number; burn: number }) {
  const ratio = Math.max(0, c.hp / c.max);
  ctx.fillStyle = "rgba(16,12,8,0.65)";
  ctx.fillRect(c.x - 12, c.y - c.r * 1.6 - 8, 24, 3);
  ctx.fillStyle = "#d7a15a";
  ctx.fillRect(c.x - 12, c.y - c.r * 1.6 - 8, 24 * ratio, 3);
  if (c.burn > 0) drawFire(ctx, c.x, c.y - c.r * 0.6, 0.8, Math.sin(performance.now() / 70 + c.x));
}


function drawTree(
  ctx: CanvasRenderingContext2D,
  c: { x: number; y: number; r: number; hit: number; burn: number },
  now: number,
) {
  const top = paintTree(ctx, c.x, c.y, c.r, now, { burn: c.burn > 0, hit: c.hit });
  if (c.burn > 0) drawFire(ctx, top.x + Math.sin(now * 8) * 4, top.y, 1.05, Math.sin(now * 14 + c.x));
}
