import { liveText } from "../copy";
import { Sim } from "../world";
import { paintTurret } from "../bunker";
import { nearView } from "./light";

// Огонь, лампа, турели, клинки, частицы, числа
export function drawTele(ctx: CanvasRenderingContext2D, sim: Sim) {
  const tl = sim.tele;
  if (!tl) return;
  const u = 1 - Math.max(0, Math.min(1, tl.t / Math.max(0.01, tl.max)));
  ctx.save();
  ctx.fillStyle = `rgba(255,60,40,${0.12 + u * 0.22})`;
  ctx.strokeStyle = `rgba(255,90,60,${0.55 + u * 0.4})`;
  ctx.lineWidth = 3;
  if (tl.k === 2) {
    ctx.restore();
    return;
  }
  if (tl.k === 1) {
    ctx.beginPath();
    ctx.arc(tl.x, tl.y, tl.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(tl.x, tl.y, tl.r * u, 0, Math.PI * 2);
    ctx.stroke();
  } else if (tl.k !== 2) {
    ctx.translate(tl.x, tl.y);
    ctx.rotate(tl.a);
    ctx.fillRect(0, -tl.r, 560, tl.r * 2);
    ctx.strokeRect(0, -tl.r, 560, tl.r * 2);
  }
  ctx.restore();
}


export function drawScorches(ctx: CanvasRenderingContext2D, sim: Sim) {
  for (const s of sim.scorches) {
    if (!s.alive) continue;
    const k = Math.max(0, s.ttl / s.max);
    const flick = Math.sin(s.ttl * 18 + s.x) * 2;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = `rgba(255, 120, 30, ${0.28 * k})`;
    ctx.beginPath();
    ctx.ellipse(s.x, s.y + 3, s.r * (0.7 + k * 0.2), s.r * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(255, 200, 70, ${0.7 * k})`;
    ctx.beginPath();
    ctx.moveTo(s.x - 4, s.y + 2);
    ctx.quadraticCurveTo(s.x - 3, s.y - 8 - flick, s.x, s.y - 14 * k + flick);
    ctx.quadraticCurveTo(s.x + 3, s.y - 8, s.x + 4, s.y + 2);
    ctx.fill();
    ctx.fillStyle = `rgba(255, 90, 20, ${0.45 * k})`;
    ctx.beginPath();
    ctx.moveTo(s.x - 7, s.y + 1);
    ctx.quadraticCurveTo(s.x - 8, s.y - 5, s.x - 5, s.y - 9 * k);
    ctx.quadraticCurveTo(s.x - 3, s.y - 4, s.x - 2, s.y + 2);
    ctx.fill();
    ctx.restore();
  }
}


export function drawFlame(ctx: CanvasRenderingContext2D, sim: Sim) {
  if (sim.flameT <= 0) return;
  const p = sim.player;
  const k = Math.min(1, sim.flameT / 0.28);
  const reach = sim.flameReach;
  const fan = Math.acos(Math.min(0.99, Math.max(-1, sim.flameDot || 0.9)));
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.facing);
  ctx.globalCompositeOperation = "lighter";
  const mz = sim.muzzleOff[0];
  const cf = Math.cos(p.facing);
  const sf = Math.sin(p.facing);
  for (let i = 0; i < 6; i++) {
    const t = 0.16 + i * 0.14;
    // Огонь вырывается из ствола и по пути опускается на линию поражения.
    const drop = mz ? Math.max(0, 1 - t * 1.5) : 0;
    const wx = (mz?.x ?? 0) * drop;
    const wy = (mz?.y ?? 0) * drop;
    const flick = Math.sin(sim.flameT * 40 + i) * 4 + (-sf * wx + cf * wy);
    const x = reach * t + (cf * wx + sf * wy);
    const wide = 7 + i * (4 + fan * 18);
    const hot = i % 2 === 0;
    ctx.fillStyle = hot ? `rgba(255, 210, 80, ${0.55 * k})` : `rgba(255, 90, 24, ${0.42 * k})`;
    ctx.beginPath();
    ctx.ellipse(x, flick, wide, Math.max(5, wide * 0.62), 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}


export function capLamp(x: number, y: number, facing: number) {
  return {
    x: x + Math.cos(facing) * 6.4,
    y: y - 48 + Math.sin(facing) * 1.2,
  };
}


export function drawLamp(ctx: CanvasRenderingContext2D, sim: Sim) {
  if (sim.light < 0.16) return;
  const p = sim.player;
  const k = Math.min(1, (sim.light - 0.16) / 0.35);
  const cap = capLamp(p.x, p.y, p.facing);
  ctx.save();
  ctx.translate(cap.x, cap.y);
  ctx.rotate(p.facing);
  ctx.globalCompositeOperation = "lighter";
  const beam = ctx.createRadialGradient(6, 0, 3, 150, 0, 160);
  beam.addColorStop(0, `rgba(255, 214, 140, ${0.22 * k})`);
  beam.addColorStop(1, "rgba(255, 214, 140, 0)");
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(2, 0);
  ctx.arc(2, 0, 168, -0.34, 0.34);
  ctx.fill();
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = `rgba(255, 226, 160, ${0.95 * k})`;
  ctx.beginPath();
  ctx.arc(1.5, 0, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}


export function drawTurrets(ctx: CanvasRenderingContext2D, sim: Sim) {
  const now = performance.now() / 1000;
  for (const tr of sim.turrets) {
    if (!tr.alive || !nearView(sim, tr.x, tr.y)) continue;
    paintTurret(ctx, tr.x, tr.y, tr.r, tr.ang, tr.level, 1 + Math.floor(tr.level / 2), tr.rise, tr.kick, tr.hurt, tr.hp / Math.max(1, tr.maxHp), now);
  }
}


let bladeGrad: CanvasGradient | null = null;

let bladeCtx: CanvasRenderingContext2D | null = null;


/**
 * Штыки: настоящие клинки с долом, гардой и рукоятью. Парят вокруг героя, покачиваются,
 * делают выпад на врага, при ударе вспыхивают, с огнемётом горят.
 * layer 0 — те, что за спиной героя (рисуются до него), 1 — перед ним.
 */
export function drawOrbit(ctx: CanvasRenderingContext2D, sim: Sim, t: number, layer: 0 | 1) {
  if (sim.orbit.count <= 0) return;
  const p = sim.player;
  const n = sim.orbit.count;
  const lvl = sim.orbit.level;
  const L = 22 + Math.min(7, lvl * 1.1);
  const burning = sim.weapons.some((w) => w.id === "well");
  if (!bladeGrad || bladeCtx !== ctx) {
    bladeCtx = ctx;
    bladeGrad = ctx.createLinearGradient(0, -3, 0, 3);
    bladeGrad.addColorStop(0, "#f4f9fd");
    bladeGrad.addColorStop(0.46, "#c2cfdb");
    bladeGrad.addColorStop(0.5, "#8d9cab");
    bladeGrad.addColorStop(1, "#66747f");
  }
  for (let i = 0; i < n; i++) {
    const a = sim.bayonetAng[i] ?? sim.orbit.ang + (i / n) * Math.PI * 2;
    const behind = Math.sin(a) < -0.15;
    if ((layer === 0) !== behind) continue;
    const bob = Math.sin(t * 3.2 + i * 1.9) * 1.3;
    const bx = p.x + Math.cos(a) * sim.bayonetReach;
    const by = p.y + Math.sin(a) * sim.bayonetReach;
    // Выпад: ближайший враг у острия — клинок подаётся вперёд, а свежий удар даёт вспышку.
    const tipX = bx + Math.cos(a) * L * 0.5;
    const tipY = by + Math.sin(a) * L * 0.5;
    let k = 0;
    let hit = 0;
    for (const e of sim.enemies) {
      if (!e.alive || e.prize) continue;
      const d = Math.hypot(e.x - tipX, e.y - tipY) - e.r * 0.6;
      if (d > 26) continue;
      k = Math.max(k, 1 - d / 26);
      if (e.poke > 0.26) hit = Math.max(hit, Math.min(1, (e.poke - 0.26) / 0.14));
    }
    const lunge = Math.max(0, Math.min(1, k)) * 8;
    const lift = 11 + bob;

    // Тень на земле.
    ctx.fillStyle = "rgba(20, 26, 12, 0.26)";
    ctx.beginPath();
    ctx.ellipse(bx + Math.cos(a) * lunge * 0.5, by + 2, L * 0.42, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(bx, by - lift);
    ctx.rotate(a);
    // Если клинок смотрит влево, переворачиваем по вертикали, чтобы свет был сверху.
    if (Math.cos(a) < 0) ctx.scale(1, -1);
    const x0 = -L * 0.5;
    const gx = x0 + 9;
    const tip = L * 0.5 + lunge;

    // Полосы скорости при выпаде.
    if (k > 0.12) {
      ctx.strokeStyle = `rgba(255, 255, 255, ${(k * 0.55).toFixed(3)})`;
      ctx.lineWidth = 1.1;
      ctx.lineCap = "round";
      ctx.beginPath();
      for (let j = 0; j < 3; j++) {
        ctx.moveTo(x0 - 1 - j * 3.4, -3 + j * 3);
        ctx.lineTo(x0 - 6 - j * 3.4 - k * 5, -3 + j * 3);
      }
      ctx.stroke();
    }

    // Клинок с острым концом: контур, заливка, дол, блик по кромке.
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(gx, -2.9);
    ctx.lineTo(tip - 7, -2.9);
    ctx.quadraticCurveTo(tip - 2.5, -2.6, tip, 0);
    ctx.lineTo(gx, 2.9);
    ctx.closePath();
    ctx.strokeStyle = "#1d252d";
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.fillStyle = bladeGrad;
    ctx.fill();
    ctx.strokeStyle = "rgba(52, 64, 76, 0.75)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(gx + 3, 0.2);
    ctx.lineTo(tip - 8, 0.2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(gx + 1, -2.3);
    ctx.lineTo(tip - 6, -2.3);
    ctx.stroke();

    // Гарда с кольцом для ствола.
    ctx.fillStyle = "#c9a24a";
    ctx.strokeStyle = "#1d252d";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(gx - 3.4, -5.6, 3.8, 11.2, 1.5);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#8a6a28";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(gx - 1.4, 5.9, 2.2, 0, Math.PI * 2);
    ctx.stroke();

    // Рукоять с намоткой и навершие.
    ctx.fillStyle = "#5a3a22";
    ctx.strokeStyle = "#1d252d";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(x0 + 2.4, -2.3, 7.2, 4.6, 1.7);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#35210f";
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    for (let j = 0; j < 3; j++) {
      ctx.moveTo(x0 + 4.6 + j * 2, -2.1);
      ctx.lineTo(x0 + 4.6 + j * 2, 2.1);
    }
    ctx.stroke();
    ctx.fillStyle = "#c9a24a";
    ctx.strokeStyle = "#1d252d";
    ctx.beginPath();
    ctx.arc(x0 + 1.2, 0, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Огонь по клинку, если есть огнемёт.
    if (burning) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let j = 0; j < 3; j++) {
        const fx = gx + 3 + j * ((tip - gx - 7) / 2.4);
        const h = 5 + Math.sin(t * 15 + i * 2 + j * 1.7) * 2 + (j === 2 ? 3 : 0);
        ctx.fillStyle = "rgba(255, 130, 30, 0.75)";
        ctx.beginPath();
        ctx.moveTo(fx - 2.4, -2);
        ctx.quadraticCurveTo(fx - 1, -2 - h * 0.6, fx + Math.sin(t * 9 + j) * 1.5, -2 - h);
        ctx.quadraticCurveTo(fx + 1.6, -2 - h * 0.5, fx + 2.4, -2);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "rgba(255, 232, 150, 0.8)";
        ctx.beginPath();
        ctx.ellipse(fx, -2.4, 1.1, h * 0.28, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else {
      // Скользящий блик по стали.
      const gl = (t * 0.8 + i * 0.37) % 1.8;
      if (gl < 1) {
        const gxp = gx + 2 + gl * (tip - gx - 8);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = `rgba(255, 255, 255, ${(Math.sin(gl * Math.PI) * 0.85).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(gxp - 2.4, 0);
        ctx.lineTo(gxp, -3);
        ctx.lineTo(gxp + 2.4, 0);
        ctx.lineTo(gxp, 3);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    // Вспышка в момент удара.
    if (hit > 0) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const hr = 6 + hit * 9;
      ctx.fillStyle = `rgba(255, 238, 170, ${(hit * 0.9).toFixed(3)})`;
      ctx.beginPath();
      for (let r = 0; r < 4; r++) {
        const ra = (r * Math.PI) / 2;
        ctx.moveTo(tip, 0);
        ctx.lineTo(tip + Math.cos(ra - 0.2) * hr * 0.35, Math.sin(ra - 0.2) * hr * 0.35);
        ctx.lineTo(tip + Math.cos(ra) * hr, Math.sin(ra) * hr);
        ctx.lineTo(tip + Math.cos(ra + 0.2) * hr * 0.35, Math.sin(ra + 0.2) * hr * 0.35);
        ctx.closePath();
      }
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
}


export function drawParticles(ctx: CanvasRenderingContext2D, sim: Sim) {
  for (const q of sim.particles) {
    if (!q.alive || !nearView(sim, q.x, q.y)) continue;
    const a = Math.max(0, q.life / q.max);
    ctx.globalAlpha = a * (q.add ? 0.85 : 0.95);
    if (q.add) ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = `rgb(${q.r | 0},${q.g | 0},${q.b | 0})`;
    const s = q.size * (q.grav ? 1 : 0.6 + a * 0.5);
    ctx.fillRect(q.x - s, q.y - s, s * 2, s * 2);
    ctx.globalCompositeOperation = "source-over";
  }
  ctx.globalAlpha = 1;
}


export function drawFloaters(ctx: CanvasRenderingContext2D, sim: Sim) {
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  for (const f of sim.floaters) {
    if (!f.alive || !nearView(sim, f.x, f.y)) continue;
    // Цифра выпрыгивает: в первые 0.12 с увеличена, потом тает.
    const age = (f.big ? 1.1 : 0.6) - f.life;
    const crit = f.big || (f.r === 255 && f.g === 214);
    const pop = age < 0.12 ? 1 + (1 - age / 0.12) * (crit ? 0.9 : 0.5) : 1;
    const size = (f.big ? 17 : crit ? 19 : 14) * pop;
    ctx.font = `400 ${size.toFixed(1)}px "Russo One", Roboto, sans-serif`;
    ctx.globalAlpha = Math.min(1, f.life * 3);
    ctx.lineWidth = crit ? 4 : 3;
    ctx.strokeStyle = "rgba(20,10,6,0.85)";
    const text = f.big ? (liveText(f.text, sim.lang) ?? f.text) : f.text;
    ctx.strokeText(text, f.x, f.y);
    ctx.fillStyle = `rgb(${f.r},${f.g},${f.b})`;
    ctx.fillText(text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}
