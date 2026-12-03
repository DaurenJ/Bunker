// Звук выстрела, просчитанный заранее (как запись), а не собранный на лету из генераторов.
// Слои, как у настоящего выстрела в играх: щелчок, хлёсткий треск, удар «в грудь»,
// лязг затвора и эхо улицы. Чистые функции: работают и в браузере, и в node (для прослушки).

export type GunKind = "rifle" | "auto" | "pistol" | "shotgun" | "thud";

type Spec = {
  /** Длина звука, с. */
  len: number;
  crack: number;
  crackHp: number;
  crackTau: number;
  body: number;
  bodyLp: number;
  bodyTau: number;
  thump: number;
  thumpF: number;
  thumpTau: number;
  mech: number;
  mechAt: number;
  tail: number;
  tailTau: number;
  tailLp: number;
  slap: number;
  drive: number;
};

const SPECS: Record<GunKind, Spec> = {
  // Основное оружие героя — штурмовая винтовка: плотный хлопок и эхо.
  rifle: { len: 0.95, crack: 2.4, crackHp: 1700, crackTau: 0.009, body: 0.85, bodyLp: 950, bodyTau: 0.04, thump: 0.5, thumpF: 190, thumpTau: 0.045, mech: 0.16, mechAt: 0.045, tail: 0.2, tailTau: 0.26, tailLp: 1400, slap: 0.28, drive: 1.7 },
  // Очередь: короче и суше, чтобы частые выстрелы не сливались в кашу.
  auto: { len: 0.6, crack: 2.2, crackHp: 1900, crackTau: 0.007, body: 0.75, bodyLp: 1100, bodyTau: 0.03, thump: 0.42, thumpF: 200, thumpTau: 0.035, mech: 0.12, mechAt: 0.035, tail: 0.13, tailTau: 0.16, tailLp: 1500, slap: 0.18, drive: 1.6 },
  pistol: { len: 0.7, crack: 2.4, crackHp: 2200, crackTau: 0.008, body: 0.6, bodyLp: 1300, bodyTau: 0.028, thump: 0.35, thumpF: 220, thumpTau: 0.045, mech: 0.2, mechAt: 0.04, tail: 0.14, tailTau: 0.2, tailLp: 1700, slap: 0.22, drive: 1.5 },
  shotgun: { len: 1.2, crack: 2.0, crackHp: 1200, crackTau: 0.014, body: 1.1, bodyLp: 700, bodyTau: 0.075, thump: 0.7, thumpF: 160, thumpTau: 0.07, mech: 0.0, mechAt: 0, tail: 0.26, tailTau: 0.36, tailLp: 1100, slap: 0.32, drive: 1.9 },
  thud: { len: 0.6, crack: 0.25, crackHp: 900, crackTau: 0.01, body: 0.9, bodyLp: 500, bodyTau: 0.05, thump: 1.1, thumpF: 110, thumpTau: 0.09, mech: 0.1, mechAt: 0.06, tail: 0.08, tailTau: 0.18, tailLp: 800, slap: 0.1, drive: 1.4 },
};

/** Детерминированный шум: одинаковый звук при одинаковом seed. */
function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) / 4294967296) * 2 - 1;
  };
}

/** Двухполюсный фильтр (biquad), коэффициенты по RBJ. */
function biquad(type: "lp" | "hp" | "bp", f: number, q: number, sr: number) {
  const w = (2 * Math.PI * Math.min(f, sr * 0.45)) / sr;
  const cs = Math.cos(w);
  const al = Math.sin(w) / (2 * q);
  let b0: number;
  let b1: number;
  let b2: number;
  if (type === "lp") {
    b0 = (1 - cs) / 2;
    b1 = 1 - cs;
    b2 = b0;
  } else if (type === "hp") {
    b0 = (1 + cs) / 2;
    b1 = -(1 + cs);
    b2 = b0;
  } else {
    b0 = al;
    b1 = 0;
    b2 = -al;
  }
  const a0 = 1 + al;
  const a1 = -2 * cs;
  const a2 = 1 - al;
  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  return (x: number) => {
    const y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
    x2 = x1;
    x1 = x;
    y2 = y1;
    y1 = y;
    return y;
  };
}

/** Один вариант выстрела: стерео (левый, правый). */
export function renderGun(kind: GunKind, sr: number, seed: number): [Float32Array, Float32Array] {
  const sp = SPECS[kind];
  const n = Math.floor(sp.len * sr);
  const r = rng(seed * 7919 + kind.length * 131);
  // Небольшой разброс от выстрела к выстрелу.
  const v = (a: number) => a * (1 + r() * 0.08);
  const dry = new Float32Array(n);

  const crackF = biquad("hp", v(sp.crackHp), 0.7, sr);
  const crackP = biquad("bp", v(3200), 0.9, sr);
  const bodyF = biquad("lp", v(sp.bodyLp), 0.9, sr);
  const bodyF2 = biquad("lp", v(sp.bodyLp) * 1.3, 0.7, sr);
  const crackTau = v(sp.crackTau);
  const bodyTau = v(sp.bodyTau);
  const thumpTau = v(sp.thumpTau);
  const thumpF = v(sp.thumpF);
  let phase = 0;
  // Затухания — умножением, без exp на каждый отсчёт (так в разы быстрее на телефоне).
  const dc = Math.exp(-1 / (crackTau * sr));
  const db = Math.exp(-1 / (bodyTau * sr));
  const dt = Math.exp(-1 / (thumpTau * sr));
  const df = Math.exp(-1 / (0.02 * sr));
  const dm = Math.exp(-1 / (0.006 * sr));
  const dmn = Math.exp(-1 / (0.0015 * sr));
  let ec = 1;
  let eb = 1;
  let et = 1;
  let ef = 1;
  let em = 1;
  let emn = 1;
  const mechAt = Math.floor(sp.mechAt * sr);
  const mechEnd = mechAt + Math.floor(0.045 * sr);
  // Звон затвора: три затухающих тона металла.
  const ring = [v(2700), v(4300), v(6400)].map((f) => (2 * Math.PI * f) / sr);
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const nz = r();
    let s = 0;
    // Щелчок — первые полторы миллисекунды.
    if (t < 0.0015) s += nz * (1 - t / 0.0015) * 1.2;
    // Треск: резкий верх. Атака 0.4 мс, иначе слышен «пук».
    const att = t < 0.0004 ? t / 0.0004 : 1;
    const cr = crackF(nz);
    s += (cr * 0.7 + crackP(cr) * 0.6) * att * ec * sp.crack;
    // Тело: мясистый низ-середина.
    s += bodyF2(bodyF(nz)) * 3.2 * att * eb * sp.body;
    // Удар в грудь: синус, частота быстро падает.
    const f = 62 + (thumpF - 62) * ef;
    phase += (2 * Math.PI * f) / sr;
    s += Math.sin(phase) * (t < 0.001 ? t / 0.001 : 1) * et * sp.thump;
    ec *= dc;
    eb *= db;
    et *= dt;
    ef *= df;
    // Затвор.
    if (sp.mech > 0 && i >= mechAt && i < mechEnd) {
      const k = i - mechAt;
      let m = nz * 0.5 * emn;
      for (let j = 0; j < ring.length; j++) m += Math.sin(ring[j]! * k) * (0.5 / (j + 1));
      s += m * em * sp.mech;
      em *= dm;
      emn *= dmn;
    }
    dry[i] = s;
  }

  // Эхо улицы: два отражения от стен и мягкий хвост — у каждого канала свой.
  const out: [Float32Array, Float32Array] = [new Float32Array(n), new Float32Array(n)];
  for (let ch = 0; ch < 2; ch++) {
    const o = out[ch]!;
    const rn = rng(seed * 104729 + ch * 7 + 3);
    const tailF = biquad("lp", sp.tailLp * (ch ? 0.9 : 1.1), 0.7, sr);
    const tailF2 = biquad("lp", sp.tailLp * 0.8, 0.7, sr);
    const slapF = biquad("lp", 1800, 0.7, sr);
    const slapF2 = biquad("lp", 900, 0.7, sr);
    const d1 = Math.floor((ch ? 0.097 : 0.083) * sr);
    const d2 = Math.floor((ch ? 0.171 : 0.193) * sr);
    const dTail = Math.exp(-1 / (sp.tailTau * (ch ? 1.08 : 0.94) * sr));
    const rise = Math.floor(0.012 * sr);
    let eTail = 1;
    for (let i = 0; i < n; i++) {
      let s = dry[i]!;
      if (i >= d1) s += slapF(dry[i - d1]!) * sp.slap;
      if (i >= d2) s += slapF2(dry[i - d2]!) * sp.slap * 0.55;
      // Хвост: шум, плавно нарастает за 12 мс и долго затухает; к концу темнее.
      const env = (i < rise ? i / rise : 1) * eTail;
      eTail *= dTail;
      s += tailF2(tailF(rn())) * env * sp.tail * 2.2;
      o[i] = s;
    }
  }

  // Срезаем гул ниже 70 Гц: телефон его не сыграет, а громкость он съедает.
  for (const o of out) {
    const hp = biquad("hp", 70, 0.7, sr);
    for (let i = 0; i < n; i++) o[i] = hp(o[i]!);
  }
  // Насыщение — громко и плотно, без цифрового треска; затем к пику 0.9 и мягкий хвост в ноль.
  let peak = 0;
  for (const o of out) {
    for (let i = 0; i < n; i++) {
      o[i] = Math.tanh(o[i]! * sp.drive);
      peak = Math.max(peak, Math.abs(o[i]!));
    }
  }
  const k = peak > 0 ? 0.9 / peak : 1;
  const fade = Math.floor(0.05 * sr);
  for (const o of out) {
    for (let i = 0; i < n; i++) {
      o[i] = o[i]! * k * (i > n - fade ? (n - i) / fade : 1);
    }
  }
  return out;
}
