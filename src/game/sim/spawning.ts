import { RISE_TIME } from "./shared";
import type { EnemyKind } from "../types";
import { stageDef, stageScale } from "../stages";
import { arenaShape, clampDisk, ARENA, KIND, MIN_ZOMBIE_R, type Enemy, type SimEvent } from "./shared";
import type { Sim } from "./core";

// Зона, события, появление врагов
export const spawningMethods = {

  beginZone(this: Sim, events: SimEvent[]): void {
    this.zonePhase = "shrink";
    this.zoneAnim = 0;
    this.zoneHold = 10;
    this.banner = "ОПАСНОСТЬ! ЗОНА СЖИМАЕТСЯ!";
    this.bannerT = 2.8;
    this.nextZone = 120 + this.rng() * 80;
    events.push({ type: "sfx", name: "rocket" });
  },


  stepZone(this: Sim, dt: number, events: SimEvent[]): void {
    if (this.surgeT > 0) {
      this.surgeT -= dt;
      if (this.surgeT <= 0 && this.surgeOn) {
        this.player.damageMul /= 1.35;
        this.player.speedMul /= 1.1;
        this.surgeOn = false;
      }
    }
    if (this.attract || this.indoors) return;
    // Остров больше не сжимается: зона сама не начинается (если сжатие осталось из старого сохранения — доиграет и раскроется).
    if (this.zonePhase === "idle") return;
    const shrinkTo = 0.4;
    if (this.zonePhase === "shrink") {
      this.zoneAnim = Math.min(1, this.zoneAnim + dt / 2.5);
      const u = this.zoneAnim;
      const t = 1 - (1 - u) * (1 - u);
      this.zoneR = 1 + (shrinkTo - 1) * t;
      if (this.zoneAnim >= 1) {
        this.zoneR = shrinkTo;
        this.zonePhase = "hold";
        this.zoneHold = 10;
      }
    } else if (this.zonePhase === "hold") {
      this.zoneR = shrinkTo;
      this.zoneHold -= dt;
      if (this.zoneHold <= 0) {
        if (!this.surgeOn && this.player.alive && !this.player.dying) {
          this.player.damageMul *= 1.35;
          this.player.speedMul *= 1.1;
          this.surgeOn = true;
        }
        this.surgeT = 12;
        this.banner = "УСИЛЕНИЕ";
        this.bannerT = 1.6;
        this.zonePhase = "open";
        this.zoneAnim = 0;
        events.push({ type: "sfx", name: "levelup" });
        if (!this.attract) events.push({ type: "feat", name: "zone" });
      }
    } else if (this.zonePhase === "open") {
      this.zoneAnim = Math.min(1, this.zoneAnim + dt / 2.2);
      const t = this.zoneAnim * this.zoneAnim * (3 - 2 * this.zoneAnim);
      this.zoneR = shrinkTo + (1 - shrinkTo) * t;
      if (this.zoneAnim >= 1) {
        this.zoneR = 1;
        this.zonePhase = "idle";
      }
    }
  },


  arenaR(this: Sim): number {
    if (this.indoors) return 4000;
    return ARENA * this.zoneR;
  },


  edgeR(this: Sim, x: number, y: number): number {
    if (this.indoors) return 4000;
    return this.arenaR() * arenaShape(Math.atan2(y, x));
  },


  rollEvent(this: Sim, events: SimEvent[]): void {
    const r = this.rng();
    if (r < 0.22) {
      const ang = this.player.facing + Math.PI;
      for (let i = 0; i < 4; i++) {
        const a = ang + (i - 1.5) * 0.4;
        const spot = clampDisk(this.player.x + Math.cos(a) * 380, this.player.y + Math.sin(a) * 380, 24, this.arenaR());
        const kind = i === 0 && this.stageN >= 4 ? "spitter" : this.pickKind(this.player.time);
        this.spawnEnemy(kind, false, spot);
      }
    } else if (r < 0.46) {
      for (let i = 0; i < 8; i++) this.spawnEnemy(this.pickKind(this.player.time), false);
    } else if (r < 0.64) {
      this.spawnEnemy("elite", false);
      let last: Enemy | null = null;
      for (const e of this.enemies) if (e.alive && e.kind === "elite") last = e;
      if (last) {
        last.hp *= 2.4;
        last.maxHp = last.hp;
        last.r *= 1.25;
        last.xp += 18;
      }
    } else if (r < 0.68) {
      this.eclipseT = 1.2;
    } else if (r < 0.84) {
      this.dropGems(this.player.x + 40, this.player.y, 16);
      this.spawnLauncher(this.player.x, this.player.y);
      for (const w of this.weapons) if (w.mag > 0 && w.id !== "gl" && w.id !== "mg") w.ammo = w.mag;
      events.push({ type: "sfx", name: "pickup" });
    } else {
      for (let i = 0; i < 5; i++) this.spawnEnemy("swarm", false);
    }
  },


  pickKind(this: Sim, t: number): EnemyKind {
    if (!this.indoors && this.fightN() >= 2 && this.rng() < (this.fightN() >= 6 ? 0.2 : 0.13)) return "block";
    const rule = stageDef(this.stageN).rule;
    const bias = this.rng();
    if (this.stageN === 8 && bias < 0.86) return "dart";
    if (this.stageN === 9 && bias < 0.74) return "spitter";
    if (this.stageN === 10 && bias < 0.78) return "brute";
    if (rule === "slow") {
      const roll = this.rng();
      if (roll < 0.4) return "wisp";
      if (roll < 0.68) return "dart";
      if (roll < 0.86) return "brute";
      return "crawler";
    }
    if (rule === "fast" && bias < (this.street ? 0.42 : 0.62)) return "dart";
    if (rule === "fat" && bias < 0.55) return "brute";
    if (rule === "spit" && bias < 0.35) return "spitter";
    if (rule === "bomb" && bias < 0.55) return "bomber";
    if (rule === "hop" && bias < 0.58) return "crawler";
    if (rule === "split" && bias < 0.6) return "splitter";
    if (rule === "elite" && bias < 0.42) return "brute";
    if (rule === "back" && bias < 0.34) return "dart";
    const r = this.rng();
    const w = this.fightN();
    const band = ((w - 1) % 5) + 1;
    if (band === 1) return t < 12 ? (r < 0.62 ? "wisp" : "dart") : t < 20 || r < 0.8 ? "wisp" : r < 0.92 ? "splitter" : "crawler";
    if (band === 2) return r < 0.46 ? "dart" : r < 0.66 ? "wisp" : r < 0.84 ? "splitter" : "bomber";
    if (band === 3) return r < 0.2 ? "brute" : r < 0.36 ? "spitter" : r < 0.52 ? "wisp" : r < 0.7 ? "splitter" : r < 0.88 ? "bomber" : "crawler";
    if (band === 4) return r < 0.22 ? "dart" : r < 0.38 ? "spitter" : r < 0.54 ? "bomber" : r < 0.72 ? "splitter" : r < 0.86 ? "crawler" : "swarm";
    if (r < 0.14) return "brute";
    if (r < 0.28) return "spitter";
    if (r < 0.44) return "splitter";
    if (r < 0.58) return "crawler";
    if (r < 0.72) return "dart";
    if (r < 0.9) return "bomber";
    return "wisp";
  },


  /** На «плевке» и «делении» зомби только сбавляют шаг. С места они не прыгают. */
  trickMove(this: Sim, e: Enemy, fx: number, fy: number, _dist: number, _dt: number): { tx: number; ty: number; } | null {
    const rule = stageDef(this.stageN).rule;
    const blink = rule === "spit";
    const dig = rule === "split";
    if (e.hide >= 2) e.hide = 0;
    if (!blink && !dig) return null;
    e.hide = 0;
    const slow = blink && e.phase % 2.5 < 0.45;
    const mul = slow ? 0.55 : 0.9;
    return { tx: fx * e.speed * mul, ty: fy * e.speed * mul };
  },


  splitPurple(this: Sim, parent: Enemy): boolean {
    const kids: Enemy[] = [];
    for (let i = 0; i < 3; i++) {
      const ang = (Math.PI * 2 * i) / 3;
      const child = this.spawnEnemy(parent.kind, false, {
        x: parent.x + Math.cos(ang) * 18,
        y: parent.y + Math.sin(ang) * 18,
      }, false, true);
      if (child) kids.push(child);
    }
    if (kids.length < 2) {
      for (const child of kids) child.alive = false;
      parent.cd = 1.4;
      return false;
    }
    for (const child of kids) {
      child.kind = parent.kind;
      child.skin = parent.skin;
      child.r = Math.max(MIN_ZOMBIE_R, parent.r * 0.46);
      child.hp = Math.max(6, parent.hp * 0.34);
      child.maxHp = child.hp;
      child.speed = parent.speed * 2.45;
      child.dmg = Math.max(3, parent.dmg * 0.5);
      child.xp = 1;
      child.bits = 4;
      child.seen = parent.gid;
      child.ax = parent.r;
      child.ay = parent.hp;
      child.atk = 0;
      child.atkT = parent.speed;
      child.boss = false;
      child.hide = 0;
      child.cd = 0.3;
      child.prize = 0;
    }
    parent.alive = false;
    return true;
  },


  purplePull(this: Sim, e: Enemy, fx: number, fy: number, dist: number): { tx: number; ty: number; } {
    let core: Enemy | null = null;
    for (const o of this.enemies) {
      if (o.alive && o.bits === 5 && o.seen === e.seen) {
        core = o;
        break;
      }
    }
    if (e.bits === 4 && dist < 84 && !core) {
      e.bits = 5;
      e.speed = Math.max(26, (e.atkT || e.speed) * 0.4);
      core = e;
    }
    if (e.bits === 5) {
      let left = 0;
      for (const o of this.enemies) if (o.alive && o !== e && o.seen === e.seen && (o.bits === 4 || o.bits === 5)) left++;
      if (left === 0) {
        e.bits = 0;
        e.r = e.ax || e.r * 2.1;
        e.hp = Math.max(e.hp, e.ay || e.hp);
        e.maxHp = Math.max(e.maxHp, e.hp);
        e.speed = e.atkT || e.speed;
        e.seen = 0;
        e.cd = 3.4;
        e.hide = 0;
        return { tx: fx * e.speed * 0.65, ty: fy * e.speed * 0.65 };
      }
      return { tx: fx * 36, ty: fy * 36 };
    }
    if (core && core !== e) {
      const dx = core.x - e.x;
      const dy = core.y - e.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d < e.r + core.r + 8) {
        core.hp += e.hp * 0.45;
        core.maxHp = Math.max(core.maxHp, core.hp);
        e.alive = false;
        return { tx: 0, ty: 0 };
      }
      return { tx: (dx / d) * e.speed * 1.4, ty: (dy / d) * e.speed * 1.4 };
    }
    return { tx: fx * e.speed * 1.65, ty: fy * e.speed * 1.65 };
  },


  /** Подход не в одну точку: каждый берёт свою дугу и сходится только вплотную. */
  crowdAim(this: Sim, e: Enemy, fx: number, fy: number, dist: number): { fx: number; fy: number } {
    if (dist < e.r + 26) return { fx, fy };
    const flank = e.kind === "dart" ? 0.62 : e.kind === "brute" || e.kind === "block" ? 0.14 : 0.36;
    const slot = ((e.gid % 8) - 3.5) / 3.5;
    const close = Math.min(1, Math.max(0, (dist - 36) / 240));
    const turn = slot * flank * close;
    const c = Math.cos(turn);
    const s = Math.sin(turn);
    return { fx: fx * c - fy * s, fy: fx * s + fy * c };
  },


  chaseGait(this: Sim, e: Enemy, fx: number, fy: number): { tx: number; ty: number; } {
    const rule = stageDef(this.stageN).rule;
    const base = e.speed;
    if (rule === "slow") return { tx: fx * base, ty: fy * base };
    if (rule === "fast") return { tx: fx * base * 1.15, ty: fy * base * 1.15 };
    if (rule === "fat" || rule === "elite") return { tx: fx * base * 0.62, ty: fy * base * 0.62 };
    if (rule === "back") {
      const weave = Math.sin(e.phase * 2.6 + e.gid);
      return { tx: fx * base * 0.9 - fy * base * 0.7 * weave, ty: fy * base * 0.9 + fx * base * 0.7 * weave };
    }
    const jumper = rule === "mix" && e.gid % 2 === 0;
    if (jumper) {
      const period = 0.95;
      const air = e.phase % period > period * 0.42;
      const mul = air ? 2.4 : 0.05;
      return { tx: fx * base * mul, ty: fy * base * mul };
    }
    if (rule === "bomb") return { tx: fx * base * 1.2, ty: fy * base * 1.2 };
    return { tx: fx * base, ty: fy * base };
  },


  /** Зомби на поле. Стрелки за краем арену не держат. */
  fieldClear(this: Sim): boolean {
    // Обезьяна только пробегает мимо и удирает — её не ждём, иначе волна может не закончиться.
    for (const e of this.enemies) if (e.alive && e.bits !== 1 && e.kind !== "ape") return false;
    return true;
  },


  aliveEnemies(this: Sim): number {
    let n = 0;
    for (const e of this.enemies) if (e.alive) n++;
    return n;
  },


  offscreenPoint(this: Sim): { x: number; y: number; } {
    if (this.street) return this.streetSpot();
    if (this.tunnel) return this.tunnelSpot();
    if (this.indoors) return this.doorSpot();
    if (this.ship) {
      const side = this.rng() < 0.5 ? -1 : 1;
      if (this.rng() < 0.5) return { x: (this.rng() - 0.5) * 460, y: side * 166 };
      return { x: side * 248, y: (this.rng() - 0.5) * (side < 0 ? 320 : 220) };
    }
    const p = (this.coop ? this.pickAnchor() : null) ?? this.player;
    const limit = this.arenaR() - 48;
    const squeezed = this.zoneR < 0.95;
    if (!squeezed && stageDef(this.stageN).rule === "back") {
      const ang = this.player.facing + Math.PI + (this.rng() - 0.5) * 1.2;
      const dist = 460 + this.rng() * 220;
      const x = p.x + Math.cos(ang) * dist;
      const y = p.y + Math.sin(ang) * dist;
      if (Math.hypot(x, y) <= this.edgeR(x, y) - 48) return { x, y };
    }
    for (let i = 0; i < 12; i++) {
      const ang = this.rng() * Math.PI * 2;
      const dist = squeezed ? limit * (0.55 + this.rng() * 0.35) : this.player.time < 16 ? 480 + this.rng() * 200 : 720 + this.rng() * 260;
      const x = p.x + Math.cos(ang) * dist;
      const y = p.y + Math.sin(ang) * dist;
      if (Math.hypot(x, y) <= this.edgeR(x, y) - 48) return { x, y };
    }
    const d = Math.hypot(p.x, p.y) || 1;
    const step = Math.min(720, Math.max(180, d * 0.55));
    return clampDisk(p.x - (p.x / d) * step, p.y - (p.y / d) * step, 48, this.arenaR());
  },


  spawnEnemy(this: Sim, kind: EnemyKind, boss: boolean, at?: { x: number; y: number }, baby = false, loose = false): Enemy | undefined {
    const namedBoss = kind === "titan" || kind === "hydra" || kind === "core" || kind === "howler" || kind === "blob";
    if (namedBoss && !(boss && (this.allowBoss || this.phase === "boss"))) return;
    if (boss && !this.allowBoss && this.phase !== "boss") boss = false;
    if (!loose && !boss && kind !== "ape" && !this.attract && this.phase === "wave" && this.waveSpawned >= this.waveBudget) return;
    const slot = this.enemies.find((e) => !e.alive);
    if (!slot) return;
    const spec = KIND[kind];
    const ang = this.rng() * Math.PI * 2;
    const grown = 1 + Math.min(1.2, this.player.time / 520);
    const wave = this.fightN();
    const band = ((wave - 1) % 5) + 1;
    const scale = kind === "ape" ? 1 : stageScale(wave) * (boss ? 1.05 : grown);
    const spot = at ? clampDisk(at.x + Math.cos(ang) * (18 + this.rng() * 16), at.y + Math.sin(ang) * (18 + this.rng() * 16), 18, this.arenaR()) : this.offscreenPoint();
    slot.alive = true;
    slot.kind = kind;
    slot.x = spot.x;
    slot.y = spot.y;
    slot.vx = 0;
    slot.vy = 0;
    slot.r = spec.r * (boss ? 1.05 : at ? 0.82 : 1);
    slot.hp = spec.hp * scale * (at ? 0.55 : 1) * (band === 1 && !boss ? 1.45 : 1) * (band === 3 && !boss ? 1.2 : 1) * (band === 5 && !boss ? 1.35 : 1) * (wave >= 6 && !boss ? 1.12 + (wave - 6) * 0.06 : 1);
    slot.maxHp = slot.hp;
    // На улице (2-я волна) темп мягче: это ещё начало игры.
    const pace = band === 1 ? 0.95 : band === 2 ? (this.street ? 1.08 : 1.22) : band === 3 ? 0.92 : band === 4 ? 1.4 : 1.05;
    slot.speed = kind === "ape" ? spec.speed : spec.speed * (0.92 + this.rng() * 0.16) * pace * (wave >= 6 ? 1.05 : 1);
    const rule = stageDef(this.stageN).rule;
    if (kind !== "ape" && !boss) {
      if (rule === "slow") slot.speed *= 1.05;
      if (rule === "fast") slot.speed *= this.street ? 1.1 : 1.28;
      if (rule === "fat") slot.xp = Math.round(spec.xp * 1.85);
      if (this.stageN === 10 && kind === "brute") {
        slot.hp *= 1.4;
        slot.maxHp = slot.hp;
        slot.speed *= 0.82;
      }
      if (this.stageN === 8 && kind === "dart") slot.speed *= 1.12;
      if (rule === "elite") {
        slot.hp *= 1.28;
        slot.maxHp = slot.hp;
        slot.r *= 1.1;
        slot.xp = Math.round(spec.xp * 1.4);
      }
    }
    slot.dmg = spec.dmg * (band === 1 ? 1.15 : band === 4 ? 1.15 : band === 5 ? 1.2 : 1) * (wave >= 8 ? 1.1 : 1);
    slot.xp = spec.xp;
    slot.flash = 0;
    slot.burn = 0;
    slot.rmark = 0;
    slot.rmarkT = 0;
    slot.car = false;
    slot.kx = 0;
    slot.ky = 0;
    slot.boss = boss;
    slot.cd = kind === "ape" ? 0.2 : 1.1;
    slot.phase = kind === "ape" ? 0 : 0;
    slot.skin = wave - 1;
    slot.heading = Math.atan2(this.player.y - slot.y, this.player.x - slot.x);
    slot.cruise = 0;
    slot.hide = 0;
    slot.warned = false;
    slot.bits = 0;
    slot.prize = 0;
    // Зомби-солдаты бродят по улицам города (бывший гарнизон блокпоста).
    slot.bridge = false;
    // Зомби-солдаты везде (город, туннель, остров с военным комплексом, бункер): треть обычных и бегуний —
    // в каске и разгрузке, чтобы толпа не была одинаковой.
    const armyChance = kind === "wisp" ? 0.32 : kind === "dart" ? 0.38 : kind === "brute" && this.street ? 0.18 : 0;
    slot.army = !boss && this.rng() < armyChance;
    // Смешные облики у обычных зомби и бегуний; толстяк иногда с уточкой-кругом.
    slot.look = undefined;
    if (!boss && !slot.army) {
      const r = this.rng();
      if (kind === "wisp" || kind === "dart") {
        if (r < 0.2) slot.look = "guy";
        else if (r < 0.28) slot.look = "tourist";
        else if (r < 0.36) slot.look = "office";
        else if (r < 0.43) slot.look = "chicken";
        else if (r < 0.48) slot.look = "duck";
        // Учёный из НИИ: на острове и в бункере часто, в городе и туннеле изредка.
        else if (r < (this.street || this.tunnel ? 0.51 : 0.6)) slot.look = "scientist";
      } else if (kind === "brute" && r < 0.25) slot.look = "duck";
    }
    slot.mark = 0;
    slot.seen = 0;
    slot.poke = 0;
    slot.gag = 0;
    slot.fall = 0;
    slot.away = 0;
    slot.held = 0;
    slot.thrown = undefined;
    slot.lift = 0;
    slot.spin = 0;
    slot.throwCd = undefined;
    slot.fromBlob = false;
    slot.dance = 0;
    // Каждый десятый обычный зомби — в смешной шапке.
    slot.hat = !slot.army && !slot.look && (kind === "wisp" || kind === "dart" || kind === "brute") && this.rng() < 0.12 ? 1 + Math.floor(this.rng() * 8) : 0;
    slot.told = 0;
    slot.gid = ++this.nextGid;
    slot.atk = 0;
    slot.atkT = 0;
    slot.bite = 0;
    slot.swing = 0;
    slot.catT = 0;
    slot.freeze = 0;
    slot.weak = 0;
    slot.rally = 0;
    slot.rushHit = false;
    slot.best = undefined;
    slot.rise = 0;
    slot.idleT = 0;
    slot.ax = 0;
    slot.ay = 0;
    slot.seq = 0;
    slot.lag = 0;
    slot.detour = 0;
    slot.detourProp = -1;
    slot.prevX = slot.x;
    slot.prevY = slot.y;
    if (!boss && !at && !baby && kind === "spitter" && this.stageN > 6 && this.rng() < 0.7) {
      const ang = Math.atan2(this.player.y, this.player.x) + (this.rng() - 0.5) * 1.8;
      const rad = this.edgeR(Math.cos(ang), Math.sin(ang)) + 28 + this.rng() * 54;
      slot.x = Math.cos(ang) * rad;
      slot.y = Math.sin(ang) * rad;
      slot.bits = 1;
    }
    if (kind === "ape") {
      slot.r = 18;
      slot.speed = 480;
      slot.hp = 170;
      slot.maxHp = 170;
      slot.dmg = 14;
      slot.skin = 3;
      slot.xp = 28;
    }
    if (boss) {
      const grownBoss = stageScale(this.stageN);
      if (band === 1) {
        slot.hp = 1200 * grownBoss;
        slot.r = 50;
        slot.speed = 26;
        slot.dmg = 14;
      } else if (band === 2) {
        slot.hp = 860 * grownBoss;
        slot.r = 34;
        slot.speed = 112;
        slot.dmg = 12;
      } else if (band === 3) {
        slot.hp = 1500 * grownBoss;
        slot.r = 54;
        slot.speed = 24;
        slot.dmg = 16;
      } else if (band === 4) {
        slot.hp = 1080 * grownBoss;
        slot.r = 40;
        slot.speed = 76;
        slot.dmg = 16;
      } else {
        slot.hp = 1900 * grownBoss * (wave >= 10 ? 1.35 : 1);
        slot.r = 62;
        slot.speed = wave >= 10 ? 28 : 34;
        slot.dmg = wave >= 10 ? 22 : 18;
      }
      slot.maxHp = slot.hp;
      slot.skin = wave - 1;
      if (wave < 10) {
        slot.hp *= 0.46 + (wave - 1) * 0.07;
        slot.maxHp = slot.hp;
      }
    }
    if (kind !== "ape" && wave >= 6 && !baby) slot.r *= 1.22 + (wave - 6) * 0.16;
    if (baby) {
      slot.kind = "swarm";
      slot.r = 7;
      slot.hp = 8;
      slot.maxHp = 8;
      slot.speed = 124;
      slot.dmg = 4;
      slot.xp = 1;
      slot.boss = false;
    }
    if (!boss && slot.kind !== "block") slot.r = Math.max(slot.r, MIN_ZOMBIE_R);
    // Уровень угрозы и событие уровня.
    if (!this.attract) {
      const rm = this.runMul();
      slot.hp *= rm.hp;
      slot.maxHp = slot.hp;
      slot.dmg *= rm.dmg;
      if (!boss && slot.kind !== "ape") slot.speed *= rm.speed;
      // Быстрые зомби не быстрее предела: иначе от них не увернуться.
      if (!boss && slot.kind !== "ape") slot.speed = Math.min(slot.speed, 172);
    }
    if (!loose && !boss && kind !== "ape" && !this.attract && this.phase === "wave") this.waveSpawned += 1;
    // Появился прямо на экране (подмога босса, засада, клич) — не из воздуха: вылезает из земли с комьями.
    const v = this.view;
    if (!boss && !this.indoors && v && Math.abs(slot.x - v.x) < v.hw - 10 && Math.abs(slot.y - v.y) < v.hh - 10 && slot.kind !== "ape" && slot.kind !== "block") {
      slot.rise = RISE_TIME;
      this.dirtSfx = true;
      this.burst(slot.x, slot.y, 8, 110, 86, 60, 0.5, 110);
    }
    return slot;
  },


  spawnPrize(this: Sim): void {
    const slot = this.spawnEnemy("dart", false);
    if (!slot) return;
    slot.prize = 1;
    slot.hp = 28;
    slot.maxHp = 28;
    slot.r = MIN_ZOMBIE_R;
    slot.speed = 210;
    slot.dmg = 0;
    slot.xp = 36;
    slot.skin = 1;
    slot.bits = 0;
    slot.burn = 0;
    slot.rmark = 0;
    slot.rmarkT = 0;
    slot.car = false;
    if (this.phase === "wave" && !this.attract) this.waveSpawned = Math.max(0, this.waveSpawned - 1);
  },


  spawnHalf(this: Sim, parent: Enemy): void {
    const child = this.spawnEnemy("wisp", false, { x: parent.x, y: parent.y });
    if (!child) return;
    child.kind = "wisp";
    child.r = Math.max(MIN_ZOMBIE_R, parent.r * 0.78);
    child.hp = Math.max(16, parent.maxHp * 0.55);
    child.maxHp = child.hp;
    child.speed = Math.max(70, parent.speed * 1.05);
    child.dmg = Math.max(5, parent.dmg * 0.75);
    child.xp = Math.max(2, Math.round(parent.xp * 0.5));
    child.boss = false;
    child.skin = parent.skin;
  },
};

export type SpawningApi = typeof spawningMethods;
