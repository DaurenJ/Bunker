import { clampDisk, TUNNEL_L, TUNNEL_R, TUNNEL_PILE, TUNNEL_FLOOR, CINEMA_X, CINEMA_Y, SCREEN_HALF, SCREEN_TOP, SCREEN_BOTTOM, clipSize, type Ally, type WeaponState, type SimEvent } from "./shared";
import type { PlayerState } from "./shared";
import type { Sim } from "./core";

// Урон герою, добыча, кристаллы
export const lootMethods = {

  hurtPlayer(this: Sim, dmg: number, events: SimEvent[]): void {
    this.hurtBody(this.player, dmg, events);
  },


  hurtBody(this: Sim, body: Ally | PlayerState, dmg: number, events: SimEvent[]): void {
    if (body.away || body.iframes > 0 || this.attract || body.dying || !body.alive) return;
    const bag = body === this.player || !("passives" in body) ? this.passives : body.passives;
    const arm = Math.min(0.5, bag.arm ?? 0);
    const hit = dmg * (1 - arm);
    body.hp -= hit;
    if (body === this.player) {
      this.player.dmgTaken += hit;
      this.player.combo = 0;
      this.objectiveHurt();
      this.kick(3.4, 4.6);
      this.flash = Math.min(0.4, this.flash + 0.24);
    }
    body.iframes = 0.95;
    body.hurtT = 0.42;
    this.burst(body.x, body.y, 8, 240, 220, 200, 0.28, 120);
    events.push({ type: "sfx", name: "hurt" });
  },


  dropGems(this: Sim, x: number, y: number, val: number): void {
    const n = Math.min(4, 1 + Math.floor(val / 4));
    for (let i = 0; i < n; i++) {
      const g = this.gems.find((s) => !s.alive);
      if (!g) return;
      const a = this.rng() * Math.PI * 2;
      const spd = 70 + this.rng() * 50;
      g.alive = true;
      const spot = this.offScreen(x, y);
      g.x = spot.x;
      g.y = spot.y;
      g.vx = Math.cos(a) * spd;
      g.vy = Math.sin(a) * spd - 80;
      g.age = 0;
      g.val = Math.max(1, Math.round(val / n));
      g.mag = false;
      g.bag = g.val >= 4;
      g.heart = false;
    }
  },


  spawnHeart(this: Sim): void {
    let n = 0;
    for (const g of this.gems) if (g.alive && g.heart) n++;
    if (n >= 1) return;
    const g = this.gems.find((s) => !s.alive);
    if (!g) return;
    const p = this.player;
    const ang = this.rng() * Math.PI * 2;
    const dist = 200 + this.rng() * 280;
    const spot = this.offScreen(clampDisk(p.x + Math.cos(ang) * dist, p.y + Math.sin(ang) * dist, 24, this.arenaR()).x, clampDisk(p.x + Math.cos(ang) * dist, p.y + Math.sin(ang) * dist, 24, this.arenaR()).y);
    g.alive = true;
    g.x = spot.x;
    g.y = spot.y;
    g.vx = 0;
    g.vy = 0;
    g.age = 1;
    g.val = 12;
    g.mag = false;
    g.bag = false;
    g.heart = true;
  },


  dropHeartAt(this: Sim, x: number, y: number): void {
    let n = 0;
    for (const g of this.gems) if (g.alive && g.heart) n++;
    if (n >= 1) return;
    const g = this.gems.find((s) => !s.alive);
    if (!g) return;
    const spot = this.offScreen(x, y);
    g.alive = true;
    g.x = spot.x;
    g.y = spot.y;
    g.vx = 0;
    g.vy = -30;
    g.age = 0.5;
    g.val = 8;
    g.mag = false;
    g.bag = false;
    g.heart = true;
  },


  stepDrops(this: Sim, events: SimEvent[]): void {
    const bodies = this.coop ? [this.player, ...this.allies] : [this.player];
    for (const d of this.drops) {
      if (!d.alive) continue;
      if (this.tunnel) {
        d.x = Math.max(TUNNEL_L + 28, Math.min(TUNNEL_R - 28, d.x));
        d.y = Math.max(TUNNEL_PILE + 36, Math.min(TUNNEL_FLOOR - 48, d.y));
      } else {
        const clear = this.offScreen(d.x, d.y);
        d.x = clear.x;
        d.y = clear.y;
      }
      for (const p of bodies) {
        if (!p.alive || p.dying || p.away) continue;
        if (this.coop && "connected" in p && !p.connected) continue;
        if (Math.hypot(d.x - p.x, d.y - p.y) < 28) {
          d.alive = false;
          if (d.kind === "mg") this.giveMg();
          else this.giveLauncher();
          events.push({ type: "sfx", name: "pickup" });
          break;
        }
      }
    }
  },


  spawnLauncher(this: Sim, x: number, y: number): void {
    let has = false;
    for (const d of this.drops) if (d.alive) has = true;
    for (const w of this.weapons) if (w.id === "gl" && w.ammo > 0) has = true;
    if (has) return;
    const slot = this.drops.find((d) => !d.alive);
    if (!slot) return;
    const a = this.rng() * Math.PI * 2;
    const dist = 160 + this.rng() * 90;
    slot.alive = true;
    slot.kind = "gl";
    const raw = clampDisk(x + Math.cos(a) * dist, y + Math.sin(a) * dist, 18, this.arenaR());
    const spot = this.offScreen(raw.x, raw.y);
    slot.x = spot.x;
    slot.y = spot.y;
  },


  spawnMg(this: Sim, _x: number, _y: number): void {
    for (const d of this.drops) if (d.alive && d.kind === "mg") return;
    const slot = this.drops.find((d) => !d.alive);
    if (!slot) return;
    const a = this.rng() * Math.PI * 2;
    let px = 0;
    let py = 0;
    if (this.tunnel) {
      px = 74;
      py = 108;
      if (Math.hypot(px - this.player.x, py - this.player.y) < 70) py = Math.max(TUNNEL_PILE + 70, this.player.y - 150);
    } else {
      const dist = 220 + this.rng() * 160;
      const raw = clampDisk(this.player.x + Math.cos(a) * dist, this.player.y + Math.sin(a) * dist, 18, this.arenaR());
      const spot = this.offScreen(raw.x, raw.y);
      px = spot.x;
      py = spot.y;
    }
    slot.alive = true;
    slot.kind = "mg";
    slot.x = px;
    slot.y = py;
  },


  giveMg(this: Sim): void {
    const have = this.weapons.find((w) => w.id === "mg");
    this.grantClip("mg", have);
  },


  giveLauncher(this: Sim): void {
    const have = this.weapons.find((w) => w.id === "gl");
    this.grantClip("gl", have);
  },


  grantClip(this: Sim, id: "mg" | "gl", existing?: WeaponState): void {
    const prev = existing?.level ?? this.clipRank[id] ?? 0;
    const level = Math.min(5, prev + 1);
    const mag = clipSize(id, level);
    this.clipRank[id] = Math.max(this.clipRank[id] ?? 0, level);
    if (existing) {
      const gain = Math.max(0, mag - existing.mag);
      existing.level = level;
      existing.mag = mag;
      existing.ammo += gain;
      return;
    }
    this.weapons.push({ id, level, cd: id === "gl" ? 0.25 : 0.2, ammo: mag, mag });
  },


  offScreen(this: Sim, x: number, y: number): { x: number; y: number; } {
    const left = CINEMA_X - SCREEN_HALF;
    const right = CINEMA_X + SCREEN_HALF;
    const top = CINEMA_Y - SCREEN_TOP;
    const bottom = CINEMA_Y - SCREEN_BOTTOM;
    if (x <= left || x >= right || y <= top || y >= bottom) return { x, y };
    const dl = x - left;
    const dr = right - x;
    const dt = y - top;
    const db = bottom - y;
    const m = Math.min(dl, dr, dt, db);
    if (m === dl) return { x: left - 16, y };
    if (m === dr) return { x: right + 16, y };
    if (m === dt) return { x, y: top - 16 };
    return { x, y: bottom + 16 };
  },


  stepGems(this: Sim, dt: number, events: SimEvent[]): void {
    for (const g of this.gems) {
      if (!g.alive) continue;
      g.age += dt;
      const parked = this.offScreen(g.x, g.y);
      g.x = parked.x;
      g.y = parked.y;
      const p = this.coop ? this.nearestBody(g.x, g.y) : this.player.away ? null : this.player;
      if (!p) continue;
      const ranks = "passives" in p ? (p.passives.magnet ?? 0) : (this.passives.magnet ?? 0);
      const reach = this.tunnel ? 780 : (108 + Math.max(0, p.level - 1) * 6 + ranks * 42) * this.perkReach;
      const dx = p.x - g.x;
      const dy = p.y - g.y;
      const d = Math.hypot(dx, dy) || 1;
      if (g.heart) {
        if (p === this.player) {
          const hero = this.player;
          const close = d < 40 && hero.alive && !hero.dying && hero.hp < hero.maxHp - 0.4;
          if (close) {
            if (hero.meal !== 2) hero.eat = 0.5;
            hero.meal = 2;
            hero.eat -= dt;
            hero.vx *= 0.12;
            hero.vy *= 0.12;
            hero.facing = Math.atan2(g.y - hero.y, g.x - hero.x);
            if (hero.eat <= 0) {
              g.alive = false;
              const gain = Math.min(g.val, Math.max(0, hero.maxHp - hero.hp));
              if (gain > 0) {
                hero.hp += gain;
                this.float(`+${Math.round(gain)}`, hero.x, hero.y - 18, 90, 210, 110);
              }
              hero.eat = 0;
              hero.meal = 0;
              events.push({ type: "sfx", name: "pickup" });
            }
          } else if (hero.meal === 2) {
            hero.eat = 0;
            hero.meal = 0;
          }
        } else if (d < 26 && p.alive && !p.dying) {
          g.alive = false;
          const gain = Math.min(g.val, Math.max(0, p.maxHp - p.hp));
          if (gain > 0) p.hp += gain;
          events.push({ type: "sfx", name: "pickup" });
        }
        const heart = this.offScreen(g.x, g.y);
        g.x = heart.x;
        g.y = heart.y;
        continue;
      }
      if (g.age < 0.32 && !g.mag) {
        g.x += g.vx * dt;
        g.y += g.vy * dt;
        g.vy += 420 * dt;
        g.vx *= 1 - Math.min(1, dt * 3);
      } else if (d < reach) {
        const pull = Math.min(1, (g.age - 0.14) / 0.16);
        const s = (150 + (1 - d / reach) * 240) * (0.5 + pull * 0.5);
        g.x += (dx / d) * s * dt;
        g.y += (dy / d) * s * dt;
      }
      const held = this.tunnel
        ? { x: Math.max(TUNNEL_L + 24, Math.min(TUNNEL_R - 24, g.x)), y: Math.max(TUNNEL_PILE + 30, Math.min(TUNNEL_FLOOR - 28, g.y)) }
        : clampDisk(g.x, g.y, 8, this.arenaR());
      const clear = this.offScreen(held.x, held.y);
      g.x = clear.x;
      g.y = clear.y;
      if (d < 28 && p.alive && !p.dying) {
        g.alive = false;
        const slot = p === this.player ? 0 : "slot" in p ? p.slot : 0;
        this.addXp(g.val, events, slot);
        events.push({ type: "sfx", name: "pickup" });
      }
    }
  },
};

export type LootApi = typeof lootMethods;
