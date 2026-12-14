import type { WeaponId, WeaponLoadout } from "../types";
import { waveBudget } from "../upgrades";
import { BATT_SHOTS, magFor, mulberry32, type Enemy, type Bullet, type Particle } from "./shared";
import type { Sim } from "./core";

// Создание пулов, сброс забега, снаряжение
export const lifecycleMethods = {

  alloc(this: Sim): void {
    this.enemies = Array.from({ length: 280 }, () => this.mkEnemy());
    this.bullets = Array.from({ length: 360 }, () => this.mkBullet());
    this.remains = Array.from({ length: 140 }, () => this.mkRemain());
    this.corpses = Array.from({ length: 64 }, () => this.mkCorpse());
    this.gems = Array.from({ length: 240 }, () => ({ alive: false, x: 0, y: 0, vx: 0, vy: 0, val: 1, mag: false, bag: false, heart: false, age: 0 }));
    this.drops = Array.from({ length: 6 }, () => ({ alive: false, x: 0, y: 0, kind: "gl" as const }));
    this.wells = Array.from({ length: 8 }, () => ({ alive: false, x: 0, y: 0, r: 0, ttl: 0, dps: 0, pull: 0 }));
    this.glows = Array.from({ length: 16 }, () => ({ alive: false, x: 0, y: 0, r: 0, life: 0, max: 1 }));
    this.turrets = Array.from({ length: 6 }, () => ({
      alive: false,
      x: 0,
      y: 0,
      ang: 0,
      cd: 0,
      ttl: 0,
      dmg: 0,
      level: 1,
      hp: 1,
      maxHp: 1,
      r: 10,
      hurt: 0,
      iframe: 0,
      park: 0,
      hop: 0,
      rise: 1,
      kick: 0,
      calm: 0,
    }));
    this.particles = Array.from({ length: 420 }, () => this.mkParticle());
    this.floaters = Array.from({ length: 48 }, () => ({
      alive: false,
      x: 0,
      y: 0,
      vy: 0,
      life: 0,
      text: "",
      r: 255,
      g: 255,
      b: 255,
    }));
  },


  mkEnemy(this: Sim): Enemy {
    return {
      alive: false,
      kind: "wisp",
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      r: 12,
      hp: 1,
      maxHp: 1,
      speed: 60,
      dmg: 8,
      xp: 1,
      flash: 0,
      burn: 0,
      kx: 0,
      ky: 0,
      boss: false,
      cd: 1,
      phase: 0,
      skin: 0,
      heading: 0,
      cruise: 0,
      hide: 0,
      bits: 0,
      mark: 0,
      seen: 0,
      prize: 0,
      poke: 0,
      gag: 0,
      told: 0,
      gid: 0,
      prevX: 0,
      prevY: 0,
      prevT: 0,
      netX: 0,
      netY: 0,
      netT: 0,
      atk: 0,
      atkT: 0,
      bite: 0,
      ax: 0,
      ay: 0,
      seq: 0,
      lag: 0,
      detour: 0,
      detourProp: -1,
    };
  },


  mkBullet(this: Sim): Bullet {
    return {
      alive: false,
      friend: true,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      r: 4,
      dmg: 1,
      ttl: 0,
      pierce: 0,
      homing: 0,
      kind: 0,
      owner: 0,
      nid: 0,
      ox: 0,
      oy: 0,
      age: 1,
      prevX: 0,
      prevY: 0,
      prevT: 0,
      netX: 0,
      netY: 0,
      netT: 0,
    };
  },


  mkParticle(this: Sim): Particle {
    return {
      alive: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      max: 1,
      size: 2,
      r: 255,
      g: 255,
      b: 255,
      add: true,
      grav: 0,
    };
  },


  reset(this: Sim, opts: { starter: WeaponId; attract: boolean; mobile: boolean; seed?: number }): void {
    this.rng = mulberry32(opts.seed ?? ((Math.random() * 1e9) | 0));
    this.attract = opts.attract;
    this.mobile = opts.mobile;
    this.enemyCap = opts.mobile ? 64 : 110;
    this.particleCap = opts.mobile ? 120 : 260;
    this.frozen = false;
    this.ending = null;
    this.fade = 0;
    this.cine = 0;
    this.camHold = null;
    this.heroHidden = false;
    this.arrival = null;
    this.convoy = null;
    this.tunnelCar = null;
    this.heli = null;
    this.ship = false;
    this.teach = !opts.attract;
    this.shipHold = 0;
    const p = this.player;
    p.x = 0;
    p.y = 0;
    p.vx = 0;
    p.vy = 0;
    p.moveAng = 0;
    p.cruise = 0;
    p.hp = 100;
    p.maxHp = 100;
    p.iframes = 1.2;
    p.facing = 0;
    p.magnet = 90;
    p.damageMul = 1;
    p.cooldownMul = 1;
    p.speedMul = 1;
    p.extra = 0;
    p.regen = 0;
    p.thorns = 0;
    p.xp = 0;
    p.level = 1;
    p.kills = 0;
    p.score = 0;
    p.combo = 0;
    p.comboT = 0;
    p.time = 0;
    p.alive = true;
    p.dmgDealt = 0;
    p.dmgTaken = 0;
    p.novaFlash = 0;
    p.shootT = 0;
    p.animT = 0;
    p.hurtT = 0;
    p.popT = 0;
    p.dying = false;
    p.deadT = 0;
    p.dodgeT = 0;
    p.dodgeCd = 0;
    p.dodgeAng = 0;
    p.moveAng = 0;
    p.cruise = 0;
    p.away = false;
    const starter: WeaponId = opts.starter;
    this.weapons = [{ id: starter, level: 1, cd: 0.35, ammo: magFor(starter), mag: magFor(starter) }];
    this.clipRank = { mg: starter === "mg" ? 1 : 0, gl: 0 };
    this.orbit.count = starter === "orbit" ? 1 : 0;
    this.orbit.radius = 36;
    this.orbit.dmg = opts.starter === "orbit" ? 14 : 0;
    this.orbit.ang = 0;
    this.orbit.size = 9;
    this.orbit.level = opts.starter === "orbit" ? 1 : 0;
    this.bayonetAng = [];
    this.bayonetReach = this.orbit.radius;
    this.passives = {};
    this.stylePop = 0;
    this.stylePopId = "";
    this.spawnAcc = 0.55;
    this.nextElite = 55;
    this.nextApe = opts.attract ? 18 : 28;
    this.bossAlive = false;
    this.bossName = null;
    this.bossNo = 0;
    this.bossRetry = 0;
    this.wave = 1;
    this.stageN = 1;
    this.cleared = false;
    this.stageT = 0;
    this.line = null;
    this.finaleT = -1;
    this.pops = [];
    this.goo = 0;
    this.lineQ = [];
    this.said = new Set();
    this.finds = [];
    this.storyClock = 0;
    this.mod = null;
    this.revUsed = false;
    this.tunnelHold = -1;
    this.tunnelFuel = 0;
    this.task = null;
    this.parkFix = -1;
    this.bridgePhase = 0;
    this.bridgeDown = false;
    this.skillShots = 0;
    this.prizeKills = 0;
    this.waveBudget = Math.round(waveBudget(1) * this.runMul().budget);
    this.waveSpawned = 0;
    this.countSpawn = false;
    this.tele = null;
    this.restT = 0;
    this.allowBoss = false;
    this.bossKills = 0;
    this.maxCombo = 0;
    this.grades = [];
    this.gStage = 0;
    this.gradeShow = null;
    this.gradeT = 0;
    this.styleBurst = 0;
    this.styleBurstT = 0;
    this.netOffer = [false, false, false, false];
    this.netSkillMax = [9, 9, 9, 9];
    this.skillCd = [0, 0, 0, 0];
    this.abilCd = [0, 0, 0];
    this.slamT = 0;
    this.slamPost = 0;
    this.healT = 0;
    this.batt = BATT_SHOTS;
    this.swapT = 0;
    this.winT = 0;
    this.idleT = 0;
    this.knockT = 0;
    this.knockCd = 0;
    this.cat = null;
    this.sideBoss = null;
    this.sideBossName = null;
    this.cityBoss = 0;
    this.heroSlip = 0;
    this.leap = null;
    this.sneezeT = 0;
    this.sneezeIn = 20;
    this.missiles = [];
    this.missileBooms = [];
    this.missileLaunch = [];
    this.salvoT = 0;
    this.salvoLeft = 0;
    this.hurtMarks = [];
    this.skillLeft = [0, 0, 0, 0];
    this.phase = "wave";
    this.biome = "day";
    this.light = 0;
    this.ground = "field";
    this.groundFrom = "field";
    this.groundMix = 1;
    this.nightLatch = false;
    this.banner = "";
    this.bannerT = 0;
    this.zoneR = 1;
    this.zonePhase = "idle";
    this.zoneAnim = 0;
    this.zoneHold = 0;
    this.nextZone = 55 + this.rng() * 35;
    this.surgeT = 0;
    this.surgeOn = false;
    this.pendingCards = [];
    this.aiT = 0;
    this.aiTx = 200;
    this.aiTy = 0;
    this.warnT = 0;
    this.nextEvent = opts.attract ? 12 : 36;
    this.eclipseT = 0;
    this.nextGl = opts.attract ? 8 : 26;
    this.nextHeart = opts.attract ? 22 : 46;
    this.nextMg = opts.attract ? 9999 : 14;
    this.rearT = 0;
    this.nextPrize = opts.attract ? 9999 : 20;
    this.rush = 0;
    this.coop = false;
    this.allies = [];
    this.shotOwner = 0;
    this.gunCds = [];
    this.slot0in = true;
    this.playerWait = 0;
    this.coopOver = false;
    this.offers.clear();
    this.viewSlot = 0;
    this.tints = [0, 1, 2, 3];
    this.ghostOn = [false, false, false, false];
    this.ghostT = [0, 0, 0, 0];
    this.ghostPT = [0, 0, 0, 0];
    this.netClock = 0;
    this.netSeq = 0;
    this.netSeen = 0;
    this.netDelay = 48;
    this.netMark = 0;
    this.nextGid = 0;
    this.nextNid = 0;
    this.rumble = 0;
    this.shake = 0;
    this.punch = 0;
    this.flash = 0;
    this.flameT = 0;
    for (const s of this.scorches) s.alive = false;
    for (const e of this.enemies) e.alive = false;
    for (const b of this.bullets) b.alive = false;
    for (const g of this.gems) g.alive = false;
    for (const d of this.drops) d.alive = false;
    for (const w of this.wells) w.alive = false;
    for (const g of this.glows) g.alive = false;
    for (const t of this.turrets) t.alive = false;
    for (const q of this.particles) q.alive = false;
    this.clearRemains();
    this.clearCorpses();
    for (const f of this.floaters) f.alive = false;
    this.bolts = [];
    this.quakes = [];
    this.covers = [];
    if (opts.attract) {
      this.plantScenery();
      this.plantPonds();
      for (let i = 0; i < 6; i++) this.spawnEnemy("wisp", false);
    } else {
      this.enterStreet(true);
      this.beginIntro();
    }
  },


  loadout(this: Sim): WeaponLoadout[] {
    return this.weapons.map((w) => ({
      id: w.id,
      level: w.level,
      ammo: w.mag >= 0 ? w.ammo : undefined,
      mag: w.mag >= 0 ? w.mag : undefined,
      ...(w.stow ? { stow: true } : {}),
    }));
  },
};

export type LifecycleApi = typeof lifecycleMethods;
