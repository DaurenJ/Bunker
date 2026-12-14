export type WeaponId =
  | "pulse"
  | "mg"
  | "bazooka"
  | "orbit"
  | "nova"
  | "lance"
  | "well"
  | "arc"
  | "gl"
  | "turret";

export type EnemyKind =
  | "wisp"
  | "dart"
  | "brute"
  | "splitter"
  | "spitter"
  | "swarm"
  | "elite"
  | "crawler"
  | "bomber"
  | "howler"
  | "titan"
  | "hydra"
  | "core"
  | "ape"
  | "block"
  | "blob";

export type Screen =
  | "menu"
  | "playing"
  | "levelup"
  | "paused"
  | "gameover"
  | "settings"
  | "howto"
  | "perks"
  | "daily";

export type WeaponLoadout = { id: WeaponId; level: number; ammo?: number; mag?: number; stow?: boolean };

export type HudSnapshot = {
  hp: number;
  maxHp: number;
  xp: number;
  xpNext: number;
  level: number;
  time: number;
  kills: number;
  combo: number;
  /** Сколько секунд ещё держится серия (из 2.7). */
  comboT: number;
  /** Событие текущего уровня и уровень угрозы забега. */
  mod: string | null;
  threat: number;
  score: number;
  weapons: WeaponLoadout[];
  bossName: string | null;
  wave: number;
  stage: number;
  stageName: string;
  rule: string;
  bossNo: number;
  banner: string | null;
  phase: "wave" | "warn" | "boss" | "clear";
  rest: number;
  wavesTotal: number;
  skillCd: number;
  /** Способности: перезарядка и её полная длина (импульс, кольцо, ульта). */
  abil: { cd: number; max: number; n?: number }[];
  skillMax: number;
  skillLeft: number;
  ghost: boolean;
  bossHp: number;
  bossMax: number;
  left: number;
  pending: boolean;
  goal: string;
  /** Конвой через поле: прочность машины и сколько пути пройдено (0..1). */
  car: { hp: number; max: number; prog: number; wait: "far" | "fuel" | "tire" | "swarm" | "path" | null } | null;
  nudge: boolean;
  /** Карточка оценки только что пройденного этапа. */
  grade: import("./sim/shared").StageGrade | null;
  /** Сюжетная реплика внизу экрана: кто, текст, картинка находки, id (для анимации появления). */
  /** Финал: секунды после взлёта вертолёта (null — не идёт). */
  finale: number | null;
  line: { who: import("./sim/story").StoryWho; text: string; icon?: number; id: string } | null;
};

export type RunStats = {
  time: number;
  kills: number;
  score: number;
  level: number;
  damage: number;
  taken: number;
  weapons: WeaponLoadout[];
  newBest: boolean;
  unlocked: WeaponId[];
  cleared: boolean;
  wave: number;
  bosses: number;
  combo: number;
  tokens?: number;
  threat?: number;
  /** Какие рекорды побиты в этом забеге. */
  records?: ("score" | "stage" | "combo" | "kills" | "winTime")[];
  /** Победа открыла новый уровень угрозы. */
  threatUp?: boolean;
  /** Оценки за этапы этого забега. */
  grades?: string[];
};

export type DraftCard = {
  key: string;
  kind: "weapon" | "passive";
  weaponId?: WeaponId;
  passiveId?: string;
  level?: number;
  rarity: "common" | "rare" | "epic";
};

export type Settings = {
  master: number;
  music: number;
  sfx: number;
  shake: number;
  reducedMotion: boolean;
  /** Счётчик кадров в углу экрана. */
  fps?: boolean;
  lang: "ru" | "en";
  /** Выбранный язык интерфейса (ru, en, de, ko…). Нет — берётся lang. */
  loc?: string;
};

export type Life = {
  kills: number;
  bosses: number;
  apes: number;
  zones: number;
  stage: number;
  level: number;
  guns: number;
  cleared: number;
};

export type Meta = {
  version: number;
  bestTime: number;
  bestScore: number;
  bestKills: number;
  unlocked: WeaponId[];
  runs: Array<{ score: number; time: number; kills: number; at: number }>;
  settings: Settings;
  life: Life;
  achievements: string[];
  /** Жетоны на постоянные улучшения. */
  tokens: number;
  /** Сколько жетонов заработано за всё время. */
  tokensEarned: number;
  perks: Partial<Record<"vit" | "dmg" | "rof" | "spd" | "mag" | "xp" | "skl", number>>;
  /** Видел ли игрок обучение. */
  tutorial: boolean;
  /** Выбранный уровень угрозы (0..4) и максимальный открытый. */
  threat: number;
  threatMax: number;
  /** Личные рекорды по каждому уровню угрозы. */
  records: import("./runmods").Record1[];
  /** Ежедневные задания и серия входов. */
  daily?: import("./runmods").Daily;
  /** Стартовое снаряжение (второе оружие) или null. */
  kit: import("./runmods").KitId | null;
  /** Подобранные находки (id из sim/story.ts FINDS) — для журнала. */
  finds?: string[];
};

export type Actions = {
  mx: number;
  my: number;
  pause: boolean;
  pick: number;
  dodge: boolean;
  skill: boolean;
  /** Способность, нажатая в этот кадр: 0 импульс, 1 кольцо, 2 ульта (или -1). */
  ability?: number;
};
