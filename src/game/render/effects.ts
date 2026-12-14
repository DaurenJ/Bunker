import { tx } from "../i18n";
import { liveText } from "../copy";
import { Sim, SLAM_AIR, QUAKE_LIFE } from "../world";
import { paintTurret } from "../bunker";
import { nearView } from "./light";
import { asset } from "../asset";
import { drawCell, drawVeraWrench, FORT } from "./storyArt";

// Огонь, лампа, турели, клинки, частицы, числа
/** Предупреждения об ударах босса (красные круги и полосы) убраны — ничего не рисуем. */
export function drawTele(_ctx: CanvasRenderingContext2D, _sim: Sim) {}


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


/** Вера без турели (бой со Сгустком): стоит у остова, замахивается ключом на тех, кто подошёл. */
export function drawVeraFight(ctx: CanvasRenderingContext2D, sim: Sim, t: number) {
  if (!sim.turretDown || !sim.turretGunner()) return;
  const v = sim.vera;
  if (!nearView(sim, v.x, v.y)) return;
  const frame = v.swing > 0 ? 2 + Math.min(3, Math.floor((1 - v.swing / 0.45) * 4)) : Math.floor(t * 1.6) % 2;
  ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
  ctx.beginPath();
  ctx.ellipse(v.x, v.y, 16, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  drawVeraWrench(ctx, frame, v.x, v.y, v.face < 0);
}

/**
 * Укрепления вокруг бункера (обороне с 7-го уровня): мешки и заборы. На 9–10-м южная половина размыта
 * кислотным дождём, в бою со Сгустком (турель разбита) — порвано всё.
 */
const FORTS: [number, number, number, boolean][] = [
  // [картинка: 0 мешки / 2 забор, x, y, зеркально]
  [0, -175, -120, false],
  [2, 0, -205, false],
  [0, 175, -120, true],
  [2, -230, 40, true],
  [2, 230, 40, false],
  [0, -150, 170, false],
  [0, 150, 170, true],
];
export function drawForts(ctx: CanvasRenderingContext2D, sim: Sim) {
  if (sim.indoors || sim.stageN < 7 || sim.stageN > 11 || sim.heli) return;
  for (const [k, x, y, flip] of FORTS) {
    if (!nearView(sim, x, y)) continue;
    const broken = (sim.turretDown && sim.turretGunner()) || (sim.stageN >= 9 && y > 0);
    drawCell(ctx, "fort", FORT[broken ? k + 1 : k], x, y, k === 2 ? 80 : 74, flip);
  }
}

export function drawTurrets(ctx: CanvasRenderingContext2D, sim: Sim) {
  const now = performance.now() / 1000;
  // После бункера (в поле) за турелью сидит механик.
  const gunner = sim.turretGunner();
  for (const tr of sim.turrets) {
    if (!tr.alive || !nearView(sim, tr.x, tr.y)) continue;
    // Сгусток разбил турель: дымящийся остов, Вера рядом с гаечным ключом.
    if (sim.turretDown && gunner) {
      drawCell(ctx, "fort", FORT[4], tr.x, tr.y + 26, 70);
      continue;
    }
    paintTurret(ctx, tr.x, tr.y, tr.r, tr.ang, tr.level, 1 + Math.floor(tr.level / 2), tr.rise, tr.kick, tr.hurt, tr.hp / Math.max(1, tr.maxHp), now, gunner);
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


// Молния шокера: ломаная заново каждый кадр — дрожит и трещит. Три прохода «lighter»:
// широкое голубое свечение, яркий канал и белая сердцевина; на каждом задетом зомби — искрящий венчик.
const boltPath: number[] = [];
function jag(x0: number, y0: number, x1: number, y1: number, amp: number) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const steps = Math.max(3, Math.min(12, Math.round(len / 18)));
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const off = i === steps ? 0 : (Math.random() - 0.5) * amp * Math.sin(t * Math.PI) * 2;
    boltPath.push(x0 + dx * t + nx * off, y0 + dy * t + ny * off);
  }
}
function strokeBolt(ctx: CanvasRenderingContext2D) {
  ctx.beginPath();
  ctx.moveTo(boltPath[0]!, boltPath[1]!);
  for (let i = 2; i < boltPath.length; i += 2) ctx.lineTo(boltPath[i]!, boltPath[i + 1]!);
  ctx.stroke();
}
export function drawBolts(ctx: CanvasRenderingContext2D, sim: Sim) {
  if (!sim.bolts.length) return;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const b of sim.bolts) {
    const a = Math.max(0, b.life / b.max);
    // Первые мгновения — во всю силу, потом мерцает и гаснет.
    const flick = a > 0.6 ? 1 : 0.35 + Math.random() * 0.65 * a;
    const pts = b.pts;
    for (let pass = 0; pass < 2; pass++) {
      boltPath.length = 0;
      boltPath.push(pts[0]!, pts[1]!);
      for (let i = 2; i < pts.length; i += 2) jag(pts[i - 2]!, pts[i - 1]!, pts[i]!, pts[i + 1]!, pass ? 9 : 14);
      ctx.globalAlpha = flick * (pass ? 0.55 : 1);
      ctx.strokeStyle = "rgba(70,140,255,0.35)";
      ctx.lineWidth = 11;
      strokeBolt(ctx);
      ctx.strokeStyle = "rgba(140,205,255,0.85)";
      ctx.lineWidth = 4;
      strokeBolt(ctx);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.6;
      strokeBolt(ctx);
    }
    // Искры-венчики на задетых зомби и вспышка у ствола.
    for (let i = 0; i < pts.length; i += 2) {
      const x = pts[i]!;
      const y = pts[i + 1]!;
      const r = i === 0 ? 10 : 22;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r * 1.6);
      g.addColorStop(0, `rgba(220,240,255,${0.9 * flick})`);
      g.addColorStop(0.35, `rgba(110,180,255,${0.5 * flick})`);
      g.addColorStop(1, "rgba(60,120,255,0)");
      ctx.globalAlpha = 1;
      ctx.fillStyle = g;
      ctx.fillRect(x - r * 1.6, y - r * 1.6, r * 3.2, r * 3.2);
      if (i === 0) continue;
      ctx.strokeStyle = "rgba(190,230,255,0.9)";
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = flick;
      for (let k = 0; k < 3; k++) {
        const ang = Math.random() * Math.PI * 2;
        boltPath.length = 0;
        boltPath.push(x + Math.cos(ang) * 4, y + Math.sin(ang) * 6);
        jag(boltPath[0]!, boltPath[1]!, x + Math.cos(ang) * r, y + Math.sin(ang) * r * 1.3, 6);
        strokeBolt(ctx);
      }
    }
  }
  ctx.restore();
}


// Ульта «Удар». Под зомби: круг, куда приземлится герой, и трещины в земле (сначала светятся
// раскалённым, потом темнеют и гаснут).
function strokePts(ctx: CanvasRenderingContext2D, pts: number[], upto: number) {
  const segs = (pts.length - 2) / 2;
  const last = Math.max(0, Math.min(segs, upto * segs));
  ctx.beginPath();
  ctx.moveTo(pts[0]!, pts[1]!);
  const whole = Math.floor(last);
  for (let i = 1; i <= whole; i++) ctx.lineTo(pts[i * 2]!, pts[i * 2 + 1]!);
  if (whole < segs) {
    const f = last - whole;
    const x0 = pts[whole * 2]!;
    const y0 = pts[whole * 2 + 1]!;
    ctx.lineTo(x0 + (pts[whole * 2 + 2]! - x0) * f, y0 + (pts[whole * 2 + 3]! - y0) * f);
  }
  ctx.stroke();
}
export function drawQuakeGround(ctx: CanvasRenderingContext2D, sim: Sim, t: number) {
  if (sim.slamT > 0 && !sim.coop) {
    const k = 1 - sim.slamT / SLAM_AIR;
    const p = sim.player;
    const rad = 200;
    ctx.save();
    const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad);
    g.addColorStop(0, `rgba(255,140,40,${0.05 + k * 0.2})`);
    g.addColorStop(0.85, `rgba(255,110,30,${0.08 + k * 0.22})`);
    g.addColorStop(1, "rgba(255,110,30,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, rad, rad * 0.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(255,190,90,${0.45 + k * 0.5})`;
    ctx.lineWidth = 3 + k * 2;
    ctx.setLineDash([18, 12]);
    ctx.lineDashOffset = -t * 60;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, rad * (1.08 - k * 0.08), rad * 0.8 * (1.08 - k * 0.08), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  if (!sim.quakes.length) return;
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const q of sim.quakes) {
    if (!nearView(sim, q.x, q.y)) continue;
    const grow = Math.min(1, q.age / 0.14);
    const fade = q.age < QUAKE_LIFE - 0.5 ? 1 : Math.max(0, (QUAKE_LIFE - q.age) / 0.5);
    const hot = Math.max(0, 1 - q.age / 0.7);
    // Вмятина в центре.
    const g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, 60);
    g.addColorStop(0, `rgba(25,15,8,${0.55 * fade})`);
    g.addColorStop(1, "rgba(25,15,8,0)");
    ctx.fillStyle = g;
    ctx.fillRect(q.x - 60, q.y - 60, 120, 120);
    ctx.globalAlpha = fade;
    ctx.strokeStyle = "rgba(22,14,8,0.7)";
    ctx.lineWidth = 3.5;
    for (const c of q.cracks) strokePts(ctx, c, grow);
    if (hot > 0) {
      ctx.strokeStyle = `rgba(255,${150 + hot * 80},${60 + hot * 60},${hot})`;
      ctx.lineWidth = 2.2;
      for (const c of q.cracks) strokePts(ctx, c, grow);
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

// Над всеми: две ударные волны расходятся кольцами, вспышка в центре и кольцо пыли.
export function drawQuakeWave(ctx: CanvasRenderingContext2D, sim: Sim) {
  if (!sim.quakes.length) return;
  ctx.save();
  for (const q of sim.quakes) {
    if (q.age > 0.8 || !nearView(sim, q.x, q.y)) continue;
    if (q.age < 0.22) {
      const a = 1 - q.age / 0.22;
      const r = 70 + q.age * 300;
      const g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, r);
      g.addColorStop(0, `rgba(255,245,215,${0.9 * a})`);
      g.addColorStop(0.5, `rgba(255,170,70,${0.5 * a})`);
      g.addColorStop(1, "rgba(255,120,40,0)");
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = g;
      ctx.fillRect(q.x - r, q.y - r, r * 2, r * 2);
      ctx.globalCompositeOperation = "source-over";
    }
    for (const [delay, col, wid] of [[0, "255,240,200", 16], [0.12, "255,150,60", 10]] as const) {
      const age = q.age - delay;
      if (age <= 0 || age > 0.55) continue;
      const k = age / 0.55;
      const r = q.rad * 1.3 * (1 - (1 - k) ** 3);
      ctx.strokeStyle = `rgba(${col},${(1 - k) * 0.95})`;
      ctx.lineWidth = wid * (1 - k) + 2;
      ctx.beginPath();
      ctx.ellipse(q.x, q.y, r, r * 0.8, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Пыль кольцом.
    const k = Math.min(1, q.age / 0.8);
    const r = q.rad * (0.5 + k * 0.7);
    ctx.fillStyle = `rgba(150,125,95,${0.32 * (1 - k)})`;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + i;
      ctx.beginPath();
      ctx.arc(q.x + Math.cos(a) * r, q.y + Math.sin(a) * r * 0.8 - 8, 16 + k * 18, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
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


// Надписи над головой (урон, «+опыт»): каждая рисуется шрифтом один раз в маленькую картинку,
// дальше картинка только копируется. Текст с обводкой каждый кадр — одно из самых дорогих
// действий холста на телефоне.
const FLOAT_RES = 2.5;
const floatCache = new Map<string, { cv: HTMLCanvasElement; w: number; h: number }>();

function floatSprite(text: string, size: number, line: number, color: string) {
  const key = `${size}|${line}|${color}|${text}`;
  const hit = floatCache.get(key);
  if (hit) return hit;
  const cv = document.createElement("canvas");
  const g = cv.getContext("2d")!;
  const font = `400 ${size * FLOAT_RES}px "Russo One", Roboto, sans-serif`;
  g.font = font;
  const tw = Math.ceil(g.measureText(text).width + line * 2 * FLOAT_RES + 4);
  const th = Math.ceil(size * 1.4 * FLOAT_RES + line * 2 * FLOAT_RES);
  cv.width = Math.max(1, tw);
  cv.height = Math.max(1, th);
  g.font = font;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.lineJoin = "round";
  g.lineWidth = line * FLOAT_RES;
  g.strokeStyle = "rgba(20,10,6,0.85)";
  g.strokeText(text, cv.width / 2, cv.height / 2);
  g.fillStyle = color;
  g.fillText(text, cv.width / 2, cv.height / 2);
  const out = { cv, w: cv.width / FLOAT_RES, h: cv.height / FLOAT_RES };
  // Пока шрифт игры не загрузился, картинку не запоминаем: иначе цифры так и остались бы запасным шрифтом.
  let fontReady = true;
  try {
    fontReady = document.fonts?.check?.(`16px "Russo One"`) ?? true;
  } catch {
    fontReady = true;
  }
  if (!fontReady) return out;
  if (floatCache.size > 160) floatCache.delete(floatCache.keys().next().value!);
  floatCache.set(key, out);
  return out;
}

export function drawFloaters(ctx: CanvasRenderingContext2D, sim: Sim) {
  for (const f of sim.floaters) {
    if (!f.alive || !nearView(sim, f.x, f.y)) continue;
    // Цифра выпрыгивает: в первые 0.12 с увеличена, потом тает.
    const age = (f.big ? 1.1 : 0.6) - f.life;
    const crit = f.big || (f.r === 255 && f.g === 214);
    const pop = age < 0.12 ? 1 + (1 - age / 0.12) * (crit ? 0.9 : 0.5) : 1;
    const size = f.big ? 17 : crit ? 19 : 14;
    const text = tx(f.big ? (liveText(f.text, sim.lang) ?? f.text) : f.text);
    const sp = floatSprite(text, size, crit ? 4 : 3, `rgb(${f.r},${f.g},${f.b})`);
    ctx.globalAlpha = Math.min(1, f.life * 3);
    const w = sp.w * pop;
    const h = sp.h * pop;
    ctx.drawImage(sp.cv, f.x - w / 2, f.y - h / 2, w, h);
  }
  ctx.globalAlpha = 1;
}

/** Красная дуга у героя со стороны, откуда пришёл удар: видно, кто и откуда ранил. */
export function drawHurtMarks(ctx: CanvasRenderingContext2D, sim: Sim) {
  if (!sim.hurtMarks.length) return;
  const p = sim.player;
  const cy = p.y - 18;
  ctx.save();
  ctx.lineCap = "round";
  for (const m of sim.hurtMarks) {
    const k = Math.min(1, m.t / 0.9);
    const r = 34 + (1 - k) * 14;
    ctx.globalAlpha = Math.min(1, k * 1.6);
    ctx.lineWidth = 9;
    ctx.strokeStyle = "rgba(60, 0, 0, 0.55)";
    ctx.beginPath();
    ctx.arc(p.x, cy, r, m.a - 0.55, m.a + 0.55);
    ctx.stroke();
    ctx.lineWidth = 5;
    ctx.strokeStyle = "#ff3b2f";
    ctx.beginPath();
    ctx.arc(p.x, cy, r, m.a - 0.55, m.a + 0.55);
    ctx.stroke();
    // Остриё внутрь — к герою.
    const tx = p.x + Math.cos(m.a) * (r - 10);
    const ty = cy + Math.sin(m.a) * (r - 10);
    const bx = p.x + Math.cos(m.a) * (r + 2);
    const by = cy + Math.sin(m.a) * (r + 2);
    const nx = -Math.sin(m.a) * 7;
    const ny = Math.cos(m.a) * 7;
    ctx.fillStyle = "#ff3b2f";
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(bx + nx, by + ny);
    ctx.lineTo(bx - nx, by - ny);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// Нарисованные листы ракетного залпа (кадры в ряд): ракета носом вправо (4 кадра пламени),
// взрыв (8 кадров), клубы дыма (4 варианта), вспышка пуска над ранцем (4 кадра).
const MS: Record<"rocket" | "boom" | "smoke" | "launch", { src: string; n: number; img: HTMLImageElement | null }> = {
  rocket: { src: "sprites/fx/missile.webp", n: 4, img: null },
  boom: { src: "sprites/fx/missile-boom.webp", n: 8, img: null },
  smoke: { src: "sprites/fx/missile-smoke.webp", n: 4, img: null },
  launch: { src: "sprites/fx/missile-launch.webp", n: 4, img: null },
};
let msStarted = false;
function loadMissileArt() {
  if (msStarted || typeof Image === "undefined") return;
  msStarted = true;
  for (const k of Object.keys(MS) as (keyof typeof MS)[]) {
    const im = new Image();
    im.decoding = "async";
    im.onload = () => (MS[k].img = im);
    im.src = asset(MS[k].src);
  }
}
/** Кадр f листа k: центр в (x, y), ширина w (высота — по пропорции кадра). */
function msFrame(ctx: CanvasRenderingContext2D, k: keyof typeof MS, f: number, x: number, y: number, w: number) {
  const s = MS[k];
  if (!s.img) return false;
  const cw = s.img.width / s.n;
  const ch = s.img.height;
  const h = (w * ch) / cw;
  ctx.drawImage(s.img, Math.max(0, Math.min(s.n - 1, f)) * cw, 0, cw, ch, x - w / 2, y - h / 2, w, h);
  return true;
}

/** Ракеты залпа: тень на земле, дымный след, ракета, вспышки пуска и взрывы. Поверх героя — они в воздухе. */
export function drawMissiles(ctx: CanvasRenderingContext2D, sim: Sim, t: number) {
  if (!sim.missiles.length && !sim.missileBooms.length && !sim.missileLaunch.length) return;
  loadMissileArt();
  ctx.save();
  // Дым: клубы растут, поднимаются и тают.
  for (const m of sim.missiles) {
    const fadeAll = m.live ? 1 : Math.max(0, m.fade / 0.55);
    for (let qi = 0; qi < m.trail.length; qi++) {
      const q = m.trail[qi]!;
      const k = q.t / 0.55;
      if (k >= 1) continue;
      ctx.globalAlpha = (1 - k) * (1 - k) * 0.75 * fadeAll;
      const r = 4 + k * 13;
      if (!msFrame(ctx, "smoke", (qi + Math.floor(m.tx)) % 4, q.x, q.y - k * 10, r * 2)) {
        ctx.fillStyle = "#d8d4cc";
        ctx.beginPath();
        ctx.arc(q.x, q.y - k * 8, r * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.globalAlpha = 1;
  for (const m of sim.missiles) {
    if (!m.live || m.wait > 0) continue;
    // Тень на земле: чем выше ракета, тем бледнее и меньше.
    const sh = Math.max(0.25, 1 - m.h / 140);
    ctx.fillStyle = `rgba(0,0,0,${0.28 * sh})`;
    ctx.beginPath();
    ctx.ellipse(m.x, m.y, 12 * sh, 4.5 * sh, 0, 0, Math.PI * 2);
    ctx.fill();
    // Направление на экране: по последней точке следа.
    const last = m.trail[m.trail.length - 2];
    const sx = m.x;
    const sy = m.y - m.h;
    const a = last ? Math.atan2(sy - last.y, sx - last.x) : -Math.PI / 2;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(a);
    // Отсвет пламени.
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = "rgba(255, 150, 40, 0.3)";
    ctx.beginPath();
    ctx.arc(-14, 0, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "source-over";
    // Кадр пламени меняется быстро, у каждой ракеты — свой ритм. Центр кадра чуть позади середины корпуса.
    if (!msFrame(ctx, "rocket", Math.floor(t * 22 + m.tx * 0.37) % 4, -4, 0, 44)) drawMissileCode(ctx, t, m.tx);
    ctx.restore();
  }
  // Вспышки пуска над ранцем героя.
  const p = sim.player;
  for (const l of sim.missileLaunch) {
    const f = Math.floor((l.t / 0.4) * 4);
    if (f > 3) continue;
    ctx.save();
    ctx.translate(p.x - Math.cos(p.facing) * 6, p.y - 34);
    ctx.rotate(Math.cos(l.a) * 0.35);
    // Низ кадра (огонь из трубы) — у ранца, вспышка уходит вверх.
    msFrame(ctx, "launch", f, 0, -14, 34);
    ctx.restore();
  }
  // Взрывы: 8 кадров за 0.62 с.
  for (const b of sim.missileBooms) {
    const f = Math.floor((b.t / 0.62) * 8);
    if (f > 7 || f < 0) continue;
    msFrame(ctx, "boom", f, b.x, b.y - 18, 92);
  }
  ctx.restore();
}

/** Ракета кодом — пока картинка не загрузилась. */
function drawMissileCode(ctx: CanvasRenderingContext2D, t: number, seed: number) {
  ctx.scale(1.7, 1.7);
  const fl = 7 + Math.sin(t * 60 + seed) * 2.5;
  ctx.fillStyle = "#ff8a20";
  ctx.beginPath();
  ctx.moveTo(-6, -2.6);
  ctx.lineTo(-6 - fl, 0);
  ctx.lineTo(-6, 2.6);
  ctx.fill();
  ctx.fillStyle = "#2a2622";
  ctx.beginPath();
  ctx.moveTo(-6, -2.2);
  ctx.lineTo(-9, -5);
  ctx.lineTo(-3, -2.2);
  ctx.moveTo(-6, 2.2);
  ctx.lineTo(-9, 5);
  ctx.lineTo(-3, 2.2);
  ctx.fill();
  ctx.fillStyle = "#e9e4da";
  ctx.fillRect(-6.5, -2.4, 10, 4.8);
  ctx.fillStyle = "#d8432c";
  ctx.beginPath();
  ctx.moveTo(3.5, -2.4);
  ctx.quadraticCurveTo(8.5, -1.2, 9, 0);
  ctx.quadraticCurveTo(8.5, 1.2, 3.5, 2.4);
  ctx.fill();
}

/** Заряды подавления под зомби: кольцо из 10 делений, закрашено столько, сколько попало ракет. */
export function drawRMarks(ctx: CanvasRenderingContext2D, sim: Sim, t: number) {
  const px = sim.player.x;
  const py = sim.player.y;
  ctx.save();
  ctx.lineCap = "round";
  for (const e of sim.enemies) {
    const n = e.rmark ?? 0;
    if (!e.alive || n <= 0 || Math.abs(e.x - px) > 640 || Math.abs(e.y - py) > 1540) continue;
    const rx = Math.max(20, e.r * 1.25);
    const ry = rx * 0.42;
    // Перед тем как заряды спадут — мигают.
    const fade = (e.rmarkT ?? 0) < 1.2 ? 0.45 + 0.55 * Math.abs(Math.sin(t * 9)) : 1;
    ctx.globalAlpha = fade;
    for (let k = 0; k < 10; k++) {
      const a0 = -Math.PI / 2 + (k / 10) * Math.PI * 2 + 0.06;
      const a1 = a0 + (Math.PI * 2) / 10 - 0.12;
      ctx.lineWidth = k < n ? 6 : 3.5;
      ctx.strokeStyle = "rgba(0,0,0,0.55)";
      ctx.beginPath();
      ctx.ellipse(e.x, e.y + 2, rx, ry, 0, a0, a1);
      ctx.stroke();
      ctx.lineWidth = k < n ? 3.6 : 1.6;
      ctx.strokeStyle = k < n ? (n >= 10 ? "#ff3b2f" : "#ffc02a") : "rgba(255,255,255,0.25)";
      ctx.beginPath();
      ctx.ellipse(e.x, e.y + 2, rx, ry, 0, a0, a1);
      ctx.stroke();
    }
  }
  ctx.restore();
}


const CONVOY_ART = { barricade: null as HTMLImageElement | null, burnt: null as HTMLImageElement | null };
let convoyStarted = false;
function loadConvoyArt() {
  if (convoyStarted || typeof Image === "undefined") return;
  convoyStarted = true;
  for (const k of ["barricade", "burnt"] as const) {
    const im = new Image();
    im.decoding = "async";
    im.onload = () => (CONVOY_ART[k] = im);
    im.src = asset(k === "burnt" ? "sprites/fx/car-burnt.webp" : "sprites/fx/barricade.webp");
  }
}

/** Сгоревшая машина готова к показу (иначе рисуется обычная, затемнённая). */
export function convoyBurntReady(): boolean {
  loadConvoyArt();
  return !!CONVOY_ART.burnt;
}

/** Красная канистра с бензином: картинка (story/jerrycan), пока не загрузилась — кодом. */
let canImg: HTMLImageElement | null = null;
let canStarted = false;
function drawJerrycan(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  if (!canStarted && typeof Image !== "undefined") {
    canStarted = true;
    const im = new Image();
    im.onload = () => (canImg = im);
    im.src = asset("sprites/story/jerrycan.webp");
  }
  if (canImg) {
    const w = 28 * s;
    const h = (canImg.height / canImg.width) * w;
    ctx.fillStyle = "rgba(10,10,8,0.3)";
    ctx.beginPath();
    ctx.ellipse(x, y + 2 * s, 13 * s, 5 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.drawImage(canImg, x - w / 2, y + 3 * s - h, w, h);
    return;
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = "rgba(10,10,8,0.3)";
  ctx.beginPath();
  ctx.ellipse(0, 2, 13, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineJoin = "round";
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = "#1c120e";
  ctx.fillStyle = "#c8322a";
  ctx.beginPath();
  ctx.roundRect(-10, -26, 20, 27, 3);
  ctx.fill();
  ctx.stroke();
  // Ручка, горлышко и выпуклый «крест» на боку.
  ctx.fillStyle = "#9e231e";
  ctx.beginPath();
  ctx.roundRect(-7, -32, 9, 7, 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#3a3a36";
  ctx.beginPath();
  ctx.roundRect(4, -31, 5, 6, 1.5);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,190,170,0.55)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-6, -21);
  ctx.lineTo(6, -5);
  ctx.moveTo(6, -21);
  ctx.lineTo(-6, -5);
  ctx.stroke();
  ctx.restore();
}

/** Полуширина машины конвоя (для спущенного колеса). */
const CAR_HW_R = 21;

/** Под зомби: канистра в поле и сгоревшая машина. */
export function drawConvoyGround(ctx: CanvasRenderingContext2D, sim: Sim) {
  const cv = sim.convoy;
  const car = sim.tunnelCar;
  if (!cv || !car) return;
  loadConvoyArt();
  const bar = CONVOY_ART.barricade;
  const rows = new Map<number, { x0: number; x1: number; hit: number }>();
  for (const c of cv.blocks) {
    if (!c.alive) continue;
    const r = rows.get(c.y) ?? { x0: 1e9, x1: -1e9, hit: 0 };
    r.x0 = Math.min(r.x0, c.x - c.r);
    r.x1 = Math.max(r.x1, c.x + c.r);
    r.hit = Math.max(r.hit, c.hit);
    rows.set(c.y, r);
  }
  for (const [y, r] of rows) {
    const w = r.x1 - r.x0 + 16;
    const cx = (r.x0 + r.x1) / 2;
    ctx.fillStyle = "rgba(10,10,8,0.3)";
    ctx.beginPath();
    ctx.ellipse(cx, y + 6, w * 0.52, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    if (bar) {
      const h = (w * bar.height) / bar.width;
      // Тряска, пока герой разбирает этот завал.
      const jolt = cv.fix > 0 && cv.fixY === y ? Math.sin(performance.now() / 22) * 1.5 * cv.fix : 0;
      ctx.drawImage(bar, cx - w / 2 + jolt, y + 10 - h, w, h);
    }
  }
  if (cv.can && cv.hp > 0) drawJerrycan(ctx, cv.can.x, cv.can.y, 1.6);
  if (cv.hp <= 0 && CONVOY_ART.burnt) {
    const im = CONVOY_ART.burnt;
    const w = 60;
    const h = ((w * im.height) / im.width) * 0.72;
    ctx.fillStyle = "rgba(10,10,8,0.4)";
    ctx.beginPath();
    ctx.ellipse(car.x + 2, car.y + 4, 34, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.drawImage(im, car.x - w / 2, car.y - h / 2 - 10, w, h);
  }
}

/** Машина конвоя: вспышка от укусов, дым и огонь при повреждениях, полоска прочности над крышей. */
export function drawConvoyCar(ctx: CanvasRenderingContext2D, sim: Sim, t: number) {
  const cv = sim.convoy;
  const car = sim.tunnelCar;
  if (!cv || !car) return;
  const k = Math.max(0, cv.hp / cv.max);
  ctx.save();
  if (cv.hitT > 0) {
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = `rgba(255,120,90,${(cv.hitT / 0.25) * 0.35})`;
    ctx.beginPath();
    ctx.ellipse(car.x, car.y, 26, 44, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "source-over";
  }
  // Сгоревший кузов темнеет (пока картинка сгоревшей машины не загрузилась).
  if (cv.hp <= 0 && !CONVOY_ART.burnt) {
    ctx.fillStyle = "rgba(16,12,10,0.62)";
    ctx.beginPath();
    ctx.ellipse(car.x, car.y, 24, 42, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Дым из-под капота: гуще, чем сильнее разбита машина.
  if (k < 0.55) {
    const n = k < 0.25 ? 7 : 4;
    for (let i = 0; i < n; i++) {
      const life = (t * 0.7 + i / n) % 1;
      const x = car.x + Math.sin(i * 2.3 + t * 1.3) * 6 + life * 10;
      const y = car.y - 26 - life * 46;
      const r = 6 + life * 14;
      const g = k < 0.25 ? 40 : 90;
      ctx.fillStyle = `rgba(${g},${g},${g},${(1 - life) * 0.5})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (k < 0.25) {
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 3; i++) {
      const f = 0.6 + 0.4 * Math.sin(t * 17 + i * 2.1);
      ctx.fillStyle = `rgba(255,${120 + i * 40},40,${0.55 * f})`;
      ctx.beginPath();
      ctx.ellipse(car.x - 6 + i * 6, car.y - 28 - f * 4, 4 + f * 3, 7 + f * 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
  }
  // Полоска прочности над крышей.
  if (cv.hp > 0) {
    const w = 46;
    const y = car.y - 58;
    ctx.fillStyle = "rgba(10,8,6,0.75)";
    ctx.beginPath();
    ctx.roundRect(car.x - w / 2 - 2, y - 2, w + 4, 8, 4);
    ctx.fill();
    ctx.fillStyle = k > 0.6 ? "#7fd05a" : k > 0.3 ? "#ffc247" : "#ff5a4a";
    ctx.beginPath();
    ctx.roundRect(car.x - w / 2, y, w * k, 4, 2);
    ctx.fill();
  }
  // Остановка: стрелка над канистрой, кольцо заправки или замены колеса над машиной.
  if ((cv.wait === "fuel" || cv.wait === "tire") && cv.hp > 0) {
    const bob = Math.sin(t * 6) * 3;
    const ring = (x: number, y: number) => {
      ctx.lineWidth = 5;
      ctx.strokeStyle = "rgba(10,8,6,0.7)";
      ctx.beginPath();
      ctx.arc(x, y, 15, 0, Math.PI * 2);
      ctx.stroke();
      if (cv.fix > 0) {
        ctx.strokeStyle = "#ffc247";
        ctx.beginPath();
        ctx.arc(x, y, 15, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, cv.fix));
        ctx.stroke();
      }
    };
    const arrow = (x: number, y: number) => {
      ctx.fillStyle = "#ffc247";
      ctx.strokeStyle = "rgba(10,8,6,0.7)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 9, y - 7 + bob);
      ctx.lineTo(x + 9, y - 7 + bob);
      ctx.lineTo(x, y + 6 + bob);
      ctx.closePath();
      ctx.stroke();
      ctx.fill();
    };
    if (cv.can) arrow(cv.can.x, cv.can.y - 68);
    else {
      ring(car.x, car.y - 78);
      if (cv.fix <= 0) arrow(car.x, car.y - 78);
    }
    // Спущенное колесо: тёмная «лепёшка» у правого заднего колеса.
    if (cv.wait === "tire") {
      ctx.fillStyle = "rgba(20,18,16,0.75)";
      ctx.beginPath();
      ctx.ellipse(car.x + CAR_HW_R, car.y + 22, 6, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Канистра в руках у героя.
  if (cv.carry && cv.hp > 0) drawJerrycan(ctx, sim.player.x + 14, sim.player.y + 4, 0.7);
  // Машина ждёт героя: пульсирующее кольцо.
  if (cv.wait === "far" && cv.hp > 0) {
    const pulse = (t * 1.4) % 1;
    ctx.strokeStyle = `rgba(255,194,71,${(1 - pulse) * 0.8})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(car.x, car.y + 6, 34 + pulse * 40, 22 + pulse * 26, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}


/**
 * Что делать руками (колесо в городе, бензин в туннеле): стрелка над целью, пока не начали,
 * кольцо прогресса, канистра в руках; у машины на парковке — спущенное колесо.
 */
export function drawTaskMark(ctx: CanvasRenderingContext2D, sim: Sim, t: number) {
  const city = sim.city;
  if (sim.street && city && city.getaway >= 0 && sim.parkFix < 1 && !sim.ending) {
    const car = city.props[city.getaway];
    if (car) {
      // Спущенное колесо: тёмная «лепёшка» у заднего колеса со стороны дороги.
      const bx = car.x - Math.cos(car.ang) * 30 - Math.sin(car.ang) * 22;
      const by = car.y - Math.sin(car.ang) * 30 * 0.55 + Math.cos(car.ang) * 22 * 0.55;
      ctx.fillStyle = "rgba(20,18,16,0.8)";
      ctx.beginPath();
      ctx.ellipse(bx, by + 6, 11, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const task = sim.task;
  if (!task) return;
  const bob = Math.sin(t * 6) * 3;
  const y = task.y - 74;
  ctx.save();
  ctx.lineWidth = 5;
  ctx.strokeStyle = "rgba(10,8,6,0.7)";
  ctx.beginPath();
  ctx.arc(task.x, y, 15, 0, Math.PI * 2);
  ctx.stroke();
  if (task.prog > 0) {
    ctx.strokeStyle = "#ffc247";
    ctx.beginPath();
    ctx.arc(task.x, y, 15, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, task.prog));
    ctx.stroke();
  } else {
    ctx.fillStyle = "#ffc247";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(task.x - 9, y - 7 + bob);
    ctx.lineTo(task.x + 9, y - 7 + bob);
    ctx.lineTo(task.x, y + 6 + bob);
    ctx.closePath();
    ctx.stroke();
    ctx.fill();
  }
  ctx.restore();
  if (task.carry) drawJerrycan(ctx, sim.player.x + 14, sim.player.y + 4, 0.7);
}
