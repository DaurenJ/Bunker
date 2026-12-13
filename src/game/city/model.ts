

// Типы, генерация города, коллизии
// Город: дороги, брошенные машины, баррикады, уличный мусор и здания по краю арены.
// Всё собирается из номера этапа, поэтому каждый город другой, а у игроков в кооперативе — одинаковый.
// Ничего не расставляется «по линейке»: у улиц случайный угол и изгибы, машины стоят вкривь,
// у каждой своя марка, цвет, повреждения и история (пробка, авария, баррикада, парковка).

export type Ctx = CanvasRenderingContext2D;

export type P = [number, number];


export type Circle = { x: number; y: number; r: number };


export type PropType =
  | "hatch"
  | "sedan"
  | "suv"
  | "pickup"
  | "van"
  | "taxi"
  | "police"
  | "ambulance"
  | "truck"
  | "bus"
  | "barrier"
  | "sawhorse"
  | "cone"
  | "dumpster"
  | "lamp"
  | "hydrant"
  | "bin"
  | "bench"
  | "kiosk"
  | "cart"
  | "tires"
  | "crate"
  | "debris"
  | "stopsign"
  | "mailbox"
  | "busstop"
  | "fence"
  | "rubble"
  | "weeds"
  | "pallet"
  /** Рухнувшее здание поперёк улицы (горит). */
  | "collapse"
  /** Провал дороги. */
  | "sinkhole"
  /** Куча мусора в щели между домами. */
  | "junk"
  /** Постройки внутри кварталов (картинки 3/4). */
  | "shop"
  | "house"
  | "gas"
  | "parking"
  | "planters"
  | "slide"
  | "swing"
  | "sandbox"
  /** Брошенный армейский блокпост у въезда (картинки; hue — какая). */
  | "post";


export type CityProp = {
  id: number;
  type: PropType;
  x: number;
  y: number;
  ang: number;
  seed: number;
  /** Цвет краски (индекс в палитре). */
  hue: number;
  /** Повреждения 0..1: 0 цела, >0.85 — выгоревший остов. */
  dmg: number;
  /** Открытая дверь (-1 слева, 1 справа, 0 нет), поднятый капот/багажник. */
  door: number;
  trunk: boolean;
  hood: boolean;
  flat: boolean;
  /** Мигалки у полицейской или скорой. */
  lights: boolean;
  /** Горит прямо сейчас. */
  fire: boolean;
  /** Из твёрдых кругов: их «покрытия» мир заводит у себя, сюда пишутся индексы. */
  solids: Circle[];
  covers: number[];
  /** Особая роль: машина, на которой герой уедет из города в финале. */
  role?: "getaway";
  /** Едет прямо сейчас: 0 стоит, 1 на полном ходу (включает фары и пыль). */
  drive?: number;
  /** Горит от огнемёта ещё столько секунд. */
  burnT?: number;
  /** Машина героя: открыта водительская дверь (садится или выходит). */
  heroDoor?: boolean;
  /** Ширина картинки для завалов и провалов. */
  size?: number;
};


/** Ворота в заборе по краю карты: у каждой дороги, выходящей за границу. */
export type Gate = {
  x: number;
  y: number;
  w: number;
  side: 0 | 1 | 2 | 3;
  exit: boolean;
  open: number;
  /** Чем перекрыт конец улицы: 0 — завал машин, 1 — рухнувшее здание, 2 — провал. Выезд не перекрыт. */
  block: 0 | 1 | 2;
  /** Въезд главной улицы: здесь стоит машина героя, ставим только завал машин. */
  entry: boolean;
};

/** Кусок забора или стены по краю карты: у каждого свой материал, длина и состояние. */
export type WallSeg = { x0: number; y0: number; x1: number; y1: number; kind: number; seed: number };


export type Road = { pts: P[]; w: number; main: boolean; cum: number[]; len: number };


export type Building = {
  x: number;
  y: number;
  w: number;
  d: number;
  rot: number;
  /** С какой стороны карты стоит: 0 север, 1 юг, 2 запад, 3 восток. */
  side?: number;
  h: number;
  seed: number;
  tone: number;
  roof: number;
};


export type Decal = { kind: "skid" | "scorch" | "glass" | "stain"; x: number; y: number; a: number; len: number; seed: number };


export type City = {
  seed: number;
  gen: number;
  roads: Road[];
  props: CityProp[];
  decals: Decal[];
  blocks: Building[];
  /** Пересечения дорог: точки, где разметку не рисуем, а рисуем «зебру». */
  crossings: { x: number; y: number; r: number; a: number }[];
  lot: { x: number; y: number; r: number };
  /** Полуразмеры прямоугольной карты. */
  hw: number;
  hh: number;
  gates: Gate[];
  walls: WallSeg[];
  /** Индекс машины-спасения в props и главной дороги в roads. */
  getaway: number;
  main: number;
};


// ───────── Случайные числа ─────────

export function mulberry(a: number) {
  let s = a >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}


export function hash(i: number) {
  const n = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return n - Math.floor(n);
}


// ───────── Технические данные ─────────

export const SPEC: Record<string, { len: number; wid: number; hp: number }> = {
  hatch: { len: 90, wid: 44, hp: 140 },
  sedan: { len: 106, wid: 46, hp: 150 },
  suv: { len: 110, wid: 51, hp: 170 },
  pickup: { len: 114, wid: 51, hp: 170 },
  van: { len: 118, wid: 53, hp: 180 },
  taxi: { len: 106, wid: 46, hp: 150 },
  police: { len: 108, wid: 47, hp: 160 },
  ambulance: { len: 126, wid: 55, hp: 190 },
  truck: { len: 176, wid: 59, hp: 240 },
  bus: { len: 204, wid: 61, hp: 260 },
};


export const PAINT = ["#c0453a", "#d4b13a", "#3b6ea8", "#4a8a58", "#d8d4c8", "#2b2f36", "#8f949c", "#a85a2a", "#6a4a8a", "#cfd8dc", "#e07a3a", "#7a2a32"];




export function isVehicle(t: PropType) {
  return t in SPEC;
}


function pickVehicle(r: () => number): PropType {
  const x = r();
  if (x < 0.27) return "hatch";
  if (x < 0.55) return "sedan";
  if (x < 0.69) return "suv";
  if (x < 0.77) return "pickup";
  if (x < 0.85) return "van";
  if (x < 0.9) return "taxi";
  if (x < 0.935) return "police";
  if (x < 0.955) return "ambulance";
  if (x < 0.98) return "truck";
  return "bus";
}


// ───────── Дороги ─────────

function mkRoad(pts: P[], w: number, main: boolean): Road {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1]! + Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]));
  return { pts, w, main, cum, len: cum[cum.length - 1]! };
}


export function roadAt(road: Road, s: number): { x: number; y: number; tx: number; ty: number } {
  const t = Math.max(0, Math.min(road.len, s));
  let i = 1;
  while (i < road.pts.length - 1 && road.cum[i]! < t) i++;
  const a = road.pts[i - 1]!;
  const b = road.pts[i]!;
  const seg = road.cum[i]! - road.cum[i - 1]! || 1;
  const k = (t - road.cum[i - 1]!) / seg;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const d = Math.hypot(dx, dy) || 1;
  return { x: a[0] + dx * k, y: a[1] + dy * k, tx: dx / d, ty: dy / d };
}


export function distToRoad(road: Road, x: number, y: number) {
  let best = 1e9;
  for (let i = 1; i < road.pts.length; i++) {
    const a = road.pts[i - 1]!;
    const b = road.pts[i]!;
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const l2 = dx * dx + dy * dy || 1;
    const k = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l2));
    best = Math.min(best, Math.hypot(x - (a[0] + dx * k), y - (a[1] + dy * k)));
  }
  return best;
}


function bendRoad(r: () => number, cx: number, cy: number, th: number, reach: number, bend: number): P[] {
  const tx = Math.cos(th);
  const ty = Math.sin(th);
  const nx = -ty;
  const ny = tx;
  const pts: P[] = [];
  let lat = 0;
  const steps = 6;
  for (let i = 0; i <= steps; i++) {
    const u = -reach + (i / steps) * reach * 2;
    lat += (r() - 0.5) * bend;
    lat *= 0.85;
    pts.push([cx + tx * u + nx * lat, cy + ty * u + ny * lat]);
  }
  return pts;
}


// ───────── Генерация города ─────────

export const LOT_R = 270;


function carCircles(type: PropType, x: number, y: number, ang: number, flat34 = false): Circle[] {
  // Машины 3/4: вдоль y на экране всё сжато (CAR_DEPTH), круги тоже.
  const ky = flat34 ? 0.55 : 1;
  const sp = SPEC[type]!;
  const n = sp.len > 190 ? 4 : sp.len > 140 ? 3 : 2;
  const r = sp.wid * 0.36;
  const span = sp.len * 0.5 - r - 2;
  const out: Circle[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / (n - 1)) * 2 - 1;
    out.push({ x: x + Math.cos(ang) * span * t, y: y + Math.sin(ang) * span * t * ky, r });
  }
  return out;
}


export function generateCity(seed: number, hw: number, hh: number, gen = 1): City {
  const r = mulberry(seed * 7919 + 13);
  const props: CityProp[] = [];
  const decals: Decal[] = [];
  const roads: Road[] = [];
  const taken: Circle[] = [{ x: 0, y: 0, r: 150 }, { x: 0, y: 90, r: 90 }];
  const lot = { x: 0, y: 0, r: LOT_R };
  const inside = (x: number, y: number, m: number) => Math.abs(x) < hw - m && Math.abs(y) < hh - m;

  // Главная улица идёт вдоль карты, чуть в стороне от центра; её концы — въезд и выезд из города.
  const side = r() < 0.5 ? -1 : 1;
  const mx = side * (190 + r() * 230);
  roads.push(mkRoad(bendRoad(r, mx, 0, Math.PI / 2, hh + 150, 36), 214 + r() * 40, true));
  // Поперечные улицы: ровно поперёк карты, на разной высоте и разной ширины.
  const ys = [-(360 + r() * 330), 340 + r() * 340];
  for (const y of ys) roads.push(mkRoad(bendRoad(r, 0, y, 0, hw + 150, 28), 138 + r() * 36, false));
  if (r() < 0.6) roads.push(mkRoad(bendRoad(r, -side * (230 + r() * 280), 0, Math.PI / 2, hh + 150, 22), 92 + r() * 22, false));

  // Пересечения.
  const crossings: City["crossings"] = [];
  for (let i = 0; i < roads.length; i++) {
    for (let j = i + 1; j < roads.length; j++) {
      const A = roads[i]!;
      const B = roads[j]!;
      for (let s = 0; s < A.len; s += 14) {
        const p = roadAt(A, s);
        if (distToRoad(B, p.x, p.y) < 7 && inside(p.x, p.y, -20)) {
          if (!crossings.some((c) => Math.hypot(c.x - p.x, c.y - p.y) < 90)) crossings.push({ x: p.x, y: p.y, r: Math.max(A.w, B.w) * 0.62, a: Math.atan2(p.ty, p.tx) });
          break;
        }
      }
    }
  }

  // Ворота: там, где дорога упирается в границу карты.
  const gates: Gate[] = [];
  roads.forEach((road, ri) => {
    for (const end of [0, 1] as const) {
      let s = end === 0 ? 0 : road.len;
      const step = end === 0 ? 6 : -6;
      for (let k = 0; k < road.len / 6; k++, s += step) {
        const c = roadAt(road, s);
        if (inside(c.x, c.y, 0)) {
          const nearV = Math.abs(Math.abs(c.y) - hh) < Math.abs(Math.abs(c.x) - hw);
          const sd: 0 | 1 | 2 | 3 = nearV ? (c.y < 0 ? 0 : 1) : c.x < 0 ? 2 : 3;
          gates.push({ x: nearV ? c.x : sd === 2 ? -hw : hw, y: nearV ? (sd === 0 ? -hh : hh) : c.y, w: road.w + 40, side: sd, exit: ri === 0 && end === 1, open: 0, block: 0, entry: ri === 0 && end === 0 });
          break;
        }
      }
    }
  });

  // У каждой перекрытой улицы свой завал: по кругу машины, рухнувший дом, провал.
  {
    let k = Math.floor(r() * 3);
    for (const g of gates) {
      if (g.exit) continue;
      g.block = g.entry ? 0 : ((k++ % 3) as 0 | 1 | 2);
    }
  }

  const free = (x: number, y: number, rad: number, margin = 6) => {
    for (const c of taken) if (Math.hypot(c.x - x, c.y - y) < c.r + rad + margin) return false;
    return inside(x, y, 60 + rad);
  };

  /** Настоящие преграды уже поставленных вещей и ширина прохода (герой — 32). */
  const bodies: Circle[] = [];
  const PASS = 40;
  let nid = 1;
  const add = (type: PropType, x: number, y: number, ang: number, o: Partial<CityProp> = {}, force = false): CityProp | null => {
    let solids: Circle[] = [];
    // Машины нарисованы в 8 направлениях — ставим их ровно по одному из них.
    // Угол не округляем: картинка берёт ближайший из 8 видов и чуть наклоняется (drawCar34) — машины стоят вразнобой.
    if (isVehicle(type)) solids = carCircles(type, x, y, ang, o.role !== "getaway");
    else if (type === "barrier") solids = [-1, 0, 1].map((k) => ({ x: x + Math.cos(ang) * 17 * k, y: y + Math.sin(ang) * 17 * k, r: 10 }));
    else if (type === "dumpster") solids = [-1, 1].map((k) => ({ x: x + Math.cos(ang) * 11 * k, y: y + Math.sin(ang) * 11 * k, r: 14 }));
    else if (type === "kiosk") solids = [{ x, y, r: 22 }];
    else if (type === "busstop") solids = [-1, 1].map((k) => ({ x: x + Math.cos(ang) * 24 * k, y: y + Math.sin(ang) * 24 * k, r: 12 }));
    else if (o.solids) solids = o.solids;
    if (!force) for (const c of solids) if (!free(c.x, c.y, c.r, 4)) return null;
    if (!force && solids.length === 0 && !free(x, y, 6, 2)) return null;
    // Между машинами (и ларьками, баками) — либо вплотную нельзя, либо проход шире героя.
    const body = isVehicle(type) ? bodyCircles(type, x, y, ang, o.role === "getaway") : solids;
    if (!force && (isVehicle(type) || type === "dumpster" || type === "kiosk" || type === "busstop")) {
      for (const c of body) for (const b of bodies) if (Math.hypot(c.x - b.x, c.y - b.y) - c.r - b.r < PASS) return null;
    }
    const prop: CityProp = {
      id: nid++,
      type,
      x,
      y,
      ang,
      seed: Math.floor(r() * 1e6),
      hue: Math.floor(r() * PAINT.length),
      dmg: 0,
      door: 0,
      trunk: false,
      hood: false,
      flat: false,
      lights: false,
      fire: false,
      solids,
      covers: [],
      ...o,
    };
    for (const c of solids) taken.push({ ...c });
    bodies.push(...body);
    // Дома и прочее, что ставится позже, тоже не впритык к машине.
    if (isVehicle(type)) for (const c of body) taken.push({ x: c.x, y: c.y, r: c.r + PASS - 6 });
    if (!isVehicle(type) && solids.length === 0) taken.push({ x, y, r: type === "lamp" ? 6 : 8 });
    props.push(prop);
    return prop;
  };

  /** Состояние машины: большинство целые, у остальных своя история. */
  const wear = (type: PropType): Partial<CityProp> => {
    const q = r();
    const dmg = q < 0.5 ? r() * 0.18 : q < 0.78 ? 0.25 + r() * 0.3 : q < 0.93 ? 0.55 + r() * 0.3 : 0.9 + r() * 0.1;
    return {
      dmg,
      door: r() < 0.14 ? (r() < 0.5 ? -1 : 1) : 0,
      trunk: r() < 0.07,
      hood: r() < 0.06,
      flat: r() < 0.12,
      lights: (type === "police" || type === "ambulance") && r() < 0.4,
      fire: dmg > 0.9 && r() < 0.18,
    };
  };

  // Машина, на которой герой уедет: стоит у въезда на главной улице, целая и яркая.
  const main = roads[0]!;
  let getaway = -1;
  {
    const c = roadAt(main, 150 + 190);
    const lane = main.w * 0.375;
    const p = add("sedan", c.x - c.ty * lane, c.y + c.tx * lane, Math.atan2(c.ty, c.tx), { dmg: 0.03, hue: 0, role: "getaway", door: 0, flat: false, hood: false, trunk: false }, true);
    if (p) {
      getaway = props.length - 1;
      p.hue = 0;
    }
  }

  // Армейский блокпост у въезда: здесь герой взял каску, разгрузку и дробовик (см. предысторию).
  // Всё — на левой половине улицы и за обочинами: правая полоса свободна для машины героя.
  {
    // [картинка, вдоль улицы, поперёк (доли полуширины; >1 — за обочиной), ширина, круги-преграды [dx, dy, r]]
    const POST: [number, number, number, number, [number, number, number][]][] = [
      [2, 270, -0.62, 116, [[46, -6, 9]]],
      [7, 235, -1.55, 76, [[0, -14, 22]]],
      [0, 330, -1.35, 130, [[-45, -14, 18], [-15, -14, 18], [15, -14, 18], [45, -14, 18]]],
      [4, 300, -2.75, 150, [[-34, -26, 32], [30, -26, 32]]],
      [1, 420, -1.5, 120, [[-42, -22, 18], [-14, -10, 18], [14, -10, 18], [42, -22, 18]]],
      [3, 225, 1.5, 72, [[0, -20, 26]]],
      [6, 320, 1.6, 78, [[-4, -22, 30]]],
      [0, 410, 1.4, 120, [[-40, -14, 18], [-12, -14, 18], [16, -14, 18], [42, -14, 18]]],
      [5, 300, 2.85, 190, [[-60, -26, 30], [-10, -26, 30], [40, -26, 30], [70, -24, 22]]],
    ];
    for (const [img, along, side, w, circ] of POST) {
      const c = roadAt(main, along);
      const nx = -c.ty;
      const ny = c.tx;
      let off = side * (main.w / 2);
      // Со стороны полосы машины героя — отодвигаем, пока все круги не дальше 46 от её пути.
      if (side > 0) {
        const lane = main.w * 0.375;
        for (const [dx, dy, rr] of circ) {
          const lat = off + dx * nx + dy * ny - lane;
          if (lat < rr + 46) off += rr + 46 - lat;
        }
      }
      const x = c.x + nx * off;
      const y = c.y + ny * off;
      if (!inside(x, y, 50)) continue;
      add("post", x, y, img === 2 && side < 0 ? Math.PI : 0, { dmg: 0, size: w, hue: img, solids: circ.map(([dx, dy, rr]) => ({ x: x + dx, y: y + dy, r: rr })) }, true);
    }
  }

  // Машины вдоль обочин: каждая стоит по-своему.
  for (const road of roads) {
    for (const sd of [-1, 1] as const) {
      let s = 200 + r() * 160;
      while (s < road.len - 200) {
        const gap = 220 + r() * 260;
        s += gap;
        if (s > road.len - 220) break;
        const type = pickVehicle(r);
        const sp = SPEC[type]!;
        const c = roadAt(road, s);
        const nx = -c.ty;
        const ny = c.tx;
        const curb = road.w / 2 - sp.wid / 2 - 4 - r() * 14;
        let lat = sd * curb;
        let ang = Math.atan2(c.ty, c.tx) + (sd > 0 ? Math.PI : 0) + (r() - 0.5) * (r() < 0.2 ? 0.7 : 0.14);
        const q = r();
        if (q < 0.1) lat = sd * (road.w / 2 + sp.wid * 0.12 + r() * 14);
        if (q > 0.95) ang += (r() < 0.5 ? 1 : -1) * (0.7 + r() * 0.5);
        const p = add(type, c.x + nx * lat, c.y + ny * lat, ang, wear(type));
        if (p) s += sp.len * 0.7;
      }
    }
  }

  // Пробки: плотные скопления на полосе, но не ровные ряды.
  for (const road of roads) {
    const jams = road.main ? 1 : 0;
    for (let j = 0; j < jams; j++) {
      const lanes = road.main ? [-0.375, -0.125, 0.125, 0.375] : [-0.25, 0.25];
      const s0 = 360 + r() * Math.max(100, road.len - 1000);
      const jamLen = 160 + r() * 180;
      const lane = lanes[Math.floor(r() * lanes.length)]!;
      const dir = lane < 0 ? 1 : -1;
      let s = s0;
      while (s < s0 + jamLen) {
        s += 70 + r() * 110;
        if (r() < 0.12) continue;
        const type = pickVehicle(r);
        const sp = SPEC[type]!;
        const c = roadAt(road, s);
        const nx = -c.ty;
        const ny = c.tx;
        const lat = lane * road.w + (r() - 0.5) * 18;
        const ang = Math.atan2(c.ty, c.tx) + (dir < 0 ? Math.PI : 0) + (r() - 0.5) * (r() < 0.15 ? 0.9 : 0.12);
        add(type, c.x + nx * lat, c.y + ny * lat, ang, wear(type));
        s += sp.len * 0.35;
      }
    }
  }

  // Аварии: машины сцеплены под острыми углами, следы торможения, битое стекло, гарь.
  const crashes = 1;
  for (let k = 0; k < crashes; k++) {
    const road = roads[Math.floor(r() * roads.length)]!;
    const c = roadAt(road, 420 + r() * Math.max(100, road.len - 1000));
    const base = Math.atan2(c.ty, c.tx);
    const n = 2;
    let placed = 0;
    for (let i = 0; i < n * 3 && placed < n; i++) {
      const type = r() < 0.22 ? "truck" : pickVehicle(r);
      const a = base + (r() - 0.5) * (placed === 0 ? 0.4 : 2.6);
      const ox = (r() - 0.5) * 120;
      const oy = (r() - 0.5) * road.w * 0.55;
      const p = add(type, c.x - c.ty * oy + c.tx * ox, c.y + c.tx * oy + c.ty * ox, a, { ...wear(type), dmg: 0.45 + r() * 0.55, door: r() < 0.4 ? (r() < 0.5 ? -1 : 1) : 0, hood: r() < 0.4 });
      if (p) {
        placed++;
        if (p.dmg > 0.9 && r() < 0.5) p.fire = true;
      }
    }
    for (let i = 0; i < 2; i++) decals.push({ kind: "skid", x: c.x - c.tx * (80 + i * 40), y: c.y - c.ty * (80 + i * 40) + (r() - 0.5) * 40, a: base + (r() - 0.5) * 0.3, len: 70 + r() * 40, seed: r() * 100 });
  }

  // Баррикада на одной из поперечных улиц.
  {
    const road = roads[1 + Math.floor(r() * (roads.length - 1))]!;
    const c = roadAt(road, road.len * (0.3 + r() * 0.4));
    const base = Math.atan2(c.ty, c.tx) + Math.PI / 2 + (r() - 0.5) * 0.5;
    const n = 3;
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * 2 - 1;
      const px = c.x + Math.cos(base) * t * road.w * 0.46 + (r() - 0.5) * 16;
      const py = c.y + Math.sin(base) * t * road.w * 0.46 + (r() - 0.5) * 16;
      const q = r();
      if (q < 0.7) add("barrier", px, py, base + Math.PI / 2 + (r() - 0.5) * 0.4);
    }
  }

  // Редкие фонари. Мелкие вещи на тротуаре не ставим: из-за них улицу не видно.
  for (const road of roads) {
    if (!road.main) continue;
    for (const sd of [-1, 1] as const) {
      let s = 320;
      while (s < road.len - 320) {
        s += 640;
        const c = roadAt(road, s);
        const lx = c.x - c.ty * sd * (road.w / 2 + 26);
        const ly = c.y + c.tx * sd * (road.w / 2 + 26);
        // Фонарь «смотрит» на дорогу: туда указывает его рука.
        add("lamp", lx, ly, Math.atan2(c.y - ly, c.x - lx), { dmg: 0 });
      }
    }
  }

  // Понемногу на главной: скамейка, урна, гидрант.
  {
    const road = roads[0]!;
    let s = 520;
    let n = 0;
    while (s < road.len - 520 && n < 6) {
      s += 560;
      const c = roadAt(road, s);
      const sd = n % 2 === 0 ? 1 : -1;
      const x = c.x - c.ty * sd * (road.w / 2 + 30);
      const y = c.y + c.tx * sd * (road.w / 2 + 30);
      const q = n % 3;
      if (q === 0) add("bench", x, y, Math.atan2(c.ty, c.tx));
      else if (q === 1) add("bin", x, y, 0);
      else add("hydrant", x, y, 0);
      n++;
    }
  }
  let weeds = 0;
  for (let i = 0; i < 40 && weeds < 8; i++) {
    const x = (r() * 2 - 1) * (hw - 100);
    const y = (r() * 2 - 1) * (hh - 100);
    let nearRoad = false;
    for (const road of roads) if (distToRoad(road, x, y) < road.w / 2 + 40) nearRoad = true;
    if (nearRoad || Math.hypot(x, y) < 180) continue;
    add("weeds", x, y, r() * 6);
    weeds++;
  }

  // Площадка в центре: парковка с неполными рядами и забытыми вещами.
  for (let i = 0; i < 4; i++) {
    const a = r() * Math.PI * 2;
    const rad = 175 + r() * 90;
    const type = pickVehicle(r);
    if (type === "bus" || type === "truck") continue;
    add(type, Math.cos(a) * rad, Math.sin(a) * rad, a + Math.PI / 2 + (r() - 0.5) * 0.9, wear(type));
  }

  // Концы улиц: у выезда пара брошенных машин сбоку (полоса свободна), остальные перекрыты завалами.
  for (const g of gates) {
    const inward = g.side === 0 ? [0, 1] : g.side === 1 ? [0, -1] : g.side === 2 ? [1, 0] : [-1, 0];
    const along = [-inward[1]!, inward[0]!];
    const at = (dist: number, off: number) => ({ x: g.x + inward[0]! * dist + along[0]! * off, y: g.y + inward[1]! * dist + along[1]! * off });
    const alongA = Math.atan2(along[1]!, along[0]!);
    if (g.exit) {
      for (let i = 0, placed = 0; i < 8 && placed < 1; i++) {
        const off = (r() - 0.5) * g.w * 1.7;
        if (Math.abs(off) < g.w * 0.55) continue;
        const q = at(70 + r() * 150, off);
        const type = pickVehicle(r);
        if (add(type, q.x, q.y, alongA + (r() - 0.5) * 0.9, { ...wear(type), dmg: 0.4 + r() * 0.6 })) placed++;
      }
      continue;
    }
    if (g.block === 0) {
      // Завал машин — на самом краю, в проёме между домами (внутри улица свободна), пара горит.
      let fires = 0;
      for (let i = 0; i < 7; i++) {
        const q = at(-30 + r() * 40, ((i / 6) * 2 - 1) * g.w * 0.5);
        const type = r() < 0.25 ? "bus" : r() < 0.4 ? "truck" : pickVehicle(r);
        add(type, q.x, q.y, alongA + (r() - 0.5) * 1.6, { ...wear(type), dmg: 0.6 + r() * 0.4 }, true);
      }
      for (let i = 0, placed = 0; i < 24 && placed < 2; i++) {
        const q = at(30 + r() * 40, (r() - 0.5) * g.w * 0.9);
        const type = r() < 0.15 ? "truck" : pickVehicle(r);
        const burn = fires < 2 && r() < 0.5;
        const p = add(type, q.x, q.y, alongA + (r() - 0.5) * 2.4, { ...wear(type), dmg: burn ? 0.92 : 0.45 + r() * 0.5, fire: burn, door: r() < 0.4 ? (r() < 0.5 ? -1 : 1) : 0 });
        if (p) {
          placed++;
          if (burn) fires++;
        }
      }
      continue;
    }
    const horizontal = g.side < 2;
    if (g.block === 1) {
      // Рухнувший дом: гора обломков через край карты, горит; рядом пара сгоревших машин.
      // Картинки не поворачиваем (вид 3/4): на боковых краях две кучи одна над другой.
      // Высота картинки кучи ≈ 0.45 ширины. Куча целиком внутри карты, задним краем у границы.
      const piles = horizontal ? [0] : [-0.3, 0.3];
      for (const k of piles) {
        const size = horizontal ? Math.max(320, g.w * 1.5) : Math.max(230, g.w * 1.15);
        // Куча лежит в проёме между домами, на самом краю карты: дорога за краем упирается в неё.
        const deep = horizontal ? size * 0.02 : size * 0.12;
        const c = at(deep, k * g.w);
        const solids: Circle[] = [];
        for (let j = -1; j <= 1.001; j += 0.25) {
          const q = horizontal ? at(deep, j * size * 0.4) : at(deep + j * size * 0.4, k * g.w);
          solids.push({ x: q.x, y: q.y, r: size * 0.15 });
        }
        add("collapse", c.x, c.y, 0, { dmg: 0, fire: true, size, hue: horizontal ? 0 : 1, solids }, true);
      }
      continue;
    }
    // Провал: яма во всю ширину дороги прямо у края, вокруг трещины.
    {
      const size = g.w * 1.4;
      const rx = size * 0.42;
      const ry = rx / 1.4;
      const c = at((horizontal ? ry : rx) * 0.25, 0);
      const solids: Circle[] = [];
      for (let j = -1; j <= 1.001; j += 0.25) solids.push({ x: c.x + j * (rx - ry * 0.5), y: c.y, r: ry * 0.85 * Math.sqrt(1 - j * j * 0.5) });
      add("sinkhole", c.x, c.y, 0, { dmg: 0, size, solids }, true);
      // На боковых краях яма идёт вдоль дороги — тротуары по бокам перекрываем кучами мусора.
      if (!horizontal) {
        for (const sd of [-1, 1]) {
          const j = at(10, sd * (g.w / 2 + 6));
          add("junk", j.x, j.y, 0, { dmg: 0, size: 74, hue: sd > 0 ? 1 : 0, solids: [{ x: j.x, y: j.y - 10, r: 30 }, { x: j.x + (g.side === 2 ? 34 : -34), y: j.y - 10, r: 26 }] }, true);
        }
      }
    }
  }

  // Кварталы: вместо пустых газонов — магазины, домики, заправка, киоски, остановки, площадки, парковки.
  // Картинки не поворачиваются (вид 3/4): основание — нижний край картинки в точке (x, y).
  {
    // [вид, ширина, высота картинки (доли ширины), твёрдый ли]
    const KINDS: [PropType, number, number, boolean][] = [
      ["shop", 210, 0.56, true],
      ["house", 230, 0.54, true],
      ["gas", 200, 0.6, true],
      ["kiosk", 84, 0.87, true],
      ["busstop", 120, 0.64, true],
      ["parking", 200, 0.63, false],
      ["planters", 150, 0.6, true],
    ];
    const clearOfRoads = (x0: number, y0: number, x1: number, y1: number) => {
      for (const road of roads) {
        const need = road.w / 2 + 46;
        for (const [qx, qy] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1], [(x0 + x1) / 2, (y0 + y1) / 2], [(x0 + x1) / 2, y0], [(x0 + x1) / 2, y1], [x0, (y0 + y1) / 2], [x1, (y0 + y1) / 2]] as const) {
          if (distToRoad(road, qx, qy) < need) return false;
        }
      }
      return true;
    };
    const spots: P[] = [];
    for (let gy = -hh + 200; gy < hh - 60; gy += 60) for (let gx = -hw + 140; gx < hw - 140; gx += 60) spots.push([gx + (r() - 0.5) * 30, gy + (r() - 0.5) * 30]);
    for (let i = spots.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [spots[i], spots[j]] = [spots[j]!, spots[i]!];
    }
    let placed = 0;
    let k = Math.floor(r() * KINDS.length);
    // Картинки построек целиком (с крышей) и их вид: не налезают друг на друга, между ними проход,
    // одинаковые не стоят рядом — иначе ряд «под копирку».
    const lots: { x0: number; y0: number; x1: number; y1: number; type: PropType; x: number; y: number }[] = [];
    const lotOk = (type: PropType, x: number, y: number, w: number, h: number) => {
      for (const q of lots) {
        if (x - w / 2 < q.x1 + 70 && x + w / 2 > q.x0 - 70 && y - h < q.y1 + 70 && y > q.y0 - 70) return false;
        if (q.type === type && Math.hypot(q.x - x, q.y - y) < 620) return false;
      }
      return true;
    };
    for (const [x, y] of spots) {
      if (placed >= 16) break;
      // Подбираем вид, который здесь не повторится рядом.
      let pick = -1;
      for (let tries = 0; tries < KINDS.length; tries++) {
        const [ty, ww, hk0] = KINDS[(k + tries) % KINDS.length]!;
        if (lotOk(ty, x, y, ww, ww * hk0)) {
          pick = (k + tries) % KINDS.length;
          break;
        }
      }
      if (pick < 0) continue;
      const [type, w, hk, solid] = KINDS[pick]!;
      const h = w * hk;
      if (Math.hypot(x, y - h / 2) < LOT_R + 120) continue;
      if (!clearOfRoads(x - w / 2 - 10, y - h - 10, x + w / 2 + 10, y + 14)) continue;
      // Твёрдое основание: ряды кругов по низу фасада и глубже под крышей.
      const solids: Circle[] = [];
      if (solid) {
        const cr = Math.min(26, h * 0.32);
        const n = Math.max(2, Math.round(w / (cr * 1.5)));
        for (const depth of [0.22, 0.6]) {
          for (let i = 0; i < n; i++) solids.push({ x: x - w / 2 + cr * 0.7 + ((w - cr * 1.4) * i) / (n - 1), y: y - h * depth, r: cr });
        }
      }
      const p = add(type, x, y, 0, { dmg: 0, size: w, solids, hue: Math.floor(r() * 4) });
      if (!p) continue;
      if (!solid) taken.push({ x, y: y - h / 2, r: w * 0.5 });
      lots.push({ x0: x - w / 2, y0: y - h, x1: x + w / 2, y1: y, type, x, y });
      placed++;
      k = pick + 1 + Math.floor(r() * 3);
    }
    // Детская площадка: горка, качели, песочница рядом.
    for (const [x, y] of spots) {
      if (Math.hypot(x, y) < LOT_R + 140 || !clearOfRoads(x - 110, y - 110, x + 110, y + 20)) continue;
      const a = add("swing", x, y - 40, 0, { dmg: 0, size: 80, solids: [{ x: x - 30, y: y - 50, r: 10 }, { x: x + 30, y: y - 50, r: 10 }] });
      if (!a) continue;
      add("slide", x - 80, y, 0, { dmg: 0, size: 40, solids: [{ x: x - 80, y: y - 14, r: 14 }] }, true);
      add("sandbox", x + 70, y + 10, 0, { dmg: 0, size: 64, solids: [] }, true);
      break;
    }
  }

  // Дома стоят ровными рядами вплотную к границе, лицом к городу. Проёмы дорог оставлены под ворота.
  const blocks: Building[] = [];
  // Дома стоят вплотную к краю карты: между газоном и стеной нет недоступной полосы.
  const GAP = -6;
  const gapAt = (sd: number, t: number) => gates.some((g) => g.side === sd && Math.abs((sd < 2 ? g.x : g.y) - t) < g.w / 2 - 6);
  // Дом (с учётом высоты) целиком накрывает проём дороги.
  const crossesGap = (sd: number, a: number, b: number) => gates.some((g) => g.side === sd && a < (sd < 2 ? g.x : g.y) && b > (sd < 2 ? g.x : g.y));
  // Где начинается следующий проём дороги после t (null — проёмов дальше нет).
  const nextGap = (sd: number, t: number) => {
    let best: number | null = null;
    for (const g of gates) {
      if (g.side !== sd) continue;
      const st = (sd < 2 ? g.x : g.y) - g.w / 2 + 6;
      if (st > t && (best === null || st < best)) best = st;
    }
    return best;
  };
  // ring 0 — дома у края карты; ring 1–2 — ряды за ними, чтобы за краем был город, а не пустота.
  const row = (sd: 0 | 1 | 2 | 3, ring = 0) => {
    const horizontal = sd < 2;
    const out = ring * 300;
    const span = (horizontal ? hw + 330 : hh + 20) + out;
    const depth = 230 + r() * 50;
    let t = -span;
    let prev: Building | null = null;
    while (t < span) {
      let w = 150 + r() * 120;
      // Улицы узкие: дом перед дорогой тянется до самой дороги, без пустого асфальта.
      const gs = nextGap(sd, t);
      if (gs !== null && t + w > gs - 2) {
        const room = gs - 2 - t;
        if (room >= 70) w = room;
        else if (room > 0 && prev) {
          // Места на новый дом мало — дотягиваем предыдущий.
          if (horizontal) {
            prev.w += room;
            prev.x += room / 2;
          } else {
            prev.d += room;
            prev.y += room / 2;
          }
          t += room;
          prev = null;
          continue;
        }
      }
      const mid = t + w / 2;
      const h = 80 + r() * 160;
      // На боковых краях дом в виде 3/4 рисуется выше себя на высоту h: он не должен закрывать дорогу.
      const top = horizontal ? t : t - h;
      if (gapAt(sd, mid) || gapAt(sd, t) || gapAt(sd, t + w) || gapAt(sd, top) || gapAt(sd, (top + t) / 2) || crossesGap(sd, top, t + w)) {
        // Мелкий шаг: дом встаёт вплотную к дороге, без пустого асфальта рядом.
        t += 8;
        prev = null;
        continue;
      }
      const d = depth + (r() - 0.5) * 40;
      let x: number;
      let y: number;
      let bw: number;
      let bd: number;
      if (sd === 0) {
        bw = w;
        bd = d;
        x = mid;
        y = -hh - GAP - d / 2 - out;
      } else if (sd === 1) {
        bw = w;
        bd = d;
        x = mid;
        y = hh + GAP + h + d / 2 + out;
      } else {
        bw = d;
        bd = w;
        x = sd === 2 ? -hw - GAP - d / 2 - out : hw + GAP + d / 2 + out;
        y = mid;
      }
      prev = { x, y, w: bw, d: bd, rot: 0, side: sd, h, seed: Math.floor(r() * 1e6), tone: Math.floor(r() * 6), roof: Math.floor(r() * 5) };
      blocks.push(prev);
      // Перед дорогой щели нет: следующий дом (или этот же) дойдёт до неё вплотную.
      const near = nextGap(sd, t + w);
      const gap = r() < 0.55 || (near !== null && near - (t + w) < 110) ? 0 : 6 + r() * 30;
      t += w + gap;
      // Щель между домами завалена мусором — ясно, почему туда не пройти.
      if (ring === 0 && gap > 0 && !gapAt(sd, t - gap / 2) && Math.abs(t) < (horizontal ? hw : hh)) {
        const m = t - gap / 2;
        const jx = horizontal ? m : sd === 2 ? -hw - 14 : hw + 14;
        const jy = horizontal ? (sd === 0 ? -hh - 14 : hh + 14) : m;
        add("junk", jx, jy, 0, { dmg: 0, size: 56 + r() * 16, hue: Math.floor(r() * 2), solids: [] }, true);
      }
    }
  };
  for (const ring of [0, 1, 2]) {
    row(0, ring);
    row(1, ring);
    row(2, ring);
    row(3, ring);
  }

  // Забора нет: край города — стены домов. Только у ворот выезда короткие куски забора до соседних домов.
  const walls: WallSeg[] = [];
  for (const g of gates) {
    if (!g.exit) continue;
    const horizontal = g.side < 2;
    for (const sd of [-1, 1]) {
      // Забор от столба ворот до ближайшего дома.
      const a = g.w / 2;
      const b = g.w / 2 + 50;
      if (horizontal) walls.push({ x0: g.x + sd * a, y0: g.y, x1: g.x + sd * b, y1: g.y, kind: 0, seed: Math.floor(r() * 1e6) });
      else walls.push({ x0: g.x, y0: g.y + sd * a, x1: g.x, y1: g.y + sd * b, kind: 0, seed: Math.floor(r() * 1e6) });
    }
  }

  // Следы бегства на блокпосту: брошенные вещи (мелкие, без преград). Ставим в самом конце,
  // чтобы не сдвигать случайную раскладку остального города.
  {
    const LITTER: [number, number, number, number][] = [
      [13, 300, -0.55, 80],
      [8, 285, -0.3, 44],
      [9, 335, -0.78, 26],
      [10, 245, -1.15, 40],
      [11, 400, -0.9, 52],
      [12, 445, -0.45, 34],
    ];
    for (const [img, along, side, w] of LITTER) {
      const c = roadAt(main, along);
      const x = c.x - c.ty * side * (main.w / 2);
      const y = c.y + c.tx * side * (main.w / 2);
      if (!inside(x, y, 50)) continue;
      add("post", x, y, 0, { dmg: 0, size: w, hue: img, solids: [] }, true);
    }
  }

  // Аварийная полоса (в самом конце, после всех машин и мусора): путь машины-спасения по всей главной улице расчищен, чтобы в финале она ехала по улице, а не сквозь пробку.
  if (getaway >= 0) {
    const car = props[getaway]!;
    const lane = main.w * -0.375; // та же полоса, что GETAWAY_LANE в sim/locations.ts
    const path: P[] = [];
    for (let s = 0; s <= main.len; s += 16) {
      const c = roadAt(main, s);
      path.push([c.x - c.ty * lane, c.y + c.tx * lane]);
    }
    const near = (x: number, y: number, rad: number) => {
      for (const q of path) if (Math.hypot(q[0] - x, q[1] - y) < rad + 40) return true;
      return false;
    };
    // Завал на въезде (откуда герой пришёл) не трогаем: машина-спасение туда не едет, а дорога должна быть перекрыта целиком.
    const ent = gates.find((g) => g.entry);
    const atEntry = (p: CityProp) => {
      if (!ent) return false;
      const deep = ent.side === 0 ? p.y - ent.y : ent.side === 1 ? ent.y - p.y : ent.side === 2 ? p.x - ent.x : ent.x - p.x;
      const off = ent.side < 2 ? p.x - ent.x : p.y - ent.y;
      return deep < 110 && Math.abs(off) < ent.w * 0.75;
    };
    const keep = props.filter((p) => p === car || atEntry(p) || !(p.solids.length ? p.solids.some((s) => near(s.x, s.y, s.r)) : near(p.x, p.y, 6)));
    props.length = 0;
    props.push(...keep);
    getaway = props.indexOf(car);
  }

  return { seed, gen, roads, props, decals, blocks, crossings, lot, hw, hh, gates, walls, getaway, main: 0 };
}


/**
 * Круги на место машины на земле. Машины нарисованы в 3/4: по y всё сжато (как тень под машиной),
 * поэтому и преграда сжата — иначе спереди и сзади торчала невидимая стена и между машинами не пройти.
 * Машина героя нарисована сверху — у неё без сжатия.
 */
function vehicleBlock(p: CityProp): Circle[] {
  return SPEC[p.type] ? bodyCircles(p.type, p.x, p.y, p.ang, p.role === "getaway") : p.solids;
}

function bodyCircles(type: PropType, x: number, y: number, ang: number, topDown: boolean): Circle[] {
  const sp = SPEC[type]!;
  const D = topDown ? 1 : 0.55;
  const ca = Math.cos(ang);
  const sa = Math.sin(ang);
  const ul = Math.hypot(ca, sa * D) || 1;
  const ux = ca / ul;
  const uy = (sa * D) / ul;
  const r = (sp.wid / 2) * Math.hypot(sa, ca * D) * 1.05 + 2;
  const reach = Math.max(0, (sp.len / 2) * ul - r * 0.6);
  const step = Math.max(8, r * 0.8);
  const n = Math.max(2, Math.round((reach * 2) / step) + 1);
  const out: Circle[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / (n - 1)) * 2 - 1;
    out.push({ x: x + ux * reach * t, y: y + uy * reach * t, r });
  }
  return out;
}


/** Постройки кварталов — неразрушимые. */
const BUILT = new Set<PropType>(["post", "shop", "house", "gas", "kiosk", "busstop", "planters", "slide", "swing", "sandbox", "parking"]);

/** Твёрдые «покрытия» для мира: круги машин и баррикад. */
export function citySolids(city: City) {
  const out: { x: number; y: number; r: number; hp: number; prop: number; ghost: boolean }[] = [];
  city.props.forEach((p, i) => {
    const fixed = p.type === "collapse" || p.type === "sinkhole" || p.type === "junk" || BUILT.has(p.type);
    const hp = SPEC[p.type]?.hp ?? (fixed ? 1e9 : p.type === "barrier" ? 400 : p.type === "dumpster" ? 120 : 90);
    const veh = isVehicle(p.type);
    const circles = veh ? vehicleBlock(p) : p.solids;
    for (const c of circles) out.push({ x: c.x, y: c.y, r: c.r, hp, prop: i, ghost: veh });
  });
  return out;
}
