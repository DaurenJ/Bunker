// Общие типы, константы и вспомогательные функции симуляции (вынесено из world.ts).
import type { DraftCard, RunStats, WeaponId } from "../types";
import type { EnemyKind } from "../types";
import type { PropType } from "../city/model";


// Неровный край арены: множитель радиуса в зависимости от угла (от ~0.79 до 1)
export function arenaShape(a: number) {
  const s1 = 0.5 + 0.5 * Math.sin(3 * a + 1.3);
  const s2 = 0.5 + 0.5 * Math.sin(5 * a + 4.1);
  const s3 = 0.5 + 0.5 * Math.sin(9 * a + 0.4);
  return 1 - 0.11 * s1 - 0.07 * s2 - 0.035 * s3;
}

export function clampDisk(x: number, y: number, pad: number, radius = ARENA) {
  const d = Math.hypot(x, y);
  const max = Math.max(6, radius * arenaShape(Math.atan2(y, x)) - pad);
  if (d <= max || d === 0) return { x, y };
  const k = max / d;
  return { x: x * k, y: y * k };
}
export const ARENA = 1600;
/** Мост на остров (с юга): ось x, полуширина настила, где начинается у берега и куда уходит. */
export const BRIDGE_X = 0;
export const BRIDGE_HW = 64;
export const BRIDGE_Y0 = Math.round(ARENA * arenaShape(Math.PI / 2)) - 34;
export const BRIDGE_Y1 = BRIDGE_Y0 + 2400;
/** Где обрушится пролёт (от и до). */
export const BRIDGE_GAP0 = BRIDGE_Y0 + 60;
export const BRIDGE_GAP1 = BRIDGE_Y0 + 400;
/** Прямоугольный бункер первой волны. Юг — единственная дверь. */
export const BUNKER_L = -520;
export const BUNKER_R = 520;
export const BUNKER_T = -640;
export const BUNKER_B = 620;
/** Стены бункера: [x0, y0, x1, y1, проёмX, проёмY, ширина проёма]. По ним строятся и столкновения, и картинка. */
export const BUNKER_WALL_LINES: readonly (readonly [number, number, number, number, number, number, number])[] = [
  [BUNKER_L + 20, BUNKER_T + 20, BUNKER_R - 20, BUNKER_T + 20, 0, 0, 0],
  [BUNKER_L + 20, BUNKER_B - 20, BUNKER_R - 20, BUNKER_B - 20, 0, BUNKER_B - 20, 56],
  [BUNKER_L + 20, BUNKER_T + 20, BUNKER_L + 20, BUNKER_B - 20, 0, 0, 0],
  [BUNKER_R - 20, BUNKER_T + 20, BUNKER_R - 20, BUNKER_B - 20, 0, 0, 0],
  [-190, -250, -190, 220, -190, 30, 48],
  [210, -250, 210, BUNKER_B - 20, 210, 140, 48],
  [BUNKER_L + 20, -250, 210, -250, 0, -250, 52],
];
/** Палуба корабля (финал): половина глубины и ограждение [x0, y0, x1, y1] под нарисованный корабль. */
export const SHIP_HALF_Y = 176;
export const SHIP_RAILS: readonly (readonly [number, number, number, number])[] = [
  [-262, -176, 205, -176],
  [205, -176, 352, 6],
  [-262, 176, 268, 176],
  [268, 176, 352, 28],
  [-262, -176, -262, 176],
];
/** Шаг блоков стены и их радиус (столкновения). */
export const WALL_STEP = 30;
export const WALL_R = 16;
/** Туннель между городом и бункером. Север — тьма, юг — выезд. */
/** Стены туннеля для движения: герой подходит к самому основанию стены. */
export const TUNNEL_L = -150;
export const TUNNEL_R = 150;
export const TUNNEL_T = -480;
export const TUNNEL_B = 460;
/** Докуда вниз может уйти герой: туннель тянется за край экрана, зомби приходят ещё ниже. */
export const TUNNEL_FLOOR = TUNNEL_B + 1500;
/** Самый низ туннеля: стены, картинка и место, откуда ещё могут прийти зомби. */
export const TUNNEL_DEEP = TUNNEL_FLOOR + 1200;
/** Туннель наверху перекрыт завалом машин: здесь стоят передние колёса завала, выше не пройти. */
export const TUNNEL_PILE = -270;
/** Бульдозер в туннеле: где стоит (носом к завалу), сколько заводить, где останавливается, сдвинув завал. */
export const DOZER_X = -78;
export const DOZER_Y = -40;
export const DOZER_START_TIME = 4.5;
export const DOZER_STOP_Y = TUNNEL_PILE - 60;
/** Завал: машины столкнулись, проход остаётся справа. */
export const TUNNEL_WRECKS: { x: number; y: number; ang: number; hue: string; len: number }[] = [
  { x: -70, y: -200, ang: 0.15, hue: "#5a5348", len: 96 },
  { x: -10, y: -168, ang: 1.05, hue: "#6a5a48", len: 110 },
  { x: 36, y: -188, ang: -0.4, hue: "#3a3530", len: 78 },
  { x: -48, y: -130, ang: -0.9, hue: "#7a3030", len: 100 },
  { x: 8, y: -78, ang: 0.45, hue: "#2a4e78", len: 112 },
  { x: -62, y: -48, ang: 0.7, hue: "#4a4038", len: 88 },
  { x: -30, y: -22, ang: 1.35, hue: "#3e4638", len: 90 },
  { x: 18, y: 8, ang: -0.25, hue: "#5c584e", len: 104 },
  { x: 42, y: 28, ang: -1.2, hue: "#c4a15a", len: 80 },
  { x: -78, y: 36, ang: 0.35, hue: "#2e3238", len: 92 },
];
/**
 * Пробка в туннеле: отдельные машины, сбившиеся в кучу. Бульдозер бьёт отвалом в нижние (by: "dozer"),
 * те сшибают соседей (by: номер машины, after — через сколько секунд). Каждая отлетает к стене (x1, y1),
 * крутится (spin — полные обороты), а flip — кувыркается в воздухе. Середина остаётся свободной.
 */
export type JamSpec = { type: PropType; x: number; y: number; ang: number; x1: number; y1: number; a1: number; spin: number; dur: number; flip?: boolean; by: "dozer" | number; after: number };
export const TUNNEL_JAM: JamSpec[] = [
  { type: "sedan", x: -66, y: -305, ang: 0.2, x1: -110, y1: -478, a1: -Math.PI / 2, spin: 1, dur: 1.15, flip: true, by: "dozer", after: 0 },
  { type: "taxi", x: 16, y: -314, ang: -0.75, x1: 108, y1: -318, a1: -Math.PI / 2, spin: -1, dur: 0.8, by: 0, after: 0.1 },
  { type: "hatch", x: 82, y: -298, ang: 2.4, x1: 112, y1: -384, a1: Math.PI / 2, spin: 0, dur: 0.75, by: 1, after: 0.12 },
  { type: "van", x: -30, y: -362, ang: 1.0, x1: -110, y1: -420, a1: -Math.PI / 2, spin: 0, dur: 0.9, by: "dozer", after: 0 },
  { type: "police", x: 52, y: -374, ang: -2.2, x1: 108, y1: -452, a1: -Math.PI / 2, spin: 1, dur: 0.95, by: 3, after: 0.14 },
  { type: "suv", x: -58, y: -440, ang: 0.6, x1: -108, y1: -540, a1: Math.PI / 2, spin: 0, dur: 0.85, by: 3, after: 0.26 },
  { type: "pickup", x: 28, y: -456, ang: 2.9, x1: 108, y1: -530, a1: -Math.PI / 2, spin: -1, dur: 1.0, flip: true, by: 4, after: 0.2 },
  { type: "truck", x: -6, y: -540, ang: 0.1, x1: 80, y1: -660, a1: -Math.PI / 2, spin: 0, dur: 1.2, by: 5, after: 0.25 },
];
const SPEC_LEN: Partial<Record<string, number>> = { truck: 176, ambulance: 126 };
/**
 * Брошенные машины вдоль стен туннеля: дорогу впереди перекрыло, люди бросили машины и ушли пешком.
 * Стоят у стен, середина свободна — там едет машина героя и идут зомби.
 */
export const TUNNEL_PARKED: { type: PropType; x: number; y: number; ang: number; hazard: boolean }[] = (() => {
  let seed = 917;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const kinds: PropType[] = ["sedan", "hatch", "suv", "van", "taxi", "pickup", "sedan", "hatch", "police", "suv", "ambulance", "truck"];
  const out: { type: PropType; x: number; y: number; ang: number; hazard: boolean }[] = [];
  let side = rnd() < 0.5 ? -1 : 1;
  // Начинаем ниже бульдозера: у стены, где он стоит, машин нет.
  for (let y = DOZER_Y + 130; y < TUNNEL_DEEP - 120; y += 190 + rnd() * 120) {
    const type = kinds[Math.floor(rnd() * kinds.length)]!;
    const deep = y > TUNNEL_B + 250;
    // Глубже некоторые стоят наискосок — бросили как попало, носом в стену.
    const slant = deep && (type === "sedan" || type === "hatch" || type === "suv") && rnd() < 0.5;
    const up = rnd() < 0.7;
    // Ровно вдоль стены никто не паркуется: небольшой перекос и разный отступ.
    const skew = (rnd() - 0.5) * 0.22;
    const ang = (slant ? (up ? -Math.PI / 2 + side * 0.8 : Math.PI / 2 - side * 0.8) : up ? -Math.PI / 2 : Math.PI / 2) + skew;
    const len = SPEC_LEN[type] ?? 106;
    const x = side * (slant ? 98 : 104 + rnd() * 10);
    out.push({ type, x, y: y + (slant ? 0 : len * 0.12), ang, hazard: !slant && rnd() < 0.35 });
    // Иногда — и на другой стороне рядом, но середина остаётся открытой.
    if (deep && rnd() < 0.25) {
      const t2 = kinds[Math.floor(rnd() * 8)]!;
      out.push({ type: t2, x: -side * (104 + rnd() * 10), y: y + 60 + rnd() * 50, ang: (rnd() < 0.6 ? -Math.PI / 2 : Math.PI / 2) + (rnd() - 0.5) * 0.2, hazard: rnd() < 0.3 });
    }
    side = rnd() < 0.7 ? -side : side;
  }
  return out;
})();
export const PLAYER_R = 16;
export const CULL_R = 3600;

/** Опыт до следующего уровня: первый выбор карты — через полминуты, дальше кривая плавно растёт. */
export const STEP_XP = (level: number) => Math.floor(16 + 16 * Math.max(0, level - 1) ** 1.42);

export type Enemy = {
  alive: boolean;
  kind: EnemyKind;
  /** Зомби-солдат: обычный зомби в форме, каске и разгрузке (только вид). */
  army?: boolean;
  /** Обезьяна уже предупредила о себе звуком. */
  warned?: boolean;
  /** Застрял (упёрся в стену/ящик): сколько секунд, и сколько ещё обходит боком. */
  stuckT?: number;
  /** Отставший: лучшая (наименьшая) дистанция до героя и сколько секунд она не уменьшается. */
  best?: number;
  idleT?: number;
  /** Вылезает из-под земли (с до конца): появился прямо на экране. */
  rise?: number;
  slip?: number;
  /** Поскользнулся на шкурке: сколько ещё лежит; в какую сторону упал. */
  fall?: number;
  fallDir?: number;
  /** Танцует под музыку из машины (сколько ещё). */
  dance?: number;
  /** Сколько секунд подряд далеко от героя (страховка от застрявших). */
  away?: number;
  /** Вожак держит его над головой (сколько ещё) / зомби летит, брошенный Вожаком. */
  held?: number;
  thrown?: { t: number; dur: number; sx: number; sy: number; tx: number; ty: number; h: number; z0: number };
  /** Высота над землёй и вращение (держат, летит). */
  lift?: number;
  spin?: number;
  /** Вожак: до следующего броска. */
  throwCd?: number;
  /** Оторвался от Сгустка (может вернуться в него). */
  fromBlob?: boolean;
  /** Смешная шапка (1..8, 0 — нет): конус, ведро, кастрюля, корона, уточка, колпак, круг, фольга. */
  hat?: number;
  lx?: number;
  ly?: number;
  /** Другой облик (картинка) у обычного зомби: tourist, office, chicken, duck, guy, scientist. */
  look?: string;
  /** Идёт по мосту на остров (пока за берегом — не прижимается к краю острова). */
  bridge?: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  hp: number;
  maxHp: number;
  speed: number;
  dmg: number;
  xp: number;
  flash: number;
  burn: number;
  /** Заряды «Механического подавления» от ракет (до 10): обычные выстрелы героя по этому зомби сильнее. */
  rmark?: number;
  /** Сколько секунд заряды ещё держатся (каждое попадание ракеты обновляет). */
  rmarkT?: number;
  /** Идёт грызть машину, а не героя. */
  car?: boolean;
  kx: number;
  ky: number;
  boss: boolean;
  cd: number;
  phase: number;
  skin: number;
  heading: number;
  cruise: number;
  hide: number;
  bits: number;
  mark: number;
  seen: number;
  prize: number;
  poke: number;
  gag: number;
  /** Гонится за котом (и ещё немного по инерции после). */
  catT?: number;
  told: number;
  gid: number;
  prevX: number;
  prevY: number;
  prevT: number;
  netX: number;
  netY: number;
  netT: number;
  atk: number;
  atkT: number;
  /** Сколько ещё длится бросок зомби на укус (для анимации). */
  bite: number;
  /** Босс замахнулся для удара вплотную (с до удара) — видно кольцо, можно отбежать. */
  swing?: number;
  /** Стоит на месте (готовит приём), с. */
  freeze?: number;
  /** Выдохся / открылся: урон по нему ×2, с. */
  weak?: number;
  /** Поднят кличем Вожака: бежит быстрее, с. */
  rally?: number;
  /** Рывок/выпад уже задел героя (один раз за приём). */
  rushHit?: boolean;
  ax: number;
  ay: number;
  seq: number;
  /** Сколько секунд почти стоит, не доходя до героя. */
  lag: number;
  /** Обход машины: с какой стороны (±1, 0 — нет) и какую машину обходит. */
  detour: number;
  detourProp: number;
};

/** Мини-ракета залпа (способность 1): летит дугой над землёй и сама наводится на зомби. */
export type Missile = {
  /** Летит (false — уже взорвалась, остался тающий дымный след). */
  live: boolean;
  /** Через сколько секунд вылетит из ранца. */
  wait: number;
  x: number;
  y: number;
  /** Высота над землёй (рисуется выше точки x, y). */
  h: number;
  vx: number;
  vy: number;
  vh: number;
  age: number;
  target: Enemy | null;
  /** Куда лететь, если цели нет (или она погибла). */
  tx: number;
  ty: number;
  /** Дымный след: точки в воздухе и сколько им лет. */
  trail: { x: number; y: number; t: number }[];
  puffT: number;
  /** Сколько след ещё тает после взрыва. */
  fade: number;
};

export type Bullet = {
  alive: boolean;
  friend: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  dmg: number;
  ttl: number;
  pierce: number;
  homing: number;
  kind: number;
  owner: number;
  nid: number;
  ox: number;
  oy: number;
  age: number;
  prevX: number;
  prevY: number;
  prevT: number;
  netX: number;
  netY: number;
  netT: number;
};

export type Ally = {
  slot: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  facing: number;
  moveAng: number;
  cruise: number;
  iframes: number;
  hurtT: number;
  shootT: number;
  held: "" | "mg" | "lance";
  heldT: number;
  animT: number;
  dodgeT: number;
  dodgeCd: number;
  dodgeAng: number;
  alive: boolean;
  dying: boolean;
  deadT: number;
  popT: number;
  connected: boolean;
  mx: number;
  my: number;
  dodge: boolean;
  skill: boolean;
  thorns: number;
  wait: number;
  away: boolean;
  xp: number;
  level: number;
  weapons: WeaponState[];
  passives: Record<string, number>;
  damageMul: number;
  cooldownMul: number;
  speedMul: number;
  magnet: number;
  extra: number;
  regen: number;
  rx: number;
  ry: number;
  rvx: number;
  rvy: number;
  have: boolean;
  rt: number;
};

export type Cover = { alive: boolean; x: number; y: number; r: number; hp: number; max: number; hit: number; burn: number; tree: boolean; wall?: boolean; /** Сплошная стена (бункер): пули, молния и огонь сквозь неё не проходят. */ solid?: boolean; /** Решётка: стена для ходьбы, но стрелять сквозь неё можно. */ grate?: boolean; prop?: number; ghost?: boolean; /** Метка выборки из сетки (служебное). */ q?: number };

// Сетка укрытий: в городе их сотни, а зомби, герой и пули проверяют только ближайшие клетки.
const COVER_CELL = 128;
type CoverGrid = { len: number; first: Cover | undefined; last: Cover | undefined; cells: Map<number, Cover[]> };
const coverGrids = new WeakMap<Cover[], CoverGrid>();
let coverStamp = 0;
const cellKey = (ix: number, iy: number) => (ix + 32768) * 65536 + (iy + 32768);

function coverGrid(covers: Cover[]): CoverGrid {
  const g = coverGrids.get(covers);
  // Укрытия не двигаются; список меняется только целиком (новая локация) или добавлением.
  if (g && g.len === covers.length && g.first === covers[0] && g.last === covers[covers.length - 1]) return g;
  const cells = new Map<number, Cover[]>();
  for (const c of covers) {
    const ix0 = Math.floor((c.x - c.r) / COVER_CELL);
    const ix1 = Math.floor((c.x + c.r) / COVER_CELL);
    const iy0 = Math.floor((c.y - c.r) / COVER_CELL);
    const iy1 = Math.floor((c.y + c.r) / COVER_CELL);
    for (let ix = ix0; ix <= ix1; ix++)
      for (let iy = iy0; iy <= iy1; iy++) {
        const k = cellKey(ix, iy);
        let cell = cells.get(k);
        if (!cell) cells.set(k, (cell = []));
        cell.push(c);
      }
  }
  const ng = { len: covers.length, first: covers[0], last: covers[covers.length - 1], cells };
  coverGrids.set(covers, ng);
  return ng;
}

/** Живые укрытия, которые могут задеть круг (x, y, reach) — reach без учёта радиуса укрытия. Порядок — как в списке не гарантирован. */
export function coversNear(covers: Cover[], x: number, y: number, reach: number, out: Cover[]): Cover[] {
  out.length = 0;
  if (covers.length < 24) {
    for (const c of covers) if (c.alive) out.push(c);
    return out;
  }
  // Защита от зависания: сломанные или запредельные координаты укрытий рядом не имеют.
  if (!(Math.abs(x) < 1e5 && Math.abs(y) < 1e5 && reach < 1e4)) return out;
  const g = coverGrid(covers);
  const stamp = ++coverStamp;
  const ix0 = Math.floor((x - reach) / COVER_CELL);
  const ix1 = Math.floor((x + reach) / COVER_CELL);
  const iy0 = Math.floor((y - reach) / COVER_CELL);
  const iy1 = Math.floor((y + reach) / COVER_CELL);
  for (let ix = ix0; ix <= ix1; ix++)
    for (let iy = iy0; iy <= iy1; iy++) {
      const cell = g.cells.get(cellKey(ix, iy));
      if (!cell) continue;
      for (const c of cell) {
        if (c.q === stamp || !c.alive) continue;
        c.q = stamp;
        out.push(c);
      }
    }
  return out;
}

export type SceneryBit = { x: number; y: number; k: number; s: number; hit: number; burn: number; hp: number; max: number; alive: boolean };
export type Gem = { alive: boolean; x: number; y: number; vx: number; vy: number; val: number; mag: boolean; bag: boolean; heart: boolean; age: number };
export type Well = { alive: boolean; x: number; y: number; r: number; ttl: number; dps: number; pull: number };
export type Scorch = { alive: boolean; x: number; y: number; r: number; ttl: number; max: number };
export type Glow = { alive: boolean; x: number; y: number; r: number; life: number; max: number };
export type Turret = {
  alive: boolean;
  x: number;
  y: number;
  ang: number;
  cd: number;
  ttl: number;
  dmg: number;
  level: number;
  hp: number;
  maxHp: number;
  r: number;
  hurt: number;
  iframe: number;
  park: number;
  hop: number;
  /** 0..1: выезд из шахты. */
  rise: number;
  /** Отдача после выстрела, 1 → 0. */
  kick: number;
  /** Сколько секунд турель не получала урон (для саморемонта). */
  calm: number;
};
export type Particle = {
  alive: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  r: number;
  g: number;
  b: number;
  add: boolean;
  grav: number;
};
/** Останки убитого зомби. Ползут друг к другу, сливаются и на 7-м уровне становятся боссом-сгустком. */
export type Remain = {
  alive: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Сколько зомби в сгустке (мелкий — 0.5, обычный — 1, крупный — до 4). */
  mass: number;
  skin: number;
  age: number;
  /** Всплеск при слиянии, 1 → 0: сгусток на миг раздувается. */
  pop: number;
  /** Через сколько секунд выбрать новую цель. */
  re: number;
  /** К кому ползёт: к ближайшему сгустку (null — стоит). */
  tref: Remain | null;
  /** Рывок в босса при его пробуждении. */
  rush: boolean;
  seed: number;
  /** Какие зомби слиплись в этот ком (вид, наряд, цвет) — их тела и видны. */
  bodies: BlobBody[];
};
/** Тело зомби в сгустке/боссе «Сгусток»: каким он был при жизни. */
export type BlobBody = { kind: string; look?: string; army?: boolean; skin: number; seed: number };
/** Тело убитого зомби: красиво падает, лежит и тает. Только для вида, на игру не влияет. */
export type Corpse = {
  alive: boolean;
  x: number;
  y: number;
  r: number;
  skin: number;
  kind: string;
  seed: number;
  age: number;
  life: number;
  /** Направление удара (от героя к зомби). */
  dir: number;
  boss: boolean;
  prize: boolean;
  burn: boolean;
  /** Уровень с боссом-сгустком: тело тает в ком плоти. */
  melt: boolean;
  /** Улетает «звёздочкой»: по дуге, кувыркаясь, вдаль (мультяшная смерть). */
  fly?: boolean;
  /** Доля здоровья перед смертью не нужна: раны рисуются по умолчанию. */
  head: boolean;
};
export type Floater = { alive: boolean; x: number; y: number; vy: number; life: number; text: string; r: number; g: number; b: number; big?: boolean };
/** Оценка за этап. */
export type StageGrade = {
  stage: number;
  letter: "S" | "A" | "B" | "C" | "D";
  bonus: number;
  lines: { key: "hurt" | "combo" | "style"; val: number; pts: number; max: number }[];
};
export type Drop = { alive: boolean; x: number; y: number; kind: GunId };
export type WeaponState = { id: WeaponId; level: number; cd: number; ammo: number; mag: number; /** Подобранное оружие в запасе (не в руках). */ stow?: boolean };
/** Сколько подобранного оружия можно носить (одно в руках, остальное в запасе). */
export const GUN_CARRY = 3;
/**
 * Оружие, которое лежит на земле. Подобрал — герой стреляет только им (пистолет молчит), пока не кончатся патроны.
 * Прокачки у такого оружия нет; новое подобранное заменяет старое.
 */
/** Ящик на блокпосту: на сколько он правее и ниже героя в кадрах переодевания (игровые единицы). */
export const INTRO_CRATE_DX = 27.8;
export const INTRO_CRATE_DY = 5;
/** Сколько длится переодевание, с. */
export const GEAR_TIME = 1.6;
/** Сколько длится сообщение по рации, с. */
export const RADIO_TIME = 3;

export const GUNS = ["lance", "well", "mg", "arc", "gl", "bazooka"] as const;
/** Имена подобранного оружия для надписи над героем при смене. */
export const WEAPON_NAME_RU: Partial<Record<WeaponId, string>> = { lance: "Дробовик", well: "Огнемёт", mg: "Пулемёт", arc: "Шокер", gl: "Гранатомёт", bazooka: "Базука" };
export type GunId = (typeof GUNS)[number];
export const isGun = (id: WeaponId): id is GunId => (GUNS as readonly string[]).includes(id);
/** Патронов в подобранном оружии (у огнемёта — «вдохов» огня, у молнии — разрядов). */
export const GUN_AMMO: Record<GunId, number> = { lance: 16, well: 30, mg: 180, arc: 26, gl: 9, bazooka: 7 };
/** Сила подобранного оружия постоянная (как 3-й уровень раньше). */
export const GUN_LEVEL = 3;
/** Способности: импульс, огненное кольцо, ульта (удар о землю). Перезарядка, сек. */
export const ABILITY_CD = [6, 12, 35] as const;
/** «Умные ракеты»: длительность, сколько ракет, пауза между ними и радиус поиска целей. */
export const SALVO_TIME = 5;
export const SALVO_N = 12;
export const SALVO_GAP = 0.36;
export const SALVO_R = 430;
/** Пассивка: максимум зарядов, прибавка к урону выстрелов за заряд и сколько заряды держатся. */
export const RMARK_MAX = 10;
export const RMARK_BONUS = 0.06;
export const RMARK_TIME = 6;
/** Сколько герой в прыжке перед ударом о землю (сек). */
export const SLAM_AIR = 0.55;
/** Сколько держатся трещины после «Удара», с. */
export const QUAKE_LIFE = 1.6;

export type SimEvent =
  | { type: "sfx"; name: "shot"; gun?: "pistol" | "auto" | "shotgun" | "thud" | "blaster" }
  | { type: "sfx"; name: "boss"; cry?: string }
  | { type: "sfx"; name: "zgroan" | "zhurt" | "zdie" | "zbite"; vol: number; big: boolean }
  | { type: "sfx"; name: "hit" | "explode" | "nade" | "launch" | "toss" | "pickup" | "levelup" | "hurt" | "ape" | "rocket" | "dash" | "dodge" | "stagger" | "wind" | "zap" | "spit" | "pulse" | "ring" | "slam" | "boing" | "apeComing" | "slip" | "alarm" | "sneeze" | "preSneeze" | "meow" | "pant" | "dirt" | "whoosh" | "heal" | "victory" | "flap" | "door" | "engine" | "recharge" }
  | { type: "sfx"; name: "giggle"; big?: boolean }
  | { type: "levelup"; slot: number; cards: DraftCard[] }
  | { type: "gameover"; stats: RunStats }
  | { type: "offerEnd"; slot: number }
  | { type: "boss"; name: string }
  | { type: "feat"; name: "boss" | "ape" | "zone" }
  | { type: "find"; id: string };

export const KIND: Record<
  EnemyKind,
  { hp: number; speed: number; r: number; dmg: number; xp: number; rgb: [number, number, number] }
> = {
  wisp: { hp: 18, speed: 78, r: 13, dmg: 6, xp: 2, rgb: [110, 128, 86] },
  dart: { hp: 12, speed: 130, r: 10, dmg: 6, xp: 2, rgb: [132, 96, 70] },
  brute: { hp: 64, speed: 46, r: 24, dmg: 12, xp: 6, rgb: [92, 102, 72] },
  splitter: { hp: 30, speed: 82, r: 16, dmg: 8, xp: 4, rgb: [120, 108, 78] },
  spitter: { hp: 26, speed: 56, r: 14, dmg: 7, xp: 4, rgb: [108, 92, 70] },
  swarm: { hp: 8, speed: 118, r: 8, dmg: 4, xp: 1, rgb: [140, 124, 88] },
  elite: { hp: 130, speed: 70, r: 22, dmg: 12, xp: 14, rgb: [86, 90, 64] },
  crawler: { hp: 78, speed: 34, r: 18, dmg: 11, xp: 5, rgb: [70, 88, 62] },
  bomber: { hp: 20, speed: 112, r: 13, dmg: 8, xp: 5, rgb: [196, 72, 42] },
  howler: { hp: 40, speed: 62, r: 16, dmg: 8, xp: 6, rgb: [150, 140, 110] },
  titan: { hp: 1100, speed: 32, r: 56, dmg: 18, xp: 90, rgb: [78, 70, 52] },
  hydra: { hp: 980, speed: 48, r: 44, dmg: 14, xp: 80, rgb: [96, 78, 56] },
  core: { hp: 1500, speed: 20, r: 62, dmg: 20, xp: 140, rgb: [70, 62, 46] },
  ape: { hp: 260, speed: 430, r: 14, dmg: 8, xp: 36, rgb: [160, 96, 64] },
  block: { hp: 48, speed: 54, r: 16, dmg: 9, xp: 4, rgb: [120, 108, 90] },
  blob: { hp: 2700, speed: 38, r: 58, dmg: 20, xp: 110, rgb: [120, 52, 66] },
};

/** Бункер в центре арены: площадка, на которую ставится турель (люк чуть выше центра). */
export const BUNKER_X = 0;
export const BUNKER_Y = 0;
/** Площадка турели на крыше нарисованного бункера (вид 3/4). */
export const BUNKER_MOUNT_Y = -64;
/** Через сколько секунд бункер отстроит разрушенную турель. */
export const TURRET_REBUILD = 16;

/** Кинотеатр: центр площадки и границы экрана (рамка + запас на столбы). */
export const CINEMA_X = -680;
export const CINEMA_Y = -260;
export const SCREEN_HALF = 288;
export const SCREEN_TOP = 364;
export const SCREEN_BOTTOM = 30;

/** Площадка кинотеатра: экран, места и пространство, которое деревья не должны закрывать. */
export function inCinemaZone(x: number, y: number, pad = 0) {
  return x > CINEMA_X - SCREEN_HALF - 70 - pad && x < CINEMA_X + SCREEN_HALF + 70 + pad && y > CINEMA_Y - SCREEN_TOP - 30 - pad && y < CINEMA_Y + 180 + pad;
}

/** Ни один зомби не меньше героя: герой ~53 px в высоту, зомби ~1.9 радиуса. */
export const MIN_ZOMBIE_R = 26;

/** Граната: подобрал — две штуки в запасе, бросил обе — граната пропала. */
export const NOVA_STOCK = 2;

export function magFor(id: WeaponId) {
  if (id === "mg") return 100;
  if (id === "bazooka") return 10;
  if (id === "nova") return NOVA_STOCK;
  return -1;
}

export function clipSize(id: "mg" | "gl", level: number) {
  const lv = Math.max(1, Math.min(5, level));
  if (id === "mg") return 100 + (lv - 1) * 80;
  return 5 + (lv - 1) * 4;
}

export function unlocksFromRun(time: number, _kills: number): WeaponId[] {
  const u: WeaponId[] = [];
  if (time >= 50) u.push("mg");
  if (time >= 120) u.push("arc");
  if (time >= 150) u.push("bazooka");
  if (time >= 180) u.push("nova");
  if (time >= 240) u.push("lance");
  if (time >= 360) u.push("well");
  return u;
}

export function mulberry32(a: number) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Начальное состояние героя; тип вынесен отдельно, чтобы модули методов не зависели от класса Sim.
export const makePlayer = () => ({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    hp: 100,
    maxHp: 100,
    iframes: 0,
    facing: 0,
    magnet: 90,
    damageMul: 1,
    cooldownMul: 1,
    speedMul: 1,
    extra: 0,
    regen: 0,
    thorns: 0,
    xp: 0,
    level: 1,
    kills: 0,
    score: 0,
    combo: 0,
    comboT: 0,
    time: 0,
    alive: true,
    dmgDealt: 0,
    dmgTaken: 0,
    novaFlash: 0,
    shootT: 0,
    held: "" as "" | "mg" | "lance",
    heldT: 0,
    animT: 0,
    hurtT: 0,
    popT: 0,
    dying: false,
    deadT: 0,
    dodgeT: 0,
    dodgeCd: 0,
    dodgeAng: 0,
    moveAng: 0,
    cruise: 0,
    eat: 0,
    meal: 0,
    away: false,
  });
export type PlayerState = ReturnType<typeof makePlayer>;

/** Замах босса перед ударом вплотную (с). */
export const BOSS_SWING = 0.6;
/** Насколько дальше касания достаёт удар босса. */
export const SWING_REACH = 22;

/** Сколько длится падение героя на банане (с). */
export const SLIP_TIME = 1.6;

/** Сколько последних зомби уровня считаются «отставшими»: бегут к герою, видны стрелками у края экрана. */
export const LAST_FEW = 4;
/** Сколько зомби вылезает из земли, если появился на виду (с). */
export const RISE_TIME = 0.7;
/** Батарейка бластера: столько выстрелов, потом герой меняет её (SWAP_TIME с не стреляет). */
export const BATT_SHOTS = 30;
export const SWAP_TIME = 0.9;
/** Анимация ранения (с). */
export const HURT_ANIM = 0.45;
/** Посадка в машину / выход из неё по кадрам herocarin (с). */
export const CAR_IN = 1.1;
/** Где стоит герой у водительской двери машины героя (размеры как в render/heroCar: длина 106, ширина 48, сжатие 0.55). */
export function carDoorSpot(x: number, y: number, ang: number): { x: number; y: number } {
  const ca = Math.cos(ang);
  const sa = Math.sin(ang);
  // Левый бок по ходу машины и чуть вперёд к носу — там водительская дверь.
  const side = 48 / 2 + 14;
  const fwd = 106 * 0.08;
  return { x: x + sa * side + ca * fwd, y: y + (-ca * side + sa * fwd) * 0.55 + 4 };
}
