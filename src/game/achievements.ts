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

export const ACHIEVEMENTS: { id: string; name: Record<Lang, string>; hint: Record<Lang, string> }[] = [
  { id: "boss", name: { ru: "Босс", en: "Boss" }, hint: { ru: "Победить босса", en: "Beat a boss" } },
  { id: "clear", name: { ru: "Финиш", en: "Finish" }, hint: { ru: "Дойти до победы", en: "Win the run" } },
  { id: "kill1000", name: { ru: "Тысяча", en: "Thousand" }, hint: { ru: "1000 убитых", en: "1000 killed" } },
  { id: "arsenal", name: { ru: "Арсенал", en: "Arsenal" }, hint: { ru: "Держать 4 оружия сразу", en: "Hold 4 weapons at once" } },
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
    kill1000: kills >= 1000,
    boss: life.bosses >= 1,
    arsenal: life.guns >= 4,
    clear: life.cleared >= 1,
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
