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
  /** Передёргивание помпы после выстрела («чик-чак»), громкость; 0 — нет. */
  pump?: number;
};

const SPECS: Record<GunKind, Spec> = {
  // Основное оружие героя — штурмовая винтовка: плотный хлопок и эхо.
  rifle: { len: 0.95, crack: 2.4, crackHp: 1700, crackTau: 0.009, body: 0.85, bodyLp: 950, bodyTau: 0.04, thump: 0.5, thumpF: 190, thumpTau: 0.045, mech: 0.16, mechAt: 0.045, tail: 0.2, tailTau: 0.26, tailLp: 1400, slap: 0.28, drive: 1.7 },
  // Очередь: короче и суше, чтобы частые выстрелы не сливались в кашу.
  auto: { len: 0.6, crack: 2.2, crackHp: 1900, crackTau: 0.007, body: 0.75, bodyLp: 1100, bodyTau: 0.03, thump: 0.42, thumpF: 200, thumpTau: 0.035, mech: 0.12, mechAt: 0.035, tail: 0.13, tailTau: 0.16, tailLp: 1500, slap: 0.18, drive: 1.6 },
  pistol: { len: 0.7, crack: 2.4, crackHp: 2200, crackTau: 0.008, body: 0.6, bodyLp: 1300, bodyTau: 0.028, thump: 0.35, thumpF: 220, thumpTau: 0.045, mech: 0.2, mechAt: 0.04, tail: 0.14, tailTau: 0.2, tailLp: 1700, slap: 0.22, drive: 1.5 },
  // Дробовик: тяжёлый широкий «бабах» с ударом в грудь, длинное эхо и помпа «чик-чак».
  shotgun: { len: 1.3, crack: 2.7, crackHp: 1500, crackTau: 0.013, body: 1.5, bodyLp: 1500, bodyTau: 0.095, thump: 1.15, thumpF: 135, thumpTau: 0.12, mech: 0.0, mechAt: 0, tail: 0.3, tailTau: 0.45, tailLp: 1300, slap: 0.38, drive: 2.0, pump: 0.22 },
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

  // Помпа: затвор назад («чик») и вперёд («чак») — сухой шум, звон металла и глухой стук цевья.
  if (sp.pump) {
    for (const [at, amp] of [[0.36, 0.8], [0.49, 1]] as const) {
      const i0 = Math.floor(v(at) * sr);
      const len = Math.floor(0.06 * sr);
      const nb = biquad("bp", v(2600), 1.2, sr);
      const tones = [v(1900), v(3300), v(5200)].map((f) => (2 * Math.PI * f) / sr);
      const dn = Math.exp(-1 / (0.007 * sr));
      const dr = Math.exp(-1 / (0.022 * sr));
      const dk = Math.exp(-1 / (0.014 * sr));
      let en = 1;
      let er = 1;
      let ek = 1;
      for (let k = 0; k < len && i0 + k < n; k++) {
        let m = nb(r()) * 2.2 * en;
        for (let j = 0; j < tones.length; j++) m += Math.sin(tones[j]! * k) * (0.35 / (j + 1)) * er;
        m += Math.sin(((2 * Math.PI * 240) / sr) * k) * 0.6 * ek;
        dry[i0 + k]! += m * amp * sp.pump;
        en *= dn;
        er *= dr;
        ek *= dk;
      }
    }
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

// ───────── Граната и гранатомёт ─────────

/** Фильтр с плавающей частотой: коэффициенты пересчитываются каждые 32 отсчёта. */
function sweep(type: "lp" | "hp" | "bp", q: number, sr: number, freq: (t: number) => number) {
  let k = 0;
  // Состояние фильтра при пересчёте сбрасывать нельзя — переносим его вручную.
  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  let c = coef(type, freq(0), q, sr);
  return (x: number, t: number) => {
    if (++k >= 32) {
      k = 0;
      c = coef(type, freq(t), q, sr);
    }
    const y = (c[0] * x + c[1] * x1 + c[2] * x2 - c[3] * y1 - c[4] * y2) / c[5];
    x2 = x1;
    x1 = x;
    y2 = y1;
    y1 = y;
    return y;
  };
  function coef(tp: string, fr: number, qq: number, rate: number): [number, number, number, number, number, number] {
    const w = (2 * Math.PI * Math.min(Math.max(fr, 20), rate * 0.45)) / rate;
    const cs = Math.cos(w);
    const al = Math.sin(w) / (2 * qq);
    if (tp === "lp") return [(1 - cs) / 2, 1 - cs, (1 - cs) / 2, -2 * cs, 1 - al, 1 + al];
    if (tp === "hp") return [(1 + cs) / 2, -(1 + cs), (1 + cs) / 2, -2 * cs, 1 - al, 1 + al];
    return [al, 0, -al, -2 * cs, 1 - al, 1 + al];
  }
}

/** Общий конец: срез гула, эхо улицы, насыщение и нормировка. */
function finish(dry: Float32Array, sr: number, seed: number, o: { slap: number; tail: number; tailTau: number; tailLp: number; drive: number; peak: number }) {
  const n = dry.length;
  const out: [Float32Array, Float32Array] = [new Float32Array(n), new Float32Array(n)];
  for (let ch = 0; ch < 2; ch++) {
    const b = out[ch]!;
    const rn = rng(seed * 92821 + ch * 11 + 5);
    const sl1 = biquad("lp", 1600, 0.7, sr);
    const sl2 = biquad("lp", 800, 0.7, sr);
    const tf = biquad("lp", o.tailLp * (ch ? 0.9 : 1.1), 0.7, sr);
    const tf2 = biquad("lp", o.tailLp * 0.8, 0.7, sr);
    const hp = biquad("hp", 50, 0.7, sr);
    const d1 = Math.floor((ch ? 0.131 : 0.112) * sr);
    const d2 = Math.floor((ch ? 0.29 : 0.33) * sr);
    const dT = Math.exp(-1 / (o.tailTau * (ch ? 1.07 : 0.95) * sr));
    const rise = Math.floor(0.02 * sr);
    let eT = 1;
    for (let i = 0; i < n; i++) {
      let s = dry[i]!;
      if (i >= d1) s += sl1(dry[i - d1]!) * o.slap;
      if (i >= d2) s += sl2(dry[i - d2]!) * o.slap * 0.5;
      s += tf2(tf(rn())) * (i < rise ? i / rise : 1) * eT * o.tail * 2.2;
      eT *= dT;
      b[i] = hp(s);
    }
  }
  let peak = 0;
  for (const b of out) {
    for (let i = 0; i < n; i++) {
      b[i] = Math.tanh(b[i]! * o.drive);
      peak = Math.max(peak, Math.abs(b[i]!));
    }
  }
  const k = peak > 0 ? o.peak / peak : 1;
  const fade = Math.floor(0.08 * sr);
  for (const b of out) for (let i = 0; i < n; i++) b[i] = b[i]! * k * (i > n - fade ? (n - i) / fade : 1);
  return out;
}

/** Взрыв гранаты: хлопок, тяжёлый удар, гул и сыплющиеся камни и земля. */
export function renderBoom(sr: number, seed: number, big = false): [Float32Array, Float32Array] {
  const len = big ? 2.0 : 1.7;
  const n = Math.floor(len * sr);
  const r = rng(seed * 4241 + (big ? 77 : 3));
  const v = (a: number) => a * (1 + r() * 0.1);
  const dry = new Float32Array(n);
  const crack = biquad("hp", v(900), 0.7, sr);
  const blast = sweep("lp", 0.8, sr, (t) => 150 + 2600 * Math.exp(-t / 0.09));
  const rumble = biquad("lp", v(320), 0.8, sr);
  const deb = biquad("bp", v(2600), 1.4, sr);
  const dC = Math.exp(-1 / (0.007 * sr));
  const dB = Math.exp(-1 / (v(big ? 0.22 : 0.17) * sr));
  const dR = Math.exp(-1 / (v(big ? 0.75 : 0.55) * sr));
  const dP = Math.exp(-1 / (0.09 * sr));
  const dL = Math.exp(-1 / (0.26 * sr));
  let eC = 1;
  let eB = 1;
  let eR = 1;
  let eP = 1;
  let eL = 1;
  let ph1 = 0;
  let ph2 = 0;
  let debE = 0;
  const f1 = v(170);
  const f2 = v(95);
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const nz = r();
    let s = 0;
    const att = t < 0.0008 ? t / 0.0008 : 1;
    // Хлопок.
    s += crack(nz) * eC * 1.6 * att;
    // Огненный удар: широкий шум, верх быстро темнеет.
    s += blast(nz, t) * eB * 2.6 * att;
    // Удар в грудь: средний (слышен на телефоне) и низкий.
    ph1 += (2 * Math.PI * (70 + (f1 - 70) * Math.exp(-t / 0.05))) / sr;
    ph2 += (2 * Math.PI * (34 + (f2 - 34) * Math.exp(-t / 0.12))) / sr;
    s += Math.sin(ph1) * eP * 0.9 * att + Math.sin(ph2) * eL * 0.9 * att;
    // Долгий гул.
    s += rumble(nz) * eR * 2.4 * (t < 0.03 ? t / 0.03 : 1);
    // Обломки: редкие щелчки камешков, всё реже к концу.
    if (t > 0.06 && r() > 0.5 && (r() + 1) / 2 < 0.004 * Math.exp(-(t - 0.06) / 0.45)) debE = 0.25 + (r() + 1) * 0.35;
    s += deb(nz * debE) * 1.8;
    debE *= 0.992;
    eC *= dC;
    eB *= dB;
    eR *= dR;
    eP *= dP;
    eL *= dL;
    dry[i] = s;
  }
  return finish(dry, sr, seed, { slap: 0.32, tail: big ? 0.26 : 0.2, tailTau: big ? 0.7 : 0.5, tailLp: 700, drive: 1.5, peak: 0.95 });
}

/**
 * Выстрел гранатомёта: тяжёлый глухой «ТУМП» из широкой трубы — удар в грудь, гулкий призвук ствола,
 * короткий выхлоп газа, лязг металла и вой гранаты, улетающей прочь (тон уходит вниз).
 */
export function renderLaunch(sr: number, seed: number): [Float32Array, Float32Array] {
  const n = Math.floor(0.9 * sr);
  const r = rng(seed * 6007 + 13);
  const v = (a: number) => a * (1 + r() * 0.06);
  const dry = new Float32Array(n);
  // Гулкая труба: узкие полосы шума звучат как «унк» пустого ствола.
  const tube = biquad("bp", v(330), 4, sr);
  const tube2 = biquad("bp", v(880), 3, sr);
  const gas = biquad("lp", v(1600), 0.8, sr);
  const gas2 = biquad("lp", v(1600), 0.8, sr);
  const click = biquad("hp", 2600, 0.7, sr);
  const fly = sweep("bp", 2.2, sr, (t) => 1700 * Math.exp(-t / 0.5) + 450);
  const ring = [v(2300), v(3650), v(5100)];
  const f0 = v(150);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const nz = r();
    let s = 0;
    const att = t < 0.0015 ? t / 0.0015 : 1;
    // Удар: низкий тон быстро падает 150 → 50 Гц.
    ph += (2 * Math.PI * (50 + (f0 - 50) * Math.exp(-t / 0.045))) / sr;
    s += Math.sin(ph) * Math.exp(-t / 0.11) * 1.6 * att;
    // Выхлоп газа — плотный короткий шум.
    s += gas2(gas(nz)) * Math.exp(-t / 0.028) * 4.2 * att;
    // Гул трубы.
    s += tube(nz) * Math.exp(-t / 0.075) * 7 * att;
    s += tube2(nz) * Math.exp(-t / 0.035) * 3.2 * att;
    // Лязг: щелчок и звон металла.
    if (t < 0.003) s += click(nz) * (1 - t / 0.003) * 0.9;
    const er = Math.exp(-t / 0.03);
    for (let k = 0; k < ring.length; k++) s += Math.sin(2 * Math.PI * ring[k]! * t) * er * (0.16 / (k + 1));
    // Граната улетает: вой нарастает и уходит вниз, стихая.
    const w = t > 0.05 ? Math.sin(Math.min(1, (t - 0.05) / 0.75) * Math.PI) ** 1.5 : 0;
    s += fly(nz, t) * w * 0.55;
    dry[i] = s;
  }
  return finish(dry, sr, seed, { slap: 0.3, tail: 0.16, tailTau: 0.4, tailLp: 900, drive: 1.8, peak: 0.92 });
}

/** Бросок гранаты: щелчок чеки, звяк скобы и свист броска. */
export function renderToss(sr: number, seed: number): [Float32Array, Float32Array] {
  const n = Math.floor(0.55 * sr);
  const r = rng(seed * 3301 + 29);
  const v = (a: number) => a * (1 + r() * 0.06);
  const dry = new Float32Array(n);
  const whoosh = sweep("bp", 1.1, sr, (t) => 380 + 1500 * Math.sin(Math.min(1, t / 0.32) * Math.PI));
  const tick = biquad("hp", 3000, 0.7, sr);
  const pin = [v(3900), v(5600), v(7300)];
  const spoon = [v(2400), v(3700)];
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const nz = r();
    let s = 0;
    // Чека: короткий металлический «дзинь».
    if (t < 0.003) s += tick(nz) * (1 - t / 0.003) * 0.9;
    const ep = Math.exp(-t / 0.05);
    for (let k = 0; k < pin.length; k++) s += Math.sin(2 * Math.PI * pin[k]! * t) * ep * (0.12 / (k + 1));
    // Скоба отлетает чуть позже.
    if (t > 0.06) {
      const ts = t - 0.06;
      const es = Math.exp(-ts / 0.035);
      for (let k = 0; k < spoon.length; k++) s += Math.sin(2 * Math.PI * spoon[k]! * ts) * es * (0.1 / (k + 1));
    }
    // Свист руки и гранаты.
    const w = t > 0.05 && t < 0.45 ? Math.sin(((t - 0.05) / 0.4) * Math.PI) ** 2 : 0;
    s += whoosh(nz, t) * w * 1.1;
    dry[i] = s;
  }
  return finish(dry, sr, seed, { slap: 0, tail: 0, tailTau: 0.1, tailLp: 900, drive: 1.2, peak: 0.85 });
}
