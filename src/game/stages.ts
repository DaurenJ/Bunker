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
  /** Без боссовой схватки: «босс» приходит в волне как обычный (крупный) зомби. */
  noBoss?: boolean;
};

export const STAGE_COUNT = 12;
/** Корабль (последний уровень) ещё не доделан: игра заканчивается улётом на вертолёте. */
export const SHIP_READY = false;
/** Сколько уровней видит игрок. */
export const SHOWN_STAGES = SHIP_READY ? STAGE_COUNT : STAGE_COUNT - 1;

export const STAGE_LOOP: StageDef[] = [
  { biome: "day", name: { ru: "Окраина", en: "Outskirts" }, wave: 16, boss: "titan", bossTitle: { ru: "Громила", en: "The Hulk" }, rule: "slow" },
  { biome: "day", name: { ru: "Проспект", en: "The Avenue" }, wave: 22, boss: "hydra", bossTitle: { ru: "Трёхглавый", en: "Three-Head" }, rule: "fast" },
  { biome: "day", name: { ru: "Туннель", en: "The Tunnel" }, wave: 18, boss: "elite", bossTitle: { ru: "Заслон", en: "The Barricade" }, rule: "spit" },
  { biome: "day", name: { ru: "Поле", en: "The Field" }, wave: 18, boss: "titan", bossTitle: { ru: "Пахарь", en: "The Plowman" }, rule: "slow" },
  { biome: "day", name: { ru: "Врата бункера", en: "Bunker Gate" }, wave: 28, boss: "core", bossTitle: { ru: "Реактор", en: "The Reactor" }, rule: "hop" },
  { biome: "day", name: { ru: "Глубины бункера", en: "Bunker Depths" }, wave: 44, boss: "howler", bossTitle: { ru: "Ревун", en: "The Howler" }, rule: "fat" },
  { biome: "day", name: { ru: "Трясина", en: "The Mire" }, wave: 30, boss: "elite", bossTitle: { ru: "Вожак", en: "The Alpha" }, rule: "slow", noBoss: true },
  { biome: "dusk", name: { ru: "Сумеречный рывок", en: "Dusk Rush" }, wave: 40, boss: "hydra", bossTitle: { ru: "Рывок", en: "The Rush" }, rule: "fast" },
  { biome: "dusk", name: { ru: "Кислотный дождь", en: "Acid Rain" }, wave: 36, boss: "core", bossTitle: { ru: "Матка роя", en: "Swarm Mother" }, rule: "spit", noBoss: true },
  { biome: "night", name: { ru: "Ночь гигантов", en: "Night of Giants" }, wave: 32, boss: "howler", bossTitle: { ru: "Тень", en: "The Shade" }, rule: "fat", noBoss: true },
  { biome: "night", name: { ru: "Последний рубеж", en: "Last Stand" }, wave: 44, boss: "blob", bossTitle: { ru: "Сгусток", en: "The Mass" }, rule: "mix" },
  { biome: "day", name: { ru: "Палуба", en: "The Deck" }, wave: 36, boss: "titan", bossTitle: { ru: "Капитан", en: "The Captain" }, rule: "mix" },
];

/** Останки копятся с 7-го уровня до последнего и там встают боссом-сгустком. */
export const REMAINS_FROM = 7;
/** С какого уровня игра больше не сохраняется (до финала начинаешь отсюда). */
export const LAST_SAVE_STAGE = 8;
export function remainsStage(n: number) {
  return n >= REMAINS_FROM && n < STAGE_COUNT;
}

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
