import { HERO, SKILL_CD } from "../upgrades";
import { perkMul } from "../perks";
import { modDef, threatDef } from "../runmods";
import { inCinemaZone, ABILITY_CD, SLAM_AIR, type SimEvent } from "./shared";
import type { Sim } from "./core";

// Герой: настройка, прокачка, навыки
export const heroMethods = {

  livingCount(this: Sim): number {
    let n = 0;
    if (this.slot0in && this.player.alive && !this.player.away && !this.player.dying) n += 1;
    for (const ally of this.allies) if (ally.connected && ally.alive && !ally.away && !ally.dying) n += 1;
    return n;
  },


  offerPicks(this: Sim, events: SimEvent[]): void {
    const slots: number[] = [];
    if (this.slot0in && this.player.alive && !this.player.away && !this.player.dying) slots.push(0);
    for (const a of this.allies) if (a.connected && a.alive && !a.away && !a.dying) slots.push(a.slot);
    for (const slot of slots) this.openSlotOffer(slot, events);
  },


  placeCovers(this: Sim): void {
    this.covers = [];
    const rings = [210, 340];
    for (const ring of rings) {
      const n = ring < 250 ? 4 : 5;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + ring * 0.002;
        this.covers.push({
          alive: true,
          x: Math.cos(a) * ring,
          y: Math.sin(a) * ring,
          r: 22,
          hp: 46,
          max: 46,
          hit: 0,
          burn: 0,
          tree: false,
        });
      }
    }
    this.placeTrees();
    this.clearPondShore();
  },


  placeTrees(this: Sim): void {
    const rnd = (i: number) => {
      const n = Math.sin(i * 19.19 + 4.17) * 43758.5453;
      return n - Math.floor(n);
    };
    let placed = 0;
    for (let i = 0; placed < 14 && i < 48; i++) {
      const a = rnd(i) * Math.PI * 2;
      const rad = 280 + rnd(i + 30) * 980;
      const x = Math.cos(a) * rad;
      const y = Math.sin(a) * rad * 0.9;
      if (inCinemaZone(x, y, 50)) continue;
      let ok = true;
      for (const c of this.covers) {
        if (Math.hypot(c.x - x, c.y - y) < 120) {
          ok = false;
          break;
        }
      }
      if (!ok) continue;
      const r = 24 + rnd(i + 9) * 10;
      this.covers.push({ alive: true, x, y, r, hp: 84, max: 84, hit: 0, burn: 0, tree: true });
      placed++;
    }
  },


  setupHero(this: Sim, slot: number): void {
    const arm = () => {
      const body = this.player;
      const pm = perkMul(this.perks);
      body.maxHp = Math.round(HERO.hp * pm.hp);
      body.hp = body.maxHp;
      body.speedMul = HERO.speed * pm.speed;
      body.damageMul = pm.dmg;
      body.cooldownMul = HERO.cd * pm.cd;
      body.regen = 0;
      body.extra = 0;
      body.thorns = 0;
      this.passives = {};
      this.weapons = [{ id: "pulse", level: 1, cd: 0.2, ammo: -1, mag: -1 }];
      this.orbit.count = 0;
      this.orbit.dmg = 0;
    };
    this.skillCd[slot] = 0;
    this.skillLeft[slot] = 0;
    if (slot <= 0) {
      arm();
      if (this.kit && this.kit !== "orbit" && !this.attract) this.addWeapon(this.kit);
      return;
    }
    this.ensureAlly(slot);
    const ally = this.allies.find((a) => a.slot === slot);
    if (ally) this.withAlly(ally, arm);
  },


  bumpUpgrade(this: Sim, id: string): void {
    this.passives[id] = (this.passives[id] ?? 0) + 1;
    const p = this.player;
    if (id === "c-sd") p.damageMul *= 1.12;
    if (id === "c-sr") p.cooldownMul *= 0.88;
    if (id === "c-sx") p.extra += 1;
    if (id === "c-sw") p.speedMul *= 1.08;
    if (id === "c-hp") {
      const add = Math.round(p.maxHp * 0.15);
      p.maxHp += add;
      p.hp = Math.min(p.maxHp, p.hp + add + 10);
    }
  },


  /** Общие множители забега: уровень угрозы × событие уровня. */
  runMul(this: Sim): { hp: number; dmg: number; speed: number; budget: number; xp: number; skill: number; prize: number; heart: number; tokens: number; score: number; combo: number } {
    const t = threatDef(this.attract ? 0 : this.threat);
    const m = this.attract ? null : modDef(this.mod);
    return {
      hp: t.hp * (m?.hp ?? 1),
      dmg: t.dmg * (m?.dmg ?? 1),
      speed: t.speed * (m?.speed ?? 1),
      budget: t.budget * (m?.budget ?? 1),
      xp: m?.xp ?? 1,
      skill: m?.skill ?? 1,
      prize: m?.prize ?? 1,
      heart: m?.heart ?? 1,
      tokens: t.tokens * (m?.tokens ?? 1),
      score: t.score * (m?.score ?? 1),
      combo: m?.combo ?? 1,
    };
  },


  skillMax(this: Sim, _slot: number): number {
    return SKILL_CD * perkMul(this.perks).skill * this.runMul().skill;
  },


  /** Перезарядка способности (перк «Дробь» и событие «Склад патронов» её ускоряют). */
  abilityMax(this: Sim, i: number): number {
    return (ABILITY_CD[i] ?? 10) * perkMul(this.perks).skill * this.runMul().skill;
  },


  /** Способности: 0 — импульс вперёд, 1 — огненное кольцо, 2 — ульта: прыжок и удар о землю. */
  castAbility(this: Sim, i: number, events: SimEvent[]): void {
    // Импульса (способность 0) больше нет: остались огненное кольцо и удар о землю.
    if (i === 0) return;
    if (this.attract || this.heroHidden || (this.abilCd[i] ?? 1) > 0 || this.slamT > 0) return;
    const p = this.player;
    if (!this.slot0in || !p.alive || p.dying || p.away) return;
    this.abilCd[i] = this.abilityMax(i);
    this.skillShots += 1;
    if (i === 0) this.pulseWave(events);
    else if (i === 1) this.fireRing(events);
    else {
      // Прыжок: удар случится при приземлении (stepSlam).
      this.slamT = SLAM_AIR;
      p.iframes = Math.max(p.iframes, SLAM_AIR + 0.3);
      events.push({ type: "sfx", name: "dash" });
    }
  },


  /** Импульс: волна вперёд по направлению взгляда — бьёт и отбрасывает всех в конусе. */
  pulseWave(this: Sim, events: SimEvent[]): void {
    const p = this.player;
    const near = this.nearest();
    const aim = near && Math.hypot(near.x - p.x, near.y - p.y) < 320 ? Math.atan2(near.y - p.y, near.x - p.x) : p.facing;
    p.facing = aim;
    const reach = 260;
    const half = 0.55;
    const ca = Math.cos(aim);
    const sa = Math.sin(aim);
    for (const e of this.enemies) {
      if (!e.alive || e.prize) continue;
      const dx = e.x - p.x;
      const dy = e.y - p.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d > reach + e.r) continue;
      if ((dx * ca + dy * sa) / d < Math.cos(half) && d > e.r + 24) continue;
      this.hurtEnemy(e, 34 * p.damageMul, e.x, e.y, events, true);
      const push = 340 * (1 - (d / (reach + e.r)) * 0.5);
      e.kx += ca * push;
      e.ky += sa * push;
    }
    // Видно волну: голубые искры веером.
    for (let k = 1; k <= 6; k++) {
      const r = (reach * k) / 6;
      for (const off of [-half, -half / 2, 0, half / 2, half]) this.burst(p.x + Math.cos(aim + off) * r, p.y + Math.sin(aim + off) * r - 10, 1, 120, 210, 255, 0.35, 60);
    }
    events.push({ type: "sfx", name: "pulse" });
    this.showGun("pulse", 0.4);
    this.kick(0.8, 2);
  },


  /** Огненное кольцо: вспышка вокруг героя — поджигает и отбрасывает, а огонь волной разлетается дальше. */
  fireRing(this: Sim, events: SimEvent[]): void {
    const p = this.player;
    const rad = 150;
    this.hitCircle(p.x, p.y, rad, 26 * p.damageMul, events, 260);
    for (const e of this.enemies) {
      if (!e.alive || Math.hypot(e.x - p.x, e.y - p.y) > rad + e.r) continue;
      e.burn = Math.max(e.burn, 3.2);
    }
    // Вспышка у героя: языки огня брызгами во все стороны.
    for (let k = 0; k < 18; k++) {
      const a = (k / 18) * Math.PI * 2 + this.rng() * 0.3;
      this.fling(p.x + Math.cos(a) * 20, p.y + Math.sin(a) * 14 - 10, a, 260 + this.rng() * 160, this.rng() < 0.5);
    }
    this.fireWave = { x: p.x, y: p.y, r: 30, step: 0, hit: new Set() };
    this.addGlow(p.x, p.y, rad + 40, 0.6);
    events.push({ type: "sfx", name: "ring" });
    this.kick(1, 2.4);
  },


  /** Фронт огня кольцом уходит от героя до 250: по пути кладёт костры, поджигает и толкает зомби. */
  stepFireWave(this: Sim, dt: number, events: SimEvent[]): void {
    const w = this.fireWave;
    if (!w) return;
    w.r += 460 * dt;
    // Три кольца костров: ближе, средне, дальше (с каждым — больше костров, со сдвигом).
    const rings = [80, 160, 240];
    while (w.step < rings.length && w.r >= rings[w.step]!) {
      const rr = rings[w.step]!;
      const n = 6 + w.step * 2;
      const off = w.step * 0.4 + this.rng() * 0.5;
      for (let k = 0; k < n; k++) {
        const a = off + (k / n) * Math.PI * 2;
        const x = w.x + Math.cos(a) * rr;
        const y = w.y + Math.sin(a) * rr * 0.9;
        this.dropScorch(x, y, 24 - w.step * 3);
        // Дальние гаснут быстрее.
        const s = this.scorches.find((q) => q.alive && q.x === x && q.y === y);
        if (s) s.ttl = s.max = 1.5 - w.step * 0.3 + this.rng() * 0.5;
        this.fling(x, y - 8, a, 120 + this.rng() * 90, true);
      }
      w.step++;
    }
    for (const e of this.enemies) {
      if (!e.alive || e.prize || w.hit.has(e)) continue;
      const d = Math.hypot(e.x - w.x, e.y - w.y);
      if (d > w.r + e.r || d < w.r - 50) continue;
      w.hit.add(e);
      e.burn = Math.max(e.burn, 2.2);
      if (d > 150) this.hurtEnemy(e, 10 * this.player.damageMul, e.x, e.y, events, true);
      const k = 140 / Math.max(1, d);
      e.kx += (e.x - w.x) * k;
      e.ky += (e.y - w.y) * k;
    }
    if (w.r > 260) this.fireWave = null;
  },


  /** Ульта: идёт прыжок; при приземлении — землетрясение, косит всех вокруг (герой не задет). */
  stepSlam(this: Sim, dt: number, events: SimEvent[]): void {
    if (this.slamT <= 0) return;
    this.slamT -= dt;
    if (this.slamT > 0) return;
    this.slamT = 0;
    const p = this.player;
    const rad = 200;
    this.hitCircle(p.x, p.y, rad, 140 * p.damageMul, events, 420);
    for (let k = 0; k < 3; k++) this.ringBurst(p.x, p.y, rad * (0.4 + k * 0.3));
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2;
      const r = rad * (0.3 + this.rng() * 0.7);
      this.burst(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, 2, 150, 120, 90, 0.7, 70);
    }
    this.addGlow(p.x, p.y, rad, 0.6);
    // Трещины: 11 ломаных лучей от места удара, у части — ответвление.
    const cracks: number[][] = [];
    const n = 11;
    for (let k = 0; k < n; k++) {
      const a0 = (k / n) * Math.PI * 2 + (this.rng() - 0.5) * 0.4;
      const len = rad * (0.6 + this.rng() * 0.45);
      const pts = [p.x, p.y];
      let a = a0;
      for (let s = 1; s <= 5; s++) {
        a += (this.rng() - 0.5) * 0.5;
        const r = (len * s) / 5;
        pts.push(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * 0.8);
      }
      cracks.push(pts);
      if (this.rng() < 0.5) {
        const bx = pts[4]!;
        const by = pts[5]!;
        const ba = a0 + (this.rng() < 0.5 ? -0.7 : 0.7);
        const bl = len * 0.3;
        cracks.push([bx, by, bx + Math.cos(ba) * bl * 0.5, by + Math.sin(ba) * bl * 0.4, bx + Math.cos(ba + 0.2) * bl, by + Math.sin(ba + 0.2) * bl * 0.8]);
      }
    }
    if (this.quakes.length > 3) this.quakes.shift();
    this.quakes.push({ x: p.x, y: p.y, age: 0, rad, cracks });
    // Камни и пыль разлетаются.
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * Math.PI * 2;
      this.burst(p.x + Math.cos(a) * 30, p.y + Math.sin(a) * 24, 2, 120 + this.rng() * 40, 100, 80, 0.8, 260);
    }
    this.flash = Math.min(0.5, this.flash + 0.3);
    events.push({ type: "sfx", name: "slam" });
    this.kick(3.5, 7);
  },


  castSkill(this: Sim, slot: number, events: SimEvent[]): void {
    if ((this.skillCd[slot] ?? 0) > 0 || this.attract) return;
    const body = slot === 0 ? (this.slot0in ? this.player : null) : this.allies.find((a) => a.slot === slot && a.connected);
    if (!body || !body.alive || body.dying || body.away) return;
    this.skillCd[slot] = this.skillMax(slot);
    this.skillLeft[slot] = 0;
    this.skillShots += 1;
    this.asActor(slot, () => {
      this.fireBuck(events);
    });
  },


  asActor(this: Sim, slot: number, fn: () => void): void {
    const p = this.player;
    const saved = { x: p.x, y: p.y, facing: p.facing, shootT: p.shootT, owner: this.shotOwner };
    this.shotOwner = slot;
    if (slot <= 0) {
      fn();
      this.shotOwner = saved.owner;
      return;
    }
    const ally = this.allies.find((a) => a.slot === slot);
    if (!ally) {
      this.shotOwner = saved.owner;
      return;
    }
    p.x = ally.x;
    p.y = ally.y;
    p.facing = ally.facing;
    this.withAlly(ally, fn);
    p.x = saved.x;
    p.y = saved.y;
    p.facing = saved.facing;
    p.shootT = saved.shootT;
    this.shotOwner = saved.owner;
  },
};

export type HeroApi = typeof heroMethods;
