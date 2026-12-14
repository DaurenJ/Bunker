import { baseLang } from "./i18n";
import type { DraftCard, Meta, Settings, WeaponId } from "./types";
import type { Biome, StagePhase } from "./stages";
import { cleanAchievements, cleanLife, EMPTY_LIFE } from "./achievements";
import { ytCloud, ytGiveUp, ytLanguage, ytWait } from "./yt";
import { cleanPerks } from "./perks";
import { cleanDaily, cleanRecords, KITS, THREATS } from "./runmods";

const KEY = "pulsar-save-v1";
const RUN_KEY = "zachistka-run-v1";
const CLOUD_KEY = "zachistka-cloud-v1";
export const SAVE_VERSION = 1;

export const DEFAULT_SETTINGS: Settings = {
  master: 0.8,
  music: 0.45,
  sfx: 0.85,
  shake: 0.7,
  reducedMotion: false,
  lang: "ru",
};

export const DEFAULT_META: Meta = {
  version: SAVE_VERSION,
  bestTime: 0,
  bestScore: 0,
  bestKills: 0,
  unlocked: ["pulse"],
  runs: [],
  settings: { ...DEFAULT_SETTINGS },
  life: { ...EMPTY_LIFE },
  achievements: [],
  tokens: 0,
  tokensEarned: 0,
  perks: {},
  tutorial: false,
  threat: 0,
  threatMax: 0,
  records: cleanRecords(undefined),
  kit: null,
};

function migrate(raw: Partial<Meta>): Meta {
  const settings = { ...DEFAULT_SETTINGS, ...(raw.settings ?? {}) };
  const unlocked = Array.from(new Set(["pulse", ...(raw.unlocked ?? [])])).filter((id): id is WeaponId => WEAPONS.has(id as WeaponId));
  return {
    version: SAVE_VERSION,
    bestTime: raw.bestTime ?? 0,
    bestScore: raw.bestScore ?? 0,
    bestKills: raw.bestKills ?? 0,
    unlocked,
    runs: Array.isArray(raw.runs) ? raw.runs.slice(0, 8) : [],
    settings,
    life: cleanLife(raw.life),
    achievements: cleanAchievements(raw.achievements),
    tokens: Math.max(0, Math.floor(Number(raw.tokens) || 0)),
    tokensEarned: Math.max(0, Math.floor(Number(raw.tokensEarned) || 0)),
    perks: cleanPerks(raw.perks),
    tutorial: !!raw.tutorial || (raw.bestTime ?? 0) > 30,
    threatMax: Math.max(0, Math.min(THREATS.length - 1, Math.floor(Number(raw.threatMax) || 0))),
    threat: Math.max(0, Math.min(Math.floor(Number(raw.threatMax) || 0), Math.floor(Number(raw.threat) || 0))),
    records: cleanRecords(raw.records),
    daily: cleanDaily(raw.daily),
    kit: KITS.some((k) => k.id === raw.kit) ? (raw.kit as Meta["kit"]) : null,
    finds: Array.isArray(raw.finds) ? raw.finds.filter((x): x is string => typeof x === "string").slice(0, 64) : [],
  };
}

const WEAPONS = new Set<WeaponId>([
  "pulse",
  "mg",
  "bazooka",
  "orbit",
  "nova",
  "lance",
  "well",
  "arc",
  "gl",
  "turret",
]);

export type RunSave = {
  v: 1;
  /** Останки зомби (копятся с 7-го уровня до Сгустка): x, y, масса, кожа, зерно. */
  remains?: [number, number, number, number, number][];
  stageN: number;
  wave: number;
  stageT: number;
  phase: StagePhase;
  bossNo: number;
  biome: Biome;
  light: number;
  ground: "field" | "desert" | "meadow";
  groundFrom: "field" | "desert" | "meadow";
  groundMix: number;
  nightLatch: boolean;
  score: number;
  xp: number;
  level: number;
  hp: number;
  maxHp: number;
  kills: number;
  time: number;
  x: number;
  y: number;
  facing: number;
  damageMul: number;
  cooldownMul: number;
  speedMul: number;
  extra: number;
  regen: number;
  thorns: number;
  magnet: number;
  dmgDealt: number;
  dmgTaken: number;
  weapons: { id: WeaponId; level: number; cd: number; ammo: number; mag: number; stow?: boolean }[];
  clips?: { mg?: number; gl?: number };
  passives: Record<string, number>;
  orbit: { count: number; radius: number; dmg: number; ang: number; size: number; level: number };
  nextElite: number;
  nextApe: number;
  nextEvent: number;
  nextGl: number;
  nextHeart: number;
  /** Оценки пройденных этапов (S/A/B/C/D). */
  grades?: string[];
  gems: { x: number; y: number; val: number; bag: boolean; heart: boolean }[];
  offer?: DraftCard[];
  /** Перки, уже учтённые в характеристиках сохранения. */
  perks?: Record<string, number>;
  /** Уровень угрозы забега и событие текущего уровня. */
  threat?: number;
  mod?: string | null;
  turret?: { alive: boolean; x: number; y: number; ang: number; hp: number; maxHp: number; level: number } | null;
};

function num(v: unknown, fallback: number): number {
  return typeof v === "number" && Number.isFinite(v) ? v : fallback;
}

function cleanOffer(raw: unknown): DraftCard[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const rarities = new Set(["common", "rare", "epic"]);
  const out: DraftCard[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const card = item as Partial<DraftCard>;
    if (card.kind !== "weapon" && card.kind !== "passive") continue;
    if (!rarities.has(String(card.rarity))) continue;
    if (card.kind === "weapon") {
      if (!WEAPONS.has(card.weaponId as WeaponId)) continue;
    } else {
      const id = card.passiveId;
      if (id === "regen" || id === "back" || id === "multi" || id === "thorns") continue;
      if (!(typeof id === "string" && id.startsWith("c-"))) continue;
    }
    out.push({
      key: typeof card.key === "string" ? card.key.slice(0, 48) : `c${out.length}`,
      kind: card.kind,
      weaponId: card.kind === "weapon" ? card.weaponId : undefined,
      passiveId: card.kind === "passive" ? card.passiveId : undefined,
      level: typeof card.level === "number" ? card.level : undefined,
      rarity: card.rarity as DraftCard["rarity"],
    });
    if (out.length >= 3) break;
  }
  return out.length ? out : undefined;
}

function parseRun(data: Partial<RunSave> | null | undefined): RunSave | null {
  if (!data) return null;
  try {
    if (data.v !== 1 || !Array.isArray(data.weapons) || data.weapons.length === 0) return null;
    if (!(Number(data.hp) > 0)) return null;
    const weapons = data.weapons.filter(
      (w): w is RunSave["weapons"][number] => !!w && WEAPONS.has(w.id) && num(w.level, 0) >= 1 && num(w.level, 0) <= 8,
    );
    if (!weapons.length) return null;
    const grounds = new Set(["field", "desert", "meadow"]);
    const ground = grounds.has(String(data.ground)) ? (data.ground as RunSave["ground"]) : "field";
    const groundFrom = grounds.has(String(data.groundFrom)) ? (data.groundFrom as RunSave["ground"]) : ground;
    const phases = new Set<StagePhase>(["wave", "warn", "boss", "clear"]);
    const phase = phases.has(data.phase as StagePhase) ? (data.phase as StagePhase) : "wave";
    const biomes = new Set<Biome>(["day", "dusk", "night", "dawn"]);
    const biome = biomes.has(data.biome as Biome) ? (data.biome as Biome) : "day";
    const passives: Record<string, number> = {};
    if (data.passives && typeof data.passives === "object") {
      for (const [k, v] of Object.entries(data.passives)) {
        if (k === "back" || k === "multi" || k === "thorns") continue;
        if (typeof v === "number" && v > 0 && v < 12) passives[k] = v;
      }
    }
    const gems = Array.isArray(data.gems)
      ? data.gems.slice(0, 80).flatMap((g) => {
          if (!g || !Number.isFinite(g.x) || !Number.isFinite(g.y)) return [];
          return [{ x: g.x, y: g.y, val: num(g.val, 1), bag: !!g.bag, heart: !!g.heart }];
        })
      : [];
    return {
      v: 1,
      stageN: Math.min(12, Math.max(1, num(data.stageN, 1) | 0)),
      wave: Math.max(1, num(data.wave, 1) | 0),
      stageT: Math.max(0, num(data.stageT, 0)),
      phase,
      bossNo: Math.max(0, num(data.bossNo, 0) | 0),
      biome,
      light: Math.max(0, Math.min(1, num(data.light, 0))),
      ground,
      groundFrom,
      groundMix: Math.max(0, Math.min(1, num(data.groundMix, 1))),
      nightLatch: !!data.nightLatch,
      score: Math.max(0, num(data.score, 0)),
      xp: Math.max(0, num(data.xp, 0)),
      level: Math.max(1, num(data.level, 1) | 0),
      hp: Math.max(1, num(data.hp, 100)),
      maxHp: Math.max(1, num(data.maxHp, 100)),
      kills: Math.max(0, num(data.kills, 0) | 0),
      time: Math.max(0, num(data.time, 0)),
      x: num(data.x, 0),
      y: num(data.y, 0),
      facing: num(data.facing, 0),
      damageMul: Math.max(0.2, num(data.damageMul, 1)),
      cooldownMul: Math.max(0.2, num(data.cooldownMul, 1)),
      speedMul: Math.max(0.2, num(data.speedMul, 1)),
      extra: Math.max(0, num(data.extra, 0) | 0),
      regen: Math.max(0, num(data.regen, 0)),
      thorns: Math.max(0, num(data.thorns, 0)),
      magnet: Math.max(40, num(data.magnet, 90)),
      dmgDealt: Math.max(0, num(data.dmgDealt, 0)),
      dmgTaken: Math.max(0, num(data.dmgTaken, 0)),
      weapons: weapons.map((w) => ({
        id: w.id,
        level: Math.min(8, Math.max(1, w.level | 0)),
        cd: Math.max(0, num(w.cd, 0.2)),
        ammo: num(w.ammo, 0),
        mag: num(w.mag, 0),
      })),
      clips: {
        mg: Math.max(0, Math.min(5, num(data.clips?.mg, 0) | 0)),
        gl: Math.max(0, Math.min(5, num(data.clips?.gl, 0) | 0)),
      },
      passives,
      orbit: {
        count: Math.max(0, num(data.orbit?.count, 0) | 0),
        radius: Math.max(20, num(data.orbit?.radius, 62)),
        dmg: Math.max(0, num(data.orbit?.dmg, 0)),
        ang: num(data.orbit?.ang, 0),
        size: Math.max(4, num(data.orbit?.size, 9)),
        level: Math.max(0, num(data.orbit?.level, 0) | 0),
      },
      nextElite: Math.max(0, num(data.nextElite, 55)),
      nextApe: Math.max(0, num(data.nextApe, 78)),
      nextEvent: Math.max(4, num(data.nextEvent, 36)),
      nextGl: Math.max(4, num(data.nextGl, 26)),
      nextHeart: Math.max(4, num(data.nextHeart, 18)),
      gems,
      offer: cleanOffer(data.offer),
      perks: cleanPerks(data.perks),
      threat: Math.max(0, Math.min(THREATS.length - 1, Math.floor(Number(data.threat) || 0))),
      mod: typeof data.mod === "string" ? data.mod : null,
      turret:
        data.turret && typeof data.turret === "object"
          ? {
              alive: !!data.turret.alive,
              x: num(data.turret.x, 0),
              y: num(data.turret.y, 0),
              ang: num(data.turret.ang, 0),
              hp: Math.max(0, num(data.turret.hp, 1)),
              maxHp: Math.max(1, num(data.turret.maxHp, 1)),
              level: Math.max(1, num(data.turret.level, 1) | 0),
            }
          : "turret" in data
            ? null
            : undefined,
    };
  } catch {
    return null;
  }
}

let booted = false;
let bootP: Promise<void> | null = null;
let memMeta: Meta = structuredClone(DEFAULT_META);
let memRun: RunSave | null = null;
let chain = Promise.resolve();

function readLocal(key: string): string {
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

function applyCloud(raw: string): void {
  if (!raw) {
    memMeta = structuredClone(DEFAULT_META);
    memRun = null;
    return;
  }
  const data = JSON.parse(raw) as { meta?: Partial<Meta>; run?: Partial<RunSave> | null };
  memMeta = migrate(data.meta ?? {});
  memRun = data.run ? parseRun(data.run) : null;
}

/** Сначала чтение. В YouTube пишем только через saveData, иначе один локальный файл. */
export function bootSave(): Promise<void> {
  if (booted) return Promise.resolve();
  if (bootP) return bootP;
  bootP = (async () => {
    let game = ytCloud();
    let fresh = false;
    let cloud: string | null = null;
    if (game) {
      try {
        cloud = (await ytWait(game.loadData(), 4000)) ?? "";
      } catch (e) {
        // Нет ответа от YouTube (например, игра на itch.io) — сохраняемся локально.
        if (e instanceof Error && e.message === "youtube timeout") {
          ytGiveUp();
          game = null;
        } else cloud = "";
      }
    }
    if (game) {
      try {
        fresh = !cloud;
        applyCloud(cloud ?? "");
      } catch {
        fresh = true;
        memMeta = structuredClone(DEFAULT_META);
        memRun = null;
      }
    } else {
      const raw = readLocal(CLOUD_KEY);
      if (raw) applyCloud(raw);
      else {
        try {
          const old = readLocal(KEY);
          fresh = !old;
          memMeta = old ? migrate(JSON.parse(old) as Partial<Meta>) : structuredClone(DEFAULT_META);
        } catch {
          memMeta = structuredClone(DEFAULT_META);
        }
        try {
          const oldRun = readLocal(RUN_KEY);
          memRun = oldRun ? parseRun(JSON.parse(oldRun) as Partial<RunSave>) : null;
        } catch {
          memRun = null;
        }
      }
    }
    if (fresh) {
      try {
        const loc = await ytLanguage();
        memMeta.settings.lang = baseLang(loc);
        memMeta.settings.loc = loc;
        if (typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches) {
          memMeta.settings.reducedMotion = true;
        }
      } catch {
        /* остаётся язык по умолчанию */
      }
    }
    booted = true;
  })();
  return bootP;
}

let persistTimer: ReturnType<typeof setTimeout> | null = null;

/** Сохранение с задержкой: частые изменения (ползунки, счётчики) склеиваются в одну запись. */
function persistCloud(): void {
  if (!booted) return;
  if (persistTimer) return;
  persistTimer = setTimeout(() => {
    persistTimer = null;
    writeCloud();
  }, 700);
}

/** Немедленная запись (уход со страницы, пауза YouTube). */
export function flushCloud(): void {
  if (!persistTimer) return;
  clearTimeout(persistTimer);
  persistTimer = null;
  writeCloud();
}

function writeCloud(): void {
  const body = JSON.stringify({ v: 1, meta: memMeta, run: memRun });
  if (body.length > 3 * 1024 * 1024) return;
  const game = ytCloud();
  chain = chain.then(async () => {
    if (game) {
      try {
        await game.saveData(body);
      } catch {
        /* игра продолжается */
      }
      return;
    }
    try {
      localStorage.setItem(CLOUD_KEY, body);
    } catch {
      /* private mode / quota */
    }
  });
}

export function loadMeta(): Meta {
  return structuredClone(memMeta);
}

export function saveMeta(meta: Meta): void {
  memMeta = meta;
  persistCloud();
}

export function loadRun(): RunSave | null {
  return memRun ? parseRun(memRun) : null;
}

export function saveRun(run: RunSave): void {
  memRun = run;
  persistCloud();
}

export function clearRun(): void {
  memRun = null;
  persistCloud();
}
