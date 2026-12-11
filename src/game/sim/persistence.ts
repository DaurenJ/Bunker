import { perkMul } from "../perks";
import type { RunStats } from "../types";
import type { RunSave } from "../save";
import { waveBudget } from "../upgrades";
import { LAST_SAVE_STAGE, STAGE_COUNT } from "../stages";
import { clampDisk, PLAYER_R, BUNKER_X, BUNKER_Y, BUNKER_MOUNT_Y, GUN_AMMO, GUN_CARRY, GUN_LEVEL, isGun, NOVA_STOCK } from "./shared";
import type { Sim } from "./core";

// Сохранение и восстановление забега, статистика
export const persistenceMethods = {

  stampRound(this: Sim): void {
    this.markSave();
  },


  markSave(this: Sim): void {
    if (this.attract || this.coop) return;
    // Последнее сохранение — начало 8-го уровня: дальше (до Сгустка) забег идёт без сохранений,
    // погиб или вышел — снова с 8-го, с теми же останками.
    if (this.stageN > LAST_SAVE_STAGE && this.stageN < STAGE_COUNT && this.checkpoint) return;
    this.checkpoint = this.capture();
    this.savePulse += 1;
  },


  capture(this: Sim): RunSave {
    const p = this.player;
    const gems: RunSave["gems"] = [];
    for (const g of this.gems) {
      if (!g.alive || gems.length >= 80) continue;
      gems.push({ x: g.x, y: g.y, val: g.val, bag: g.bag, heart: g.heart });
    }
    const remains: NonNullable<RunSave["remains"]> = [];
    for (const r of this.remains) {
      if (r.alive && !r.rush) remains.push([Math.round(r.x), Math.round(r.y), Math.round(r.mass * 100) / 100, r.skin, r.seed]);
    }
    return {
      v: 1,
      remains: remains.length ? remains : undefined,
      stageN: this.stageN,
      perks: { ...this.perks },
      threat: this.threat,
      mod: this.mod,
      wave: this.wave,
      stageT: this.stageT,
      phase: this.phase,
      bossNo: this.bossNo,
      biome: this.biome,
      light: this.light,
      ground: this.ground,
      groundFrom: this.groundFrom,
      groundMix: this.groundMix,
      nightLatch: this.nightLatch,
      score: p.score,
      xp: p.xp,
      level: p.level,
      hp: p.hp,
      maxHp: p.maxHp,
      kills: p.kills,
      time: p.time,
      x: p.x,
      y: p.y,
      facing: p.facing,
      damageMul: p.damageMul,
      cooldownMul: p.cooldownMul,
      speedMul: p.speedMul,
      extra: p.extra,
      regen: p.regen,
      thorns: p.thorns,
      magnet: p.magnet,
      dmgDealt: p.dmgDealt,
      dmgTaken: p.dmgTaken,
      weapons: this.weapons.map((w) => ({ id: w.id, level: w.level, cd: w.cd, ammo: w.ammo, mag: w.mag, ...(w.stow ? { stow: true } : {}) })),
      clips: { mg: this.clipRank.mg, gl: this.clipRank.gl },
      passives: { ...this.passives },
      orbit: { ...this.orbit },
      nextElite: this.nextElite,
      nextApe: this.nextApe,
      nextEvent: this.nextEvent,
      nextGl: this.nextGl,
      nextHeart: this.nextHeart,
      grades: [...this.grades],
      gems,
      offer: (() => {
        const pending = this.offers.get(0);
        return pending?.length ? pending.map((c) => ({ ...c })) : undefined;
      })(),
      turret: (() => {
        const live = this.turrets.find((t) => t.alive);
        if (live) return { alive: true, x: live.x, y: live.y, ang: live.ang, hp: live.hp, maxHp: live.maxHp, level: live.level };
        if (this.weapons.some((w) => w.id === "turret")) return { alive: false, x: 0, y: 0, ang: 0, hp: 0, maxHp: 1, level: 1 };
        return null;
      })(),
    };
  },


  restore(this: Sim, data: RunSave): void {
    this.fade = 0;
    this.cine = 0;
    this.task = null;
    this.parkFix = -1;
    this.bridgePhase = 0;
    // Мост рушат на уровне с машиной — дальше по игре его уже нет.
    this.bridgeDown = (data.stageN ?? 1) > 4;
    this.tunnelFuel = 0;
    this.camHold = null;
    // «Продолжить»: сцена с ящиком и рацией уже была — не проигрываем её снова.
    this.intro = 0;
    this.introT = 0;
    for (const d of this.drops) if (d.alive && d.kind === "lance") d.alive = false;
    for (const e of this.enemies) e.alive = false;
    for (const b of this.bullets) b.alive = false;
    for (const g of this.gems) g.alive = false;
    const p = this.player;
    const spot = clampDisk(data.x, data.y, PLAYER_R + 8);
    p.x = spot.x;
    p.y = spot.y;
    p.vx = 0;
    p.vy = 0;
    // Новая попытка (после гибели или из меню) — всегда с тремя полными сердечками.
    p.maxHp = data.maxHp;
    p.hp = p.maxHp;
    p.iframes = 1.1;
    p.facing = data.facing;
    p.magnet = data.magnet;
    // Перки, купленные после сохранения, применяем поверх сохранённых характеристик.
    const was = perkMul(data.perks ?? {});
    const now = perkMul(this.perks);
    p.damageMul = data.damageMul * (now.dmg / was.dmg);
    p.cooldownMul = data.cooldownMul * (now.cd / Math.max(0.1, was.cd));
    p.speedMul = data.speedMul * (now.speed / was.speed);
    if (now.hp !== was.hp) {
      const k = now.hp / was.hp;
      p.maxHp = Math.round(data.maxHp * k);
      p.hp = p.maxHp;
    }
    p.extra = data.extra;
    p.regen = data.regen;
    p.thorns = data.thorns;
    p.xp = data.xp;
    p.level = data.level;
    p.kills = data.kills;
    p.score = data.score;
    p.time = data.time;
    p.alive = true;
    p.dmgDealt = data.dmgDealt;
    p.dmgTaken = data.dmgTaken;
    p.dying = false;
    p.deadT = 0;
    this.weapons = data.weapons.map((w) => ({ ...w }));
    this.clipRank = {
      mg: Math.max(0, Math.min(5, data.clips?.mg ?? 0)),
      gl: Math.max(0, Math.min(5, data.clips?.gl ?? 0)),
    };
    // Подобранное оружие: не больше GUN_CARRY, в руках одно (последнее не из запаса), остальное в запасе.
    const guns = this.weapons.filter((w) => isGun(w.id) && w.ammo > 0).slice(-GUN_CARRY);
    this.weapons = this.weapons.filter((w) => !isGun(w.id) || guns.includes(w));
    const inHand = [...guns].reverse().find((w) => !w.stow) ?? guns[guns.length - 1];
    for (const keep of guns) {
      keep.stow = keep !== inHand;
      if (!keep.stow) delete keep.stow;
      if (!isGun(keep.id)) continue;
      // Старые сохранения: прокачанное оружие становится подобранным (полный запас патронов).
      const full = GUN_AMMO[keep.id];
      keep.level = GUN_LEVEL;
      if (keep.mag !== full) {
        keep.ammo = keep.mag > 0 ? Math.max(1, Math.round((keep.ammo / keep.mag) * full)) : full;
        keep.mag = full;
      }
    }
    // Старые сохранения: у гранаты не было запаса — даём две.
    for (const w of this.weapons) if (w.id === "nova" && w.mag !== NOVA_STOCK) w.ammo = w.mag = NOVA_STOCK;
    this.passives = { ...data.passives };
    delete this.passives.back;
    delete this.passives.multi;
    delete this.passives.thorns;
    this.player.thorns = 0;
    // Штыков в игре больше нет: из старых сохранений убираем.
    this.orbit = { ...data.orbit, count: 0, dmg: 0, level: 0 };
    this.weapons = this.weapons.filter((w) => w.id !== "orbit");
    this.bayonetAng = [];
    this.bayonetReach = this.orbit.radius;
    this.stageN = Math.min(STAGE_COUNT, Math.max(1, data.stageN));
    this.wave = this.stageN;
    this.threat = data.threat ?? 0;
    this.mod = (data.mod as typeof this.mod) ?? null;
    this.revUsed = false;
    this.waveBudget = Math.round(waveBudget(this.stageN) * this.runMul().budget);
    this.waveSpawned = 0;
    this.stageT = 0;
    this.line = null;
    this.lineQ = [];
    this.finds = [];
    this.storyClock = 0;
    this.phase = "wave";
    this.bossNo = data.bossNo;
    this.bossAlive = false;
    this.bossName = null;
    this.bossRetry = 0;
    this.biome = data.biome;
    this.light = data.light;
    this.ground = data.ground;
    this.groundFrom = data.groundFrom;
    this.groundMix = data.groundMix;
    this.nightLatch = data.nightLatch;
    this.nextElite = data.nextElite;
    this.nextApe = data.nextApe;
    this.nextEvent = data.nextEvent;
    this.nextGl = data.nextGl;
    this.nextHeart = data.nextHeart;
    this.cleared = false;
    this.frozen = false;
    this.heli = null;
    this.spawnAcc = 0.4;
    this.offers.clear();
    this.pendingCards = [];
    if (data.offer?.length) {
      const cards = data.offer.map((c) => ({ ...c }));
      this.offers.set(0, cards);
      this.pendingCards = cards;
    }
    this.banner = this.waveTitle(this.stageN);
    this.bannerT = 2.8;
    this.startObjective();
    this.grades = [...(data.grades ?? [])];
    this.beginGrade(this.stageN);
    if (this.stageN <= 2) this.enterStreet(this.stageN <= 1);
    else if (this.stageN === 3) this.enterTunnel();
    else if (this.stageN === 4) this.enterFieldDrive();
    else if (this.stageN <= 6) this.enterBunker(this.stageN === 5);
    else if (this.stageN >= STAGE_COUNT) this.enterShip();
    else this.showOutdoor();
    this.clearRemains();
    for (const [x, y, mass, skin, seed] of data.remains ?? []) {
      const r = this.remains.find((s) => !s.alive);
      if (!r) break;
      Object.assign(r, { alive: true, x, y, vx: 0, vy: 0, mass, skin, seed, age: 1, pop: 0, re: 0.3, tref: null, rush: false });
    }
    for (const g of data.gems) {
      const slot = this.gems.find((s) => !s.alive);
      if (!slot) break;
      slot.alive = true;
      slot.x = g.x;
      slot.y = g.y;
      slot.vx = 0;
      slot.vy = 0;
      slot.val = g.val;
      slot.mag = false;
      slot.bag = g.bag;
      slot.heart = g.heart;
      slot.age = 0.4;
    }
    const owned = data.weapons.find((w) => w.id === "turret");
    if (data.turret?.alive) {
      const t = this.turrets[0];
      if (t) {
        const stats = this.turretStats(data.turret.level);
        t.alive = true;
        t.x = data.turret.x;
        t.y = data.turret.y;
        t.ang = data.turret.ang;
        t.level = data.turret.level;
        t.hp = Math.min(data.turret.hp, data.turret.maxHp);
        t.maxHp = data.turret.maxHp;
        t.r = stats.r;
        t.dmg = stats.dmg;
        t.cd = 0.4;
        t.ttl = 9999;
        t.hurt = 0;
        t.iframe = 0.6;
        t.park = 0;
        t.hop = 0;
        // Старые сохранения: турель всегда стоит на бункере.
        t.x = BUNKER_X;
        t.y = BUNKER_Y + BUNKER_MOUNT_Y;
        t.rise = 1;
        t.kick = 0;
        t.calm = 0;
      }
    } else if (owned && data.turret === undefined) {
      this.placeTurret(owned.level);
    } else if (owned) {
      this.turretRespawn = 6;
    }
  },


  stats(this: Sim): RunStats {
    const p = this.player;
    return {
      time: p.time,
      kills: p.kills,
      score: p.score | 0,
      level: p.level,
      damage: p.dmgDealt | 0,
      taken: p.dmgTaken | 0,
      weapons: this.loadout(),
      newBest: false,
      unlocked: [],
      cleared: this.cleared,
      wave: this.stageN,
      bosses: this.bossKills,
      combo: this.maxCombo,
      grades: [...this.grades],
    };
  },
};

export type PersistenceApi = typeof persistenceMethods;
