// Герой из нарисованных кадров (бег, стойка, рывок, ранение, смерть) и оружие в руках.
// Кадры смотрят вправо; влево герой отражается. Оружие поворачивается к цели, при выстреле — отдача и вспышка.
import { asset } from "../asset";
import { GUN_ART, HERO_FRAMES, HERO_PX } from "./heroArt";

type Frame = readonly [number, number, number, number, number, number, number, number];
type GunId = keyof typeof GUN_ART;

let atlas: HTMLImageElement | null = null;
const guns: Partial<Record<GunId, HTMLImageElement>> = {};
let started = false;

/** Загружает картинки героя и оружия один раз. Пока не загрузились — рисуется старый герой. */
export function loadHeroArt(): void {
  if (started || typeof Image === "undefined") return;
  started = true;
  const img = new Image();
  img.onload = () => {
    atlas = img;
  };
  img.src = asset("sprites/hero.webp");
  for (const id of Object.keys(GUN_ART) as GunId[]) {
    const g = new Image();
    g.onload = () => {
      guns[id] = g;
    };
    g.src = asset(`sprites/guns/${id}.webp`);
  }
}

export function heroArtReady(): boolean {
  return !!atlas;
}

/** Картинка оружия для интерфейса (иконки). */
export function gunIconUrl(weapon: string): string | null {
  const id = GUN_FOR[weapon];
  return id ? asset(`sprites/guns/${id}.webp`) : null;
}

/** Оружие игры → картинка. Штыки — нож, граната — граната. */
const GUN_FOR: Record<string, GunId> = {
  pulse: "pulse",
  mg: "mg",
  bazooka: "bazooka",
  orbit: "blade",
  nova: "grenade",
  lance: "lance",
  well: "well",
  arc: "arc",
  gl: "gl",
  turret: "turret",
};

// Что держит в руках: гранату и штыки не «держат», вместо них — ствол.
const HAND_GUN: Record<string, GunId> = { ...GUN_FOR, orbit: "pulse", nova: "pulse", turret: "pulse" };

type Body = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: number;
  animT: number;
  dodgeT: number;
  hurtT: number;
  iframes: number;
  dying: boolean;
  deadT: number;
};

// Сторона, в которую упал герой, — запоминаем на время смерти.
const deadSide = new WeakMap<object, number>();

/**
 * Рисует героя. Возвращает false, если картинки ещё не загрузились.
 * muzzleOut — конец ствола относительно ног героя (по нему вылетают пули).
 */
export function drawHeroSprite(
  ctx: CanvasRenderingContext2D,
  p: Body,
  t: number,
  aim: number,
  moving: boolean,
  kick: number,
  hurt: number,
  hop: number,
  weapon: string,
  muzzleOut?: { x: number; y: number },
): boolean {
  if (!atlas) return false;
  const F = HERO_FRAMES;
  const dead = p.dying;
  const dashing = !dead && p.dodgeT > 0;
  const aimSide = Math.cos(aim) >= 0 ? 1 : -1;

  let side = aimSide;
  let frame: Frame;
  let armed = true;
  if (dead) {
    if (!deadSide.has(p)) deadSide.set(p, aimSide);
    side = deadSide.get(p)!;
    const k = Math.max(0, Math.min(0.999, 1 - Math.max(0, p.deadT) / 1.2));
    frame = F.death[Math.floor(k * F.death.length)]!;
    armed = false;
  } else {
    deadSide.delete(p);
    if (dashing) {
      // Рывок — по направлению движения, оружие убрано.
      side = Math.abs(p.vx) > 4 ? (p.vx >= 0 ? 1 : -1) : aimSide;
      frame = F.dash[p.dodgeT > 0.15 ? 0 : 1]!;
      armed = false;
    } else if (hurt > 0.6) {
      frame = F.hurt[hurt > 0.8 ? 0 : 1]!;
      armed = false;
    } else if (moving) {
      // Бежит спиной вперёд (цель позади) — кадры бега идут в обратном порядке.
      const back = p.vx * aimSide < -20;
      const n = F.run.length;
      const i = Math.floor(p.animT / 4.4) % n;
      frame = F.run[back ? (n - 1 - i + n) % n : i]!;
    } else {
      frame = F.idle[Math.floor(t * 5) % F.idle.length]!;
    }
  }

  const [fx, fy, fw, fh, ax, ay, hx, hy] = frame;
  const s = 1 / HERO_PX;
  // Ноги на тени (тень рисуется чуть ниже точки героя).
  const bodyY = p.y + 6 - hop * 0.35;
  // Отдача: корпус чуть назад от цели.
  const recoil = armed ? kick * 1.6 : 0;
  const bx = p.x - Math.cos(aim) * recoil;

  const gunId: GunId = HAND_GUN[weapon] ?? "pulse";
  const gun = guns[gunId];
  const spec = GUN_ART[gunId];

  // Точка хвата (рука) в мире.
  const handX = bx + side * hx * s;
  const handY = bodyY + hy * s;
  const gs = spec[6] / spec[0]; // игровых единиц на пиксель оружия
  const gx = spec[2];
  const gy = spec[3];
  const mxp = spec[4];
  const myp = spec[5];
  const flip = side; // оружие не должно переворачиваться «вверх ногами»
  const back = kick * 4;
  const ca = Math.cos(aim);
  const sa = Math.sin(aim);
  // Дуло в мире: от руки по стволу.
  const lx = (mxp - gx) * gs - back;
  const ly = (myp - gy) * gs * flip;
  const muzX = handX + ca * lx - sa * ly;
  const muzY = handY + sa * lx + ca * ly;
  if (muzzleOut) {
    muzzleOut.x = muzX - p.x;
    muzzleOut.y = muzY - p.y;
  }

  const blink = !dead && !dashing && p.iframes > 0 && Math.sin(t * 38) > 0;
  ctx.save();
  if (blink) ctx.globalAlpha *= 0.55;

  const drawGun = () => {
    if (!armed || !gun) return;
    ctx.save();
    ctx.translate(handX, handY);
    ctx.rotate(aim);
    ctx.scale(1, flip);
    ctx.translate(-back, 0);
    ctx.drawImage(gun, -gx * gs, -gy * gs, spec[0] * gs, spec[1] * gs);
    ctx.restore();
  };

  // Ствол вверх — оружие за спиной, иначе — перед героем.
  const gunBehind = sa < -0.55;
  if (gunBehind) drawGun();

  ctx.save();
  ctx.translate(bx, bodyY);
  ctx.scale(side * s, s);
  ctx.drawImage(atlas, fx, fy, fw, fh, -ax, -ay, fw, fh);
  ctx.restore();

  if (!gunBehind) drawGun();

  // Вспышка выстрела у дула.
  if (armed && kick > 0.25 && weapon !== "well") {
    const big = gunId === "bazooka" || gunId === "gl" ? 1.7 : gunId === "lance" || gunId === "mg" ? 1.2 : 1;
    const blue = gunId === "arc" || gunId === "pulse";
    const r = (5 + kick * 4) * big;
    ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(muzX, muzY, 0, muzX, muzY, r * 2.2);
    g.addColorStop(0, blue ? "rgba(200,240,255,0.95)" : "rgba(255,246,200,0.95)");
    g.addColorStop(0.35, blue ? "rgba(80,190,255,0.6)" : "rgba(255,170,60,0.6)");
    g.addColorStop(1, "rgba(255,120,30,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(muzX, muzY, r * 2.2, 0, Math.PI * 2);
    ctx.fill();
    // Острый «язык» пламени по направлению выстрела.
    ctx.fillStyle = blue ? "rgba(190,235,255,0.9)" : "rgba(255,230,150,0.9)";
    ctx.beginPath();
    ctx.moveTo(muzX + ca * r * 2.4, muzY + sa * r * 2.4);
    ctx.lineTo(muzX - sa * r * 0.5, muzY + ca * r * 0.5);
    ctx.lineTo(muzX + sa * r * 0.5, muzY - ca * r * 0.5);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  return true;
}
