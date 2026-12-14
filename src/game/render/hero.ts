import { SLIP_TIME } from "../sim/shared";
import type { Sim } from "../world";
import { SLAM_AIR } from "../world";
import { drawHeroSlam, heroSlamReady } from "./heroSlam";
import { drawHeroHeal, heroHealReady, HEAL_TIME } from "./heroHeal";
import { drawHeroReload, heroReloadReady } from "./heroReload";
import { drawHeroSlip, heroSlipReady, slipFrame, SLIP_AT } from "./heroSlip";
import { drawHeroSheet, sheetReady } from "./heroSheets";
import { CAR_IN, HURT_ANIM } from "../sim/shared";
import { SWAP_TIME } from "../sim/shared";
import { drawHeroWin, heroWinReady, WIN_SEQ, WIN_TIME } from "./heroWin";
import { drawHeroIdle, heroIdleReady, idleFrame, IDLE_AFTER } from "./heroIdle";
import { drawKnock, knockReady, drawSneeze, sneezeReady } from "./fun";
import { drawCivilianSprite, drawGearSprite, drawHeroSprite, drawRadioSprite } from "./heroSprite";
import { GEAR_TIME, RADIO_TIME } from "../sim/shared";

const PILOT_COLORS = ["#3d7dff", "#3dce6e", "#f0c84a", "#e24b3c"];
import { shadow } from "./common";

// ───── Состояние анимации героя (раньше heroRig.ts) ─────
// Скелет и «физика» героя: шаг, наклоны, пружины рюкзака, шарф, пыль из-под ног.
// Здесь только вид: ничего из этого не влияет на симуляцию и не уходит в сеть.

/** Сжатие глубины: насколько смещение «к камере» видно по вертикали экрана. */
export const KZ = 0.78;

/** Точка тела в мире героя: X вправо по экрану, Z к камере (вниз по экрану), H вверх от земли. */
export class P3 {
  X = 0;
  Z = 0;
  H = 0;
  set(X: number, Z: number, H: number): P3 {
    this.X = X;
    this.Z = Z;
    this.H = H;
    return this;
  }
}

export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const smooth = (k: number) => {
  const c = clamp(k, 0, 1);
  return c * c * (3 - 2 * c);
};
export const angDiff = (a: number, b: number) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
export const follow = (cur: number, target: number, rate: number, dt: number) => cur + (target - cur) * (1 - Math.exp(-rate * dt));
export const followAng = (cur: number, target: number, rate: number, dt: number) => cur + angDiff(target, cur) * (1 - Math.exp(-rate * dt));

/**
 * Двухзвенная обратная кинематика: бедро/плечо → колено/локоть → стопа/кисть.
 * pole задаёт, в какую сторону гнётся сустав. Результат кладётся в out.
 */
export function ik(out: P3, root: P3, tip: P3, l1: number, l2: number, pole: P3): void {
  let dx = tip.X - root.X;
  let dz = tip.Z - root.Z;
  let dh = tip.H - root.H;
  let d = Math.sqrt(dx * dx + dz * dz + dh * dh);
  if (d < 0.0001) {
    dx = 0;
    dz = 0;
    dh = -1;
    d = 1;
  }
  const ux = dx / d;
  const uz = dz / d;
  const uh = dh / d;
  const dist = clamp(d, Math.abs(l1 - l2) + 0.05, l1 + l2 - 0.05);
  const a = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist);
  const hgt = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  let px = pole.X;
  let pz = pole.Z;
  let ph = pole.H;
  const dot = px * ux + pz * uz + ph * uh;
  px -= ux * dot;
  pz -= uz * dot;
  ph -= uh * dot;
  let pl = Math.sqrt(px * px + pz * pz + ph * ph);
  if (pl < 0.0001) {
    px = -uz;
    pz = ux;
    ph = 0;
    pl = Math.sqrt(px * px + pz * pz) || 1;
  }
  out.X = root.X + ux * a + (px / pl) * hgt;
  out.Z = root.Z + uz * a + (pz / pl) * hgt;
  out.H = root.H + uh * a + (ph / pl) * hgt;
}

export const SCARF_N = 6;
export const SCARF_SEG = 2.7;
const PUFF_N = 10;

/** Хвосты и пыль живут от кадра к кадру, поэтому у каждого тела свой «ригг». */
export class Rig {
  init = false;
  lastT = 0;
  lastX = 0;
  lastY = 0;
  dt = 0;
  seed = Math.random() * 100;

  // походка
  phase = Math.random();
  prevPhase = 0;
  spd = 0;
  mb = 0;
  vsx = 0;
  vsy = 0;
  ax = 0;
  ay = 0;
  lastAim = 0;
  aimRate = 0;

  // повороты
  yawP = 0;
  yawH = 0;
  glance = 0;
  pivot = 0;
  skidT = 0;

  // осанка
  ready = 0;
  leanX = 0;
  leanZ = 0;
  hurtS = 0;
  breath = 0;
  panic = 0;

  // моргание
  blink = 0;
  nextBlink = 1.5;

  // пружины рюкзака
  packY = 0;
  packV = 0;
  packX = 0;
  bobS = 0;

  // шарф: узлы в мировой плоскости относительно ног героя (X, Z, H, предыдущие X, Z, H)
  scarf = new Float64Array(SCARF_N * 6);
  scarfInit = false;
  /** Где ворот героя (куда крепится шарф); пишет отрисовка предыдущего кадра. */
  anX = 0;
  anZ = 0;
  anH = 38;

  // пыль (в мировых координатах): x, y, возраст, срок, размер, сила
  puffs = new Float32Array(PUFF_N * 6);
  puffCursor = 0;
  puffCount = 0;

  // смерть
  deadSide = 1;
  wasDying = false;
}

const rigs = new WeakMap<object, Rig>();

export function rigFor(body: object): Rig {
  let r = rigs.get(body);
  if (!r) {
    r = new Rig();
    rigs.set(body, r);
  }
  return r;
}

export type RigIn = {
  t: number;
  x: number;
  y: number;
  /** Куда смотрит оружие (угол прицела). */
  aim: number;
  /** Куда идёт герой и с какой скоростью. */
  walkAng: number;
  speed: number;
  moving: boolean;
  /** 0..1 — недавно стрелял. */
  kick: number;
  /** 0..1 — свежий укус. */
  hurt: number;
  /** 0..1 — потеря здоровья. */
  injury: number;
  /** есть ли рядом угроза (оружие наготове) */
  threat: boolean;
  dodging: boolean;
  dying: boolean;
};

/** Двигает ригг на один кадр. Возвращает false, если время не ушло вперёд (повторная отрисовка того же кадра). */
export function stepRig(r: Rig, i: RigIn): boolean {
  const jump = Math.hypot(i.x - r.lastX, i.y - r.lastY);
  if (!r.init || i.t < r.lastT - 0.25 || jump > 260) {
    r.init = true;
    r.lastT = i.t - 0.016;
    r.lastX = i.x;
    r.lastY = i.y;
    r.yawP = i.aim;
    r.yawH = i.aim;
    r.lastAim = i.aim;
    r.vsx = 0;
    r.vsy = 0;
    r.scarfInit = false;
    r.puffCount = 0;
    r.prevPhase = r.phase;
    r.nextBlink = i.t + 1 + (r.seed % 2);
  }
  let dt = i.t - r.lastT;
  if (!(dt > 0.0005)) return false;
  if (dt > 0.066) dt = 0.066;
  const dx = i.x - r.lastX;
  const dy = i.y - r.lastY;
  r.lastT = i.t;
  r.lastX = i.x;
  r.lastY = i.y;
  r.dt = dt;

  // скорость и ускорение для наклонов
  const dirx = i.moving ? Math.cos(i.walkAng) : 0;
  const diry = i.moving ? Math.sin(i.walkAng) : 0;
  const tvx = dirx * i.speed;
  const tvy = diry * i.speed;
  const rv = 15;
  r.ax = follow(r.ax, (tvx - r.vsx) * rv, 9, dt);
  r.ay = follow(r.ay, (tvy - r.vsy) * rv, 9, dt);
  r.vsx = follow(r.vsx, tvx, rv, dt);
  r.vsy = follow(r.vsy, tvy, rv, dt);
  r.spd = follow(r.spd, i.moving ? i.speed : 0, 13, dt);
  r.mb = follow(r.mb, clamp((r.spd - 22) / 70, 0, 1), 11, dt);

  // шаг: частота растёт со скоростью
  r.prevPhase = r.phase;
  if (r.spd > 12 && !i.dodging && !i.dying) {
    const k = Math.min(1, r.spd / 250);
    const cadence = 1.4 + 2.8 * Math.pow(k, 0.9);
    r.phase = (r.phase + cadence * dt * (1 + r.panic * 0.12)) % 1;
  }

  // поворот таза: ноги смотрят по ходу, но при стрейфе и отходе задом остаются к цели
  const vAng = Math.hypot(r.vsx, r.vsy) > 12 ? Math.atan2(r.vsy, r.vsx) : i.aim;
  const d = angDiff(vAng, i.aim);
  const ad = Math.abs(d);
  let off = 0;
  if (ad < 0.9) off = d;
  else if (ad < 2.2) off = Math.sign(d) * 0.9 * (1 - (ad - 0.9) / 1.3);
  const wantP = i.aim + off * clamp(r.mb * 1.6, 0, 1);
  if (r.mb > 0.2) {
    r.pivot = 0;
    r.yawP = followAng(r.yawP, wantP, 12, dt);
  } else {
    // на месте таз стоит, пока цель не уйдёт далеко, потом быстрый шаг-разворот
    const gap = Math.abs(angDiff(wantP, r.yawP));
    if (gap > 0.8) r.pivot = 1;
    else if (gap < 0.12) r.pivot = 0;
    if (r.pivot) r.yawP = followAng(r.yawP, wantP, 16, dt);
  }

  // голова чуть опережает прицел и осматривается, когда герой стоит
  const aimVel = angDiff(i.aim, r.lastAim) / dt;
  r.lastAim = i.aim;
  r.aimRate = follow(r.aimRate, aimVel, 14, dt);
  const calm = (1 - r.mb) * (1 - i.kick) * (i.threat ? 0.35 : 1) * (1 - i.injury * 0.6);
  const look = Math.sin(i.t * 0.37 + r.seed) * Math.sin(i.t * 0.93 + r.seed * 2.1) * 0.55 * calm;
  r.glance = follow(r.glance, look, 3, dt);
  const lead = clamp(r.aimRate * 0.045, -0.4, 0.4);
  r.yawH = followAng(r.yawH, i.aim + lead + r.glance, 19, dt);

  // готовность оружия: вскидывает при выстреле, медленно опускает
  const readyT = i.kick > 0.02 ? 1 : i.threat ? 0.62 : 0;
  r.ready = follow(r.ready, readyT, readyT > r.ready ? 15 : 1.2, dt);

  // дыхание учащается от ран и бега
  r.panic = follow(r.panic, clamp(i.injury * 1.2 + r.spd / 420, 0, 1), 2, dt);
  r.breath += dt * (2.2 + r.panic * 3.4);
  r.hurtS = follow(r.hurtS, i.hurt, i.hurt > r.hurtS ? 30 : 9, dt);

  // наклон корпуса: по скорости и по ускорению (на старте вперёд, при торможении назад)
  const k0 = clamp(r.spd / 250, 0, 1.2);
  let tlx = r.vsx * 0.0215 + r.ax * 0.0021;
  let tlz = r.vsy * 0.0215 + r.ay * 0.0021;
  const lm = Math.hypot(tlx, tlz);
  const cap = 4.2 + 3.6 * k0;
  if (lm > cap) {
    tlx *= cap / lm;
    tlz *= cap / lm;
  }
  r.leanX = follow(r.leanX, tlx, 14, dt);
  r.leanZ = follow(r.leanZ, tlz, 14, dt);

  // моргание
  if (r.blink > 0) r.blink = Math.max(0, r.blink - dt);
  if (i.t >= r.nextBlink) {
    r.blink = 0.13;
    r.nextBlink = i.t + 2.1 + ((Math.sin(i.t * 12.9898 + r.seed) * 43758.5453) % 1 + 1) % 1 * 3.4;
  }

  // рюкзак подпрыгивает с запозданием
  const bobT = r.bobS;
  r.packV += ((bobT - r.packY) * 460 - r.packV * 15) * dt;
  r.packY += r.packV * dt;
  r.packY = clamp(r.packY, -3.2, 3.2);
  r.packX = follow(r.packX, -r.vsx * 0.013 + r.ax * 0.0011, 10, dt);

  // шарф: узлы остаются на месте в мире, а ворот уходит вперёд — так хвост тянется сзади
  stepScarf(r, i, dx, dy, dt);

  // пыль
  const n = PUFF_N;
  for (let p = 0; p < n; p++) {
    const o = p * 6;
    if (r.puffs[o + 3]! <= 0) continue;
    r.puffs[o + 2]! += dt;
    if (r.puffs[o + 2]! >= r.puffs[o + 3]!) r.puffs[o + 3] = 0;
  }
  if (r.spd > 150 && !i.dodging && !i.dying) {
    const f = r.phase;
    const p0 = r.prevPhase;
    const a = Math.cos(r.yawP);
    const b = Math.sin(r.yawP);
    const vl = Math.hypot(r.vsx, r.vsy) || 1;
    const fx = r.vsx / vl;
    const fy = r.vsy / vl;
    const strong = clamp((r.spd - 150) / 100, 0.2, 1);
    if (p0 > f) spawnPuff(r, i.x + fx * 7 + b * 3.3, i.y + fy * 7 - a * 3.3, strong);
    else if (p0 < 0.5 && f >= 0.5) spawnPuff(r, i.x + fx * 7 - b * 3.3, i.y + fy * 7 + a * 3.3, strong);
  }
  // занос: резкое торможение или разворот на бегу поднимает пыль из-под подошв
  const acc = Math.hypot(r.ax, r.ay);
  r.skidT -= dt;
  if (r.spd > 70 && acc > 2600 && r.skidT <= 0 && !i.dodging && !i.dying) {
    r.skidT = 0.06;
    const vl = Math.hypot(r.vsx, r.vsy) || 1;
    spawnPuff(r, i.x - (r.vsx / vl) * 4, i.y - (r.vsy / vl) * 4 + 2, clamp(acc / 6000, 0.4, 1));
  }
  return true;
}

export function spawnPuff(r: Rig, x: number, y: number, k: number): void {
  const o = (r.puffCursor % PUFF_N) * 6;
  r.puffCursor += 1;
  r.puffs[o] = x;
  r.puffs[o + 1] = y;
  r.puffs[o + 2] = 0;
  r.puffs[o + 3] = 0.34 + k * 0.16;
  r.puffs[o + 4] = 2.2 + k * 2.2;
  r.puffs[o + 5] = k;
}

/** Узлы шарфа считаются как верлет-цепочка в мировой плоскости героя. */
function stepScarf(r: Rig, i: RigIn, dx: number, dy: number, dt: number): void {
  const s = r.scarf;
  const n = SCARF_N;
  if (!r.scarfInit) {
    for (let k = 0; k < n; k++) {
      const o = k * 6;
      s[o] = 0;
      s[o + 1] = 0;
      s[o + 2] = 38 - k * SCARF_SEG;
      s[o + 3] = s[o];
      s[o + 4] = s[o + 1];
      s[o + 5] = s[o + 2];
    }
    r.scarfInit = true;
  }
  // герой сместился на (dx, dy): всё, что осталось в воздухе, смещается в его системе на обратную величину
  for (let k = 1; k < n; k++) {
    const o = k * 6;
    s[o]! -= dx;
    s[o + 1]! -= dy;
    s[o + 3]! -= dx;
    s[o + 4]! -= dy;
  }
  const damp = Math.pow(0.0035, dt);
  const grav = 120 * dt * dt;
  const t = i.t;
  const run = clamp(r.spd / 250, 0, 1);
  for (let k = 1; k < n; k++) {
    const o = k * 6;
    const vx = (s[o]! - s[o + 3]!) * damp;
    const vz = (s[o + 1]! - s[o + 4]!) * damp;
    const vh = (s[o + 2]! - s[o + 5]!) * damp;
    s[o + 3] = s[o];
    s[o + 4] = s[o + 1];
    s[o + 5] = s[o + 2];
    const flutter = (0.18 + run * 0.5) * k * 0.12;
    s[o]! += vx + Math.sin(t * 7.3 + k * 1.7 + r.seed) * flutter * dt * 60 * 0.06;
    s[o + 1]! += vz + Math.cos(t * 6.1 + k * 2.3 + r.seed) * flutter * dt * 60 * 0.05;
    s[o + 2]! += vh - grav * (1 - run * 0.55);
    if (s[o + 2]! < 3) s[o + 2] = 3;
  }
  s[0] = r.anX;
  s[1] = r.anZ;
  s[2] = r.anH;
  for (let pass = 0; pass < 3; pass++) {
    for (let k = 1; k < n; k++) {
      const a = (k - 1) * 6;
      const b = k * 6;
      let ex = s[b]! - s[a]!;
      let ez = s[b + 1]! - s[a + 1]!;
      let eh = s[b + 2]! - s[a + 2]!;
      const len = Math.sqrt(ex * ex + ez * ez + eh * eh) || 0.0001;
      const diff = (len - SCARF_SEG) / len;
      ex *= diff;
      ez *= diff;
      eh *= diff;
      if (k === 1) {
        s[b]! -= ex;
        s[b + 1]! -= ez;
        s[b + 2]! -= eh;
      } else {
        s[a]! += ex * 0.5;
        s[a + 1]! += ez * 0.5;
        s[a + 2]! += eh * 0.5;
        s[b]! -= ex * 0.5;
        s[b + 1]! -= ez * 0.5;
        s[b + 2]! -= eh * 0.5;
      }
    }
  }
}

export const PUFFS = PUFF_N;

// ───── Отрисовка героя ─────

// Герой. Тело — маленький скелет в «мире героя» (X вправо, Z к камере, H вверх), который
// проецируется на экран с лёгким сжатием глубины. Торс и оружие смотрят туда, куда целится
// герой, таз и ноги — туда, куда он идёт, поэтому бег боком и назад выглядит правдоподобно.
// Части рисуются от дальних к ближним, у каждой тёмный контур, свет слева сверху.

const TAU = Math.PI * 2;

export function drawPlayer(ctx: CanvasRenderingContext2D, sim: Sim, t: number) {
  if (sim.heroHidden) return;
  if (!sim.coop) {
    // Ульта: герой приседает, прыгает, летит вниз кулаком и бьёт в землю (нарисованные кадры).
    // Вверх плавно, вниз — резко (как будто герой с силой врезается в землю).
    const k = sim.slamT > 0 ? 1 - sim.slamT / SLAM_AIR : 0;
    const air = k < 0.15 ? 0 : (k - 0.15) / 0.85;
    const lift = sim.slamT > 0 ? (air < 0.55 ? Math.sin((air / 0.55) * Math.PI * 0.5) : 1 - ((air - 0.55) / 0.45) ** 2) * 90 : 0;
    const p = sim.player;
    // Встать с ухмылкой — только если герой стоит; побежал — сразу обычный бег.
    const runs = Math.hypot(p.vx, p.vy) > 60;
    const post = sim.slamPost > 0 && (sim.slamPost > 0.26 || !runs);
    // Выбился из сил (вместо смерти): шатается, роняет бластер, падает лицом вниз, звёзды, белый флажок.
    if (p.dying && sheetReady("faint")) {
      const k = clamp(1 - Math.max(0, p.deadT) / 1.2, 0, 1);
      const at = [0, 0.16, 0.32, 0.46, 0.66, 0.86];
      let f = 0;
      for (let i = 0; i < at.length; i++) if (k >= at[i]!) f = i;
      drawHeroSheet(ctx, "faint", f, p.x, p.y, Math.cos(p.facing) < -0.2, f >= 3 ? 34 : 22);
      return;
    }
    // Садится в машину (город) и выходит из неё (туннель, поле): кадры herocarin, машина справа от героя.
    const end = sim.ending;
    if (end && end.stage === "board" && end.t <= CAR_IN && sheetReady("car") && !sim.heroHidden) {
      const car = sim.city && sim.city.getaway >= 0 ? sim.city.props[sim.city.getaway] : null;
      drawHeroSheet(ctx, "car", (end.t / CAR_IN) * 6, p.x, p.y, car ? car.x < p.x : false);
      return;
    }
    const arr = sim.arrival;
    if (arr && arr.stage === "out" && arr.t < CAR_IN && sheetReady("car") && !sim.heroHidden) {
      const car = sim.tunnelCar;
      drawHeroSheet(ctx, "car", 5.999 - (arr.t / CAR_IN) * 6, p.x, p.y, car ? car.x < p.x : false);
      return;
    }
    if ((sim.slamT > 0 || post) && heroSlamReady() && p.alive && !p.dying) {
      const flip = Math.cos(p.facing) < -0.2;
      let f: number;
      let squash = 0;
      if (sim.slamT > 0) f = k < 0.15 ? 0 : air < 0.3 ? 1 : air < 0.6 ? 2 : 3;
      else {
        // После удара: кулак в земле, потом встаёт с ухмылкой.
        f = sim.slamPost > 0.26 ? 4 : 5;
        if (f === 4) squash = Math.max(0, (sim.slamPost - 0.42) / 0.12) * 0.12;
      }
      if (f === 0) squash = -0.08 * Math.sin((k / 0.15) * Math.PI);
      ctx.save();
      const sh = 1 - lift / 140;
      ctx.fillStyle = `rgba(0,0,0,${0.3 * sh})`;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y - 2, 20 * sh, 8 * sh, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawHeroSlam(ctx, f, p.x, p.y, lift, flip, squash);
      return;
    }
    // Слетела каска: стоит без неё, звёзды, каска падает обратно.
    if (sim.knockT > 0 && sim.slamT <= 0 && knockReady() && p.alive && !p.dying) {
      drawKnock(ctx, sim, t);
      return;
    }
    // Босс повержен: если герой стоит — радуется и танцует; побежал — сразу обычный бег.
    if (sim.winT > 0 && sim.slamT <= 0 && !runs && heroWinReady() && p.alive && !p.dying) {
      const i = Math.min(WIN_SEQ.length - 1, Math.floor(((WIN_TIME - sim.winT) / WIN_TIME) * WIN_SEQ.length));
      ctx.save();
      ctx.fillStyle = "rgba(0,0,0,0.3)";
      ctx.beginPath();
      ctx.ellipse(p.x, p.y - 2, 20, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawHeroWin(ctx, WIN_SEQ[i]!, p.x, p.y, 0, Math.cos(p.facing) < -0.2);
      return;
    }
    // Долго стоит, а зомби рядом нет — скучает: косится по сторонам, зевает, чешет каску.
    if (sim.idleT > IDLE_AFTER && sim.healT <= 0 && !runs && heroIdleReady() && p.alive && !p.dying) {
      ctx.save();
      ctx.fillStyle = "rgba(0,0,0,0.3)";
      ctx.beginPath();
      ctx.ellipse(p.x, p.y - 2, 20, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawHeroIdle(ctx, idleFrame(sim.idleT - IDLE_AFTER), p.x, p.y, 0, false);
      return;
    }
    // Аптечка: если герой стоит — клеит пластырь и показывает палец; побежал — сразу обычный бег.
    if (sim.healT > 0 && sim.slamT <= 0 && !runs && heroHealReady() && p.alive && !p.dying) {
      const f = Math.min(5, Math.floor(((HEAL_TIME - sim.healT) / HEAL_TIME) * 6));
      ctx.save();
      ctx.fillStyle = "rgba(0,0,0,0.3)";
      ctx.beginPath();
      ctx.ellipse(p.x, p.y - 2, 20, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawHeroHeal(ctx, f, p.x, p.y, 0, Math.cos(p.facing) < -0.2);
      return;
    }
    // Получил удар: отшатнулся, схватился за бок, встряхнулся (стоя; на бегу — обычный бег с миганием).
    if (sim.hurtAnim > 0 && sim.slamT <= 0 && sim.knockT <= 0 && !runs && sheetReady("hurt") && p.alive && !p.dying && sim.heroSlip <= 0) {
      drawHeroSheet(ctx, "hurt", ((HURT_ANIM - sim.hurtAnim) / HURT_ANIM) * 4, p.x, p.y, Math.cos(p.facing) < -0.2);
      return;
    }
    // Меняет батарейку в бластере (стоя; побежал — обычный бег).
    if (sim.swapT > 0 && sim.slamT <= 0 && sim.healT <= 0 && !runs && heroReloadReady() && p.alive && !p.dying && sim.heroSlip <= 0) {
      const f = Math.min(5, Math.floor(((SWAP_TIME - sim.swapT) / SWAP_TIME) * 6));
      ctx.save();
      ctx.fillStyle = "rgba(0,0,0,0.3)";
      ctx.beginPath();
      ctx.ellipse(p.x, p.y - 2, 20, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawHeroReload(ctx, f, p.x, p.y, Math.cos(p.facing) < -0.2);
      return;
    }
    // Поскользнулся на банане: ноги уезжают вперёд, взлетает, шлёпается на спину (сплющивание, отскок),
    // лежит со звёздочками и дёргает ногой, потом рывком встаёт с перехлёстом.
    if (sim.heroSlip > 0 && lift <= 0 && p.alive && !p.dying && heroSlipReady()) {
      // Нарисованные кадры (лист heroslip); в момент шлепка — короткое сплющивание.
      const e = SLIP_TIME - sim.heroSlip;
      const f = slipFrame(e);
      const sq = f === 2 ? Math.max(0, 1 - (e - SLIP_AT[2]) / 0.12) * 0.12 : 0;
      ctx.save();
      ctx.fillStyle = "rgba(0,0,0,0.3)";
      ctx.beginPath();
      ctx.ellipse(p.x, p.y - 2, f >= 2 && f <= 3 ? 34 : 22, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawHeroSlip(ctx, f, p.x, p.y, sim.heroSlipDir < 0, sq);
      return;
    }
    if (sim.heroSlip > 0 && lift <= 0 && p.alive && !p.dying) {
      const e = SLIP_TIME - sim.heroSlip;
      const dir = sim.heroSlipDir;
      let rot = 0;
      let up = 0;
      let sx = 1;
      let sy = 1;
      let slide = 0;
      const lie = Math.PI * 0.5;
      if (e < 0.26) {
        // Ноги выбило: подлетает и заваливается назад.
        const k = e / 0.26;
        rot = lie * 1.08 * k * k;
        up = Math.sin(Math.PI * k) * 26;
        slide = k * 10;
        sx = 1 - 0.06 * Math.sin(Math.PI * k);
        sy = 1 + 0.08 * Math.sin(Math.PI * k);
      } else if (e < 0.5) {
        // Шлепок и отскок.
        const k = (e - 0.26) / 0.24;
        rot = lie * (1.08 - 0.08 * k);
        up = Math.abs(Math.sin(Math.PI * k * 1.6)) * 8 * (1 - k);
        const sq = Math.max(0, 1 - k * 2.4);
        sx = 1 + 0.18 * sq;
        sy = 1 - 0.2 * sq;
        slide = 10;
      } else if (e < SLIP_TIME - 0.42) {
        // Лежит: дышит, дёргает ногой.
        rot = lie + Math.sin(t * 9) * 0.03 + (Math.sin(t * 23) > 0.7 ? 0.05 : 0);
        sy = 1 + Math.sin(t * 4) * 0.025;
        slide = 10;
      } else {
        // Встаёт: рывком вверх, с перехлёстом вперёд.
        const k = (e - (SLIP_TIME - 0.42)) / 0.42;
        const c = 2.2;
        const back = 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2);
        rot = lie * (1 - back);
        up = Math.sin(Math.PI * k) * 14;
        slide = 10 * (1 - k);
        sx = 1 - 0.05 * Math.sin(Math.PI * k);
        sy = 1 + 0.07 * Math.sin(Math.PI * k);
      }
      // Тень: на земле шире, в полёте меньше.
      ctx.save();
      const lying = Math.min(1, Math.abs(rot) / lie);
      ctx.fillStyle = `rgba(0,0,0,${0.3 - up * 0.004})`;
      ctx.beginPath();
      ctx.ellipse(p.x + dir * slide - dir * 22 * lying, p.y - 2, 18 + 16 * lying - up * 0.2, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.translate(p.x + dir * slide, p.y - up + lying * 10);
      ctx.rotate(-dir * rot);
      ctx.scale(sx, sy);
      ctx.translate(-p.x, -p.y);
      paintRobot(ctx, sim, sim.player, t, "#2c3440", "#7dffe8", -1);
      ctx.restore();
      if (e > 0.3 && e < SLIP_TIME - 0.3) {
        ctx.save();
        ctx.font = "bold 14px sans-serif";
        ctx.textAlign = "center";
        const hx = p.x + dir * slide - dir * 44;
        for (let i = 0; i < 3; i++) {
          const a = t * 5 + (i / 3) * Math.PI * 2;
          const qx = hx + Math.cos(a) * 16;
          const qy = p.y - 14 + Math.sin(a) * 6;
          ctx.lineWidth = 3;
          ctx.strokeStyle = "#1d130d";
          ctx.fillStyle = "#ffe14a";
          ctx.strokeText("★", qx, qy);
          ctx.fillText("★", qx, qy);
        }
        ctx.restore();
      }
      return;
    }
    // Чих: «а-а…» — откидывается назад, дрожит и вытягивается; «АПЧХИ» — резкий кивок вперёд и сплющивание.
    const sneezing = sim.sneezeT > 0 || sim.sneezePost > 0;
    if (sneezing && lift <= 0 && sneezeReady() && p.alive && !p.dying) {
      drawSneeze(ctx, sim);
      return;
    }
    if (sneezing && lift <= 0) {
      const dir = Math.cos(p.facing) < 0 ? -1 : 1;
      ctx.save();
      ctx.translate(p.x, p.y);
      if (sim.sneezeT > 0) {
        const k = 1 - sim.sneezeT / 0.75;
        ctx.rotate(-dir * 0.16 * k + Math.sin(t * 60) * 0.02 * k);
        ctx.scale(1 - 0.04 * k, 1 + 0.09 * k);
      } else {
        const k = Math.max(0, (sim.sneezePost - 0.5) / 0.3);
        ctx.rotate(dir * 0.28 * k);
        ctx.scale(1 + 0.12 * k, 1 - 0.14 * k);
      }
      ctx.translate(-p.x, -p.y);
      paintRobot(ctx, sim, sim.player, t, "#2c3440", "#7dffe8", -1);
      ctx.restore();
      return;
    }
    if (lift > 0) {
      ctx.save();
      const sh = 1 - lift / 140;
      ctx.fillStyle = `rgba(0,0,0,${0.3 * sh})`;
      ctx.beginPath();
      ctx.ellipse(sim.player.x, sim.player.y - 6, 18 * sh, 7 * sh, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.translate(0, -lift);
    }
    paintRobot(ctx, sim, sim.player, t, "#2c3440", "#7dffe8", -1);
    if (lift > 0) ctx.restore();
    return;
  }
  const crew = [
    { slot: 0, body: sim.player },
    ...sim.allies.filter((a) => a.connected).map((a) => ({ slot: a.slot, body: a })),
  ];
  crew.sort((a, b) => Number(a.slot === sim.viewSlot) - Number(b.slot === sim.viewSlot));
  for (const item of crew) {
    if (!item.body.alive && !item.body.dying && !item.body.away) continue;
    const color = PILOT_COLORS[sim.tints[item.slot] ?? item.slot] ?? PILOT_COLORS[0];
    ctx.save();
    ctx.globalAlpha = item.body.away && !item.body.alive ? 0.35 : 1;
    paintRobot(ctx, sim, item.body, t, color, color, item.slot);
    ctx.restore();
  }
}

type HeroBody = {
  x: number;
  y: number;
  animT: number;
  shootT: number;
  dodgeT: number;
  dying: boolean;
  deadT: number;
  iframes: number;
};

// ───────────────────────────── палитра ─────────────────────────────

const BASE = {
  ol: "#1d130d",
  skin: "#f1c096",
  skinD: "#cd9366",
  skinL: "#fbd9b8",
  hair: "#4a3020",
  hairL: "#6e4a30",
  cap: "#2f3b5e",
  capD: "#1b2440",
  capL: "#506290",
  badge: "#e8c04e",
  jacket: "#e28b31",
  jacketD: "#a65a1a",
  jacketL: "#f8bd64",
  jacketK: "#6c3a12",
  pants: "#47587a",
  pantsD: "#2c374f",
  pantsL: "#6a7ea6",
  belt: "#2b1d14",
  buckle: "#e0b84a",
  pouch: "#7a6540",
  boot: "#2e241e",
  bootD: "#18120f",
  bootL: "#51423a",
  sole: "#0f0b09",
  glove: "#41332b",
  gloveL: "#614c40",
  pack: "#6b8650",
  packD: "#445b32",
  packL: "#8eaa66",
  strap: "#2e2a22",
  roll: "#c0a068",
  rollD: "#8c7144",
  scarf: "#d93c32",
  scarfD: "#8f1f1a",
  scarfL: "#f2735c",
  steel: "#4a525e",
  steelD: "#2b3038",
  steelL: "#7b8592",
  wood: "#7c4f2c",
  woodD: "#4d2f1a",
  woodL: "#a97b4d",
  blood: "#a9141c",
  bloodD: "#6e0c12",
  gauze: "#eee7d4",
  gauzeD: "#b9ae92",
  eye: "#fffdf6",
  pupil: "#1b130e",
  mouth: "#6a3a2a",
  blush: "#e8957a",
};
type Pal = typeof BASE;

const palCache: Pal[] = [BASE];

function flashColor(hex: string, k: number): string {
  const n = parseInt(hex.slice(1), 16);
  const m = 0.55 * k;
  const r = Math.round(((n >> 16) & 255) + (255 - ((n >> 16) & 255)) * m);
  const g = Math.round(((n >> 8) & 255) + (240 - ((n >> 8) & 255)) * m);
  const b = Math.round((n & 255) + (225 - (n & 255)) * m);
  return `rgb(${r},${g},${b})`;
}

/** Палитра со вспышкой от укуса (6 ступеней, без ctx.filter — он тяжёлый на телефоне). */
let TINT: string | null = null;
const tintCache = new Map<string, Pal>();

function shade(hex: string, k: number): string {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.round(clamp(k < 0 ? v * (1 + k) : v + (255 - v) * k, 0, 255));
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

function palette(hurt: number): Pal {
  const level = Math.round(clamp(hurt, 0, 1) * 5);
  if (TINT) {
    // Напарники в коопе: шарф и значок цвета своего игрока.
    const key = TINT + level;
    const hit = tintCache.get(key);
    if (hit) return hit;
    const base = palette0(level);
    const out = { ...base } as Pal;
    out.scarf = level ? flashColor(TINT, level / 5) : TINT;
    out.scarfD = shade(TINT, -0.45);
    out.scarfL = shade(TINT, 0.35);
    out.badge = out.scarf;
    tintCache.set(key, out);
    return out;
  }
  return palette0(level);
}

function palette0(level: number): Pal {
  const hit = palCache[level];
  if (hit) return hit;
  const out: Record<string, string> = {};
  const src = BASE as Record<string, string>;
  for (const key in src) out[key] = key === "ol" ? src[key]! : flashColor(src[key]!, level / 5);
  const p = out as Pal;
  palCache[level] = p;
  return p;
}

// ───────────────────────────── поза ─────────────────────────────

const HIP_H = 20.2;
const THIGH = 10.3;
const SHIN = 10;
const ANKLE_H = 2.5;
const SHO_S = 8;
const UPPER_ARM = 8.2;
const FOREARM = 7.9;
const HEAD_R = 6.7;
const OLW = 0.9;

type GunSpec = { muz: number; ra: number; rh: number; la: number; lh: number };
const GUNS: Record<string, GunSpec> = {
  "": { muz: 25, ra: 2.4, rh: -4.4, la: 13.5, lh: -1.6 },
  mg: { muz: 29, ra: 2.6, rh: -5.2, la: 15.5, lh: -2.4 },
  lance: { muz: 29.4, ra: 2.2, rh: -4.2, la: 13.2, lh: -1.5 },
};

type In = {
  t: number;
  aim: number;
  walkAng: number;
  kick: number;
  hurt: number;
  injury: number;
  held: "" | "mg" | "lance";
  roll: number;
  dying: boolean;
  deadK: number;
  iframes: number;
  hop: number;
};

class Pose {
  // углы и их синусы
  yawG = 0;
  yawT = 0;
  yawP = 0;
  yawH = 0;
  cG = 1;
  sG = 0;
  cT = 1;
  sT = 0;
  cP = 1;
  sP = 0;
  cH = 1;
  sH = 0;
  gunPitch = 0;
  cp = 1;
  sp = 0;
  breathe = 0;
  injury = 0;
  limp = 0;
  hurt = 0;
  kick = 0;
  dead = false;
  deadK = 0;
  tuck = 0;
  held: "" | "mg" | "lance" = "";
  gunFree = 0;
  dropX = 0;
  dropY = 0;
  dropA = 0;
  // суставы
  pc = new P3();
  waist = new P3();
  chest = new P3();
  sho = new P3();
  neck = new P3();
  head = new P3();
  shR = new P3();
  shL = new P3();
  elR = new P3();
  elL = new P3();
  hnR = new P3();
  hnL = new P3();
  gun = new P3();
  hip = [new P3(), new P3()];
  knee = [new P3(), new P3()];
  ank = [new P3(), new P3()];
  heel = [new P3(), new P3()];
  toe = [new P3(), new P3()];
  pack = new P3();
  tmp = new P3();
  tmp2 = new P3();
  pole = new P3();
  liftA = 0;
  liftB = 0;
  // ширины торса и т. п. по повороту
  hwWaist = 0;
  hwSho = 0;
}

const S = new Pose();
let PX = 0;
let PY = 0;

function pr(p: P3): void {
  PX = p.X;
  PY = p.Z * KZ - p.H;
}

function place(out: P3, base: P3, c: number, s: number, a: number, side: number, h: number): P3 {
  out.X = base.X + a * c - side * s;
  out.Z = base.Z + a * s + side * c;
  out.H = base.H + h;
  return out;
}

function hw(yawC: number, yawS: number, ws: number, ds: number): number {
  return Math.sqrt(ws * ws * yawS * yawS + ds * ds * yawC * yawC);
}

function gunPoint(out: P3, ga: number, gs: number, gh: number): P3 {
  const g = S.gun;
  out.X = g.X + ga * S.cp * S.cG - gs * S.sG - gh * S.sp * S.cG;
  out.Z = g.Z + ga * S.cp * S.sG + gs * S.cG - gh * S.sp * S.sG;
  out.H = g.H + ga * S.sp + gh * S.cp;
  return out;
}

const leanF = (h: number) => Math.pow(clamp((h - 14) / 33, 0, 1.2), 1.2);

function solve(r: Rig, d: In): void {
  const dt = r.dt;
  const mb = r.mb;
  const runc = Math.min(1, r.spd / 250);
  const phs = r.phase;
  const dead = d.dying;
  const dk = dead ? d.deadK : 0;
  const c1 = smooth(dk / 0.55);
  const inj = d.injury;
  const limp = clamp((inj - 0.45) / 0.4, 0, 1);
  const rolling = d.roll >= 0;
  const tk = rolling ? Math.pow(Math.sin(clamp(d.roll * 1.12, 0, 1) * Math.PI), 0.6) : 0;
  const kick = d.kick;

  S.yawG = d.aim;
  S.yawP = r.yawP;
  S.yawT = d.aim + angDiff(r.yawP, d.aim) * 0.2 - 0.11 * runc * Math.sin(phs * TAU) * mb;
  S.yawH = r.yawH;
  S.cG = Math.cos(S.yawG);
  S.sG = Math.sin(S.yawG);
  S.cT = Math.cos(S.yawT);
  S.sT = Math.sin(S.yawT);
  S.cP = Math.cos(S.yawP);
  S.sP = Math.sin(S.yawP);
  S.cH = Math.cos(S.yawH);
  S.sH = Math.sin(S.yawH);
  S.injury = inj;
  S.limp = limp;
  S.hurt = d.hurt;
  S.kick = kick;
  S.dead = dead;
  S.deadK = dk;
  S.tuck = tk;
  S.held = d.held;
  S.breathe = (Math.sin(r.breath) * 0.5 + 0.5) * (0.55 + r.panic * 0.9);

  // ── таз
  const duty = lerp(0.62, 0.44, runc);
  const bobA = 0.5 + 1.5 * runc;
  const bobUp = Math.cos((phs - duty * 0.5) * TAU * 2) * bobA * mb * (dead || rolling ? 0 : 1);
  r.bobS = bobUp;
  const crouch = runc * 1.6 * mb + limp * 1.3 + c1 * 9.2 + tk * 8.5;
  const pcH = HIP_H - crouch + bobUp + S.breathe * 0.12 * (1 - mb);
  const drop = HIP_H - pcH;
  const idleShift = Math.sin(d.t * 0.8 + r.seed) * 0.7 * (1 - mb);
  const sway = Math.sin(phs * TAU) * (0.6 + 0.9 * runc) * mb * (1 + limp * 0.8) * (dead || rolling ? 0 : 1) + idleShift;
  S.pc.set(-S.sP * sway, S.cP * sway, pcH);

  // ── наклон корпуса: бег, разгон, отдача, укус, усталость, падение
  let LX = r.leanX;
  let LZ = r.leanZ;
  LX += -S.cG * kick * 1.0 - S.cT * r.hurtS * 3.6 + S.cT * inj * 1.5;
  LZ += -S.sG * kick * 1.0 - S.sT * r.hurtS * 3.6 + S.sT * inj * 1.5;
  if (dead) {
    const stag = Math.sin(clamp(dk / 0.28, 0, 1) * Math.PI) * (1 - c1) * -5.5 + c1 * 6;
    LX += S.cT * stag;
    LZ += S.sT * stag;
  }
  if (tk > 0) {
    LX += S.cT * tk * 3.5;
    LZ += S.sT * tk * 3.5;
  }

  const upper = (out: P3, h: number, sideOff = 0): P3 => {
    const f = leanF(h);
    out.X = S.pc.X * 0.6 + LX * f - S.sT * sideOff;
    out.Z = S.pc.Z * 0.6 + LZ * f + S.cT * sideOff;
    out.H = h - drop;
    return out;
  };
  const br = S.breathe;
  upper(S.waist, 22.5);
  S.waist.H += br * 0.06;
  upper(S.chest, 30.6);
  S.chest.H += br * 0.22;
  upper(S.sho, 36.2);
  S.sho.H += br * 0.4 - kick * 0.3;
  upper(S.neck, 39.6);
  S.neck.H += br * 0.45;
  upper(S.head, 47.2);
  S.head.H += br * 0.55 - inj * 0.9 - c1 * 3.2 - tk * 3.4;
  if (dead) {
    S.head.X += S.cT * c1 * 2.6;
    S.head.Z += S.sT * c1 * 2.6;
  }
  if (tk > 0) {
    S.head.X += S.cT * tk * 3;
    S.head.Z += S.sT * tk * 3;
  }
  S.hwWaist = hw(S.cT, S.sT, 7.4, 5.2);
  S.hwSho = hw(S.cT, S.sT, 8.8, 5.6);

  // ── ноги
  const stepLen = 8 + 16 * Math.pow(Math.min(1, r.spd / 250), 0.8);
  const sweep = 2 * stepLen * duty;
  const liftMax = lerp(2.2, 6.2, runc);
  const sepW = 3.6 - 0.8 * runc;
  const vl = Math.hypot(r.vsx, r.vsy);
  const svx = vl > 6 ? r.vsx / vl : S.cP;
  const svz = vl > 6 ? r.vsy / vl : S.sP;
  for (let k = 0; k < 2; k++) {
    const side = k === 0 ? -1 : 1;
    const psi = (phs + k * 0.5) % 1;
    let off: number;
    let lift = 0;
    if (psi < duty) {
      off = sweep * (0.5 - psi / duty);
    } else {
      const u = (psi - duty) / (1 - duty);
      const e = u * u * (3 - 2 * u);
      off = sweep * (-0.5 + e);
      lift = Math.pow(Math.sin(Math.PI * u), 0.85) * liftMax;
    }
    const hurtLeg = k === 0 ? 1 - limp * 0.35 : 1;
    off *= hurtLeg;
    if (k === 0) lift *= 1 - limp * 0.7;
    // положение ног на ходу и в покое
    const gx = S.pc.X + svx * off - S.sP * side * sepW;
    const gz = S.pc.Z + svz * off + S.cP * side * sepW;
    const ia = k === 0 ? 1.8 : -1.1;
    const iw = 4.1;
    const ix = S.pc.X + S.cP * ia - S.sP * side * iw;
    const iz = S.pc.Z + S.sP * ia + S.cP * side * iw;
    let fx = lerp(ix, gx, mb);
    let fz = lerp(iz, gz, mb);
    let fh = ANKLE_H + lift * mb;
    if (dead) {
      fx = lerp(fx, S.pc.X + S.cP * 1.2 - S.sP * side * 5.2, c1 * 0.7);
      fz = lerp(fz, S.pc.Z + S.sP * 1.2 + S.cP * side * 5.2, c1 * 0.7);
    }
    if (tk > 0) {
      fx = lerp(fx, S.pc.X + S.cT * 4.5 - S.sT * side * 3.2, tk);
      fz = lerp(fz, S.pc.Z + S.sT * 4.5 + S.cT * side * 3.2, tk);
      fh = lerp(fh, 12.5, tk);
    }
    S.ank[k]!.set(fx, fz, fh);
    place(S.hip[k]!, S.pc, S.cP, S.sP, 0, side * 3.5, 0);
    S.pole.set(S.cP + side * -S.sP * 0.18, S.sP + side * S.cP * 0.18, 0.28);
    ik(S.knee[k]!, S.hip[k]!, S.ank[k]!, THIGH, SHIN, S.pole);
    const toeUp = tk > 0 ? 0 : clamp(1 - Math.abs(off) / (sweep * 0.5 + 0.01), 0, 1) * 0;
    place(S.heel[k]!, S.ank[k]!, S.cP, S.sP, -1.8, 0, -0.5 + lift * mb * 0.35 - fh * 0 + toeUp);
    place(S.toe[k]!, S.ank[k]!, S.cP, S.sP, 5.3, 0, -1.2 - lift * mb * 0.25);
    S.heel[k]!.H = Math.max(S.heel[k]!.H, 1.4 + (fh - ANKLE_H) * 0.5);
    S.toe[k]!.H = Math.max(0.9, S.toe[k]!.H);
  }

  // ── оружие
  const rd = smooth(r.ready);
  const gAhead = lerp(4.2, 5.4, rd) - kick * 2.6;
  const gSide = lerp(4.1, 2.4, rd);
  const gH = lerp(27.4, 33, rd) + bobUp * 0.7 + br * 0.3 + kick * 0.35 - drop * 0.9;
  S.gunPitch = lerp(-0.3, 0.015, rd) + kick * 0.085 + Math.sin(phs * TAU * 2 + 0.9) * 0.035 * runc * mb;
  S.gunFree = 0;
  if (dead) {
    const fall = smooth((dk - 0.1) / 0.3);
    S.gunFree = fall;
    S.gunPitch = lerp(S.gunPitch, -0.15, fall);
  }
  if (tk > 0) {
    S.gunPitch = lerp(S.gunPitch, -0.5, tk);
  }
  S.cp = Math.cos(S.gunPitch);
  S.sp = Math.sin(S.gunPitch);
  const gl = leanF(gH);
  const ahead = tk > 0 ? lerp(gAhead, 1.5, tk) : gAhead;
  S.gun.X = S.pc.X * 0.6 + LX * gl + S.cG * ahead - S.sG * gSide;
  S.gun.Z = S.pc.Z * 0.6 + LZ * gl + S.sG * ahead + S.cG * gSide;
  S.gun.H = gH;
  if (S.gunFree > 0) {
    // выпавшее оружие: падает вперёд-вбок и ложится на землю
    S.gun.X += (S.cG * 9 + S.cT * 3) * S.gunFree;
    S.gun.Z += (S.sG * 9 + S.sT * 3 + 4) * S.gunFree;
    S.gun.H = lerp(gH, 3.2, S.gunFree);
  }

  // ── руки: к рукояти и цевью, при падении повисают
  const spec = GUNS[d.held] ?? GUNS[""]!;
  place(S.shR, S.sho, S.cT, S.sT, 0, SHO_S, 0);
  place(S.shL, S.sho, S.cT, S.sT, 0, -SHO_S, 0);
  S.shR.H -= 0.4;
  S.shL.H -= 0.4;
  gunPoint(S.hnR, spec.ra, 0.9, spec.rh);
  gunPoint(S.hnL, spec.la, -0.8, spec.lh);
  if (tk > 0) {
    place(S.tmp, S.chest, S.cT, S.sT, 5.6, 2.6, 0);
    S.hnR.X = lerp(S.hnR.X, S.tmp.X, tk * 0.8);
    S.hnR.Z = lerp(S.hnR.Z, S.tmp.Z, tk * 0.8);
    S.hnR.H = lerp(S.hnR.H, S.tmp.H, tk * 0.8);
    place(S.tmp, S.chest, S.cT, S.sT, 6.2, -2.8, 0);
    S.hnL.X = lerp(S.hnL.X, S.tmp.X, tk * 0.8);
    S.hnL.Z = lerp(S.hnL.Z, S.tmp.Z, tk * 0.8);
    S.hnL.H = lerp(S.hnL.H, S.tmp.H, tk * 0.8);
  }
  if (S.gunFree > 0) {
    const sw = Math.sin(d.t * 3.1 + r.seed) * 0.6;
    for (let k = 0; k < 2; k++) {
      const hand = k === 0 ? S.hnR : S.hnL;
      const sh = k === 0 ? S.shR : S.shL;
      const side = k === 0 ? 1 : -1;
      const hx = sh.X + S.cT * 1.8 * c1 - S.sT * side * 2.2 + sw;
      const hz = sh.Z + S.sT * 1.8 * c1 + S.cT * side * 2.2;
      const hh = sh.H - 14.2 + (1 - S.gunFree) * 6;
      hand.X = lerp(hand.X, hx, S.gunFree);
      hand.Z = lerp(hand.Z, hz, S.gunFree);
      hand.H = lerp(hand.H, hh, S.gunFree);
    }
  }
  S.pole.set(-S.sT * 0.8 - S.cT * 0.25, S.cT * 0.8 - S.sT * 0.25, -1);
  ik(S.elR, S.shR, S.hnR, UPPER_ARM, FOREARM, S.pole);
  S.pole.set(S.sT * 0.8 - S.cT * 0.25, -S.cT * 0.8 - S.sT * 0.25, -1);
  ik(S.elL, S.shL, S.hnL, UPPER_ARM, FOREARM, S.pole);

  // ── рюкзак: сзади по оси торса, подпрыгивает на пружине
  place(S.pack, S.chest, S.cT, S.sT, -8, 0, -0.6 + r.packY * 0.6);
  S.pack.X += r.packX;
  // ворот шарфа — якорь для хвоста
  place(S.tmp, S.neck, S.cT, S.sT, -3.4, -2.2, -0.8);
  r.anX = S.tmp.X;
  r.anZ = S.tmp.Z;
  r.anH = S.tmp.H;
  void dt;
}

// ───────────────────────────── рисовалки ─────────────────────────────

function tube(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, w: number, col: string, ol: string, olw = OLW): void {
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.strokeStyle = ol;
  ctx.lineWidth = w + olw * 2;
  ctx.stroke();
  ctx.strokeStyle = col;
  ctx.lineWidth = w;
  ctx.stroke();
}

function limb(ctx: CanvasRenderingContext2D, a: P3, b: P3, c: P3, w1: number, w2: number, col: string, hi: string, sh: string, ol: string, far: boolean): void {
  pr(a);
  const ax = PX;
  const ay = PY;
  pr(b);
  const bx = PX;
  const by = PY;
  pr(c);
  const cx = PX;
  const cy = PY;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  // контур
  ctx.strokeStyle = ol;
  ctx.lineWidth = w1 + OLW * 2;
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(bx, by);
  ctx.stroke();
  ctx.lineWidth = w2 + OLW * 2;
  ctx.beginPath();
  ctx.moveTo(bx, by);
  ctx.lineTo(cx, cy);
  ctx.stroke();
  // заливка
  ctx.strokeStyle = col;
  ctx.lineWidth = w1;
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(bx, by);
  ctx.stroke();
  ctx.lineWidth = w2;
  ctx.beginPath();
  ctx.moveTo(bx, by);
  ctx.lineTo(cx, cy);
  ctx.stroke();
  if (far) return;
  // свет слева-сверху и тень справа-снизу
  ctx.strokeStyle = hi;
  ctx.globalAlpha *= 0.55;
  ctx.lineWidth = w1 * 0.3;
  ctx.beginPath();
  ctx.moveTo(ax - w1 * 0.18, ay - w1 * 0.16);
  ctx.lineTo(bx - w1 * 0.18, by - w1 * 0.16);
  ctx.stroke();
  ctx.lineWidth = w2 * 0.3;
  ctx.beginPath();
  ctx.moveTo(bx - w2 * 0.18, by - w2 * 0.16);
  ctx.lineTo(cx - w2 * 0.18, cy - w2 * 0.16);
  ctx.stroke();
  ctx.strokeStyle = sh;
  ctx.globalAlpha *= 0.7;
  ctx.lineWidth = w1 * 0.28;
  ctx.beginPath();
  ctx.moveTo(ax + w1 * 0.22, ay + w1 * 0.2);
  ctx.lineTo(bx + w1 * 0.22, by + w1 * 0.2);
  ctx.stroke();
  ctx.lineWidth = w2 * 0.28;
  ctx.beginPath();
  ctx.moveTo(bx + w2 * 0.22, by + w2 * 0.2);
  ctx.lineTo(cx + w2 * 0.22, cy + w2 * 0.2);
  ctx.stroke();
  ctx.globalAlpha /= 0.55 * 0.7;
}

function paintLeg(ctx: CanvasRenderingContext2D, P: Pal, k: number, far: boolean): void {
  limb(ctx, S.hip[k]!, S.knee[k]!, S.ank[k]!, 5.6, 4.7, far ? P.pantsD : P.pants, P.pantsL, P.pantsD, P.ol, far);
  // колено: заплатка
  pr(S.knee[k]!);
  if (!far) {
    ctx.fillStyle = "rgba(20,28,44,0.28)";
    ctx.beginPath();
    ctx.arc(PX + 0.3, PY + 0.3, 2.1, 0, TAU);
    ctx.fill();
  }
  // ботинок
  pr(S.heel[k]!);
  const hx = PX;
  const hy = PY;
  pr(S.toe[k]!);
  const tx = PX;
  const ty = PY;
  ctx.lineCap = "round";
  ctx.strokeStyle = P.sole;
  ctx.lineWidth = 4.8 + OLW * 2;
  ctx.beginPath();
  ctx.moveTo(hx, hy + 0.9);
  ctx.lineTo(tx, ty + 0.9);
  ctx.stroke();
  tube(ctx, hx, hy, tx, ty, 4.7, far ? P.bootD : P.boot, P.ol);
  if (!far) {
    ctx.strokeStyle = P.bootL;
    ctx.globalAlpha *= 0.7;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(hx + (tx - hx) * 0.25, hy - 1.3);
    ctx.lineTo(tx - (tx - hx) * 0.12, ty - 1.3);
    ctx.stroke();
    ctx.globalAlpha /= 0.7;
  }
  // манжета штанины
  pr(S.ank[k]!);
  ctx.fillStyle = far ? P.pantsD : P.pants;
  ctx.beginPath();
  ctx.arc(PX, PY - 0.6, 2.3, 0, TAU);
  ctx.fill();
}

function roundPoly(ctx: CanvasRenderingContext2D, pts: number[], rad: number): void {
  const n = pts.length / 2;
  ctx.beginPath();
  const mx = (pts[(n - 1) * 2]! + pts[0]!) / 2;
  const my = (pts[(n - 1) * 2 + 1]! + pts[1]!) / 2;
  ctx.moveTo(mx, my);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    ctx.arcTo(pts[i * 2]!, pts[i * 2 + 1]!, pts[j * 2]!, pts[j * 2 + 1]!, rad);
  }
  ctx.closePath();
}

const POLY: number[] = new Array(16).fill(0);

function paintTorso(ctx: CanvasRenderingContext2D, P: Pal): void {
  const bot = S.waist.H - 2.3;
  const top = S.sho.H + 2;
  const botX = S.waist.X;
  const topX = S.sho.X;
  const botY = S.waist.Z * KZ - bot;
  const topY = S.sho.Z * KZ - top;
  POLY[0] = botX - S.hwWaist;
  POLY[1] = botY;
  POLY[2] = botX + S.hwWaist;
  POLY[3] = botY;
  POLY[4] = topX + S.hwSho;
  POLY[5] = topY;
  POLY[6] = topX - S.hwSho;
  POLY[7] = topY;
  const pts = POLY.slice(0, 8);
  // контур
  ctx.lineJoin = "round";
  roundPoly(ctx, pts, 3.6);
  ctx.fillStyle = P.ol;
  ctx.fill();
  ctx.strokeStyle = P.ol;
  ctx.lineWidth = OLW * 2;
  ctx.stroke();
  roundPoly(ctx, pts, 3.6);
  ctx.fillStyle = P.jacket;
  ctx.fill();
  // свет с левого верхнего края, тень справа внизу
  ctx.save();
  roundPoly(ctx, pts, 3.6);
  ctx.clip();
  ctx.fillStyle = P.jacketL;
  ctx.globalAlpha *= 0.55;
  ctx.fillRect(Math.min(POLY[0]!, POLY[6]!) - 1, topY, Math.max(2.2, S.hwSho * 0.34), botY - topY);
  ctx.globalAlpha /= 0.55;
  ctx.fillStyle = P.jacketD;
  ctx.globalAlpha *= 0.85;
  ctx.fillRect(Math.max(POLY[2]!, POLY[4]!) - Math.max(2.6, S.hwSho * 0.4), topY, 6, botY - topY);
  ctx.globalAlpha /= 0.85;
  // нижний подол потемнее
  ctx.fillStyle = P.jacketD;
  ctx.globalAlpha *= 0.45;
  ctx.fillRect(Math.min(POLY[0]!, POLY[6]!) - 1, botY - 3.4, S.hwSho * 2 + 4, 4);
  ctx.globalAlpha /= 0.45;
  ctx.restore();

  const front = S.sT; // насколько грудь повёрнута к камере
  const fa = clamp((front + 0.12) / 0.5, 0, 1);
  const cx = (botX + topX) / 2;
  // ремень
  const beltH = S.waist.H - 1.2;
  const beltY = S.waist.Z * KZ - beltH;
  ctx.fillStyle = P.belt;
  ctx.fillRect(botX - S.hwWaist - 0.3, beltY - 1.5, S.hwWaist * 2 + 0.6, 3);
  if (fa > 0) {
    ctx.globalAlpha *= fa;
    const bxs = botX + S.cT * 5.2;
    ctx.fillStyle = P.buckle;
    ctx.fillRect(bxs - 1.8, beltY - 1.7, 3.6, 3.4);
    ctx.fillStyle = P.belt;
    ctx.fillRect(bxs - 0.8, beltY - 0.8, 1.6, 1.6);
    // подсумки
    for (const sd of [-1, 1]) {
      const px = botX + S.cT * 4.6 - S.sT * sd * 5.4;
      ctx.fillStyle = P.pouch;
      ctx.beginPath();
      ctx.roundRect(px - 1.9, beltY - 0.4, 3.8, 4.2, 1);
      ctx.fill();
    }
    // молния и воротник-ткань
    const zx = cx + S.cT * 5.2;
    ctx.strokeStyle = P.jacketK;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(zx, topY + 2.4);
    ctx.lineTo(zx + (botX - topX) * 0.3, beltY - 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,230,180,0.5)";
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(zx + 0.9, topY + 2.8);
    ctx.lineTo(zx + 0.9 + (botX - topX) * 0.3, beltY - 2.2);
    ctx.stroke();
    // накладные карманы
    for (const sd of [-1, 1]) {
      const px = cx + S.cT * 5.2 - S.sT * sd * 5.2;
      const py = botY - 6.2;
      ctx.fillStyle = P.jacketD;
      ctx.beginPath();
      ctx.roundRect(px - 2.6, py - 2.2, 5.2, 5, 1.1);
      ctx.fill();
      ctx.fillStyle = P.jacketK;
      ctx.fillRect(px - 2.6, py - 2.2, 5.2, 1.2);
    }
    ctx.globalAlpha /= fa;
  }
  // кровь и разрывы от ран
  const inj = S.injury;
  if (inj > 0.18 && fa > 0.15) {
    const stain = (x: number, y: number, rx: number, ry: number, drip: number): void => {
      ctx.fillStyle = P.bloodD;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0.3, 0, TAU);
      ctx.fill();
      ctx.fillStyle = P.blood;
      ctx.beginPath();
      ctx.ellipse(x - 0.4, y - 0.4, rx * 0.58, ry * 0.52, 0.3, 0, TAU);
      ctx.fill();
      if (drip > 0) {
        ctx.strokeStyle = P.bloodD;
        ctx.lineWidth = 1.1;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x, y + ry * 0.6);
        ctx.lineTo(x + 0.3, y + ry + drip);
        ctx.stroke();
      }
    };
    ctx.globalAlpha *= fa;
    stain(cx - S.hwSho * 0.55, botY - 7, 3.2, 2.6, 2.4);
    if (inj > 0.42) stain(cx + S.hwSho * 0.55, topY + 5, 3.4, 2.8, 3.2);
    if (inj > 0.68) {
      stain(cx - S.hwSho * 0.55, topY + 3.5, 3.8, 3.2, 4);
      ctx.strokeStyle = P.jacketK;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cx + 1.5, topY + 3);
      ctx.lineTo(cx + 3.4, topY + 5.4);
      ctx.lineTo(cx + 2, topY + 7);
      ctx.lineTo(cx + 4.4, topY + 9.6);
      ctx.stroke();
    }
    ctx.globalAlpha /= fa;
  }
}

function paintPack(ctx: CanvasRenderingContext2D, P: Pal): void {
  const hwp = hw(S.cT, S.sT, 6.3, 3.6);
  pr(S.pack);
  const px = PX;
  const py = PY;
  const h = 15.4;
  const top = py - h / 2;
  // скатка сверху
  const rollY = top - 0.6;
  const rl = 6.6 * Math.max(0.25, Math.abs(S.sT)) + 2.2;
  ctx.beginPath();
  ctx.roundRect(px - hwp - 0.4, top, hwp * 2 + 0.8, h, 3.4);
  ctx.fillStyle = P.ol;
  ctx.fill();
  ctx.strokeStyle = P.ol;
  ctx.lineWidth = OLW * 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(px - hwp, top + 0.6, hwp * 2, h - 1.2, 3);
  ctx.fillStyle = P.pack;
  ctx.fill();
  ctx.fillStyle = P.packL;
  ctx.globalAlpha *= 0.5;
  ctx.fillRect(px - hwp + 0.6, top + 1.4, Math.max(1.4, hwp * 0.4), h - 3.4);
  ctx.globalAlpha /= 0.5;
  ctx.fillStyle = P.packD;
  ctx.fillRect(px - hwp + 0.6, top + h * 0.52, hwp * 2 - 1.2, 1.3);
  // клапан и застёжка
  ctx.fillStyle = P.packD;
  ctx.beginPath();
  ctx.roundRect(px - hwp + 0.8, top + 1, hwp * 2 - 1.6, h * 0.34, 2);
  ctx.fill();
  ctx.fillStyle = P.buckle;
  ctx.fillRect(px - 1, top + h * 0.34, 2, 1.6);
  // скатка
  tube(ctx, px - rl, rollY, px + rl, rollY, 3.6, P.roll, P.ol);
  ctx.strokeStyle = P.rollD;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(px - rl * 0.5, rollY - 1.4);
  ctx.lineTo(px - rl * 0.5, rollY + 1.4);
  ctx.moveTo(px + rl * 0.5, rollY - 1.4);
  ctx.lineTo(px + rl * 0.5, rollY + 1.4);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,240,200,0.5)";
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(px - rl + 0.8, rollY - 1);
  ctx.lineTo(px + rl - 0.8, rollY - 1);
  ctx.stroke();
}

function paintScarfRing(ctx: CanvasRenderingContext2D, P: Pal): void {
  pr(S.neck);
  const rx = hw(S.cT, S.sT, 6.4, 4.8);
  ctx.beginPath();
  ctx.ellipse(PX, PY + 0.2, rx + OLW, 3.2 + OLW, 0, 0, TAU);
  ctx.fillStyle = P.ol;
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(PX, PY + 0.2, rx, 3.2, 0, 0, TAU);
  ctx.fillStyle = P.scarfD;
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(PX, PY - 0.5, rx - 0.7, 2.5, 0, 0, TAU);
  ctx.fillStyle = P.scarf;
  ctx.fill();
  ctx.strokeStyle = P.scarfL;
  ctx.globalAlpha *= 0.6;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.ellipse(PX, PY - 0.9, rx - 1.6, 1.6, 0, Math.PI * 1.1, Math.PI * 1.65);
  ctx.stroke();
  ctx.globalAlpha /= 0.6;
}

function paintScarfTail(ctx: CanvasRenderingContext2D, P: Pal, r: Rig): void {
  const s = r.scarf;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (let pass = 0; pass < 3; pass++) {
    ctx.beginPath();
    for (let k = 0; k < SCARF_N; k++) {
      const o = k * 6;
      const x = s[o]!;
      const y = s[o + 1]! * KZ - s[o + 2]!;
      if (k === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    if (pass === 0) {
      ctx.strokeStyle = P.ol;
      ctx.lineWidth = 5.4 + OLW * 2;
    } else if (pass === 1) {
      ctx.strokeStyle = P.scarfD;
      ctx.lineWidth = 5.2;
    } else {
      ctx.strokeStyle = P.scarf;
      ctx.lineWidth = 3.1;
    }
    ctx.stroke();
  }
  // кончик с бахромой
  const e = (SCARF_N - 1) * 6;
  ctx.fillStyle = P.scarfD;
  ctx.beginPath();
  ctx.arc(s[e]!, s[e + 1]! * KZ - s[e + 2]!, 2.7, 0, TAU);
  ctx.fill();
}

function paintArm(ctx: CanvasRenderingContext2D, P: Pal, side: number, far: boolean, injured: boolean): void {
  const sh = side > 0 ? S.shR : S.shL;
  const el = side > 0 ? S.elR : S.elL;
  const hn = side > 0 ? S.hnR : S.hnL;
  limb(ctx, sh, el, hn, 6.1, 5.1, far ? P.jacketD : P.jacket, P.jacketL, P.jacketD, P.ol, far);
  // манжета и перчатка
  pr(el);
  const ex = PX;
  const ey = PY;
  pr(hn);
  ctx.fillStyle = P.jacketD;
  ctx.beginPath();
  ctx.arc(ex + (PX - ex) * 0.84, ey + (PY - ey) * 0.84, 2.7, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(PX, PY, 3.1, 0, TAU);
  ctx.fillStyle = P.ol;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(PX, PY, 2.35, 0, TAU);
  ctx.fillStyle = P.glove;
  ctx.fill();
  if (!far) {
    ctx.fillStyle = P.gloveL;
    ctx.globalAlpha *= 0.7;
    ctx.beginPath();
    ctx.arc(PX - 0.7, PY - 0.7, 0.9, 0, TAU);
    ctx.fill();
    ctx.globalAlpha /= 0.7;
  }
  if (injured && S.injury > 0.3 && !far) {
    // перевязка с кровью на предплечье
    const mx = ex + (PX - ex) * 0.5;
    const my = ey + (PY - ey) * 0.5;
    const a = Math.atan2(PY - ey, PX - ex);
    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(a);
    ctx.fillStyle = P.gauze;
    ctx.beginPath();
    ctx.roundRect(-2.4, -3.3, 4.8, 6.6, 1);
    ctx.fill();
    ctx.strokeStyle = P.gauzeD;
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(-0.7, -3.2);
    ctx.lineTo(-0.7, 3.2);
    ctx.moveTo(1, -3.2);
    ctx.lineTo(1, 3.2);
    ctx.stroke();
    ctx.fillStyle = P.blood;
    ctx.beginPath();
    ctx.arc(0.4, 0.4, 1.2 + Math.max(0, S.injury - 0.5) * 2.2, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
}

// ── оружие: из трубок, чтобы оно читалось под любым углом
function gtube(ctx: CanvasRenderingContext2D, a0: number, h0: number, a1: number, h1: number, w: number, col: string, ol: string, gs = 0): void {
  gunPoint(S.tmp, a0, gs, h0);
  pr(S.tmp);
  const x0 = PX;
  const y0 = PY;
  gunPoint(S.tmp, a1, gs, h1);
  pr(S.tmp);
  tube(ctx, x0, y0, PX, PY, w, col, ol, OLW * 0.85);
}

function gline(ctx: CanvasRenderingContext2D, a0: number, h0: number, a1: number, h1: number, w: number, col: string, gs = 0): void {
  gunPoint(S.tmp, a0, gs, h0);
  pr(S.tmp);
  const x0 = PX;
  const y0 = PY;
  gunPoint(S.tmp, a1, gs, h1);
  pr(S.tmp);
  ctx.strokeStyle = col;
  ctx.lineWidth = w;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(PX, PY);
  ctx.stroke();
}

function paintGun(ctx: CanvasRenderingContext2D, P: Pal): void {
  const held = S.held;
  if (held === "lance") {
    gtube(ctx, -14.4, -4.4, -2.4, -0.6, 4.6, P.wood, P.ol);
    gline(ctx, -13.5, -4.8, -3, -1.4, 1.2, P.woodL);
    gtube(ctx, -2.6, 0.2, 10, 0.2, 4.4, P.steel, P.ol);
    gline(ctx, -1.8, 1.8, 9, 1.8, 1.1, P.steelL);
    gtube(ctx, 3.2, -1.4, 4.6, -6.2, 3, P.wood, P.ol);
    gtube(ctx, 9.4, 0, 17.4, -0.1, 4, P.wood, P.ol);
    gline(ctx, 10, 1.4, 16.5, 1.3, 1, P.woodL);
    gtube(ctx, 17, 0.3, 23, 0.3, 2.1, P.steel, P.ol);
    gtube(ctx, 23, -1.7, 23, 2.1, 1.5, P.steelD, P.ol, 0);
    gtube(ctx, 23.4, 0.3, 29.4, 0.3, 1.9, P.steelL, P.ol);
    gline(ctx, 24, 0.3, 28.6, 0.3, 0.7, P.steelD);
    return;
  }
  if (held === "mg") {
    gtube(ctx, -14.2, -3, -2.6, 0, 5, P.steelD, P.ol);
    gtube(ctx, -14.6, -3.4, -13.6, -2.6, 5.4, P.steel, P.ol);
    gtube(ctx, -2.6, 0, 13.4, 0, 6.2, P.steel, P.ol);
    gline(ctx, -1.8, 2.2, 12.6, 2.2, 1.4, P.steelL);
    gtube(ctx, 3.2, -1.8, 4.6, -7.2, 3.2, P.steelD, P.ol);
    gtube(ctx, 6.8, -2.8, 8.4, -9.6, 6.4, P.steelD, P.ol);
    gline(ctx, 6.4, -4.2, 7.6, -9, 1.2, P.steel);
    gtube(ctx, 3.2, 3.8, 10.4, 3.8, 1.8, P.steelL, P.ol);
    gtube(ctx, 13, 0.2, 21.6, 0.2, 4.2, P.steelD, P.ol);
    for (const a of [15, 17.6, 20.2]) gline(ctx, a, 0.6, a, 0.6, 1.3, P.ol);
    gtube(ctx, 21, 0.2, 27, 0.2, 2.8, P.steel, P.ol);
    gtube(ctx, 26.4, 0.2, 29.2, 0.2, 3.7, P.steelD, P.ol);
    return;
  }
  gtube(ctx, -14.4, -4.2, -2.4, -0.5, 4.6, P.wood, P.ol);
  gtube(ctx, -14.8, -5, -13.8, -3.4, 4.9, P.woodD, P.ol, 0);
  gline(ctx, -13.4, -4.6, -3.2, -1.2, 1.2, P.woodL);
  gtube(ctx, -2.6, 0.2, 11.6, 0.2, 4.8, P.steel, P.ol);
  gline(ctx, -1.6, 2.3, 10.6, 2.3, 1.1, P.steelL);
  gtube(ctx, 3.2, -1.6, 4.8, -6.2, 3, P.wood, P.ol);
  gtube(ctx, 7.4, -2.2, 8, -5.4, 3.3, P.steelD, P.ol);
  gtube(ctx, 8, -5.2, 9.6, -8.7, 3.2, P.steelD, P.ol);
  gtube(ctx, 11.4, 0.1, 18.6, 0, 4.2, P.wood, P.ol);
  gline(ctx, 12, 1.4, 17.8, 1.3, 1, P.woodL);
  gtube(ctx, 18.2, 0.3, 25, 0.3, 2.2, P.steel, P.ol);
  gtube(ctx, 24, 0.3, 25.4, 0.3, 2.9, P.steelD, P.ol);
  gtube(ctx, 21.8, 1.2, 21.8, 2.7, 1, P.steelD, P.ol);
}

function paintFlash(ctx: CanvasRenderingContext2D, d: In, spec: GunSpec): void {
  if (d.kick <= 0.55) return;
  const f = Math.min(1, d.kick);
  gunPoint(S.tmp, spec.muz, 0, 0.3);
  pr(S.tmp);
  const mx = PX;
  const my = PY;
  gunPoint(S.tmp, spec.muz + 10, 0, 0.3);
  pr(S.tmp);
  const dx = PX - mx;
  const dy = PY - my;
  const len = Math.hypot(dx, dy) || 1;
  const boom = d.held === "lance" ? 1.45 : 1;
  const ux = dx / len;
  const uy = dy / len;
  const L = (5 + f * 9) * boom;
  const W = 4.4 * boom;
  ctx.fillStyle = d.held === "lance" ? "rgba(255,150,50,0.92)" : "rgba(255,190,70,0.9)";
  ctx.beginPath();
  ctx.moveTo(mx - ux * 1.5, my - uy * 1.5);
  ctx.lineTo(mx + ux * L * 0.55 - uy * W, my + uy * L * 0.55 + ux * W);
  ctx.lineTo(mx + ux * L, my + uy * L);
  ctx.lineTo(mx + ux * L * 0.55 + uy * W, my + uy * L * 0.55 - ux * W);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#fffbe0";
  ctx.beginPath();
  ctx.arc(mx + ux * 1.4, my + uy * 1.4, 2.6 + f * 1.4 * boom, 0, TAU);
  ctx.fill();
}

function paintHead(ctx: CanvasRenderingContext2D, P: Pal, r: Rig, d: In): void {
  pr(S.head);
  const hx = PX;
  const hy = PY;
  const R = HEAD_R;
  const nz = S.sH;
  const ux = S.cH;
  const uy = S.sH * KZ;
  const hurt = d.hurt > 0.3 || S.dead;
  const faceOn = nz > -0.32;

  // шея и затылок
  ctx.fillStyle = P.skinD;
  ctx.beginPath();
  ctx.ellipse(hx, hy + R * 0.82, R * 0.58, R * 0.34, 0, 0, TAU);
  ctx.fill();

  // дальнее ухо
  const ear = (sd: number, _front: boolean): void => {
    const ex = S.cH * 0 - -sd * 0;
    void ex;
    const X = -sd * R * 0.98 * S.sH * -1;
    void X;
  };
  void ear;
  const earZ = (sd: number) => sd * S.cH * R * 0.96;
  const earX = (sd: number) => -sd * S.sH * R * 0.96;
  const drawEar = (sd: number): void => {
    const x = hx + earX(sd);
    const y = hy + earZ(sd) * KZ + 0.6;
    ctx.beginPath();
    ctx.ellipse(x, y, 1.9, 2.5, 0, 0, TAU);
    ctx.fillStyle = P.ol;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x, y, 1.2, 1.9, 0, 0, TAU);
    ctx.fillStyle = P.skinD;
    ctx.fill();
  };
  for (const sd of [-1, 1]) if (earZ(sd) < 0) drawEar(sd);

  // голова: волосы как основа
  ctx.beginPath();
  ctx.arc(hx, hy, R + OLW, 0, TAU);
  ctx.fillStyle = P.ol;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(hx, hy, R, 0, TAU);
  ctx.fillStyle = P.hair;
  ctx.fill();
  ctx.fillStyle = P.hairL;
  ctx.globalAlpha *= 0.55;
  ctx.beginPath();
  ctx.arc(hx - 1.7, hy - 1.9, R * 0.6, Math.PI * 1.05, Math.PI * 1.7);
  ctx.lineTo(hx - 1.7, hy - 1.9);
  ctx.fill();
  ctx.globalAlpha /= 0.55;

  // лицо: эллипс, повёрнутый по взгляду; от затылка остаются волосы
  if (faceOn) {
    const a1 = R * Math.max(0.05, 0.52 + 0.38 * Math.max(0, nz) + 0.9 * Math.min(0, nz + 0.0));
    const off = R * (0.5 - 0.4 * Math.max(0, nz));
    const a2 = R * 0.9;
    const ang = Math.atan2(uy, ux);
    const fx = hx + ux * off;
    const fy = hy + uy * off + 0.4;
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.ellipse(0.5, 0.6, a1, a2, 0, 0, TAU);
    ctx.fillStyle = P.skinD;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, 0, a1, a2, 0, 0, TAU);
    ctx.fillStyle = P.skin;
    ctx.fill();
    ctx.restore();
    // румянец
    ctx.fillStyle = P.blush;
    ctx.globalAlpha *= 0.35 * clamp(nz + 0.2, 0, 1);
    for (const sd of [-1, 1]) {
      const cxp = hx + -sd * S.sH * 4.7 + S.cH * 2.6;
      const cyp = hy + (sd * S.cH * 4.7 + S.sH * 2.6) * KZ + 2.2;
      ctx.beginPath();
      ctx.ellipse(cxp, cyp, 1.5, 1, 0, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha /= 0.35 * clamp(nz + 0.2, 0, 1) || 1;
  }

  // ближнее ухо
  for (const sd of [-1, 1]) if (earZ(sd) >= 0 && faceOn) drawEar(sd);

  if (faceOn) {
    // глаза: настоящие точки на сфере, видны с «передней» стороны
    const blink = r.blink > 0 && !hurt ? 0.18 : 1;
    for (const sd of [-1, 1]) {
      const a = 5.5;
      const s = sd * 2.9;
      const X = a * S.cH - s * S.sH;
      const Z = a * S.sH + s * S.cH;
      if (Z < -0.6) continue;
      const ex = hx + X;
      const ey = hy + Z * KZ - 0.2;
      const wide = clamp(0.4 + Z / 6, 0.3, 1);
      if (hurt) {
        ctx.strokeStyle = P.ol;
        ctx.lineWidth = 1.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(ex - 1.5 * wide, ey - 0.9);
        ctx.lineTo(ex + 1.5 * wide, ey + 0.9);
        ctx.moveTo(ex - 1.5 * wide, ey + 0.9);
        ctx.lineTo(ex + 1.5 * wide, ey - 0.9);
        ctx.stroke();
      } else {
        ctx.fillStyle = P.eye;
        ctx.beginPath();
        ctx.ellipse(ex, ey, 1.85 * wide, 2.15 * blink, 0, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = P.ol;
        ctx.lineWidth = 0.55;
        ctx.stroke();
        if (blink > 0.5) {
          ctx.fillStyle = P.pupil;
          ctx.beginPath();
          ctx.arc(ex + S.cG * 0.65 * wide, ey + S.sG * 0.5, 1.1 * Math.max(0.6, wide), 0, TAU);
          ctx.fill();
          ctx.fillStyle = "rgba(255,255,255,0.9)";
          ctx.fillRect(ex - 0.2, ey - 1, 0.7, 0.7);
        }
      }
      // бровь: сосредоточенный взгляд при стрельбе, тревожный — при ранах
      if (!hurt) {
        const slope = d.kick * 0.9 - S.injury * 0.7;
        ctx.strokeStyle = P.hair;
        ctx.lineWidth = 1.1;
        ctx.lineCap = "round";
        ctx.beginPath();
        const inner = -sd * S.sH * 0 + (sd > 0 ? -1 : 1) * 0;
        void inner;
        ctx.moveTo(ex - 1.7 * wide, ey - 3 + slope * -sd * 0.9 * 1);
        ctx.lineTo(ex + 1.7 * wide, ey - 3 + slope * sd * 0.9 * 1);
        ctx.stroke();
      }
    }
    // нос
    const nX = 6.9 * S.cH;
    const nZ = 6.9 * S.sH;
    if (nZ > -1) {
      ctx.fillStyle = P.skinD;
      ctx.beginPath();
      ctx.ellipse(hx + nX, hy + nZ * KZ + 1.3, 1.25, 1, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = P.skinL;
      ctx.beginPath();
      ctx.arc(hx + nX - 0.3, hy + nZ * KZ + 0.8, 0.5, 0, TAU);
      ctx.fill();
    }
    // рот
    const mX = 6.2 * S.cH;
    const mZ = 6.2 * S.sH;
    if (mZ > -0.5) {
      const open = hurt || S.dead ? 1 : d.kick > 0.3 ? 0.7 : 0;
      ctx.fillStyle = P.mouth;
      ctx.beginPath();
      ctx.ellipse(hx + mX, hy + mZ * KZ + 3.8, 1.5 * clamp(0.5 + nz, 0.35, 1), 0.5 + open * 0.9, 0, 0, TAU);
      ctx.fill();
    }
    // царапины от когтей
    if (S.injury > 0.38 && nz > 0) {
      ctx.strokeStyle = P.blood;
      ctx.lineWidth = 0.9;
      ctx.lineCap = "round";
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        ctx.moveTo(hx + 2.6 + i * 0.9, hy + 0.6 + i * 0.3);
        ctx.lineTo(hx + 4.2 + i * 0.9, hy + 3.4 + i * 0.3);
      }
      ctx.stroke();
    }
  }

  // козырёк: если смотрит от камеры — сначала (его закроет тулья), иначе после
  const visor = (): void => {
    const pts: number[] = [];
    const corner = (a: number, s: number, h: number): void => {
      const X = a * S.cH - s * S.sH;
      const Z = a * S.sH + s * S.cH;
      pts.push(hx + X, hy + Z * KZ - h);
    };
    corner(3.4, -5.4, 1.6);
    corner(3.4, 5.4, 1.6);
    corner(9.8, 3.6, 0.2);
    corner(9.8, -3.6, 0.2);
    roundPoly(ctx, pts, 1.8);
    ctx.fillStyle = P.ol;
    ctx.fill();
    ctx.strokeStyle = P.ol;
    ctx.lineWidth = OLW * 1.6;
    ctx.lineJoin = "round";
    ctx.stroke();
    roundPoly(ctx, pts, 1.8);
    ctx.fillStyle = P.capD;
    ctx.fill();
    ctx.fillStyle = P.capL;
    ctx.globalAlpha *= 0.4;
    ctx.beginPath();
    ctx.ellipse((pts[0]! + pts[2]! + pts[4]! + pts[6]!) / 4 - 0.6, (pts[1]! + pts[3]! + pts[5]! + pts[7]!) / 4 - 0.8, 2.6, 1, 0, 0, TAU);
    ctx.fill();
    ctx.globalAlpha /= 0.4;
  };
  if (nz < -0.1) visor();

  // тулья
  const capY = hy - 0.9;
  // Нижний край тульи — ближняя дуга обода: всегда выпукла вниз, чуть сильнее, когда смотрит на камеру.
  const bulge = 1.5 + Math.max(0, uy) * 1.3;
  ctx.beginPath();
  ctx.arc(hx, capY, R + 0.7 + OLW, Math.PI, TAU);
  ctx.quadraticCurveTo(hx, capY + bulge * 2 + 0.6, hx - R - 0.7 - OLW, capY);
  ctx.closePath();
  ctx.fillStyle = P.ol;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(hx, capY, R + 0.7, Math.PI, TAU);
  ctx.quadraticCurveTo(hx, capY + bulge * 2, hx - R - 0.7, capY);
  ctx.closePath();
  ctx.fillStyle = P.cap;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = P.capL;
  ctx.globalAlpha *= 0.55;
  ctx.beginPath();
  ctx.ellipse(hx - 2.3, capY - 3.4, 4, 2.2, -0.4, 0, TAU);
  ctx.fill();
  ctx.globalAlpha /= 0.55;
  ctx.fillStyle = P.capD;
  ctx.fillRect(hx - R - 1, capY - 0.6 + Math.min(0, bulge), R * 2 + 2, 1.7);
  ctx.restore();
  // кнопка на макушке и значок
  ctx.fillStyle = P.capD;
  ctx.beginPath();
  ctx.arc(hx, capY - R - 0.4, 1, 0, TAU);
  ctx.fill();
  if (nz > -0.1) {
    const bX = 5.9 * S.cH;
    const bZ = 5.9 * S.sH;
    ctx.fillStyle = P.badge;
    ctx.beginPath();
    ctx.arc(hx + bX, capY + bZ * KZ - 2.7, 1.25, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = P.ol;
    ctx.lineWidth = 0.4;
    ctx.stroke();
  }
  if (nz >= -0.1) visor();

  // повязка на лбу
  if (S.injury > 0.66) {
    ctx.fillStyle = P.gauze;
    ctx.beginPath();
    ctx.roundRect(hx - R - 0.4, hy - 1.7, R * 2 + 0.8, 3, 1.2);
    ctx.fill();
    ctx.strokeStyle = P.gauzeD;
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(hx - 2.2, hy - 1.7);
    ctx.lineTo(hx - 2.2, hy + 1.2);
    ctx.moveTo(hx + 2.8, hy - 1.7);
    ctx.lineTo(hx + 2.8, hy + 1.2);
    ctx.stroke();
    ctx.fillStyle = P.blood;
    ctx.beginPath();
    ctx.arc(hx - 3.6, hy - 0.2, 1.3 + (S.injury - 0.66) * 3, 0, TAU);
    ctx.fill();
  }
}

// ───────────────────────────── сборка кадра ─────────────────────────────

const ORDER_ID: number[] = [];
const ORDER_Z: number[] = [];

function addPart(id: number, z: number): void {
  ORDER_ID.push(id);
  ORDER_Z.push(z);
}

const PART = { LEG0: 0, LEG1: 1, PACK: 2, TORSO: 3, TAIL: 4, ARM_R: 5, ARM_L: 6, GUN: 7, HEAD: 8 } as const;

function drawPuffs(ctx: CanvasRenderingContext2D, r: Rig): void {
  for (let i = 0; i < PUFFS; i++) {
    const o = i * 6;
    const life = r.puffs[o + 3]!;
    if (life <= 0) continue;
    const k = r.puffs[o + 2]! / life;
    const size = r.puffs[o + 4]! * (0.7 + k * 1.5);
    ctx.fillStyle = `rgba(222,208,168,${(1 - k) * 0.38 * (0.5 + r.puffs[o + 5]! * 0.5)})`;
    ctx.beginPath();
    ctx.arc(r.puffs[o]!, r.puffs[o + 1]! - k * 5, size, 0, TAU);
    ctx.fill();
  }
}

export function drawHero(
  ctx: CanvasRenderingContext2D,
  p: HeroBody,
  t: number,
  ang: number,
  walkAng: number,
  moving: boolean,
  speed: number,
  kick: number,
  hurt: number,
  hop: number,
  muzzleOut?: { x: number; y: number },
  injury = 0,
  held: "" | "mg" | "lance" = "",
  threat = false,
) {
  const r = rigFor(p);
  const dead = p.dying;
  const roll = !dead && p.dodgeT > 0 ? 1 - p.dodgeT / 0.3 : -1;
  const spec = GUNS[held] ?? GUNS[""]!;
  stepRig(r, { t, x: p.x, y: p.y, aim: ang, walkAng, speed, moving, kick, hurt, injury, threat, dodging: roll >= 0, dying: dead });
  if (!dead) r.wasDying = false;
  else if (!r.wasDying) {
    r.wasDying = true;
    r.deadSide = Math.cos(ang) >= 0 ? 1 : -1;
  }
  const deadK = dead ? clamp(1 - Math.max(0, p.deadT) / 1.2, 0, 1) : 0;
  const d: In = { t, aim: ang, walkAng, kick, hurt, injury, held, roll, dying: dead, deadK, iframes: p.iframes, hop };
  solve(r, d);

  // дуло — по нему вылетают пули (позиция относительно ног героя)
  if (muzzleOut) {
    gunPoint(S.tmp2, spec.muz, 0, 0.3);
    pr(S.tmp2);
    muzzleOut.x = PX;
    muzzleOut.y = PY - hop * 0.35;
  }

  drawPuffs(ctx, r);

  const P = palette(hurt);
  ctx.save();
  if (!dead && roll < 0 && p.iframes > 0 && p.iframes < 5 && Math.sin(t * 38) > 0) ctx.globalAlpha *= 0.55;
  ctx.translate(p.x, p.y - hop * 0.35);
  const topple = dead ? smooth((deadK - 0.4) / 0.6) : 0;
  if (dead) {
    ctx.rotate(topple * 1.45 * r.deadSide);
  } else if (roll >= 0) {
    const e = roll < 0.5 ? 2 * roll * roll : 1 - 2 * (1 - roll) * (1 - roll);
    const ux = Math.cos(r.vsx === 0 && r.vsy === 0 ? walkAng : Math.atan2(r.vsy, r.vsx));
    const spin = Math.abs(ux) > 0.35 ? Math.sign(ux) : 0;
    ctx.translate(0, -22 - Math.sin(roll * Math.PI) * 5);
    ctx.rotate(spin * e * TAU);
    ctx.translate(0, 22);
    const land = roll > 0.82 ? (roll - 0.82) / 0.18 : 0;
    ctx.scale(1.08 + land * 0.1, 0.9 - land * 0.1 - (spin === 0 ? Math.sin(roll * Math.PI) * 0.25 : 0));
  }

  // порядок частей по глубине
  ORDER_ID.length = 0;
  ORDER_Z.length = 0;
  addPart(PART.LEG0, S.ank[0]!.Z - 100);
  addPart(PART.LEG1, S.ank[1]!.Z - 100);
  addPart(PART.PACK, S.pack.Z - 0.2);
  addPart(PART.TORSO, 0);
  const sc = r.scarf;
  let tz = 0;
  for (let k = 1; k < SCARF_N; k++) tz += sc[k * 6 + 1]!;
  addPart(PART.TAIL, tz / (SCARF_N - 1) - 0.4);
  addPart(PART.ARM_R, (S.shR.Z + S.hnR.Z * 2) / 3 - 0.2);
  addPart(PART.ARM_L, (S.shL.Z + S.hnL.Z * 2) / 3 - 0.2);
  addPart(PART.GUN, S.gun.Z + (S.gunFree > 0.5 ? -50 : 0));
  addPart(PART.HEAD, 2.5);
  for (let i = 1; i < ORDER_ID.length; i++) {
    const id = ORDER_ID[i]!;
    const z = ORDER_Z[i]!;
    let j = i - 1;
    while (j >= 0 && ORDER_Z[j]! > z) {
      ORDER_ID[j + 1] = ORDER_ID[j]!;
      ORDER_Z[j + 1] = ORDER_Z[j]!;
      j--;
    }
    ORDER_ID[j + 1] = id;
    ORDER_Z[j + 1] = z;
  }

  const limpSide = S.limp > 0 ? 1 : 0;
  void limpSide;
  for (let i = 0; i < ORDER_ID.length; i++) {
    switch (ORDER_ID[i]) {
      case PART.LEG0:
        paintLeg(ctx, P, 0, S.ank[0]!.Z < S.ank[1]!.Z);
        break;
      case PART.LEG1:
        paintLeg(ctx, P, 1, S.ank[1]!.Z < S.ank[0]!.Z);
        break;
      case PART.PACK:
        paintPack(ctx, P);
        break;
      case PART.TORSO:
        paintTorso(ctx, P);
        paintScarfRing(ctx, P);
        break;
      case PART.TAIL:
        paintScarfTail(ctx, P, r);
        break;
      case PART.ARM_R:
        paintArm(ctx, P, 1, S.shR.Z < 0, false);
        break;
      case PART.ARM_L:
        paintArm(ctx, P, -1, S.shL.Z < 0, true);
        break;
      case PART.GUN:
        paintGun(ctx, P);
        if (!dead) paintFlash(ctx, d, spec);
        break;
      case PART.HEAD:
        paintHead(ctx, P, r, d);
        break;
    }
  }

  // капли крови от укуса
  if (hurt > 0.05 && !dead) {
    const k = 1 - hurt;
    for (let i = 0; i < 8; i++) {
      const a = i * 0.785 + 0.4;
      const dd = 5 + k * (14 + (i % 3) * 5);
      ctx.fillStyle = `rgba(176,24,30,${hurt * 0.95})`;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * dd, -30 + Math.sin(a) * dd * 0.7 + k * k * 14, 2.4 * (1 - k * 0.5), 0, TAU);
      ctx.fill();
    }
  }
  // раненый кровоточит
  if (injury > 0.5 && !dead && roll < 0) {
    for (let i = 0; i < 2; i++) {
      const ph2 = (t * (0.9 + i * 0.3) + i * 0.47) % 1;
      ctx.fillStyle = `rgba(170,22,28,${(1 - ph2) * 0.9})`;
      ctx.beginPath();
      ctx.ellipse((Math.cos(ang) >= 0 ? -1 : 1) * (7 + i * 2), -27 + ph2 * 27, 1.1, 1.6, 0, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** Что держит герой, когда давно не стрелял: основное оружие из набора. */
function handWeapon(sim: Sim): string {
  const order = ["bazooka", "gl", "lance", "well", "mg", "arc", "pulse"];
  for (const id of order) if (sim.weapons.some((w) => w.id === id)) return id;
  return "pulse";
}

function paintRobot(
  ctx: CanvasRenderingContext2D,
  _sim: Sim,
  p: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    facing: number;
    iframes: number;
    shootT: number;
    held?: "" | "mg" | "lance";
    heldT?: number;
    hurtT: number;
    animT: number;
    moveAng?: number;
    popT: number;
    dodgeT: number;
    dying: boolean;
    deadT: number;
    away?: boolean;
    hp?: number;
    maxHp?: number;
    regen?: number;
    cruise?: number;
    eat?: number;
  },
  t: number,
  ring: string,
  _eye: string,
  slot: number,
) {
  const speed = Math.hypot(p.vx, p.vy);
  const moving = speed > 18 && !p.dying;
  const ang = p.facing;
  const hop = p.popT > 0 ? Math.sin((1 - p.popT / 0.46) * Math.PI) * 6 : 0;
  const kick = Math.min(1, p.shootT / 0.12);
  const hurt = Math.min(1, p.hurtT / 0.42);
  if (p.away) ctx.globalAlpha = 0.38;

  const rig = rigFor(p);
  const air = p.dodgeT > 0 ? Math.sin((1 - p.dodgeT / 0.3) * Math.PI) : 0;
  const sx = 12 + rig.spd * 0.018 + (1 - rig.mb) * 2;
  const sy = 4.4 + (1 - rig.mb) * 0.6;
  const k = 1 - air * 0.45;
  // Тень прямо под ступнями (ноги нарисованного героя кончаются выше точки p.y), иначе он будто висит в воздухе.
  shadow(ctx, p.x + 1.2 + rig.vsx * 0.012, p.y - 6 + rig.vsy * 0.004, sx * k, sy * k);
  // Пока идёт — ноги смотрят по ходу, а оружие остаётся на цели
  const walkAng = moving ? Math.atan2(p.vy, p.vx) : ang;
  const sl = slot < 0 ? 0 : slot;
  const muzzle = (_sim.muzzleOff[sl] ??= { x: 0, y: 0 });
  const injury = p.hp != null && p.maxHp ? Math.max(0, Math.min(1, 1 - p.hp / p.maxHp)) : 0;
  const threat = _sim.aliveN > 0;
  TINT = slot >= 0 && ring.startsWith("#") ? ring : null;
  // Новый нарисованный герой; пока картинки грузятся — прежний, нарисованный кодом.
  const held = p.held && (p.heldT ?? 0) > 0 ? p.held : "";
  const weapon = slot <= 0 ? (_sim.gunShowT > 0 ? _sim.gunShow : handWeapon(_sim)) : held || "pulse";
  const scene = {
    threat: !!_sim.nearest(),
    act: slot <= 0 && _sim.heroActT > 0 ? _sim.heroAct : "",
    actK: _sim.heroActMax > 0 ? 1 - _sim.heroActT / _sim.heroActMax : 1,
    victory: _sim.bannerT > 0 && _sim.banner === "БОСС ПОВЕРЖЕН",
    spawnK: Math.min(1, _sim.stageT / 0.55),
  };
  // Начало игры: пока дробовик не подобран, герой ещё без каски, разгрузки и оружия.
  const civilian = slot <= 0 && _sim.intro === 1 && !p.dying;
  const gearing = slot <= 0 && _sim.intro === 4 && !p.dying;
  if (civilian && drawCivilianSprite(ctx, p, t, moving, hop)) {
    // нарисован
  } else if (gearing && drawGearSprite(ctx, p, _sim.introT / GEAR_TIME)) {
    // переодевается у ящика
  } else if (slot <= 0 && _sim.intro === 3 && !p.dying && drawRadioSprite(ctx, p, _sim.introT / RADIO_TIME)) {
    // слушает рацию
  } else if (!drawHeroSprite(ctx, p, t, ang, moving, kick, hurt, hop, weapon, scene, muzzle)) {
    drawHero(ctx, p, t, ang, walkAng, moving, speed, kick, hurt, hop, muzzle, injury, held, threat);
  }
  if ((p.eat ?? 0) > 0) {
    const bite = Math.sin(t * 16);
    const mx = p.x + Math.cos(p.facing) * 14;
    const my = p.y - 30 + bite * 1.5;
    ctx.fillStyle = "#c4483c";
    ctx.beginPath();
    ctx.arc(mx, my, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f4efe4";
    ctx.fillRect(mx - 3, my - 1, 6, 2);
  }
  TINT = null;

  if (_sim.rush > 0) {
    ctx.strokeStyle = `rgba(255, 210, 80, ${0.45 + Math.sin(t * 12) * 0.2})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 36, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (slot >= 0) {
    ctx.fillStyle = ring;
    ctx.beginPath();
    ctx.arc(p.x, p.y - 66, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1a140e";
    ctx.font = "700 10px Roboto, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(slot + 1), p.x, p.y - 66);
  }
  ctx.globalAlpha = 1;
}
