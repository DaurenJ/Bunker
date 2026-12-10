// Реиграбельность: уровни угрозы, события уровня, ежедневные задания и серия входов.
type L = { ru: string; en: string };

/* ───────────── Уровни угрозы ───────────── */

export type ThreatDef = {
  name: L;
  /** Множители врагов. */
  hp: number;
  dmg: number;
  speed: number;
  /** Сколько врагов на уровне. */
  budget: number;
  /** Множители наград. */
  tokens: number;
  score: number;
  color: string;
};

/** Уровень угрозы открывается победой на предыдущем. */
export const THREATS: ThreatDef[] = [
  { name: { ru: "Выживший", en: "Survivor" }, hp: 1, dmg: 1, speed: 1, budget: 1, tokens: 1, score: 1, color: "#7ee081" },
  { name: { ru: "Ветеран", en: "Veteran" }, hp: 1.55, dmg: 1.3, speed: 1.04, budget: 1.15, tokens: 1.6, score: 1.5, color: "#ffc247" },
  { name: { ru: "Кошмар", en: "Nightmare" }, hp: 2.3, dmg: 1.6, speed: 1.08, budget: 1.3, tokens: 2.2, score: 2, color: "#ff8a2a" },
  { name: { ru: "Ад", en: "Inferno" }, hp: 3.3, dmg: 2, speed: 1.12, budget: 1.45, tokens: 3, score: 3, color: "#ff4b4b" },
  { name: { ru: "Апокалипсис", en: "Apocalypse" }, hp: 4.6, dmg: 2.5, speed: 1.16, budget: 1.6, tokens: 4, score: 4, color: "#e879f9" },
];

export function threatDef(t: number): ThreatDef {
  return THREATS[Math.max(0, Math.min(THREATS.length - 1, Math.floor(t)))]!;
}

/* ───────────── События уровня ───────────── */

export type ModId = "moon" | "armor" | "horde" | "gold" | "arsenal" | "medic" | "glass" | "frenzy";

export type ModDef = {
  id: ModId;
  name: L;
  desc: L;
  icon: string;
  color: string;
  hp?: number;
  dmg?: number;
  speed?: number;
  budget?: number;
  xp?: number;
  /** Перезарядка дроби. */
  skill?: number;
  /** Как часто призовой зомби (меньше — чаще). */
  prize?: number;
  /** Как часто аптечки (меньше — чаще). */
  heart?: number;
  tokens?: number;
  score?: number;
  /** Серия убийств держится дольше. */
  combo?: number;
};

export const MODS: ModDef[] = [
  { id: "moon", icon: "🌕", color: "#ff5a5f", name: { ru: "Кровавая луна", en: "Blood Moon" }, desc: { ru: "Зомби быстрее, опыта ×1.5", en: "Faster zombies, ×1.5 XP" }, speed: 1.22, xp: 1.5, score: 1.3 },
  { id: "armor", icon: "🛡", color: "#94a3b8", name: { ru: "Бронированные", en: "Armored" }, desc: { ru: "Зомби крепче, опыта ×1.4", en: "Tougher zombies, ×1.4 XP" }, hp: 1.45, xp: 1.4, score: 1.3 },
  { id: "horde", icon: "🧟", color: "#7ee081", name: { ru: "Орда", en: "The Horde" }, desc: { ru: "Вдвое больше слабых зомби", en: "Twice as many, but weaker" }, budget: 1.7, hp: 0.7, score: 1.25 },
  { id: "gold", icon: "💰", color: "#ffd25a", name: { ru: "Золотая лихорадка", en: "Gold Rush" }, desc: { ru: "Призовые зомби чаще, жетонов ×1.5", en: "More prize zombies, ×1.5 tokens" }, prize: 0.35, tokens: 1.5 },
  { id: "arsenal", icon: "💥", color: "#ff9a3c", name: { ru: "Склад патронов", en: "Ammo Cache" }, desc: { ru: "Способности перезаряжаются вдвое быстрее", en: "Abilities recharge twice as fast" }, skill: 0.5 },
  { id: "medic", icon: "❤️", color: "#4ade80", name: { ru: "Полевой госпиталь", en: "Field Hospital" }, desc: { ru: "Много аптечек, но зомби бьют больнее", en: "Lots of medkits, but zombies hit harder" }, heart: 0.3, dmg: 1.3 },
  { id: "glass", icon: "🗡", color: "#c084fc", name: { ru: "Стеклянные пушки", en: "Glass Cannons" }, desc: { ru: "Зомби хрупкие, но бьют вдвое сильнее", en: "Fragile zombies that hit twice as hard" }, hp: 0.55, dmg: 2, score: 1.4 },
  { id: "frenzy", icon: "🔥", color: "#ff6a2a", name: { ru: "Азарт", en: "Frenzy" }, desc: { ru: "Серия убийств держится дольше, очков ×1.5", en: "Kill streaks last longer, ×1.5 score" }, combo: 1.8, score: 1.5 },
];

export function modDef(id: string | null | undefined): ModDef | null {
  return MODS.find((m) => m.id === id) ?? null;
}

/** Случайное событие уровня: на первом уровне его нет, дальше шанс растёт с угрозой. */
export function rollMod(stage: number, threat: number, rnd: () => number, prev: string | null): ModId | null {
  if (stage <= 1) return null;
  const chance = threat <= 0 ? 0.55 : threat === 1 ? 0.75 : 1;
  if (rnd() > chance) return null;
  // На 2-м уровне — только добрые события: без ускорения, брони и двойного урона.
  const harsh: ModId[] = ["moon", "armor", "horde", "medic", "glass"];
  const pool = MODS.filter((m) => m.id !== prev && (stage > 2 || !harsh.includes(m.id)));
  return pool[Math.floor(rnd() * pool.length)]!.id;
}

/* ───────────── Снаряжение ───────────── */

export type KitId = "mg" | "nova" | "well" | "orbit" | "bazooka" | "lance";

/** Стартовое оружие и что нужно, чтобы его открыть (id достижения). */
export const KITS: { id: KitId; need: string }[] = [
  { id: "nova", need: "kill100" },
  { id: "mg", need: "boss" },
  { id: "well", need: "stage7" },
  { id: "lance", need: "kill1000" },
  { id: "bazooka", need: "clear" },
];

/* ───────────── Ежедневные задания ───────────── */

export type TaskKind = "kills" | "bosses" | "combo" | "stages" | "skill" | "prize" | "mods";

export type DailyTask = { kind: TaskKind; goal: number; prog: number; reward: number; claimed: boolean };

const TASK_POOL: { kind: TaskKind; goals: number[]; reward: number }[] = [
  { kind: "kills", goals: [200, 350, 500], reward: 40 },
  { kind: "bosses", goals: [1, 2, 3], reward: 60 },
  { kind: "combo", goals: [25, 40, 60], reward: 50 },
  { kind: "stages", goals: [3, 5, 7], reward: 50 },
  { kind: "skill", goals: [12, 20, 30], reward: 35 },
  { kind: "prize", goals: [2, 3, 5], reward: 55 },
  { kind: "mods", goals: [2, 3, 4], reward: 45 },
];

export const TASK_TEXT: Record<TaskKind, L> = {
  kills: { ru: "Убейте {n} зомби", en: "Kill {n} zombies" },
  bosses: { ru: "Победите боссов: {n}", en: "Defeat {n} bosses" },
  combo: { ru: "Наберите серию ×{n}", en: "Reach a ×{n} streak" },
  stages: { ru: "Пройдите уровней: {n}", en: "Clear {n} stages" },
  skill: { ru: "Используйте способности {n} раз", en: "Use abilities {n} times" },
  prize: { ru: "Поймайте призовых зомби: {n}", en: "Catch {n} prize zombies" },
  mods: { ru: "Пройдите уровней с событием: {n}", en: "Clear {n} stages with an event" },
};

/** Номер дня по местному времени: задания обновляются в полночь. */
export function dayNumber(d = new Date()) {
  return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
}

function dayRng(day: number) {
  let a = day * 2654435761;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Три разных задания на день. Сложность заданий растёт с открытой угрозой. */
export function makeTasks(day: number, threatMax: number): DailyTask[] {
  const rnd = dayRng(day);
  const pool = [...TASK_POOL];
  const out: DailyTask[] = [];
  const tier = Math.min(2, threatMax);
  while (out.length < 3 && pool.length) {
    const i = Math.floor(rnd() * pool.length);
    const t = pool.splice(i, 1)[0]!;
    const step = Math.min(2, Math.floor(rnd() * 2) + (tier >= 1 ? 1 : 0));
    out.push({ kind: t.kind, goal: t.goals[step]!, prog: 0, reward: Math.round(t.reward * (1 + step * 0.4)), claimed: false });
  }
  return out;
}

/** Награда за вход по дням серии (7-й день — большой сундук, дальше по кругу). */
export const STREAK_REWARD = [30, 40, 50, 60, 80, 100, 200];
/** Бонус за выполнение всех трёх заданий дня. */
export const DAILY_CHEST = 120;

export type Daily = {
  day: number;
  tasks: DailyTask[];
  /** Сколько дней подряд игрок заходил. */
  streak: number;
  /** Последний день, за который выдана награда за вход. */
  loginDay: number;
  chest: boolean;
};

export function freshDaily(prev: Daily | undefined, threatMax: number, today = dayNumber()): Daily {
  if (prev && prev.day === today) return prev;
  return {
    day: today,
    tasks: makeTasks(today, threatMax),
    streak: prev?.streak ?? 0,
    loginDay: prev?.loginDay ?? 0,
    chest: false,
  };
}

/** Можно ли забрать награду за вход сегодня, и какой будет серия. */
export function loginOffer(d: Daily, today = dayNumber()) {
  if (d.loginDay === today) return null;
  const streak = d.loginDay === today - 1 ? d.streak + 1 : 1;
  return { streak, reward: STREAK_REWARD[(streak - 1) % STREAK_REWARD.length]! };
}

export function cleanDaily(raw: unknown): Daily | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const r = raw as Partial<Daily>;
  const kinds = new Set(Object.keys(TASK_TEXT));
  const tasks = Array.isArray(r.tasks)
    ? r.tasks
        .filter((t): t is DailyTask => !!t && kinds.has(String(t.kind)))
        .slice(0, 3)
        .map((t) => ({ kind: t.kind, goal: Math.max(1, t.goal | 0), prog: Math.max(0, t.prog | 0), reward: Math.max(0, t.reward | 0), claimed: !!t.claimed }))
    : [];
  return {
    day: Number(r.day) | 0,
    tasks,
    streak: Math.max(0, Number(r.streak) | 0),
    loginDay: Number(r.loginDay) | 0,
    chest: !!r.chest,
  };
}

/* ───────────── Рекорды ───────────── */

export type Record1 = { score: number; stage: number; combo: number; kills: number; winTime: number };

export const EMPTY_RECORD: Record1 = { score: 0, stage: 0, combo: 0, kills: 0, winTime: 0 };

export function cleanRecords(raw: unknown): Record1[] {
  const out: Record1[] = [];
  for (let i = 0; i < THREATS.length; i++) {
    const r = Array.isArray(raw) ? (raw[i] as Partial<Record1> | undefined) : undefined;
    const n = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? Math.max(0, v) : 0);
    out.push({ score: n(r?.score), stage: n(r?.stage), combo: n(r?.combo), kills: n(r?.kills), winTime: n(r?.winTime) });
  }
  return out;
}
