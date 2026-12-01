import { type Ally } from "./shared";
import type { PlayerState } from "./shared";
import type { Sim } from "./core";

// Кооп: напарники, роли, попадания по телам
export const coopMethods = {

  beginCoop(this: Sim, count: number): void {
    const n = Math.max(2, Math.min(4, count));
    this.coop = true;
    this.coopOver = false;
    this.slot0in = true;
    this.playerWait = 0;
    this.allies = [];
    this.gunCds = [];
    const spots = [
      { x: -36, y: 0 },
      { x: 36, y: 0 },
      { x: 0, y: 40 },
      { x: 0, y: -40 },
    ];
    const home = spots[0]!;
    this.player.x = home.x;
    this.player.y = home.y;
    this.player.hp = this.player.maxHp;
    this.player.alive = true;
    this.player.dying = false;
    for (let slot = 1; slot < n; slot++) {
      const spot = spots[slot]!;
      this.allies.push({
        slot,
        x: spot.x,
        y: spot.y,
        vx: 0,
        vy: 0,
        hp: this.player.maxHp,
        maxHp: this.player.maxHp,
        facing: 0,
        moveAng: 0,
        cruise: 0,
        iframes: 0.4,
        hurtT: 0,
        shootT: 0,
        held: "" as "" | "mg" | "lance",
        heldT: 0,
        animT: 0,
        dodgeT: 0,
        dodgeCd: 0,
        dodgeAng: 0,
        alive: true,
        dying: false,
        deadT: 0,
        popT: 0,
        connected: true,
        mx: 0,
        my: 0,
        dodge: false,
        skill: false,
        thorns: 0,
        wait: 0,
        away: false,
        ...this.freshGrowth(),
      });
    }
  },


  setAllyPad(this: Sim, 
    slot: number,
    mx: number,
    my: number,
    flags: number,
    pos?: { x: number; y: number; vx: number; vy: number },
  ): void {
    const ally = this.allies.find((a) => a.slot === slot);
    if (!ally) return;
    ally.mx = mx;
    ally.my = my;
    if (flags & 1) ally.dodge = true;
    if (flags & 2) ally.skill = true;
    if (!pos) return;
    if (ally.have && pos.x === ally.rx && pos.y === ally.ry && pos.vx === ally.rvx && pos.vy === ally.rvy) return;
    ally.rx = pos.x;
    ally.ry = pos.y;
    ally.rvx = pos.vx;
    ally.rvy = pos.vy;
    ally.have = true;
    ally.rt = this.player.time;
  },


  setRoster(this: Sim, slots: number[]): void {
    const spots = [
      { x: -36, y: 0 },
      { x: 36, y: 0 },
      { x: 0, y: 40 },
      { x: 0, y: -40 },
    ];
    this.coop = true;
    this.allies = this.allies.filter((a) => slots.includes(a.slot));
    for (const slot of slots) if (slot > 0) this.ensureAlly(slot);
    for (const a of this.allies) {
      const sp = spots[a.slot] ?? spots[1]!;
      if (a.x === 0 && a.y === 0) {
        a.x = sp.x;
        a.y = sp.y;
      }
    }
    this.slot0in = slots.includes(0);
  },


  dropSlot(this: Sim, slot: number): void {
    this.setAway(slot, true);
  },


  setAway(this: Sim, slot: number, away: boolean): void {
    const body = slot === 0 ? this.player : this.allies.find((a) => a.slot === slot);
    if (!body) return;
    body.away = away;
    body.vx = 0;
    body.vy = 0;
    body.cruise = 0;
    if (!away) body.iframes = Math.max(body.iframes, 1.1);
  },


  ensureAlly(this: Sim, slot: number): void {
    if (slot <= 0 || this.allies.some((a) => a.slot === slot)) return;
    this.coop = true;
    this.allies.push({
      slot,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      hp: this.player.maxHp,
      maxHp: this.player.maxHp,
      facing: 0,
      moveAng: 0,
      cruise: 0,
      iframes: 0,
      hurtT: 0,
      shootT: 0,
      held: "" as "" | "mg" | "lance",
      heldT: 0,
      animT: 0,
      dodgeT: 0,
      dodgeCd: 0,
      dodgeAng: 0,
      alive: true,
      dying: false,
      deadT: 0,
      popT: 0,
      connected: true,
      mx: 0,
      my: 0,
      dodge: false,
      skill: false,
      thorns: 0,
      wait: 0,
      away: false,
      ...this.freshGrowth(),
    });
  },


  freshGrowth(this: Sim): { xp: number; level: number; weapons: { id: "pulse"; level: number; cd: number; ammo: number; mag: number; }[]; passives: Record<string, number>; damageMul: number; cooldownMul: number; speedMul: number; magnet: number; extra: number; regen: number; rx: number; ry: number; rvx: number; rvy: number; have: boolean; rt: number; } {
    return {
      xp: 0,
      level: 1,
      weapons: [{ id: "pulse" as const, level: 1, cd: 0.2, ammo: -1, mag: -1 }],
      passives: {} as Record<string, number>,
      damageMul: 1,
      cooldownMul: 1,
      speedMul: 1,
      magnet: 78,
      extra: 0,
      regen: 0,
      rx: 0,
      ry: 0,
      rvx: 0,
      rvy: 0,
      have: false,
      rt: 0,
    };
  },


  nearestBody(this: Sim, x: number, y: number): Ally | PlayerState | null {
    let best: Ally | PlayerState | null = null;
    let bestD = Infinity;
    if (this.slot0in && this.player.alive && !this.player.dying && !this.player.away) {
      best = this.player;
      bestD = (this.player.x - x) ** 2 + (this.player.y - y) ** 2;
    }
    for (const ally of this.allies) {
      if (!ally.connected || !ally.alive || ally.dying || ally.away) continue;
      const d = (ally.x - x) ** 2 + (ally.y - y) ** 2;
      if (d < bestD) {
        best = ally;
        bestD = d;
      }
    }
    return best;
  },


  bodyHit(this: Sim, x: number, y: number, rad: number): Ally | PlayerState | null {
    if (this.slot0in && this.player.alive && !this.player.dying && !this.player.away && this.player.iframes <= 0) {
      if (Math.hypot(x - this.player.x, y - this.player.y) < rad) return this.player;
    }
    for (const ally of this.allies) {
      if (!ally.connected || !ally.alive || ally.dying || ally.iframes > 0 || ally.away) continue;
      if (Math.hypot(x - ally.x, y - ally.y) < rad) return ally;
    }
    return null;
  },
};

export type CoopApi = typeof coopMethods;
