import { RMARK_BONUS, type Enemy, type SimEvent } from "./shared";
import type { Sim } from "./core";

// Сетка поиска, урон врагам
export const combatMethods = {

  rebuildGrid(this: Sim): void {
    for (let i = 0; i < this.binUsed.length; i++) this.bins[this.binUsed[i]!]!.length = 0;
    this.binUsed.length = 0;
    let n = 0;
    const enemies = this.enemies;
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i]!;
      if (!e.alive) continue;
      n++;
      const cx = Math.floor(e.x / 160);
      const cy = Math.floor(e.y / 160);
      const idx = (((cx * 73856093) ^ (cy * 19349663)) >>> 0) & 127;
      const bin = this.bins[idx]!;
      if (bin.length === 0) this.binUsed.push(idx);
      bin.push(e);
    }
    this.aliveN = n;
    this.gridReady = true;
  },


  forNear(this: Sim, x: number, y: number, rad: number, fn: (e: Enemy) => void): void {
    const stamp = ++this.stamp;
    const pad = rad + 72;
    const x0 = Math.floor((x - pad) / 160);
    const x1 = Math.floor((x + pad) / 160);
    const y0 = Math.floor((y - pad) / 160);
    const y1 = Math.floor((y + pad) / 160);
    for (let cx = x0; cx <= x1; cx++) {
      for (let cy = y0; cy <= y1; cy++) {
        const bin = this.bins[(((cx * 73856093) ^ (cy * 19349663)) >>> 0) & 127]!;
        for (let i = 0; i < bin.length; i++) {
          const e = bin[i]!;
          if (!e.alive || e.seen === stamp) continue;
          e.seen = stamp;
          fn(e);
        }
      }
    }
  },


  closest(this: Sim, x: number, y: number, range: number, skipApe: boolean): Enemy | null {
    const box = { best: null as Enemy | null, bestD: range * range };
    const take = (e: Enemy) => {
      if (skipApe && e.kind === "ape") return;
      const dx = e.x - x;
      const dy = e.y - y;
      const d2 = dx * dx + dy * dy;
      if (d2 < box.bestD) {
        box.bestD = d2;
        box.best = e;
      }
    };
    if (!this.gridReady) {
      for (const e of this.enemies) if (e.alive) take(e);
      return box.best;
    }
    this.forNear(x, y, range, take);
    return box.best;
  },


  anyEnemy(this: Sim, x: number, y: number, r: number): boolean {
    const r2pad = (e: Enemy) => {
      const dx = e.x - x;
      const dy = e.y - y;
      const hit = e.r + r;
      return dx * dx + dy * dy <= hit * hit;
    };
    if (!this.gridReady) {
      for (const e of this.enemies) if (e.alive && r2pad(e)) return true;
      return false;
    }
    let found = false;
    this.forNear(x, y, r, (e) => {
      if (!found && r2pad(e)) found = true;
    });
    return found;
  },


  hitCircle(this: Sim, x: number, y: number, r: number, dmg: number, events: SimEvent[], knock: number, fromChain = false): boolean {
    let hit = false;
    const walls = this.solidWalls;
    const apply = (e: Enemy) => {
      const dx = e.x - x;
      const dy = e.y - y;
      const reach = e.r + r;
      if (dx * dx + dy * dy > reach * reach) return;
      // В бункере взрыв и удар не проходят сквозь стену.
      if (walls && !this.shotClear(x, y, e, true)) return;
      this.hurtEnemy(e, dmg, x, y, events, true, fromChain);
      if (knock > 0) {
        const d = Math.hypot(dx, dy) || 1;
        e.kx += (dx / d) * knock;
        e.ky += (dy / d) * knock;
      }
      hit = true;
    };
    if (!this.gridReady) {
      for (const e of this.enemies) if (e.alive) apply(e);
      return hit;
    }
    this.forNear(x, y, r, apply);
    return hit;
  },


  hurtEnemy(this: Sim, e: Enemy, dmg: number, hx: number, hy: number, events: SimEvent[], juice: boolean, fromChain = false): void {
    if (!e.alive || dmg <= 0 || e.hide >= 2) return;
    // Заряды подавления от ракет усиливают обычные выстрелы героя.
    if (this.basicHit && e.rmark) dmg *= 1 + RMARK_BONUS * e.rmark;
    if (e.kind === "block" && !e.boss) {
      const dx = hx - e.x;
      const dy = hy - e.y;
      const dist = Math.hypot(dx, dy);
      if (dist > Math.max(0.001, e.r * 0.55)) {
        const face = (dx / dist) * Math.cos(e.heading) + (dy / dist) * Math.sin(e.heading);
        if (face > 0.35) {
          dmg *= 0.12;
          this.burst(e.x + Math.cos(e.heading) * e.r, e.y + Math.sin(e.heading) * e.r, 3, 210, 196, 150, 0.18, 70);
          e.flash = 0.1;
          if (dmg < 0.8) {
            this.critFlash = false;
            return;
          }
        }
      }
    }
    // Босс выдохся или открылся после приёма — бьём вдвое больнее.
    if (e.weak && e.weak > 0) dmg *= 2;
    const focus = this.passives.focus ?? 0;
    if (focus > 0 && e.mark > 0.15) dmg *= 1 + focus * 0.22;
    const crit = this.critFlash;
    this.critFlash = false;
    e.hp -= dmg;
    this.player.dmgDealt += dmg;
    e.flash = 0.16;
    this.kick(e.boss ? 2.4 : crit ? 1.4 : 0.85, e.boss ? 3.2 : 2.2);
    if (crit) {
      this.float(`${Math.round(dmg)}`, e.x, e.y - e.r, 255, 214, 80);
      this.toss(e.x, e.y, 3, 255, 210, 80);
    } else if (juice && dmg >= 8 && (e.boss || this.aliveN < 42)) this.float(`${Math.round(dmg)}`, e.x, e.y - e.r, 236, 228, 210);
    if (e.hp > 0) {
      // Сгусток — последний босс: слишком огромный, попаданием замах не сбить.
      if (e.boss && e.mark > 0.18 && e.kind !== "blob") {
        if (e.gag <= 0) events.push({ type: "sfx", name: "stagger" });
        e.gag = Math.max(e.gag, 0.7);
        e.cd = Math.max(e.cd, 1.15);
        e.mark = 0;
      }
      if (juice && !events.some((ev) => ev.type === "sfx" && ev.name === "hit")) events.push({ type: "sfx", name: "hit" });
      if (!e.boss && this.rng() < 0.07) this.zsfx("zhurt", e, events);
      return;
    }
    e.alive = false;
    this.zsfx("zdie", e, events);
    const crumbs: [number, number, number][] = [
      [124, 191, 69],
      [240, 200, 74],
      [239, 138, 52],
      [226, 75, 60],
      [141, 74, 212],
      [62, 200, 194],
      [232, 106, 168],
      [61, 116, 230],
      [230, 224, 210],
      [90, 80, 110],
    ];
    const crumb = e.kind === "ape" ? [160, 110, 70] : (crumbs[e.skin] ?? crumbs[0]);
    this.toss(e.x, e.y, e.boss ? 8 : 5, crumb[0], crumb[1], crumb[2]);
    this.leaveCorpse(e);
    this.comicKill(e, events);
    this.leaveRemains(e);
    if (e.boss) {
      this.bossAlive = false;
      if (e.kind === "blob") this.dissolveRemains();
      if (e.skin < 9) {
        this.bossKills += 1;
        this.punch = 1;
        this.flash = Math.min(0.45, this.flash + 0.35);
        this.kick(4, 5);
        this.banner = "БОСС ПОВЕРЖЕН";
        this.bannerT = 2.4;
        this.bossName = null;
        for (const o of this.enemies) if (o.alive && !o.boss) o.hp = Math.min(o.hp, 1);
      }
    }
    const p = this.player;
    p.kills += 1;
    p.combo += 1;
    if (p.combo > this.maxCombo) this.maxCombo = p.combo;
    this.styleKill(e);
    const rm = this.runMul();
    p.comboT = 2.7;
    p.score += (e.xp * 8 + p.combo) * rm.score;
    if (!e.boss && p.combo > 0 && p.combo % 8 === 0) {
      this.vacuum(p.x, p.y, 380 + Math.min(260, p.combo * 8));
      this.ringBurst(p.x, p.y, 40);
    }
    this.dropGems(e.x, e.y, e.xp + (e.boss ? 20 : 0) + (e.prize ? 22 : 0));
    // Вместо кристаллов иногда падает полезное: аптечка (если не хватает здоровья) или оружие.
    if (!e.boss && !this.attract) {
      const r = this.rng();
      if (r < 0.035 && p.hp < p.maxHp - 0.4) this.dropHeartAt(e.x, e.y);
      else if (r > 0.988) this.dropGunAt(e.x, e.y);
    }
    if (!e.boss && !e.prize) this.ripple(e.x, e.y);
    this.burst(e.x, e.y, e.boss ? 18 : e.prize ? 12 : 6, e.prize ? 255 : 120, e.prize ? 200 : 90, e.prize ? 60 : 70, 0.35, e.prize ? 180 : 120);
    if (e.prize) {
      this.prizeKills += 1;
      this.rush = 6.5;
      this.vacuum(e.x, e.y, 520);
      this.ringBurst(e.x, e.y, 64);
      this.dropGems(e.x + 10, e.y - 8, 18);
      events.push({ type: "sfx", name: "pickup" });
    }
    if (!fromChain && !this.chaining && !e.boss && !e.prize && p.combo >= 6 && p.combo % 6 === 0 && this.aliveN < 72) {
      this.chaining = true;
      this.hitCircle(e.x, e.y, 84, 7 + p.level * 0.7, events, 100, true);
      this.ringBurst(e.x, e.y, 72);
      this.chaining = false;
    }
    this.objectiveKill(e, events);
    if (e.kind === "splitter" && !e.boss && e.r >= 15 && this.aliveEnemies() < this.enemyCap - 2) {
      this.spawnHalf(e);
      this.spawnHalf(e);
    }
    if (e.kind === "bomber" && e.cd < 50 && e.mark > 0) this.detonate(e.x, e.y, 58, 14, events);
    else if (e.kind === "bomber" && !e.boss && e.mark <= 0 && e.cd < 50) {
      this.dropGems(e.x, e.y, 8);
      if (p.hp < p.maxHp && this.rng() < 0.14) this.dropHeartAt(e.x, e.y);
    }
    if (e.kind === "spitter" && !e.boss && e.mark > 0.2) this.dropGems(e.x, e.y, 6);
    if (e.kind === "ape") {
      this.dropGems(e.x, e.y, 18);
      events.push({ type: "sfx", name: "explode" });
      if (!this.attract) events.push({ type: "feat", name: "ape" });
    }
    if (e.boss) {
      this.vacuum(e.x, e.y, 980);
      events.push({ type: "sfx", name: "explode" });
      if (!this.attract) events.push({ type: "feat", name: "boss" });
    }
    void hx;
    void hy;
  },


  ripple(this: Sim, x: number, y: number): void {
    const reach = 72;
    const reach2 = reach * reach;
    for (const o of this.enemies) {
      if (!o.alive || o.boss || o.prize) continue;
      const dx = o.x - x;
      const dy = o.y - y;
      const d2 = dx * dx + dy * dy;
      if (d2 > reach2 || d2 < 4) continue;
      const d = Math.sqrt(d2);
      const push = (1 - d / reach) * 150;
      o.kx += (dx / d) * push;
      o.ky += (dy / d) * push;
    }
  },


  arm(this: Sim, e: Enemy, left: number, window: number): void {
    if (e.gag > 0) return;
    if (left > 0 && left < window) e.mark = 1 - left / window;
  },


  bulletCrit(this: Sim, dmg: number): number {
    this.critFlash = false;
    if (this.attract || this.player.combo < 8 || dmg < 4) return dmg;
    this.critRoll = (this.critRoll + 1) % 5;
    if (this.critRoll !== 0) return dmg;
    this.critFlash = true;
    return dmg * 1.7;
  },


  vacuum(this: Sim, x: number, y: number, rad: number): void {
    const r2 = rad * rad;
    for (const g of this.gems) {
      if (!g.alive || g.heart) continue;
      const dx = g.x - x;
      const dy = g.y - y;
      if (dx * dx + dy * dy > r2) continue;
      g.mag = true;
      if (g.age < 0.52) g.age = 0.52;
    }
  },


  /** Голос зомби: громкость зависит от расстояния до героя. */
  zsfx(this: Sim, name: "zgroan" | "zhurt" | "zdie" | "zbite", e: Enemy, events: SimEvent[]): void {
    if (this.attract || e.kind === "block") return;
    const d = Math.hypot(e.x - this.player.x, e.y - this.player.y);
    if (d > 640) return;
    events.push({ type: "sfx", name, vol: Math.max(0.22, 1 - d / 640), big: e.boss || e.r > 40 });
  },


  /** Время от времени кто-то из ближних зомби стонет. Чем больше толпа, тем чаще. */
  stepGroans(this: Sim, dt: number, events: SimEvent[]): void {
    this.nextGroan -= dt;
    if (this.nextGroan > 0 || this.attract) return;
    const crowd = Math.min(1, this.aliveEnemies() / 60);
    this.nextGroan = 3.6 - crowd * 0.8 + this.rng() * 2.6;
    const p = this.player;
    let pick: Enemy | null = null;
    let n = 0;
    for (const e of this.enemies) {
      if (!e.alive || e.prize || e.boss || e.kind === "block" || e.hide >= 2) continue;
      if (Math.hypot(e.x - p.x, e.y - p.y) > 560) continue;
      n += 1;
      if (this.rng() < 1 / n) pick = e;
    }
    if (pick) this.zsfx("zgroan", pick, events);
  },
};

export type CombatApi = typeof combatMethods;
