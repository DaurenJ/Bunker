import { HURT_ANIM } from "./shared";
import { PLAYER_R, clampDisk, TUNNEL_L, TUNNEL_R, TUNNEL_PILE, TUNNEL_FLOOR, CINEMA_X, CINEMA_Y, SCREEN_HALF, SCREEN_TOP, SCREEN_BOTTOM, GUNS, GUN_AMMO, GUN_CARRY, GUN_LEVEL, WEAPON_NAME_RU, isGun, type GunId, type Ally, type SimEvent } from "./shared";
import type { PlayerState } from "./shared";
import type { Sim } from "./core";
import type { WeaponId } from "../types";

// Урон герою, добыча, кристаллы
/** Сколько секунд герой мигает и неуязвим после удара. */
const HURT_IFRAMES = 2;

export const lootMethods = {
  /** Значок подобранного летит в HUD (рисует render/flyers). */
  addFlyer(this: Sim, k: 0 | 1 | 2, x: number, y: number): void {
    if (this.attract) return;
    if (this.flyers.length > 24) this.flyers.shift();
    this.flyers.push({ k, x, y, at: this.player.time });
  },


  hurtPlayer(this: Sim, dmg: number, events: SimEvent[], fromX?: number, fromY?: number): void {
    this.hurtBody(this.player, dmg, events, fromX, fromY);
  },


  hurtBody(this: Sim, body: Ally | PlayerState, dmg: number, events: SimEvent[], fromX?: number, fromY?: number): void {
    if (body.away || body.iframes > 0 || this.attract || body.dying || !body.alive) return;
    const bag = body === this.player || !("passives" in body) ? this.passives : body.passives;
    const arm = Math.min(0.5, bag.arm ?? 0);
    let hit = dmg * (1 - arm);
    if (body === this.player && dmg > 0) {
      // Три сердечка: любой удар забирает одно сердце целиком (неполное — тоже целиком).
      const heart = body.maxHp / 3;
      const left = Math.max(0, Math.ceil(body.hp / heart - 1e-6) - 1) * heart;
      hit = body.hp - left;
    }
    body.hp -= hit;
    if (body === this.player) {
      this.player.dmgTaken += hit;
      this.player.combo = 0;
      this.objectiveHurt();
      this.kick(3.4, 4.6);
      this.flash = Math.min(0.4, this.flash + 0.24);
      if (fromX != null && fromY != null && Math.hypot(fromX - body.x, fromY - body.y) > 1) {
        this.hurtMarks.push({ a: Math.atan2(fromY - body.y, fromX - body.x), t: 0.9 });
        if (this.hurtMarks.length > 4) this.hurtMarks.shift();
        // Кто ударил — красное кольцо на месте удара: чтобы урон никогда не был «непонятно откуда».
        this.hurtFrom = { x: fromX, y: fromY, t: 0.7 };
        for (const e of this.enemies) if (e.alive && Math.hypot(e.x - fromX, e.y - fromY) < 4) e.flash = Math.max(e.flash, 0.3);
      }
      // Над героем — «АЙ!» и минус сердце.
      this.pops.push({ x: body.x, y: body.y - 70, t: 0, text: this.lang === "en" ? "OUCH! −♥" : "АЙ! −♥", hue: 5, rot: (this.rng() - 0.5) * 0.3, big: false });
      this.maybeKnock();
      this.hurtAnim = HURT_ANIM;
    }
    // После потери сердца — дольше неуязвим, чтобы толпа не сняла все три разом.
    body.iframes = body === this.player ? HURT_IFRAMES : 0.95;
    body.hurtT = 0.42;
    this.burst(body.x, body.y, 8, 240, 220, 200, 0.28, 120);
    events.push({ type: "sfx", name: "hurt", big: body === this.player && body.hp <= body.maxHp / 3 + 1e-6 });
  },


  /** Очки опыта с убитых больше не падают на землю: засчитываются сразу (в stepGems, xpBank). */
  dropGems(this: Sim, _x: number, _y: number, val: number): void {
    this.xpBank += val;
  },

  /** Иногда с убитого падает оружие — прямо на месте, если на земле ещё нет другого. */
  dropGunAt(this: Sim, x: number, y: number): void {
    if (this.tunnel || this.drops.some((d) => d.alive)) return;
    const slot = this.drops.find((d) => !d.alive);
    if (!slot) return;
    const spot = this.reachable(x, y);
    slot.alive = true;
    slot.kind = this.pickGun();
    slot.x = spot.x;
    slot.y = spot.y;
  },

  /** Старые «кристаллы» опыта на земле (оставлены для совместимости, сейчас не вызываются). */
  scatterGems(this: Sim, x: number, y: number, val: number): void {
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
    const spot = this.reachable(p.x + Math.cos(ang) * dist, p.y + Math.sin(ang) * dist);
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
    const spot = this.reachable(x, y);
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


  stepDrops(this: Sim, events: SimEvent[], dt = 1 / 60): void {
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
        // Оружие подбирается рядом, наступать точно не нужно; вблизи само подлетает к герою.
        const dd = Math.hypot(d.x - p.x, d.y - p.y);
        if (dd < 130 && dd > 1 && !this.tunnel) {
          const step = Math.min(dd, 320 * dt);
          d.x += ((p.x - d.x) / dd) * step;
          d.y += ((p.y - d.y) / dd) * step;
        }
        if (dd < 64) {
          d.alive = false;
          this.grantGun(d.kind);
          if (p === this.player) this.addFlyer(2, d.x, d.y);
          events.push({ type: "sfx", name: "pickup" });
          break;
        }
      }
    }
  },


  spawnLauncher(this: Sim, x: number, y: number): void {
    let has = false;
    for (const d of this.drops) if (d.alive) has = true;
    if (has) return;
    const slot = this.drops.find((d) => !d.alive);
    if (!slot) return;
    const spot = this.gunSpot(x, y, 160, 250);
    slot.alive = true;
    slot.kind = this.pickGun();
    slot.x = spot.x;
    slot.y = spot.y;
  },


  /** Какое оружие положить на землю: не то, что уже в руках. */
  pickGun(this: Sim): GunId {
    // Не то, что уже несём (в руках или в запасе), если есть из чего выбрать.
    const held = new Set(this.weapons.filter((w) => isGun(w.id)).map((w) => w.id));
    const fresh = GUNS.filter((g) => !held.has(g));
    const pool = fresh.length ? fresh : GUNS.filter((g) => g !== this.weapons.find((w) => isGun(w.id) && !w.stow)?.id);
    return pool[Math.floor(this.rng() * pool.length)] ?? "mg";
  },


  /** Свободное место для оружия на земле: не в доме, не в машине, не в пруду, внутри карты. */
  gunSpot(this: Sim, x: number, y: number, min: number, max: number): { x: number; y: number } {
    let best = { x, y };
    for (let n = 0; n < 24; n++) {
      const a = this.rng() * Math.PI * 2;
      const dist = (min + this.rng() * (max - min)) * (n < 16 ? 1 : 0.6);
      let pt = { x: x + Math.cos(a) * dist, y: y + Math.sin(a) * dist };
      pt = this.street || this.indoors ? this.clampBox(pt.x, pt.y, 40) : clampDisk(pt.x, pt.y, 18, this.arenaR());
      pt = this.offScreen(pt.x, pt.y);
      best = pt;
      let blocked = this.hitPond(pt.x, pt.y, 20);
      for (const c of this.covers) {
        if (blocked) break;
        if (c.alive && Math.hypot(c.x - pt.x, c.y - pt.y) < c.r + 34) blocked = true;
      }
      if (!blocked) return pt;
    }
    return best;
  },


  /** Положить оружие на землю рядом (в туннеле — у правой стены впереди). */
  spawnMg(this: Sim, _x: number, _y: number, kind?: GunId): void {
    for (const d of this.drops) if (d.alive) return;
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
      const spot = this.gunSpot(this.player.x, this.player.y, 220, 380);
      px = spot.x;
      py = spot.y;
    }
    const ok = this.reachable(px, py);
    slot.alive = true;
    slot.kind = kind ?? this.pickGun();
    slot.x = ok.x;
    slot.y = ok.y;
  },


  giveMg(this: Sim): void {
    this.grantGun("mg");
  },


  /** Подобрал оружие: оно в руках, прежнее с патронами уходит в запас (переключиться — нажать на него). */
  grantGun(this: Sim, id: GunId): void {
    const full = GUN_AMMO[id];
    for (const w of this.weapons) if (isGun(w.id) && w.id !== id) w.stow = true;
    const same = this.weapons.find((w) => w.id === id);
    if (same) {
      same.ammo = full;
      same.mag = full;
      delete same.stow;
      // В конец списка: самое свежее.
      this.weapons = [...this.weapons.filter((w) => w !== same), same];
    } else this.weapons.push({ id, level: GUN_LEVEL, cd: 0.2, ammo: full, mag: full });
    // Носить можно не больше GUN_CARRY: лишнее (самое старое из запаса) бросаем.
    const guns = this.weapons.filter((w) => isGun(w.id));
    if (guns.length > GUN_CARRY) {
      const drop = new Set(guns.slice(0, guns.length - GUN_CARRY));
      this.weapons = this.weapons.filter((w) => !drop.has(w));
    }
  },


  /** Взять в руки оружие из запаса. */
  switchGun(this: Sim, id: WeaponId): void {
    const want = this.weapons.find((w) => w.id === id && isGun(w.id) && w.ammo > 0);
    if (!want || !want.stow) return;
    for (const w of this.weapons) if (isGun(w.id)) w.stow = w !== want;
    delete want.stow;
    want.cd = Math.max(want.cd, 0.25);
    this.float(WEAPON_NAME_RU[id] ?? "", this.player.x, this.player.y - 70, 255, 220, 140);
  },


  /**
   * Точка, до которой герой точно может дойти: те же границы, что у него (поле, остров, город, туннель, бункер),
   * и не внутри домов, машин, деревьев, пруда и экрана кинотеатра. Для аптечек и выпавшего оружия.
   */
  reachable(this: Sim, x: number, y: number): { x: number; y: number } {
    const body = { x, y, vx: 0, vy: 0 };
    for (let i = 0; i < 4; i++) {
      if (this.indoors) {
        const c = this.clampBox(body.x, body.y, PLAYER_R + 22);
        body.x = c.x;
        body.y = c.y;
      } else {
        const lim = this.edgeR(body.x, body.y) - PLAYER_R - 24;
        const d = Math.hypot(body.x, body.y);
        if (d > lim && d > 0) {
          body.x *= lim / d;
          body.y *= lim / d;
        }
      }
      this.shoveCover(body, 26);
      const o = this.offScreen(body.x, body.y);
      body.x = o.x;
      body.y = o.y;
    }
    return { x: body.x, y: body.y };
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
    if (this.xpBank > 0) {
      const v = this.xpBank;
      this.xpBank = 0;
      this.addXp(v, events, 0);
    }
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
          // Аптечка: рядом (не надо наступать и стоять) — подлетает и сразу лечит. Полное здоровье — лежит дальше.
          const want = hero.alive && !hero.dying && hero.hp < hero.maxHp - 0.4;
          if (want && d < 130 && d > 1) {
            const step = Math.min(d, 340 * dt);
            g.x += (dx / d) * step;
            g.y += (dy / d) * step;
          }
          const close = d < 56 && want;
          if (close) {
            hero.eat = 0;
            {
              g.alive = false;
              // Аптечка — ровно одно целое сердечко (треть запаса здоровья).
              const gain = Math.min(hero.maxHp / 3, Math.max(0, hero.maxHp - hero.hp));
              if (gain > 0) {
                hero.hp = Math.min(hero.maxHp, hero.hp + gain);
                this.floatBig("+1 ♥", hero.x, hero.y - 84, 255, 90, 110);
                this.healT = 0.9;
                this.addFlyer(1, g.x, g.y);
                events.push({ type: "sfx", name: "heal" });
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
          const gain = Math.min(p.maxHp / 3, Math.max(0, p.maxHp - p.hp));
          if (gain > 0) p.hp = Math.min(p.maxHp, p.hp + gain);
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
        if (p === this.player) this.addFlyer(0, g.x, g.y);
        events.push({ type: "sfx", name: "pickup" });
      }
    }
  },
};

export type LootApi = typeof lootMethods;
