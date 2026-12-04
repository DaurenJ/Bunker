import { HERO, SKILL_CD } from "../upgrades";
import { perkMul } from "../perks";
import { modDef, threatDef } from "../runmods";
import { inCinemaZone, POWER_CD, POWER_T, hasPower, type SimEvent, type WeaponState } from "./shared";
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
    for (const slot of slots) {
      const cards = slot === 0 ? this.draft() : this.draftFor(this.allies.find((a) => a.slot === slot));
      if (!cards.length) continue;
      this.offers.set(slot, cards);
      if (slot === 0) this.pendingCards = cards;
      events.push({ type: "levelup", slot, cards });
    }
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


  /** Перезарядка сильного приёма оружия (тот же перк и событие уровня, что и у дроби). */
  powerMax(this: Sim): number {
    return POWER_CD * perkMul(this.perks).skill * this.runMul().skill;
  },


  /** Кнопка оружия: это оружие на несколько секунд стреляет втрое чаще и мощнее. */
  castPower(this: Sim, slot: number, index: number, events: SimEvent[]): void {
    if (this.attract) return;
    const body = slot === 0 ? (this.slot0in ? this.player : null) : this.allies.find((a) => a.slot === slot && a.connected);
    if (!body || !body.alive || body.dying || body.away) return;
    const list = slot === 0 ? this.weapons : (body as { weapons: WeaponState[] }).weapons;
    // Номер — по порядку среди оружия с кнопками (без пистолета).
    const w = list.filter((x) => hasPower(x.id))[index];
    if (!w || (w.pcd ?? 0) > 0) return;
    w.pcd = this.powerMax();
    w.boost = POWER_T;
    w.cd = 0;
    events.push({ type: "sfx", name: "dash" });
    this.kick(0.6, 1.4);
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
