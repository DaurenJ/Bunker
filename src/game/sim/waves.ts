import { remainsStage, REMAINS_FROM, stageDef, STAGE_COUNT } from "../stages";
import { waveBudget } from "../upgrades";
import { rollMod } from "../runmods";
import { PLAYER_R, type Ally, type SimEvent } from "./shared";
import type { PlayerState } from "./shared";
import type { EnemyKind } from "../types";
import type { Sim } from "./core";

// Волны, мини-боссы, финал, выбор карт
export const wavesMethods = {

  startWave(this: Sim, n: number): void {
    this.queenDone = false;
    if (n === 1) this.cityBoss = 0;
    if (n !== this.gStage) {
      this.finishGrade();
      if (!this.attract) this.beginGrade(n);
      // Новая стадия — новое место: опыт и сердечки, оставшиеся лежать на прошлой, туда не переезжают.
      for (const g of this.gems) g.alive = false;
    }
    this.stageN = n;
    this.wave = n;
    this.biome = stageDef(n).biome;
    this.phase = "wave";
    this.stageT = 0;
    if (!this.attract) this.mod = rollMod(n, this.threat, this.rng, this.mod);
    this.revUsed = false;
    this.tunnelHold = -1;
    this.tunnelFuel = 0;
    this.task = null;
    this.convoy = null;
    // Босс посреди уровня (Вожак, Тень) не переходит на следующий.
    if (this.sideBoss) this.dropSideBoss();
    this.storyStage();
    this.waveBudget = Math.round(waveBudget(n) * this.runMul().budget);
    this.waveSpawned = 0;
    this.spawnAcc = n === 1 ? 0.5 : 0.62;
    const title = this.waveTitle(n);
    if (title) {
      this.banner = title;
      this.bannerT = 2.8;
    }
    this.restT = 0;
    // Останки переходят с уровня на уровень (7 → 11), растут и в конце встают боссом.
    if (!remainsStage(n) || n === REMAINS_FROM) this.clearRemains();
    // Задание с мостом — только на поле: на других этапах подсказка «Заложи заряд» не должна висеть.
    if (n !== 4) this.bridgePhase = 0;
    if (n <= 2) this.enterStreet(n === 1);
    else if (n === 3) this.enterTunnel();
    else if (n === 4) this.enterFieldDrive();
    else if (n <= 6) this.enterBunker(n === 5);
    else if (n >= STAGE_COUNT) this.enterShip();
    else this.showOutdoor();
    this.reviveCovers();
    this.startObjective();
    this.markSave();
  },


  reviveCovers(this: Sim): void {
    for (const c of this.covers) {
      c.alive = true;
      c.hp = c.max;
      c.hit = 0;
      c.burn = 0;
    }
  },


  nextWave(this: Sim, events: SimEvent[]): void {
    this.endBreak(events);
    this.restoreCrew();
    this.offerPicks(events);
    if (this.stageN >= STAGE_COUNT) {
      this.reviveCovers();
      if (!this.beginFinal(events)) this.bossMissed();
    } else this.startWave(this.stageN + 1);
  },


  restoreCrew(this: Sim): void {
    for (const i of [0, 1, 2, 3]) this.skillCd[i] = 0;
    this.abilCd = [0, 0, 0];
    const heal = (body: { alive: boolean; away?: boolean; dying: boolean; hp: number; maxHp: number }) => {
      if (!body.alive || body.away || body.dying) return;
      body.hp = Math.min(body.maxHp, body.hp + body.maxHp * 0.3);
    };
    heal(this.player);
    for (const ally of this.allies) heal(ally);
  },


  endBreak(this: Sim, events: SimEvent[]): void {
    for (const [slot, cards] of Array.from(this.offers.entries())) {
      const card = cards[Math.floor(this.rng() * cards.length)];
      if (card) this.applyCard(card, slot);
      this.offers.delete(slot);
      events.push({ type: "offerEnd", slot });
    }
    this.pendingCards = [];
  },


  ringBossAdds(this: Sim, boss: { x: number; y: number }, kind: EnemyKind, n: number, dist: number): void {
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * 2 * i) / n;
      this.spawnEnemy(kind, false, { x: boss.x + Math.cos(a) * dist, y: boss.y + Math.sin(a) * dist });
    }
  },


  beginStageBoss(this: Sim, events: SimEvent[]): boolean {
    const def = stageDef(this.stageN);
    const kit = this.bossKit(def.boss);
    const name = def.bossTitle.ru;
    const spot = kit.kind === "blob" ? this.blobSpot() : null;
    this.allowBoss = true;
    let boss = this.spawnEnemy(kit.kind, true, spot ?? undefined);
    if (!boss) {
      const spare = this.enemies.find((e) => e.alive && !e.boss);
      if (spare) spare.alive = false;
      boss = this.spawnEnemy(kit.kind, true, spot ?? undefined);
    }
    this.allowBoss = false;
    if (!boss) return false;
    this.phase = "boss";
    const n = Math.max(1, this.livingCount());
    const grown = 0.85 + 0.28 * n;
    boss.hp = kit.hp * grown;
    boss.maxHp = boss.hp;
    boss.r = kit.r;
    boss.speed = kit.speed;
    boss.dmg = kit.dmg;
    boss.skin = kit.skin;
    boss.atk = 0;
    boss.atkT = 1.4;
    boss.seq = 0;
    boss.cd = 1.2;
    if (kit.kind === "blob") {
      // размер и крепость зависят от того, сколько зомби слилось; все останки летят в босса
      // Кусков стало больше (каждый зомби даёт ~2.5 массы) — делим, чтобы босс не стал толще прежнего.
      // Копилось 5 уровней — делим сильнее, но последний босс крепче.
      const mass = this.remainMass() / 5;
      boss.r = kit.r + Math.min(34, mass * 0.3);
      boss.hp *= 2.1 * (0.88 + Math.min(0.3, mass * 0.004));
      boss.maxHp = boss.hp;
      boss.phase = 0;
      boss.atk = 0;
      boss.cd = 2.4;
      this.rushRemains();
      this.burst(boss.x, boss.y, 36, 160, 30, 44, 0.9, 190);
      this.ringBurst(boss.x, boss.y, boss.r * 1.4);
      this.kick(2.6, 3.4);
    }
    this.bossAlive = true;
    this.bossNo = Math.max(1, this.stageN - 6);
    this.bossName = name;
    this.banner = name;
    this.bannerT = 2.4;
    this.storyBossIn();
    this.catRun();
    this.stageT = 0;
    if (this.stageN === 7) {
      // Вожак на 7-м: меньше и слабее, чем был в финале.
      boss.hp *= 0.5;
      boss.maxHp = boss.hp;
      boss.r *= 0.8;
      boss.dmg = Math.round(boss.dmg * 0.75);
    } else if (this.stageN === 8) {
      // Рывок: чуть быстрее Трёхглавого, но не намного — раньше (×1.5) от него было не уйти.
      boss.speed *= 1.05;
      boss.r *= 0.88;
      // Стаю он зовёт сам («АТУ ЕГО!»), лишние бегуны при появлении — перебор (прогоны бота).
    } else if (this.stageN === 9) {
      this.ringBossAdds(boss, "spitter", 6, 90);
    } else if (this.stageN === 10) {
      boss.hp *= 1.2;
      boss.maxHp = boss.hp;
      this.ringBossAdds(boss, "brute", 3, 80);
    }
    events.push({ type: "sfx", name: "boss", cry: kit.kind });
    events.push({ type: "boss", name });
    return true;
  },


  bossKit(this: Sim, kind: EnemyKind): { kind: EnemyKind; hp: number; r: number; speed: number; dmg: number; skin: number } {
    if (kind === "hydra") return { kind, hp: 2600, r: 40, speed: 104, dmg: 16, skin: 1 };
    if (kind === "blob") return { kind, hp: 2700, r: 54, speed: 50, dmg: 20, skin: 6 };
    if (kind === "core") return { kind, hp: 4200, r: 60, speed: 26, dmg: 18, skin: 2 };
    if (kind === "howler") return { kind, hp: 3600, r: 46, speed: 74, dmg: 20, skin: 3 };
    if (kind === "elite") return { kind, hp: 6400, r: 72, speed: 40, dmg: 24, skin: 9 };
    return { kind: "titan", hp: 3000, r: 66, speed: 30, dmg: 20, skin: 0 };
  },


  beginFinal(this: Sim, events: SimEvent[]): boolean {
    const def = stageDef(STAGE_COUNT);
    const kit = this.bossKit(def.boss);
    this.allowBoss = true;
    let boss = this.spawnEnemy(kit.kind, true);
    if (!boss) {
      const spare = this.enemies.find((e) => e.alive && !e.boss);
      if (spare) spare.alive = false;
      boss = this.spawnEnemy(kit.kind, true);
    }
    this.allowBoss = false;
    if (!boss) return false;
    this.phase = "boss";
    this.stageT = 0;
    this.bossNo = 5;
    this.bossName = def.bossTitle.ru;
    this.banner = def.bossTitle.ru;
    this.bannerT = 2.4;
    const n = Math.max(1, this.livingCount());
    boss.hp = kit.hp * (0.7 + 0.45 * n);
    boss.maxHp = boss.hp;
    boss.dmg = kit.dmg;
    boss.r = kit.r;
    boss.speed = kit.speed;
    boss.skin = kit.skin;
    boss.atk = 0;
    boss.atkT = 2.2;
    boss.seq = 0;
    this.bossAlive = true;
    events.push({ type: "sfx", name: "boss", cry: kit.kind });
    events.push({ type: "boss", name: def.bossTitle.ru });
    return true;
  },


  pickAnchor(this: Sim): { x: number; y: number; } | null {
    const list: { x: number; y: number }[] = [];
    if (this.slot0in && this.player.alive && !this.player.dying && !this.player.away) list.push(this.player);
    for (const a of this.allies) if (a.connected && a.alive && !a.dying && !a.away) list.push(a);
    if (!list.length) return null;
    return list[Math.floor(this.rng() * list.length)]!;
  },


  hurtBodiesIn(this: Sim, x: number, y: number, r: number, dmg: number, events: SimEvent[]): void {
    const hit = (body: Ally | PlayerState) => {
      if (!body.alive || body.dying || body.away) return;
      if (Math.hypot(body.x - x, body.y - y) > r + PLAYER_R) return;
      this.hurtBody(body, dmg, events, x, y);
    };
    if (this.slot0in) hit(this.player);
    for (const a of this.allies) if (a.connected) hit(a);
  },
};

export type WavesApi = typeof wavesMethods;
