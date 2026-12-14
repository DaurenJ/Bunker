import type { DraftCard, EnemyKind } from "../types";
import type { Biome, StagePhase } from "../stages";
import type { City, CityProp } from "../city";
import type { RunSave } from "../save";
import { mulberry32, type Enemy, type Bullet, type Ally, type Cover, type SceneryBit, type Gem, type Well, type Scorch, type Glow, type Turret, type Particle, type Missile, type Remain, type BlobBody, type Corpse, type Floater, type Drop, type WeaponState, makePlayer, type PlayerState } from "./shared";
import { lifecycleMethods } from "./lifecycle";
import { FlowField } from "./flow";
import { coopMethods } from "./coop";
import { movementMethods } from "./movement";
import { loopMethods } from "./loop";
import { directorMethods } from "./director";
import { locationsMethods } from "./locations";
import { wavesMethods } from "./waves";
import { objectiveMethods } from "./objective";
import { heroMethods } from "./hero";
import { sceneryMethods } from "./scenery";
import { spawningMethods } from "./spawning";
import { enemiesMethods } from "./enemies";
import { weaponsMethods } from "./weapons";
import { projectilesMethods } from "./projectiles";
import { combatMethods } from "./combat";
import { lootMethods } from "./loot";
import { progressMethods } from "./progress";
import { persistenceMethods } from "./persistence";
import { fxMethods } from "./fx";
import { remainsMethods } from "./remains";
import { corpsesMethods } from "./corpses";
import type { LifecycleApi } from "./lifecycle";
import type { CoopApi } from "./coop";
import type { MovementApi } from "./movement";
import type { LoopApi } from "./loop";
import type { DirectorApi } from "./director";
import type { LocationsApi } from "./locations";
import type { WavesApi } from "./waves";
import type { ObjectiveApi } from "./objective";
import type { HeroApi } from "./hero";
import type { SceneryApi } from "./scenery";
import type { SpawningApi } from "./spawning";
import type { EnemiesApi } from "./enemies";
import type { WeaponsApi } from "./weapons";
import type { ProjectilesApi } from "./projectiles";
import type { CombatApi } from "./combat";
import type { LootApi } from "./loot";
import type { ProgressApi } from "./progress";
import type { PersistenceApi } from "./persistence";
import type { FxApi } from "./fx";
import type { RemainsApi } from "./remains";
import type { CorpsesApi } from "./corpses";
import type { StyleApi } from "./style";
import { styleMethods } from "./style";
import { convoyMethods, type Convoy, type ConvoyApi } from "./convoy";
import { storyMethods, type StoryApi, type StoryLine } from "./story";
import { comicMethods, type ComicApi, type Pop } from "./comic";
import { jamMethods, type JamApi } from "./jam";
import { gagMethods, type GagApi, type Peel, type Alarm } from "./gags";
import { funMethods, type FunApi, type Pigeon, type Cat } from "./fun";
import { bossMethods, type BossApi } from "./bosses";

// Класс Sim хранит состояние; методы разложены по файлам рядом и подключаются к прототипу ниже.
// Слияние класса и интерфейса с одним именем — сознательное: так TypeScript знает о методах,
// которые подключаются к Sim.prototype из соседних файлов (см. Object.assign в конце файла).
// eslint-disable-next-line @typescript-eslint/no-unsafe-declaration-merging
export interface Sim extends LifecycleApi, CoopApi, MovementApi, LoopApi, DirectorApi, LocationsApi, WavesApi, ObjectiveApi, HeroApi, SceneryApi, SpawningApi, EnemiesApi, WeaponsApi, ProjectilesApi, CombatApi, LootApi, ProgressApi, PersistenceApi, FxApi, RemainsApi, CorpsesApi, StyleApi, ConvoyApi, StoryApi, ComicApi, JamApi, GagApi, FunApi, BossApi {}

// eslint-disable-next-line @typescript-eslint/no-unsafe-declaration-merging
export class Sim {

  rng = mulberry32(1);

  attract = false;

  frozen = false;

  /** Внутри бункера: стены сплошные, стрелять сквозь них нельзя (кроме решёток). */
  get solidWalls(): boolean {
    return this.indoors && !this.street && !this.tunnel;
  }

  player: PlayerState = makePlayer();

  weapons: WeaponState[] = [];

  clipRank = { mg: 0, gl: 0 };

  enemies: Enemy[] = [];

  bullets: Bullet[] = [];

  gems: Gem[] = [];

  drops: Drop[] = [];

  wells: Well[] = [];

  glows: Glow[] = [];

  turrets: Turret[] = [];

  particles: Particle[] = [];

  /** Останки зомби на уровне с боссом-сгустком (см. sim/remains.ts). */
  remains: Remain[] = [];
  /** Из каких зомби слеплен босс «Сгусток». */
  blobBodies: BlobBody[] = [];
  /** Сгусток: 0 — собран (атакует), 1 — распался, 2 — собирается; t — до смены, roll — до рывка. */
  /** Уровень ждёт последних зомби, и их осталось мало (≤ 4): они бегут к герою и показаны стрелками. */
  lastFew = false;
  /** Кто-то вылез из земли в этом кадре — звук выдаст шаг игры (у спавна нет списка событий). */
  dirtSfx = false;
  /** Прыжок Вожака: откуда, куда, сколько прошло. */
  leap: { sx: number; sy: number; tx: number; ty: number; t: number } | null = null;
  blobMood = { mode: 0, t: 6, roll: 3 };

  /** Падающие и лежащие тела убитых зомби (см. sim/corpses.ts). */
  corpses: Corpse[] = [];

  /** Предупреждение «останки сливаются» уже показано в этой волне. */
  blobWarned = false;

  floaters: Floater[] = [];

  /** Молнии шокера: цепочка точек (x,y парами) и сколько ещё живёт; рисуются в render/effects.ts. */
  bolts: { pts: number[]; life: number; max: number }[] = [];

  /** Следы ульты «Удар»: трещины в земле и ударная волна (age — сколько прошло, с). */
  quakes: { x: number; y: number; age: number; rad: number; cracks: number[][] }[] = [];

  orbit = { count: 0, radius: 58, dmg: 0, ang: 0, size: 8, level: 0 };

  bayonetAng: number[] = [];

  bayonetReach = 62;

  spawnAcc = 0;

  nextElite = 55;

  nextApe = 28;

  bossAlive = false;

  bossName: string | null = null;

  bossNo = 0;

  /** Пауза перед повторной попыткой выпустить босса. */
  bossRetry = 0;

  wave = 1;

  stageN = 1;

  /** Первая волна: внутри бункера или на улице, карта меньше поля. */
  indoors = false;
  /** Нижний край экрана в координатах мира (ставит камера): из-за него приходят зомби в туннеле. */
  viewBottom = 0;

  /** Волны 1–2: улица от дома к бункеру. */
  street = false;

  /** Волна 3: затор в туннеле. */
  tunnel = false;

  /** После города: машина подъезжает, герой садится и уезжает. */
  ending: { stage: "arrive" | "walk" | "board" | "leave"; t: number; s: number; v: number; sT: number; out: number; /** Где машина стояла, когда герой сел: с этого места плавно выруливает на полосу. */ bx?: number; by?: number; ba?: number } | null = null;

  heroHidden = false;

  /** Въезд в туннель и выезд на той же машине. */
  /** Сколько кусков земли поля ещё не нарисовано (пишет отрисовка): машина ждёт под затемнением. */
  groundWait = 0;
  arrival: { stage: "drive" | "stop" | "out" | "door" | "inside" | "approach" | "sit" | "depart"; t: number; v: number; where: "tunnel" | "field" | "convoy" } | null = null;
  /** Машина едет через поле к бункеру под прикрытием героя. */
  convoy: Convoy | null = null;

  tunnelCar: { x: number; y: number; ang: number; door?: boolean } | null = null;

  /** Корабль после вертолёта: палуба, дальше оборона. */
  ship = false;

  /** Кружок в начале: гаснет с первым движением. */
  teach = false;

  /** Пауза перед итогом, когда палуба удержана. */
  shipHold = 0;

  /** Финал поля: вертолёт увозит на корабль, это ещё не конец. */
  heli: { stage: "in" | "land" | "walk" | "board" | "up" | "away" | "drop" | "off"; t: number; x: number; y: number; alt: number; lx: number; ly: number; rotor: number; /** Механик: 0 — на месте, 1 — бежит к вертолёту, 2 — внутри. */ gs: number; gx: number; gy: number; gvx: number; /** Для рисования: скорость, наклон носа (рад), куда смотрит (−1…1, через 0 — разворот), старт подлёта. */ vx: number; vy: number; pitch: number; face: number; sx: number; sy: number } | null = null;

  /** Та самая машина из города: на ней въезжают в туннель и на поле. */
  ride: CityProp | null = null;

  /** Бункер зачищен — ждём, пока герой дойдёт до двери. */
  bunkerWait = false;

  /** 0..1.7 — друг чинит дверь. */
  fixT = 0;

  /** Сколько герой стоит на улице. Чем дольше, тем плотнее обхват. */
  stillT = 0;

  /** Еда и ящик в бункере, по одному разу. */
  ration = true;

  crate = true;

  /** Пулемёты в верхних углах бункера. */
  gunL = true;

  gunR = true;

  /** После починки двери ждём выбор карты, потом выход. */
  fieldCard = false;

  /** Секунды, пока герой сам выходит из двери бункера. */
  exitWalk = 0;

  /** Начало игры на блокпосту: 1 — найти ящик, 4 — переодевается, 2 — «мне пригодится», 3 — рация. 0 — обычная игра. */
  intro = 0;

  introT = 0;

  /** Армейский ящик на блокпосту (где лежит дробовик). null — нет. */
  introCrate: { x: number; y: number } | null = null;

  /** Мост на остров обрушен (после взрыва — навсегда для всех уровней поля). */
  bridgeDown = false;

  /** Секунды после обрушения (для обломков и брызг). */
  bridgeT = 0;

  /** Взрыв моста: 1 — заложить заряд, 2 — горит фитиль. 0 — нет. */
  bridgePhase = 0;

  bridgeFix = 0;

  bridgeFuse = 0;

  /** Город: машина на парковке с пробитым колесом. -1 — ещё не чиним, 0…1 — меняем колесо, 1 — готово. */
  parkFix = -1;

  /** Туннель, бензин: 1 — слить у брошенной машины внизу, 2 — залить в свою. 0 — нет. */
  tunnelFuel = 0;

  /** Бульдозер в туннеле (после бензина): y, раскрытие завала 0..1 (1 — проезд свободен), едет ли. */
  dozer = { y: 0, open: 0, moving: false, shake: 0, strain: 0, done: 0, coverY: 0 };
  /** Машины пробки в туннеле: где сейчас, высота в прыжке, наклон, сколько прошло с удара (-1 — стоит). */
  jam: { x: number; y: number; ang: number; z: number; roll: number; squash: number; t: number; jig: number }[] = [];

  tunnelFix = 0;

  /** Брошенная машина в туннеле, из которой сливаем бензин (номер в TUNNEL_PARKED). */
  tunnelDonor = -1;

  /** Что сейчас делать руками: метка над целью и кольцо прогресса. null — ничего. */
  task: { x: number; y: number; prog: number; carry: boolean } | null = null;

  /** Затемнение экрана «как в кино» (0 — нет, 1 — чёрный): выезд из города в туннель. */
  fade = 0;

  /** Чёрные полосы сверху и снизу во время выезда (0…1). */
  cine = 0;

  /** Камера стоит на месте (машина уезжает за край экрана). null — следует за героем. */
  camHold: { x: number; y: number } | null = null;

  /** Где герой стоит, пока переодевается и слушает рацию (не сдвигается по инерции). */
  introHold = { x: 0, y: 0 };

  cleared = false;

  stageT = 0;

  waveBudget = 36;

  waveSpawned = 0;

  // Задание на волну (sim/objective.ts)
  objKind: "" | "kills" | "nohit" | "any" | "remains" = "";

  objEnemy: EnemyKind = "wisp";

  objName = "";

  objGoal = 0;

  objProg = 0;

  objDone = false;

  objT = 0;

  countSpawn = false;

  restT = 0;

  allowBoss = false;

  bossKills = 0;

  maxCombo = 0;

  /** Язык игрока — для надписей на поле. */
  lang: "ru" | "en" = "ru";

  // Стиль и оценка этапа (sim/style.ts)
  styleBurst = 0;
  styleBurstT = 0;
  styleX = 0;
  styleY = 0;
  styleCd = 0;
  styleEdgeCd = 0;
  gStage = 0;
  gTaken0 = 0;
  gCombo = 0;
  gStyle = 0;
  grades: string[] = [];
  gradeShow: import("./shared").StageGrade | null = null;
  gradeT = 0;
  /** Просьба к движку на короткую заморозку кадра (стильное убийство). */
  styleStop = 0;

  tele: { k: number; x: number; y: number; r: number; a: number; t: number; max: number } | null = null;

  netOffer = [false, false, false, false];

  netSkillMax = [9, 9, 9, 9];

  skillCd = [0, 0, 0, 0];

  /** Перезарядка трёх способностей героя (импульс, кольцо, ульта). */
  abilCd = [0, 0, 0];

  /** Ульта: сколько ещё герой в прыжке. */
  slamT = 0;
  /** После приземления ульты: кулак в земле, потом герой встаёт (для анимации). */
  slamPost = 0;
  /** Только что подобрал аптечку (для анимации). */
  healT = 0;
  /** Бластер: сколько выстрелов осталось в батарейке и сколько ещё меняет её (с). */
  batt = 30;
  swapT = 0;
  /** Отшатнулся от удара (кадры herohurt), с. */
  hurtAnim = 0;
  /** Босс только что повержен — герой радуется (для анимации). */
  winT = 0;
  /** Сколько герой стоит без дела без зомби рядом (для анимации скуки). */
  idleT = 0;
  /** Приколы: банановые шкурки, воющие машины, машины с музыкой. */
  peels: Peel[] = [];
  alarms: Alarm[] = [];
  music: { x: number; y: number; prop: number }[] = [];
  peelT = 2;
  gagStage = -1;
  gagStreet = false;
  /** Слетела каска (сколько ещё анимация) и пауза до следующего раза. */
  knockT = 0;
  knockCd = 0;
  pigeons: Pigeon[] = [];
  /** Вороны на поле: сидят стайками, взлетают, когда подходит герой. */
  crows: { x: number; y: number; z: number; vx: number; vy: number; fly: number; t: number; alive: boolean }[] = [];
  crowT = 4;
  /** Подобранное летит в свой значок наверху экрана: 0 — опыт, 1 — сердце, 2 — оружие; at — время подбора. */
  flyers: { k: 0 | 1 | 2; x: number; y: number; at: number }[] = [];
  cat: Cat | null = null;
  /** Чих: до следующего (с) и сколько ещё «а-а…» перед ним. */
  sneezeIn = 20;
  sneezeT = 0;
  /** Только что чихнул: рывок вперёд (для анимации). */
  sneezePost = 0;
  /** На уровне без босса «Матка» уже вышла в волне. */
  queenDone = false;
  /** Босс посреди задания (Вожак в городе, Тень в туннеле). */
  sideBoss: Enemy | null = null;
  sideBossName: string | null = null;
  /** Вожак в конце города: 0 — ещё не было, 1 — идёт бой, 2 — побеждён. */
  cityBoss = 0;
  /** Герой поскользнулся на своей же шкурке: сколько ещё лежит. */
  heroSlip = 0;
  heroSlipDir = 1;
  /** Огненное кольцо: фронт огня расходится от героя (r — радиус фронта, step — сколько колец уже разложено). */
  missiles: Missile[] = [];
  /** Взрывы ракет (рисуются нарисованной анимацией) и вспышки пуска над ранцем: сколько им секунд. */
  missileBooms: { x: number; y: number; t: number }[] = [];
  missileLaunch: { t: number; a: number }[] = [];
  /** «Умные ракеты»: сколько ещё секунд навык активен, сколько ракет осталось и пауза до следующей. */
  salvoT = 0;
  salvoLeft = 0;
  salvoCd = 0;
  /** Сейчас бьёт обычный выстрел героя (его усиливают заряды подавления). */
  basicHit = false;
  /** Откуда пришёл последний удар по герою: красная метка у героя, чтобы урон всегда был виден. */
  hurtMarks: { a: number; t: number }[] = [];

  /** В этом кадре зомби плюнул/выстрелил (для звука). */
  spitCue = false;

  skillLeft = [0, 0, 0, 0];

  covers: Cover[] = [];

  scenery: SceneryBit[] = [];

  ponds: { x: number; y: number; rx: number; ry: number; rot: number }[] = [];

  phase: StagePhase = "wave";

  biome: Biome = "day";

  light = 0;

  ground: "field" | "desert" | "meadow" = "field";

  groundFrom: "field" | "desert" | "meadow" = "field";

  groundMix = 1;

  /** Город на первых волнах: дороги, машины, дома. */
  city: City | null = null;
  /** Карта путей к герою по городу (обход машин и завалов). */
  flow: FlowField | null = null;

  nightLatch = false;

  banner = "";

  /** Сюжет (sim/story.ts): реплика на экране, очередь, что уже прозвучало, часы этапа, находки на земле. */
  line: StoryLine | null = null;

  lineQ: StoryLine[] = [];

  said = new Set<string>();

  storyClock = 0;

  storyDone = 0;

  /** Мультяшные надписи над убитыми (sim/comic.ts). */
  pops: Pop[] = [];

  /** Герой в слизи от плевка: секунды замедления. */
  goo = 0;

  /** Видимая часть мира (ставит движок каждый кадр): центр и половины ширины/высоты. */
  view: { x: number; y: number; hw: number; hh: number } | null = null;

  /** Опыт с убитых за этот кадр — засчитывается сразу, без кристаллов на земле. */
  xpBank = 0;

  /** Откуда прилетел последний удар по герою (красное кольцо, render/comic.ts). */
  hurtFrom: { x: number; y: number; t: number } | null = null;

  /** Пулемёт перегрелся (8-й уровень): сколько ещё молчит. */
  gunJam = 0;

  /** Сгусток разбил турель (11-й уровень); через сколько разобьёт. */
  turretDown = false;

  turretBreakT = -1;

  /** Финал после взлёта вертолёта: секунды (−1 — ещё нет). */
  finaleT = -1;

  /** Вера без турели: где стоит, замах ключом. */
  vera = { x: 0, y: 0, swing: 0, cd: 0, face: 1 };

  finds: { x: number; y: number; icon: number; id: string; ru: string; en: string; t: number }[] = [];

  bannerT = 0;

  zoneR = 1;

  zonePhase: "idle" | "shrink" | "hold" | "open" = "idle";

  zoneAnim = 0;

  zoneHold = 0;

  nextZone = 90;

  surgeT = 0;

  surgeOn = false;

  passives: Record<string, number> = {};

  stylePop = 0;

  stylePopId = "";

  pendingCards: DraftCard[] = [];

  aiTx = 0;

  aiTy = 0;

  aiT = 0;

  rumble = 0;

  shake = 0;

  punch = 0;
  /** Постоянные улучшения игрока (из меты). */
  perks: Record<string, number> = {};
  perkReach = 1;
  /** Уровень угрозы забега (0..4) и событие текущего уровня. */
  threat = 0;
  mod: import("../runmods").ModId | null = null;
  /** Стартовое снаряжение. */
  kit: import("../runmods").KitId | null = null;
  /** Какое оружие герой держит в руках на экране (последнее выстрелившее, тяжёлое держится дольше). */
  gunShow = "pulse";
  gunShowT = 0;
  /** Особое действие героя на экране (бросок, удар ножом, перезарядка) и сколько оно ещё длится. */
  heroAct = "";
  heroActT = 0;
  heroActMax = 0;
  /** Туннель: «мотор заглох» — сколько ещё держаться, сколько всего, и таймер прорывов. -1 — ещё не началось. */
  tunnelHold = -1;
  tunnelHoldMax = 0;
  tunnelRushT = 0;
  /** Герой рядом с машиной (иначе мотор не заводится). */
  tunnelGuard = true;
  /** «Второе дыхание» уже сработало на этом уровне. */
  revUsed = false;
  /** Счётчики для ежедневных заданий. */
  skillShots = 0;
  prizeKills = 0;

  flash = 0;

  flameT = 0;

  flameReach = 120;

  flameX = 0;

  flameY = 0;

  flameAng = 0;

  flameDot = 0.94;

  scorches: Scorch[] = Array.from({ length: 40 }, () => ({ alive: false, x: 0, y: 0, r: 0, ttl: 0, max: 1 }));

  mobile = false;

  enemyCap = 130;

  aliveN = 0;

  bins: Enemy[][] = Array.from({ length: 128 }, () => []);

  binUsed: number[] = [];

  gridReady = false;

  stamp = 1;

  sepBuf: Enemy[] = [];

  sepOff = 0;

  foeBuf: Bullet[] = [];

  palBuf: Bullet[] = [];

  pCursor = 0;

  particleCap = 420;

  warnT = 0;

  nextEvent = 36;

  eclipseT = 0;

  nextGl = 28;

  nextHeart = 16;

  nextGroan = 2;

  /** Секунды до отстройки разбитой турели (0 — не отстраивается). */
  turretRespawn = 0;

  nextMg = 90;

  rearT = 0;

  nextPrize = 22;

  rush = 0;

  chaining = false;

  coop = false;

  allies: Ally[] = [];

  shotOwner = 0;

  /** Где у героя кончик ствола относительно его позиции (по слотам). Заполняет отрисовка. */
  muzzleOff: ({ x: number; y: number } | undefined)[] = [];

  gunCds: number[][] = [];

  slot0in = true;

  playerWait = 0;

  coopOver = false;

  viewSlot = 0;

  offers = new Map<number, DraftCard[]>();

  tints = [0, 1, 2, 3];

  ghostX = [0, 0, 0, 0];

  ghostY = [0, 0, 0, 0];

  ghostPX = [0, 0, 0, 0];

  ghostPY = [0, 0, 0, 0];

  ghostT = [0, 0, 0, 0];

  ghostPT = [0, 0, 0, 0];

  ghostOn = [false, false, false, false];

  netClock = 0;

  netSeq = 0;

  netSeen = 0;

  netDelay = 48;

  netMark = 0;

  matchId = 0;

  freshBoot = false;

  nextGid = 0;

  nextNid = 0;

  savePulse = 0;

  checkpoint: RunSave | null = null;

  critRoll = 1;

  critFlash = false;


  constructor() {
    this.alloc();
  }
}

Object.assign(Sim.prototype, lifecycleMethods, coopMethods, movementMethods, loopMethods, directorMethods, locationsMethods, wavesMethods, objectiveMethods, heroMethods, sceneryMethods, spawningMethods, enemiesMethods, weaponsMethods, projectilesMethods, combatMethods, lootMethods, progressMethods, persistenceMethods, fxMethods, remainsMethods, corpsesMethods, styleMethods, convoyMethods, storyMethods, comicMethods, jamMethods, gagMethods, funMethods, bossMethods);
