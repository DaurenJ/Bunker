import type { Sim } from "./core";
import type { SimEvent } from "./shared";

// Ещё приколы:
// — от сильного удара с героя слетает каска: он стоит без неё с кружащимися звёздами, она падает обратно «дзынь»;
// — голуби на улицах города: вспархивают, когда герой рядом, один «роняет подарок» на зомби;
// — перед боссом пробегает рыжий кот, и зомби на пару секунд бегут за ним.

export type Pigeon = { x: number; y: number; z: number; vx: number; vy: number; fly: number; t: number; peck: number; gift: boolean; alive: boolean };
export type Cat = { x: number; y: number; vx: number; t: number };

/** Сколько длится анимация с каской (с). */
export const KNOCK_TIME = 1.4;
const KNOCK_CD = 14;
const CAT_SPEED = 340;

const GIFT = ["ПЛЮХ!", "ФУ-У!", "ОЙ, ГОЛУБЬ!"];
const GIFT_EN = ["SPLAT!", "EWW!", "THANKS, BIRD!"];
const MEOW = ["МЯУ!", "МЯ-Я-ЯУ!"];
const MEOW_EN = ["MEOW!", "ME-E-EOW!"];
const KITTY = ["КИСА!", "КС-КС-КС!", "КОТИК!"];
const KITTY_EN = ["KITTY!", "PSPSPS!", "CAT!"];

export const funMethods = {
  /** Герой получил урон — иногда слетает каска (не чаще раза в 14 с). */
  maybeKnock(this: Sim): void {
    if (this.knockT > 0 || this.knockCd > 0 || this.slamT > 0) return;
    if (this.rng() > 0.45) return;
    this.knockT = KNOCK_TIME;
    this.knockCd = KNOCK_CD;
  },

  /** Голуби — стайками на улицах города. */
  spawnPigeons(this: Sim): void {
    this.pigeons = [];
    const city = this.street ? this.city : null;
    if (!city) return;
    const roads = city.roads;
    for (let f = 0; f < 6 && roads.length; f++) {
      const road = roads[Math.floor(this.rng() * roads.length)]!;
      const pt = road.pts[Math.floor(this.rng() * road.pts.length)]!;
      const n = 2 + Math.floor(this.rng() * 3);
      for (let i = 0; i < n; i++) {
        this.pigeons.push({ x: pt[0] + (this.rng() - 0.5) * 70, y: pt[1] + (this.rng() - 0.5) * 50, z: 0, vx: 0, vy: 0, fly: 0, t: this.rng() * 3, peck: this.rng() * 2, gift: i === 0, alive: true });
      }
    }
  },

  stepFun(this: Sim, dt: number, events: SimEvent[]): void {
    const p = this.player;
    if (this.knockCd > 0) this.knockCd = Math.max(0, this.knockCd - dt);
    if (this.knockT > 0) {
      const was = this.knockT;
      this.knockT = Math.max(0, this.knockT - dt);
      // Каска падает на голову — «дзынь».
      if (was > 0.45 && this.knockT <= 0.45) {
        events.push({ type: "sfx", name: "boing" });
        this.pop(p.x, p.y - 90, ["ДЗЫНЬ!"], ["BONK!"]);
      }
    }
    // Голуби.
    for (const g of this.pigeons) {
      if (!g.alive) continue;
      g.t += dt;
      if (g.fly === 0) {
        const near = Math.hypot(p.x - g.x, p.y - g.y) < 170 || this.enemies.some((e) => e.alive && Math.abs(e.x - g.x) < 46 && Math.abs(e.y - g.y) < 40);
        if (near) {
          // Вспорхнул — от героя прочь и чуть в сторону.
          const a = Math.atan2(g.y - p.y, g.x - p.x) + (this.rng() - 0.5) * 1.2;
          g.vx = Math.cos(a) * 190;
          g.vy = Math.sin(a) * 150;
          g.fly = 0.001;
          g.t = 0;
        }
        continue;
      }
      g.fly += dt;
      g.x += g.vx * dt;
      g.y += g.vy * dt;
      g.z = Math.min(140, g.z + 110 * dt);
      // «Подарок» на зомби под ним.
      if (g.gift && g.z > 30) {
        for (const e of this.enemies) {
          if (!e.alive || e.boss || Math.abs(e.x - g.x) > 40 || Math.abs(e.y - g.y) > 40) continue;
          g.gift = false;
          e.gag = Math.max(e.gag, 0.8);
          this.burst(e.x, e.y - e.r * 2.2, 8, 245, 245, 235, 0.5, 60);
          this.pop(e.x, e.y - e.r * 3, GIFT, GIFT_EN);
          events.push({ type: "sfx", name: "spit" });
          break;
        }
      }
      if (g.fly > 5) g.alive = false;
    }
    // Кот перед боссом.
    const c = this.cat;
    if (c) {
      c.t += dt;
      c.x += c.vx * dt;
      if (c.t > 0.3 && c.t - dt <= 0.3) this.pop(c.x, c.y - 40, MEOW, MEOW_EN, true);
      if (c.t > 0.9 && c.t - dt <= 0.9) {
        const z = this.enemies.find((e) => e.alive && !e.boss && Math.hypot(e.x - c.x, e.y - c.y) < 400);
        if (z) this.pop(z.x, z.y - z.r * 3, KITTY, KITTY_EN);
      }
      if (c.t > 3.6) this.cat = null;
    }
  },

  /** Босс выходит — по экрану пробегает кот, и зомби бегут за ним. */
  catRun(this: Sim): void {
    const p = this.player;
    const dir = this.rng() < 0.5 ? 1 : -1;
    this.cat = { x: p.x - dir * 520, y: p.y + 70 + (this.rng() - 0.5) * 60, vx: dir * CAT_SPEED, t: 0 };
  },
};

export type FunApi = typeof funMethods;
