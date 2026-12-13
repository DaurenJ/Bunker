// Герой из нарисованных кадров (бег, стойка, рывок, ранение, смерть) и оружие в руках.
// Кадры смотрят вправо; влево герой отражается. Оружие поворачивается к цели, при выстреле — отдача и вспышка.
import { asset, keepDecoded, type Pic } from "../asset";
import { GUN_ART, HERO8, HERO8_PX, HERO_AIM8, HERO_CIV, HERO_FRAMES, HERO_GEAR, HERO_PX, HERO_RADIO, HERO_SPLIT } from "./heroArt";
import { INTRO_CRATE_DY } from "../sim/shared";

type GunId = keyof typeof GUN_ART;

let atlas: Pic | null = null;
let atlas8: Pic | null = null;
let atlasAim: Pic | null = null;
let atlasSplit: Pic | null = null;
let atlasCiv: Pic | null = null;
let atlasGear: Pic | null = null;
let atlasRadio: Pic | null = null;
/** Туловище со стволом прямо вниз (к камере): прицел, выстрел со вспышкой, отдача с дымком. Формат как у HERO_SPLIT.torso. */
let atlasDown: CanvasImageSource | null = null;
const TORSO_DOWN = [
  [0, 0, 67, 131, 33.8, 85.1, -2.2, 45.9],
  [69, 0, 67, 156, 33.6, 85.1, -2.2, 45.9],
  [138, 0, 67, 138, 33.8, 85.1, -2.2, 45.9],
] as const;
const guns: Partial<Record<GunId, HTMLImageElement>> = {};
let started = false;

/** Загружает картинки героя и оружия один раз. Пока не загрузились — рисуется старый герой. */
export function loadHeroArt(): void {
  if (started || typeof Image === "undefined") return;
  started = true;
  const img = new Image();
  img.onload = () => {
    keepDecoded(img, (src) => {
      atlas = src;
    });
  };
  img.src = asset("sprites/hero.webp");
  // Главный лист героя разрезан на 4 полосы (YouTube советует файлы до 512 КиБ) — склеиваем обратно в один.
  {
    const ROWS = [0, 404, 892, 1359];
    const parts: HTMLImageElement[] = [];
    let left = ROWS.length;
    const glue = () => {
      const w = parts[0]!.naturalWidth;
      const h = ROWS[ROWS.length - 1]! + parts[ROWS.length - 1]!.naturalHeight;
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const g = c.getContext("2d")!;
      parts.forEach((im, i) => g.drawImage(im, 0, ROWS[i]!));
      if (typeof createImageBitmap === "function") void createImageBitmap(c).then((b) => (atlas8 = b), () => (atlas8 = c as unknown as Pic));
      else atlas8 = c as unknown as Pic;
    };
    ROWS.forEach((_, i) => {
      const im = new Image();
      parts[i] = im;
      im.onload = () => {
        if (--left === 0) glue();
      };
      im.src = asset(`sprites/hero8-${i}.webp`);
    });
  }
  const imgA = new Image();
  imgA.onload = () => {
    keepDecoded(imgA, (src) => {
      atlasAim = src;
    });
  };
  imgA.src = asset("sprites/hero8b.webp");
  const imgS = new Image();
  imgS.onload = () => {
    keepDecoded(imgS, (src) => {
      atlasSplit = src;
    });
  };
  imgS.src = asset("sprites/herosplit.webp");
  const imgC = new Image();
  imgC.onload = () => {
    keepDecoded(imgC, (src) => {
      atlasCiv = src;
    });
  };
  imgC.src = asset("sprites/herociv.webp");
  const imgG = new Image();
  imgG.onload = () => {
    keepDecoded(imgG, (src) => {
      atlasGear = src;
    });
  };
  imgG.src = asset("sprites/herogear.webp");
  const imgR = new Image();
  imgR.onload = () => {
    keepDecoded(imgR, (src) => {
      atlasRadio = src;
    });
  };
  imgR.src = asset("sprites/heroradio.webp");
  const imgD = new Image();
  imgD.onload = () => {
    keepDecoded(imgD, (src) => {
      atlasDown = src;
    });
  };
  imgD.src = asset("sprites/herodown.webp");
  for (const id of Object.keys(GUN_ART) as GunId[]) {
    const g = new Image();
    g.onload = () => {
      // Распаковываем заранее: иначе первый показ картинки даёт рывок.
      void g
        .decode()
        .catch(() => {})
        .finally(() => {
          guns[id] = g;
        });
    };
    g.src = asset(`sprites/guns/${id}.webp`);
  }
}

/** Картинка оружия на земле (подбор): по центру, ширина w. */
export function drawGunIcon(ctx: CanvasRenderingContext2D, weapon: string, x: number, y: number, w: number): boolean {
  const id = GUN_FOR[weapon];
  const g = id ? guns[id] : undefined;
  if (!g) return false;
  const h = (g.height / g.width) * w;
  ctx.drawImage(g, x - w / 2, y - h / 2, w, h);
  return true;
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

/** Что происходит вокруг героя — от этого зависит анимация. */
export type HeroScene = {
  /** Есть ли в кого целиться. */
  threat: boolean;
  /** Особое действие: throw | melee | reload | pump, и его прогресс 0..1. */
  act: string;
  actK: number;
  /** Победа над боссом — праздник. */
  victory: boolean;
  /** Прогресс «прыжка» в начале уровня 0..1 (1 — закончился). */
  spawnK: number;
};

type Frame = readonly number[];

// Сторона, в которую упал герой, — запоминаем на время смерти.
const deadSide = new WeakMap<object, number>();
// Направление, в котором герой упал (для 8 направлений).
const deadAng = new WeakMap<object, number>();

const pickAt = (list: readonly Frame[], k: number) => list[Math.max(0, Math.min(list.length - 1, Math.floor(k * list.length)))]!;

/**
 * Рисует героя. Возвращает false, если картинки ещё не загрузились.
 * muzzleOut — конец ствола относительно точки героя (по нему вылетают пули).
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
  scene: HeroScene,
  muzzleOut?: { x: number; y: number },
): boolean {
  if (!atlas) return false;
  const F = HERO_FRAMES as unknown as Record<string, readonly Frame[]>;
  const dead = p.dying;
  const dashing = !dead && p.dodgeT > 0;
  const aimSide = Math.cos(aim) >= 0 ? 1 : -1;
  const sa = Math.sin(aim);
  const speed = Math.hypot(p.vx, p.vy);

  // Бег, шаг, стойка и прицел — в 8 направлениях; особые действия — в кадрах «вбок».
  // Рывок, ранение и смерть теперь тоже в 8 направлениях; «вбок» остались приземление, победа и особые действия.
  // «Вбок» остались только победа и особые действия; приземление — кадром из рывка в 8 направлениях.
  const special = scene.victory && !scene.threat && !moving && !dead;
  // Бросок и нож: если для этого направления есть нарисованные кадры — рисуем в 8 направлениях.
  const act8 = (scene.act === "throw" || scene.act === "melee" || (scene.act === "reload" && !moving)) && has8Act(aim, scene.act);
  const sideAct = !act8 && (scene.act === "throw" || scene.act === "melee" || (scene.act === "reload" && !moving)) && Math.abs(Math.cos(aim)) > 0.5;
  // Победа нарисована лицом к камере в атласе 8 направлений.
  const win8 = special && !!VICTORY8;
  if (atlas8 && (!special || win8) && !sideAct) {
    draw8(ctx, p, t, aim, moving, kick, hurt, hop, weapon, scene, muzzleOut);
    return true;
  }

  let side = aimSide;
  let frame: Frame;
  // Дуло рисованного ружья: вспышку дорисовываем только там, где её нет в кадре.
  let bakedFlash = false;
  if (dead) {
    if (!deadSide.has(p)) deadSide.set(p, aimSide);
    side = deadSide.get(p)!;
    frame = pickAt(F.death!, 1 - Math.max(0, p.deadT) / 1.2);
  } else {
    deadSide.delete(p);
    if (dashing) {
      side = Math.abs(p.vx) > 4 ? (p.vx >= 0 ? 1 : -1) : aimSide;
      frame = pickAt(F.dash!, 1 - p.dodgeT / 0.3);
    } else if (hurt > 0.45) {
      frame = pickAt(F.hurt!, 1 - (hurt - 0.45) / 0.55);
    } else if (scene.spawnK < 1) {
      frame = pickAt(F.spawn!, scene.spawnK);
    } else if (scene.act === "throw") {
      frame = pickAt(F.throw!, scene.actK);
    } else if (scene.act === "melee") {
      frame = pickAt(F.melee!, scene.actK);
    } else if (scene.act === "reload" && !moving) {
      frame = F.reload![Math.floor(t * 9) % F.reload!.length]!;
    } else if (moving) {
      // Бежит спиной к цели — кадры бега идут в обратном порядке.
      const back = p.vx * aimSide < -20;
      const list = speed < 120 ? F.walk! : F.run!;
      const n = list.length;
      const i = Math.floor(p.animT / (speed < 120 ? 6 : 4.4)) % n;
      frame = list[back ? (n - 1 - i + n) % n : i]!;
    } else if (scene.act === "pump") {
      // После выстрела из дробовика — передёрнуть цевьё.
      frame = scene.actK < 0.3 ? F.shoot![1]! : pickAt(F.reload!, (scene.actK - 0.3) / 0.7);
      bakedFlash = scene.actK < 0.3;
    } else if (scene.victory && !scene.threat) {
      frame = F.victory![Math.floor(t * 4) % F.victory!.length]!;
    } else if (scene.threat) {
      // Целится: кадр по высоте цели; при выстреле — отдача.
      if (kick > 0.55 && sa > -0.25) {
        frame = F.shoot![1]!;
        bakedFlash = true;
      } else if (kick > 0.1 && sa > -0.25) frame = F.shoot![kick > 0.3 ? 2 : 3]!;
      else frame = F.aim![sa < -0.45 ? 2 : sa < -0.2 ? 1 : 0]!;
    } else {
      frame = F.idle![Math.floor(t * 5) % F.idle!.length]!;
    }
  }

  const [fx, fy, fw, fh, ax, ay, mx, my, ga] = frame as [number, number, number, number, number, number, number, number, number];
  const s = 1 / HERO_PX;
  // Ноги на тени (тень рисуется чуть ниже точки героя).
  const bodyY = p.y + 6 - hop * 0.35;
  const recoil = !dead && !dashing ? kick * 1.4 : 0;
  const bx = p.x - side * recoil;

  // Дуло в мире.
  const hasGun = mx !== 0 || my !== 0;
  const muzX = bx + side * mx * s;
  const muzY = bodyY + my * s;
  if (muzzleOut) {
    if (hasGun) {
      muzzleOut.x = muzX - p.x;
      muzzleOut.y = muzY - p.y;
    } else {
      muzzleOut.x = Math.cos(aim) * 18;
      muzzleOut.y = -28 + Math.sin(aim) * 12;
    }
  }

  const blink = !dead && !dashing && p.iframes > 0 && p.iframes < 5 && Math.sin(t * 30) > 0;
  ctx.save();
  if (blink) ctx.globalAlpha *= 0.3;
  ctx.save();
  ctx.translate(bx, bodyY);
  ctx.scale(side * s, s);
  ctx.drawImage(atlas, fx, fy, fw, fh, -ax, -ay, fw, fh);
  ctx.restore();

  // Вспышка выстрела у дула — по направлению ствола в кадре.
  if (hasGun && !bakedFlash && kick > 0.25 && weapon !== "well" && !dead && !dashing) {
    const gunId: GunId = HAND_GUN[weapon] ?? "pulse";
    const big = gunId === "bazooka" || gunId === "gl" ? 1.7 : gunId === "lance" || gunId === "mg" ? 1.2 : 1;
    const blue = gunId === "arc" || gunId === "pulse";
    const r = (5 + kick * 4) * big;
    const dx = Math.cos(ga) * side;
    const dy = Math.sin(ga);
    ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(muzX, muzY, 0, muzX, muzY, r * 2.2);
    g.addColorStop(0, blue ? "rgba(200,240,255,0.95)" : "rgba(255,246,200,0.95)");
    g.addColorStop(0.35, blue ? "rgba(80,190,255,0.6)" : "rgba(255,170,60,0.6)");
    g.addColorStop(1, "rgba(255,120,30,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(muzX, muzY, r * 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = blue ? "rgba(190,235,255,0.9)" : "rgba(255,230,150,0.9)";
    ctx.beginPath();
    ctx.moveTo(muzX + dx * r * 2.4, muzY + dy * r * 2.4);
    ctx.lineTo(muzX - dy * r * 0.5, muzY + dx * r * 0.5);
    ctx.lineTo(muzX + dy * r * 0.5, muzY - dx * r * 0.5);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  return true;
}


// ───────────── Герой в 8 направлениях ─────────────

type Dir8 = keyof typeof HERO8;
/** Победа (лицом к камере), если нарисована. */
const VICTORY8 = (HERO8.S as unknown as { victory?: readonly (readonly number[])[] }).victory;
/** Сектор 45° → направление в атласе и отражение. Углы экрана: 0 — вправо, π/2 — вниз. */
const SECTORS: readonly [Dir8, number][] = [
  ["E", 1],
  ["SE", 1],
  ["S", 1],
  ["SE", -1],
  ["E", -1],
  ["NE", -1],
  ["N", 1],
  ["NE", 1],
];

/** Есть ли кадры действия (бросок, нож) для направления взгляда. */
function has8Act(aim: number, act: string): boolean {
  const sec = ((Math.round(aim / (Math.PI / 4)) % 8) + 8) % 8;
  const set = HERO8[SECTORS[sec]![0]] as Record<string, unknown>;
  return !!set[act];
}

/** Сектор 45° для туловища herosplit: 0 N, 1 NE, 2 E, 3 SE, 4 S, 5 SW, 6 W, 7 NW. */
function torsoIndex(aim: number): number {
  const e = ((Math.round(aim / (Math.PI / 4)) % 8) + 8) % 8; // 0 E, 1 SE, 2 S, 3 SW, 4 W, 5 NW, 6 N, 7 NE
  return [2, 3, 4, 5, 6, 7, 0, 1][e]!;
}

/** Ноги по сектору движения: [набор, отражение]. */
const LEG_SECT: readonly ["S" | "SE" | "E" | "NE" | "N", number][] = [
  ["E", 1],
  ["SE", 1],
  ["S", 1],
  ["SE", -1],
  ["E", -1],
  ["NE", -1],
  ["N", 1],
  ["NE", 1],
];

/** Состояние героя из двух половин между кадрами (чтобы ничего не мигало на границах). */
type SplitState = { back: boolean; leg: number; torso: number; combatT: number };
const splitStates = new WeakMap<object, SplitState>();
function splitState(p: object): SplitState {
  let st = splitStates.get(p);
  if (!st) {
    st = { back: false, leg: -1, torso: -1, combatT: -99 };
    splitStates.set(p, st);
  }
  return st;
}

/** Сектор 45° (0 E, 1 SE, 2 S …) с запасом: меняется, только когда угол ушёл от прежнего дальше 30°. */
function stickySector(a: number, prev: number): number {
  const sec = ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8;
  if (prev < 0 || prev === sec) return sec;
  const c = prev * (Math.PI / 4);
  const d = Math.abs(Math.atan2(Math.sin(a - c), Math.cos(a - c)));
  return d > Math.PI / 6 ? sec : prev;
}

/** Обычная высота ремня над землёй для набора ног (медиана кадров бега). */
const legH = new Map<string, number>();
function legHeight(dir: string): number {
  let h = legH.get(dir);
  if (h === undefined) {
    const list = HERO_SPLIT.legs[dir as keyof typeof HERO_SPLIT.legs] as unknown as readonly (readonly number[])[];
    const v = list.map((f) => f[6]!).sort((a, b) => a - b);
    h = v[Math.floor(v.length / 2)]!;
    legH.set(dir, h);
  }
  return h;
}

function drawSplit(
  ctx: CanvasRenderingContext2D,
  p: Body,
  t: number,
  aim: number,
  moving: boolean,
  kick: number,
  hop: number,
  weapon: string,
  muzzleOut?: { x: number; y: number },
) {
  const img = atlasSplit!;
  const s = 1 / HERO8_PX;
  const st = splitState(p);
  // Ноги смотрят туда же, куда туловище (разница не больше 90°): если цель сзади,
  // герой разворачивается целиком и бежит спиной вперёд — кадры шага идут в обратную сторону.
  // Пороги с запасом, чтобы на границе ноги не мигали туда-сюда.
  let legA = moving ? Math.atan2(p.vy, p.vx) : aim;
  if (moving) {
    const d = Math.abs(Math.atan2(Math.sin(aim - legA), Math.cos(aim - legA)));
    if (st.back ? d < Math.PI * 0.45 : d > Math.PI * 0.65) st.back = !st.back;
    if (st.back) legA += Math.PI;
  } else st.back = false;
  st.leg = stickySector(legA, st.leg);
  st.torso = stickySector(aim, st.torso);
  const [ld, lflip] = LEG_SECT[st.leg]!;
  const legsList = HERO_SPLIT.legs[ld] as unknown as readonly (readonly number[])[];
  const nRun = legsList.length - 1;
  const step = Math.floor(p.animT / 4.4) % nRun;
  const li = moving ? 1 + (st.back ? nRun - 1 - step : step) : 0;
  const L = legsList[li]!;
  // Цель прямо внизу: отдельные кадры со стволом к камере. Без них — вниз-вправо или вниз-влево, смотря где цель.
  const down = st.torso === 2 && !!atlasDown;
  const downK = kick > 0.6 ? 1 : kick > 0.25 ? 2 : 0;
  const tSec = st.torso === 2 ? (Math.cos(aim) >= 0 ? 1 : 3) : st.torso;
  const T = (down ? TORSO_DOWN[downK] : HERO_SPLIT.torso[torsoIndex(tSec * (Math.PI / 4))]) as unknown as readonly number[];
  const groundY = p.y + 6 - hop * 0.35;
  // Ремень на постоянной высоте для направления + плавное покачивание на шаге:
  // если брать высоту каждого кадра, туловище прыгает вверх-вниз рывками.
  const beltX = p.x;
  // Фаза цикла бега: 0..1 за 8 кадров ног (два шага).
  const cyc = (p.animT / 4.4 / nRun) % 1;
  const bob = moving ? Math.abs(Math.sin(cyc * Math.PI * 2)) * 2.6 : 0;
  const beltY = groundY - legHeight(ld) * s - bob;
  // Живое туловище: на бегу качается в такт шагам и наклоняется по ходу; стоя — дышит;
  // при выстреле откидывается назад от цели.
  const speed = Math.hypot(p.vx, p.vy);
  const sway = moving ? Math.sin(cyc * Math.PI * 2) : 0;
  const lean = moving ? Math.max(-1, Math.min(1, p.vx / Math.max(60, speed))) * Math.min(1, speed / 160) * 0.07 : 0;
  const tilt = lean + sway * 0.03 - Math.cos(aim) * kick * 0.07;
  const breathe = moving ? 1 : 1 + Math.sin(t * 2.4) * 0.014;
  // Отдача: туловище чуть назад от цели.
  const rk = kick * 2.2;
  const tbx = beltX - Math.cos(aim) * rk + sway * 0.9;
  const tby = beltY - Math.sin(aim) * rk * 0.6;
  // Дуло поворачивается вместе с туловищем.
  const ox = T[6]! * s;
  const oy = T[7]! * s * breathe;
  const muzX = tbx + ox * Math.cos(tilt) - oy * Math.sin(tilt);
  const muzY = tby + ox * Math.sin(tilt) + oy * Math.cos(tilt);
  if (muzzleOut) {
    muzzleOut.x = muzX - p.x;
    muzzleOut.y = muzY - p.y;
  }
  const blink = p.iframes > 0 && p.iframes < 5 && Math.sin(t * 30) > 0;
  ctx.save();
  if (blink) ctx.globalAlpha *= 0.3;
  ctx.save();
  ctx.translate(beltX, beltY);
  ctx.scale(lflip * s, s);
  ctx.drawImage(img, L[0]!, L[1]!, L[2]!, L[3]!, -L[4]!, -L[5]!, L[2]!, L[3]!);
  ctx.restore();
  ctx.save();
  ctx.translate(tbx, tby);
  if (tilt) ctx.rotate(tilt);
  ctx.scale(s, s * breathe);
  ctx.drawImage(down ? atlasDown! : img, T[0]!, T[1]!, T[2]!, T[3]!, -T[4]!, -T[5]!, T[2]!, T[3]!);
  ctx.restore();
  // В кадре выстрела вниз вспышка уже нарисована.
  if (kick > 0.25 && weapon !== "well" && !(down && downK === 1)) muzzleFlash(ctx, muzX, muzY, aim, kick, weapon);
  ctx.restore();
}

/** Боевой вид держится ещё 1.5 с после боя — иначе герой мигает между двумя видами. */
function inCombat(p: object, t: number, now: boolean): boolean {
  const st = splitState(p);
  if (now) st.combatT = t;
  return t - st.combatT < 1.5;
}

/** Кадр прицела/выстрела из aim8 по углу цели (без отражения). */
function aimFrame(aim: number, kick: number): readonly number[] {
  let s8 = ((Math.round(aim / (Math.PI / 4)) % 8) + 8) % 8;
  if (s8 === 0 && Math.sin(aim) < -0.2) s8 = 8;
  // Кадр «прямо вниз» со стволом по диагонали вправо: цель левее — берём вниз-влево, правее — вниз-вправо.
  if (s8 === 2) s8 = Math.cos(aim) >= 0 ? 1 : 3;
  const list = kick > 0.4 ? HERO_AIM8.fire : HERO_AIM8.aim;
  return list[s8] as unknown as readonly number[];
}

function draw8(
  ctx: CanvasRenderingContext2D,
  p: Body,
  t: number,
  aim: number,
  moving: boolean,
  kick: number,
  hurt: number,
  hop: number,
  weapon: string,
  scene: HeroScene,
  muzzleOut?: { x: number; y: number },
) {
  const img = atlas8!;
  const dead = p.dying;
  const dashing = !dead && p.dodgeT > 0;
  // Направление: при смерти — запомненное, при рывке — по движению, иначе — на цель.
  let look = aim;
  if (dead) {
    if (!deadAng.has(p)) deadAng.set(p, aim);
    look = deadAng.get(p)!;
  } else {
    deadAng.delete(p);
    if (dashing && Math.hypot(p.vx, p.vy) > 4) look = Math.atan2(p.vy, p.vx);
  }
  const sec = ((Math.round(look / (Math.PI / 4)) % 8) + 8) % 8;
  const [dir, flip0] = SECTORS[sec]!;
  let flip = flip0;
  const set = HERO8[dir] as unknown as Record<"run" | "idle" | "shoot" | "dash" | "hurt" | "death", readonly number[][]> & {
    throw?: readonly number[][];
    melee?: readonly number[][];
    reload?: readonly number[][];
  };
  const sh = set.shoot;
  let frame: readonly number[];
  // Нарисованная в кадре вспышка: тогда свою не дорисовываем. У «вправо-вверх» ствол в кадре выстрела задран — берём прицел.
  let baked = false;
  let armed = true;
  let torso: readonly number[] | null = null;
  let legs: { f: readonly number[]; flip: number } | null = null;
  const at = (list: readonly number[][], k: number) => list[Math.max(0, Math.min(list.length - 1, Math.floor(k * list.length)))]!;
  if (dead) {
    frame = at(set.death, 1 - Math.max(0, p.deadT) / 1.2);
    armed = false;
  } else if (dashing) {
    frame = at(set.dash, 1 - p.dodgeT / 0.3);
    armed = false;
  } else if (scene.spawnK < 1 && !moving) {
    // Начало уровня: приземление на колено (последний кадр рывка), потом встаёт.
    frame = set.dash[set.dash.length - 1]!;
    armed = false;
  } else if (hurt > 0.45) {
    frame = at(set.hurt, 1 - (hurt - 0.45) / 0.55);
    armed = false;
  } else if (scene.act === "throw" && set.throw) {
    frame = at(set.throw, scene.actK);
    armed = false;
  } else if (scene.act === "melee" && set.melee) {
    frame = at(set.melee, scene.actK);
    armed = false;
  } else if (scene.victory && !scene.threat && !moving && VICTORY8) {
    // Победа: всегда лицом к камере, кадры по кругу.
    const v = VICTORY8;
    frame = v[Math.floor(t * 7) % v.length]!;
    flip = 1;
    armed = false;
  } else if (scene.act === "reload" && !moving && set.reload) {
    frame = at(set.reload, scene.actK);
    armed = false;
  } else if (atlasSplit && inCombat(p, t, scene.threat || kick > 0.1)) {
    // В бою — герой из двух половин: ноги бегут по движению, туловище целится в зомби.
    drawSplit(ctx, p, t, aim, moving, kick, hop, weapon, muzzleOut);
    return;
  } else if (moving) {
    // Бежит спиной вперёд (движение против взгляда) — шаги назад.
    const back = p.vx * Math.cos(aim) + p.vy * Math.sin(aim) < -20;
    const n = set.run.length;
    const i = Math.floor(p.animT / 4.4) % n;
    frame = set.run[back ? (n - 1 - i + n) % n : i]!;
    // Стреляет на бегу в другую сторону: ноги бегут по движению, туловище целится (лист aim8).
    const moveA = Math.atan2(p.vy, p.vx);
    const diff = Math.abs(Math.atan2(Math.sin(moveA - aim), Math.cos(moveA - aim)));
    if (atlasAim && (scene.threat || kick > 0.1) && diff > 1.0) {
      const ms = ((Math.round(moveA / (Math.PI / 4)) % 8) + 8) % 8;
      const [mdir, mflip] = SECTORS[ms]!;
      const mset = HERO8[mdir] as unknown as { run: readonly number[][] };
      legs = { f: mset.run[i % mset.run.length]!, flip: mflip };
      torso = aimFrame(aim, kick);
      baked = kick > 0.4;
    }
  } else if (scene.act === "pump") {
    // Выстрел из дробовика: вспышка, отдача, затем цевьё назад-вперёд.
    const k = scene.actK;
    frame = k < 0.18 ? (dir === "NE" ? sh[2]! : sh[3]!) : k < 0.34 ? sh[4]! : k < 0.5 ? sh[5]! : k < 0.75 ? sh[6]! : sh[7]!;
    baked = k < 0.18 && dir !== "NE";
  } else if (atlasAim && (scene.threat || kick > 0.1)) {
    // Стоит и стреляет: нарисованный прицел/выстрел точно в сторону цели, левые стороны без отражения.
    frame = sh[2]!;
    torso = aimFrame(aim, kick);
    baked = kick > 0.4;
  } else if (kick > 0.75) {
    frame = dir === "NE" ? sh[2]! : sh[3]!;
    baked = dir !== "NE";
  } else if (kick > 0.4) frame = sh[4]!;
  else if (kick > 0.1) frame = sh[5]!;
  else if (scene.threat) frame = sh[2]!;
  else frame = sh[Math.floor(t * 1.6) % 2]!;
  const [fx, fy, fw, fh, ax, ay, mx0, my0] = frame as unknown as number[];
  const s = 1 / HERO8_PX;
  // С туловищем из aim8 дуло берём из него (без отражения).
  const mx = torso ? torso[6]! * flip : mx0;
  const my = torso ? torso[7]! : my0;
  const bodyY = p.y + 6 - hop * 0.35;
  const recoil = moving && armed ? kick * 1.6 : 0;
  const bx = p.x - Math.cos(aim) * recoil;
  const by = bodyY - Math.sin(aim) * recoil * 0.6;
  const muzX = bx + flip * mx! * s;
  const muzY = by + my! * s;
  if (muzzleOut) {
    if (armed) {
      muzzleOut.x = muzX - p.x;
      muzzleOut.y = muzY - p.y;
    } else {
      muzzleOut.x = Math.cos(aim) * 18;
      muzzleOut.y = -28 + Math.sin(aim) * 12;
    }
  }
  const blink = !dead && !dashing && p.iframes > 0 && p.iframes < 5 && Math.sin(t * 30) > 0;
  ctx.save();
  if (blink) ctx.globalAlpha *= 0.3;
  ctx.save();
  ctx.translate(bx, by);
  if (torso && atlasAim) {
    const [tx, ty, tw, th, tax, tay] = torso as unknown as number[];
    if (legs) {
      // Ноги — нижняя треть кадра бега, туловище — всё выше пояса из прицела; шов прячется под ремнём.
      const [lx, ly, lw, lh, lax, lay] = legs.f as unknown as number[];
      const hip = 52;
      ctx.save();
      ctx.beginPath();
      ctx.rect(-80, -hip * s, 160, 80);
      ctx.clip();
      ctx.scale(legs.flip * s, s);
      ctx.drawImage(img, lx!, ly!, lw!, lh!, -lax!, -lay!, lw!, lh!);
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      ctx.rect(-80, -200, 160, 200 - (hip - 6) * s);
      ctx.clip();
      ctx.scale(s, s);
      ctx.drawImage(atlasAim, tx!, ty!, tw!, th!, -tax!, -tay!, tw!, th!);
      ctx.restore();
    } else {
      // В листе aim8 ноги чуть выше земли, чем в основном атласе — опускаем на тень.
      ctx.scale(s, s);
      ctx.drawImage(atlasAim, tx!, ty!, tw!, th!, -tax!, -tay! + 16, tw!, th!);
    }
  } else {
    ctx.scale(flip * s, s);
    ctx.drawImage(img, fx!, fy!, fw!, fh!, -ax!, -ay!, fw!, fh!);
  }
  ctx.restore();
  if (armed && !baked && kick > 0.25 && weapon !== "well") muzzleFlash(ctx, muzX, muzY, aim, kick, weapon);
  ctx.restore();
}

/** Вспышка у дула по направлению выстрела. */
function muzzleFlash(ctx: CanvasRenderingContext2D, x: number, y: number, ang: number, kick: number, weapon: string) {
  const gunId: GunId = HAND_GUN[weapon] ?? "pulse";
  const big = gunId === "bazooka" || gunId === "gl" ? 1.7 : gunId === "lance" || gunId === "mg" ? 1.2 : 1;
  const blue = gunId === "arc" || gunId === "pulse";
  const r = (5 + kick * 4) * big;
  const dx = Math.cos(ang);
  const dy = Math.sin(ang);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.2);
  g.addColorStop(0, blue ? "rgba(200,240,255,0.95)" : "rgba(255,246,200,0.95)");
  g.addColorStop(0.35, blue ? "rgba(80,190,255,0.6)" : "rgba(255,170,60,0.6)");
  g.addColorStop(1, "rgba(255,120,30,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r * 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = blue ? "rgba(190,235,255,0.9)" : "rgba(255,230,150,0.9)";
  ctx.beginPath();
  ctx.moveTo(x + dx * r * 2.4, y + dy * r * 2.4);
  ctx.lineTo(x - dy * r * 0.5, y + dx * r * 0.5);
  ctx.lineTo(x + dy * r * 0.5, y - dx * r * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}


/** Сектор 8 направлений → кадры листа HERO_CIV и отражение (запад — зеркально). */
const CIV_SECT: [keyof typeof HERO_CIV, 1 | -1][] = [
  ["E", 1], ["SE", 1], ["S", 1], ["SE", -1], ["E", -1], ["NE", -1], ["N", 1], ["NE", 1],
];
const civSect = new WeakMap<object, number>();

/**
 * Герой в начале игры, ещё без снаряжения: бежит или стоит, лицом по ходу.
 * Возвращает false, если картинка ещё не загрузилась (тогда рисуется обычный герой).
 */
export function drawCivilianSprite(ctx: CanvasRenderingContext2D, p: Body, t: number, moving: boolean, hop: number): boolean {
  if (!atlasCiv) return false;
  const ang = moving ? Math.atan2(p.vy, p.vx) : p.facing;
  // Сектор с запасом, чтобы на границе направление не мигало.
  const raw = (((ang / (Math.PI / 4)) % 8) + 8) % 8;
  let sect = civSect.get(p) ?? Math.round(raw) % 8;
  const d = Math.abs(((raw - sect + 12) % 8) - 4);
  if (d > 0.62) sect = Math.round(raw) % 8;
  civSect.set(p, sect);
  const [dir, flip] = CIV_SECT[sect]!;
  const set = HERO_CIV[dir] as unknown as { idle: readonly (readonly number[])[]; run: readonly (readonly number[])[] };
  const f = moving ? set.run[Math.floor(p.animT / 4.4) % set.run.length]! : set.idle[0]!;
  const s = 1 / HERO8_PX;
  const breathe = moving ? 1 : 1 + Math.sin(t * 2.4) * 0.012;
  ctx.save();
  ctx.translate(p.x, p.y + 6 - hop * 0.35);
  ctx.scale(flip * s, s * breathe);
  ctx.drawImage(atlasCiv, f[0]!, f[1]!, f[2]!, f[3]!, -f[4]!, -f[5]!, f[2]!, f[3]!);
  ctx.restore();
  return true;
}


/** Переодевание у ящика: k — от 0 до 1. В первых 4 кадрах ящик нарисован в кадре. */
export function drawGearSprite(ctx: CanvasRenderingContext2D, p: Body, k: number): boolean {
  if (!atlasGear) return false;
  const list = HERO_GEAR.gear;
  const f = list[Math.min(list.length - 1, Math.floor(Math.max(0, k) * list.length))]!;
  const s = 1 / HERO8_PX;
  ctx.save();
  ctx.translate(p.x, p.y + 6);
  ctx.scale(s, s);
  ctx.drawImage(atlasGear, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]);
  ctx.restore();
  return true;
}

/** Кадр переодевания, в котором ящик уже нарисован вместе с героем. */
export function gearHasCrate(k: number): boolean {
  return Math.floor(Math.max(0, k) * HERO_GEAR.gear.length) < 4;
}

/** Армейский ящик на блокпосту. x, y — точка героя рядом с ним (ящик чуть правее и ниже). */
export function drawIntroCrate(ctx: CanvasRenderingContext2D, x: number, y: number): boolean {
  if (!atlasGear) return false;
  const f = HERO_GEAR.crate;
  const s = 1 / HERO8_PX;
  ctx.save();
  ctx.translate(x, y + 6 + INTRO_CRATE_DY);
  ctx.scale(s, s);
  ctx.drawImage(atlasGear, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]);
  ctx.restore();
  return true;
}


/** Когда сменяется кадр рации (доля от всего сообщения): достаёт → у уха → удивлён → опускает. */
const RADIO_AT = [0, 0.12, 0.38, 0.78];

/** Герой слушает рацию. k — от 0 до 1 за всё сообщение. */
export function drawRadioSprite(ctx: CanvasRenderingContext2D, p: Body, k: number): boolean {
  if (!atlasRadio) return false;
  let i = 0;
  for (let n = 0; n < RADIO_AT.length; n++) if (k >= RADIO_AT[n]!) i = n;
  const f = HERO_RADIO[i]!;
  const s = 1 / HERO8_PX;
  ctx.save();
  ctx.translate(p.x, p.y + 6);
  ctx.scale(s, s);
  ctx.drawImage(atlasRadio, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]);
  ctx.restore();
  return true;
}
