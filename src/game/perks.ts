// Постоянные улучшения между забегами. Покупаются за жетоны, которые даются за убийства, уровни и боссов.
type L = { ru: string; en: string };

export type PerkId = "vit" | "dmg" | "rof" | "spd" | "mag" | "xp" | "skl" | "rev";

export type PerkDef = {
  id: PerkId;
  name: L;
  desc: L;
  /** Прибавка за уровень, в долях (0.1 = +10%). Для перезарядок — уменьшение. */
  step: number;
  max: number;
  color: string;
  /** Своя цена по уровням (иначе общая таблица). */
  cost?: number[];
};

export const PERKS: PerkDef[] = [
  { id: "vit", name: { ru: "Живучесть", en: "Vitality" }, desc: { ru: "+10% здоровья", en: "+10% max life" }, step: 0.1, max: 5, color: "#ff5a5f" },
  { id: "dmg", name: { ru: "Огневая мощь", en: "Firepower" }, desc: { ru: "+8% урона", en: "+8% damage" }, step: 0.08, max: 5, color: "#ff9a3c" },
  { id: "rof", name: { ru: "Сноровка", en: "Handling" }, desc: { ru: "−5% перезарядки оружия", en: "−5% weapon cooldown" }, step: 0.05, max: 5, color: "#ffd23f" },
  { id: "spd", name: { ru: "Выносливость", en: "Stamina" }, desc: { ru: "+4% скорости бега", en: "+4% run speed" }, step: 0.04, max: 5, color: "#4ade80" },
  { id: "mag", name: { ru: "Магнит", en: "Magnet" }, desc: { ru: "+20% радиуса сбора", en: "+20% pickup reach" }, step: 0.2, max: 5, color: "#38bdf8" },
  { id: "xp", name: { ru: "Смекалка", en: "Insight" }, desc: { ru: "+8% опыта", en: "+8% experience" }, step: 0.08, max: 5, color: "#a78bfa" },
  { id: "skl", name: { ru: "Способности", en: "Abilities" }, desc: { ru: "−8% перезарядки способностей", en: "−8% ability cooldown" }, step: 0.08, max: 5, color: "#f472b6" },
  { id: "rev", name: { ru: "Второе дыхание", en: "Second Wind" }, desc: { ru: "Раз за уровень встаёте с 40% здоровья", en: "Once per stage, get back up with 40% life" }, step: 0, max: 1, color: "#fb7185", cost: [600] },
];

export function perkCostFor(id: PerkId, level: number) {
  const def = PERKS.find((d) => d.id === id);
  if (def?.cost) return def.cost[Math.min(def.cost.length - 1, level)] ?? 999;
  return perkCost(level);
}

export const PERK_COST = [40, 90, 160, 260, 400];

export function perkCost(level: number) {
  return PERK_COST[Math.max(0, Math.min(PERK_COST.length - 1, level))] ?? 999;
}

export type PerkLevels = Partial<Record<PerkId, number>>;

export function perkLv(p: PerkLevels | undefined, id: PerkId) {
  const max = PERKS.find((d) => d.id === id)?.max ?? 5;
  return Math.max(0, Math.min(max, Math.floor(p?.[id] ?? 0)));
}

function step(id: PerkId) {
  return PERKS.find((d) => d.id === id)?.step ?? 0;
}

/** Множители от перков. */
export function perkMul(p: PerkLevels | undefined) {
  return {
    hp: 1 + perkLv(p, "vit") * step("vit"),
    dmg: 1 + perkLv(p, "dmg") * step("dmg"),
    cd: 1 - perkLv(p, "rof") * step("rof"),
    speed: 1 + perkLv(p, "spd") * step("spd"),
    reach: 1 + perkLv(p, "mag") * step("mag"),
    xp: 1 + perkLv(p, "xp") * step("xp"),
    skill: 1 - perkLv(p, "skl") * step("skl"),
  };
}

export function cleanPerks(raw: unknown): PerkLevels {
  const out: PerkLevels = {};
  if (!raw || typeof raw !== "object") return out;
  for (const d of PERKS) {
    const v = (raw as Record<string, unknown>)[d.id];
    if (typeof v === "number" && Number.isFinite(v) && v > 0) out[d.id] = Math.min(d.max, Math.floor(v));
  }
  return out;
}

/** Жетоны за отрезок забега: убийства, пройденные уровни, боссы, победа. */
export function tokensFor(kills: number, stages: number, bosses: number, cleared: boolean) {
  return Math.max(0, Math.floor(kills / 5) + stages * 12 + bosses * 20 + (cleared ? 150 : 0));
}

/** Ранг забега по очкам и прогрессу — для экрана итогов. */
export function runRank(stage: number, cleared: boolean, score: number) {
  if (cleared) return score > 60000 ? "S+" : "S";
  if (stage >= 10) return "A";
  if (stage >= 7) return "B";
  if (stage >= 4) return "C";
  return "D";
}
