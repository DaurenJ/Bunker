import type { Lang } from "./copy";
import type { Life, Meta } from "./types";

export const EMPTY_LIFE: Life = {
  kills: 0,
  bosses: 0,
  apes: 0,
  zones: 0,
  stage: 0,
  level: 1,
  guns: 1,
  cleared: 0,
};

export type AchIcon = "skull" | "crown" | "flag" | "gun" | "star" | "bolt" | "ape" | "zone";

export const ACHIEVEMENTS: { id: string; icon: AchIcon; name: Record<Lang, string>; hint: Record<Lang, string> }[] = [
  { id: "kill100", icon: "skull", name: { ru: "Первая сотня", en: "First Hundred" }, hint: { ru: "100 убитых зомби", en: "Kill 100 zombies" } },
  { id: "kill1000", icon: "skull", name: { ru: "Тысяча", en: "Thousand" }, hint: { ru: "1000 убитых", en: "1000 killed" } },
  { id: "kill5000", icon: "skull", name: { ru: "Жнец", en: "Reaper" }, hint: { ru: "5000 убитых", en: "5000 killed" } },
  { id: "kill20000", icon: "skull", name: { ru: "Апокалипсис", en: "Apocalypse" }, hint: { ru: "20 000 убитых", en: "20,000 killed" } },
  { id: "boss", icon: "crown", name: { ru: "Босс", en: "Boss" }, hint: { ru: "Победить босса", en: "Beat a boss" } },
  { id: "boss10", icon: "crown", name: { ru: "Охотник на гигантов", en: "Giant Hunter" }, hint: { ru: "Победить 10 боссов", en: "Beat 10 bosses" } },
  { id: "boss30", icon: "crown", name: { ru: "Гроза боссов", en: "Boss Bane" }, hint: { ru: "Победить 30 боссов", en: "Beat 30 bosses" } },
  { id: "stage4", icon: "flag", name: { ru: "Сквозь тоннель", en: "Through the Tunnel" }, hint: { ru: "Дойти до 4-го уровня", en: "Reach stage 4" } },
  { id: "stage7", icon: "flag", name: { ru: "У ворот", en: "At the Gates" }, hint: { ru: "Дойти до 7-го уровня", en: "Reach stage 7" } },
  { id: "stage10", icon: "flag", name: { ru: "Ночь", en: "Nightfall" }, hint: { ru: "Дойти до 10-го уровня", en: "Reach stage 10" } },
  { id: "clear", icon: "flag", name: { ru: "Финиш", en: "Finish" }, hint: { ru: "Дойти до победы", en: "Win the run" } },
  { id: "clear3", icon: "flag", name: { ru: "Ветеран", en: "Veteran" }, hint: { ru: "Победить 3 раза", en: "Win 3 times" } },
  { id: "arsenal", icon: "gun", name: { ru: "Арсенал", en: "Arsenal" }, hint: { ru: "Держать 4 оружия сразу", en: "Hold 4 weapons at once" } },
  { id: "arsenal6", icon: "gun", name: { ru: "Ходячий склад", en: "Walking Armory" }, hint: { ru: "Держать 6 оружий сразу", en: "Hold 6 weapons at once" } },
  { id: "level15", icon: "star", name: { ru: "Закалённый", en: "Hardened" }, hint: { ru: "15-й уровень героя", en: "Hero level 15" } },
  { id: "level30", icon: "star", name: { ru: "Легенда", en: "Legend" }, hint: { ru: "30-й уровень героя", en: "Hero level 30" } },
  { id: "ape", icon: "ape", name: { ru: "Ловкач", en: "Quick Hands" }, hint: { ru: "Поймать бегуна с добычей", en: "Catch a loot runner" } },
  { id: "zones5", icon: "zone", name: { ru: "Держим точку", en: "Hold the Line" }, hint: { ru: "Удержать 5 зон", en: "Hold 5 zones" } },
];

const IDS = new Set(ACHIEVEMENTS.map((a) => a.id));

export function cleanAchievements(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const out: string[] = [];
  for (const id of raw) {
    if (typeof id === "string" && IDS.has(id) && !out.includes(id)) out.push(id);
  }
  return out;
}

export function cleanLife(raw: Partial<Life> | undefined): Life {
  const n = (v: unknown, fallback: number) => (typeof v === "number" && Number.isFinite(v) ? Math.max(0, v) : fallback);
  return {
    kills: n(raw?.kills, 0) | 0,
    bosses: n(raw?.bosses, 0) | 0,
    apes: n(raw?.apes, 0) | 0,
    zones: n(raw?.zones, 0) | 0,
    stage: n(raw?.stage, 0) | 0,
    level: Math.max(1, n(raw?.level, 1) | 0),
    guns: Math.max(0, n(raw?.guns, 0) | 0),
    cleared: n(raw?.cleared, 0) | 0,
  };
}

export function freshAchievements(life: Life, runKills: number, have: string[]): string[] {
  const kills = life.kills + runKills;
  const ok: Record<string, boolean> = {
    kill100: kills >= 100,
    kill1000: kills >= 1000,
    kill5000: kills >= 5000,
    kill20000: kills >= 20000,
    boss: life.bosses >= 1,
    boss10: life.bosses >= 10,
    boss30: life.bosses >= 30,
    stage4: life.stage >= 4,
    stage7: life.stage >= 7,
    stage10: life.stage >= 10,
    clear: life.cleared >= 1,
    clear3: life.cleared >= 3,
    arsenal: life.guns >= 4,
    arsenal6: life.guns >= 6,
    level15: life.level >= 15,
    level30: life.level >= 30,
    ape: life.apes >= 1,
    zones5: life.zones >= 5,
  };
  return ACHIEVEMENTS.filter((a) => ok[a.id] && !have.includes(a.id)).map((a) => a.id);
}

export function foldLife(
  meta: Meta,
  run: { kills: number; stage: number; level: number; guns: number },
  extra: { bosses?: number; apes?: number; zones?: number; bankKills?: boolean; cleared?: boolean },
): { meta: Meta; fresh: string[] } | null {
  const life = cleanLife(meta.life);
  const next: Life = {
    kills: life.kills + (extra.bankKills ? run.kills : 0),
    bosses: life.bosses + (extra.bosses ?? 0),
    apes: life.apes + (extra.apes ?? 0),
    zones: life.zones + (extra.zones ?? 0),
    stage: Math.max(life.stage, run.stage),
    level: Math.max(life.level, run.level),
    guns: Math.max(life.guns, run.guns),
    cleared: life.cleared + (extra.cleared ? 1 : 0),
  };
  const have = meta.achievements ?? [];
  const fresh = freshAchievements(next, extra.bankKills ? 0 : run.kills, have);
  const changed =
    fresh.length > 0 ||
    next.kills !== life.kills ||
    next.bosses !== life.bosses ||
    next.apes !== life.apes ||
    next.zones !== life.zones ||
    next.stage !== life.stage ||
    next.level !== life.level ||
    next.guns !== life.guns ||
    next.cleared !== life.cleared;
  if (!changed) return null;
  return { meta: { ...meta, life: next, achievements: [...have, ...fresh] }, fresh };
}
