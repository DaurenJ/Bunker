import type { EnemyKind } from "./types";

export type Biome = "day" | "dusk" | "night" | "dawn";
export type StagePhase = "wave" | "warn" | "boss" | "clear";

export type StageRule = "slow" | "fast" | "spit" | "bomb" | "hop" | "fat" | "split" | "back" | "elite" | "mix";

export type StageDef = {
  biome: Biome;
  name: { ru: string; en: string };
  wave: number;
  boss: EnemyKind;
  bossTitle: { ru: string; en: string };
  rule: StageRule;
};

export const STAGE_COUNT = 12;

export const STAGE_LOOP: StageDef[] = [
  { biome: "day", name: { ru: "Улица", en: "Street" }, wave: 16, boss: "titan", bossTitle: { ru: "Улица", en: "Street" }, rule: "slow" },
  { biome: "day", name: { ru: "Улица", en: "Street" }, wave: 22, boss: "hydra", bossTitle: { ru: "Погоня", en: "Chase" }, rule: "fast" },
  { biome: "day", name: { ru: "Туннель", en: "Tunnel" }, wave: 18, boss: "elite", bossTitle: { ru: "Заслон", en: "Block" }, rule: "spit" },
  { biome: "day", name: { ru: "Поле", en: "Field" }, wave: 18, boss: "titan", bossTitle: { ru: "Поле", en: "Field" }, rule: "slow" },
  { biome: "day", name: { ru: "Бункер", en: "Bunker" }, wave: 28, boss: "core", bossTitle: { ru: "Бункер", en: "Bunker" }, rule: "hop" },
  { biome: "day", name: { ru: "Бункер", en: "Bunker" }, wave: 44, boss: "howler", bossTitle: { ru: "Рёв", en: "Howl" }, rule: "fat" },
  { biome: "day", name: { ru: "Медленные", en: "Slow" }, wave: 36, boss: "blob", bossTitle: { ru: "Сгусток", en: "The Mass" }, rule: "slow" },
  { biome: "dusk", name: { ru: "Бегуны", en: "Runners" }, wave: 40, boss: "hydra", bossTitle: { ru: "Рывок", en: "Rush" }, rule: "fast" },
  { biome: "dusk", name: { ru: "Плевальщики", en: "Spitters" }, wave: 36, boss: "core", bossTitle: { ru: "Рой", en: "Swarm" }, rule: "spit" },
  { biome: "night", name: { ru: "Толстые", en: "Brutes" }, wave: 32, boss: "howler", bossTitle: { ru: "Тень", en: "Shade" }, rule: "fat" },
  { biome: "night", name: { ru: "Все сразу", en: "All of them" }, wave: 44, boss: "elite", bossTitle: { ru: "Вылет", en: "Takeoff" }, rule: "mix" },
  { biome: "day", name: { ru: "Корабль", en: "Ship" }, wave: 36, boss: "titan", bossTitle: { ru: "Палуба", en: "Deck" }, rule: "mix" },
];

export function stageDef(n: number): StageDef {
  const i = Math.min(STAGE_LOOP.length, Math.max(1, n)) - 1;
  return STAGE_LOOP[i]!;
}

export function stageScale(n: number) {
  return 1 + Math.max(0, n - 1) * 0.2;
}

export const BIOME_GROUND: Record<Biome, string> = {
  day: "#3a2e22",
  dusk: "#4a3424",
  night: "#141816",
  dawn: "#3e3428",
};
