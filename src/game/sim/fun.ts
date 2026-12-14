import { BUNKER_X, BUNKER_Y } from "./shared";
import type { Sim } from "./core";
import type { SimEvent } from "./shared";
import { stageDef } from "../stages";

// Ещё приколы:
// — от сильного удара с героя слетает каска: он стоит без неё с кружащимися звёздами, она падает обратно «дзынь»;
// — голуби на улицах города: вспархивают, когда герой рядом, один «роняет подарок» на зомби;
// — перед боссом пробегает рыжий кот, и зомби на пару секунд бегут за ним.

export type Pigeon = { x: number; y: number; z: number; vx: number; vy: number; fly: number; t: number; peck: number; gift: boolean; alive: boolean };
/** stop — сколько ещё сидит и дразнит зомби посреди экрана (с); stopped — уже останавливался. */
export type Cat = { x: number; y: number; vx: number; t: number; y0: number; stop: number; stopped: boolean };

/** Сколько длится анимация с каской (с). */
export const KNOCK_TIME = 1.4;
const KNOCK_CD = 14;
const CAT_SPEED = 230;
/** «А… а-а…» перед чихом (с). */
export const SNEEZE_WIND = 0.75;
const SNEEZE_R = 190;
const ACHOO = ["АПЧХИ!!!", "АП-ЧХИ!!!", "ПЧХИ!!!"];
const ACHOO_EN = ["ACHOO!!!", "AH-CHOO!!!", "CHOO!!!"];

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

  /** Вороны на поле: стайки по 3–5 подальше от героя; кто подошёл ближе 210 — вся стайка взлетает. */
  stepCrows(this: Sim, dt: number, events: SimEvent[]): void {
    const p = this.player;
    const field = !this.street && !this.indoors && !this.tunnel && !this.ship && !this.attract;
    if (!field) {
      if (this.crows.length) this.crows = [];
      return;
    }
    this.crowT -= dt;
    if (this.crowT <= 0 && !this.crows.some((c) => c.alive)) {
      this.crowT = 22 + this.rng() * 10;
      this.crows = [];
      for (let f = 0; f < 3; f++) {
        let at: { x: number; y: number } | null = null;
        for (let i = 0; i < 10 && !at; i++) {
          const a = this.rng() * Math.PI * 2;
          const d = 380 + this.rng() * 420;
          const x = p.x + Math.cos(a) * d;
          const y = p.y + Math.sin(a) * d;
          if (Math.hypot(x, y) < this.arenaR() - 120 && Math.hypot(x - BUNKER_X, y - BUNKER_Y) > 260) at = { x, y };
        }
        if (!at) continue;
        const n = 3 + Math.floor(this.rng() * 3);
        for (let i = 0; i < n; i++) this.crows.push({ x: at.x + (this.rng() - 0.5) * 90, y: at.y + (this.rng() - 0.5) * 60, z: 0, vx: 0, vy: 0, fly: 0, t: this.rng() * 5, alive: true });
      }
    }
    for (const c of this.crows) {
      if (!c.alive) continue;
      c.t += dt;
      if (c.fly === 0) {
        const scare = Math.hypot(p.x - c.x, p.y - c.y) < 210 || this.missileBooms.some((b) => Math.hypot(b.x - c.x, b.y - c.y) < 320);
        if (!scare) continue;
        // Взлетает вся стайка разом.
        for (const o of this.crows) {
          if (!o.alive || o.fly > 0 || Math.hypot(o.x - c.x, o.y - c.y) > 160) continue;
          const a = Math.atan2(o.y - p.y, o.x - p.x) + (this.rng() - 0.5) * 1.1;
          const sp = 230 + this.rng() * 90;
          o.vx = Math.cos(a) * sp;
          o.vy = Math.sin(a) * sp * 0.8;
          o.fly = 0.001 + this.rng() * 0.15;
        }
        events.push({ type: "sfx", name: "flap" });
        continue;
      }
      c.fly += dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.z = Math.min(320, c.z + (c.fly < 0.4 ? 260 : 120) * dt);
      if (c.fly > 4.5) c.alive = false;
    }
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
    // Чих: в пыльном туннеле часто, в других местах изредка. Только если зомби рядом — чтобы раскидать.
    if (this.sneezePost > 0) this.sneezePost = Math.max(0, this.sneezePost - dt);
    if (this.sneezeT > 0) {
      const was = this.sneezeT;
      this.sneezeT = Math.max(0, this.sneezeT - dt);
      if (was > 0 && this.sneezeT <= 0) this.sneeze(events);
    } else if (p.alive && !p.dying && !this.heroHidden && this.slamT <= 0 && this.knockT <= 0 && !this.attract) {
      this.sneezeIn -= dt;
      if (this.sneezeIn <= 0) {
        const near = this.enemies.some((e) => e.alive && !e.boss && Math.hypot(e.x - p.x, e.y - p.y) < SNEEZE_R);
        if (near) {
          this.sneezeT = SNEEZE_WIND;
          this.pop(p.x, p.y - 84, ["А… А-А…"], ["AH… AH-AH…"]);
          events.push({ type: "sfx", name: "preSneeze" });
          this.sneezeIn = this.tunnel ? 14 + this.rng() * 8 : 35 + this.rng() * 25;
        } else this.sneezeIn = 1;
      }
    }
    // Уровень без боссовой схватки: «босс» (Матка роя) приходит посреди волны как обычный крупный зомби.
    if (this.phase === "wave" && !this.queenDone && stageDef(this.stageN).noBoss && this.waveSpawned >= this.waveBudget * 0.45) {
      this.queenDone = true;
      // Вид босса обычным зомби не заспавнить — ставим как босса и сразу делаем обычным.
      this.allowBoss = true;
      const q = this.spawnEnemy(stageDef(this.stageN).boss, true, undefined, false, true);
      this.allowBoss = false;
      if (q) {
        q.boss = false;
        q.hp = q.maxHp = 520;
        q.r = 40;
        q.speed = 46;
        q.xp = 60;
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
          events.push({ type: "sfx", name: "flap" });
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
    // Кот перед боссом: пробегает, посреди экрана садится и дразнит («МЯУ!»), потом удирает — толпа за ним.
    const c = this.cat;
    if (c) {
      c.t += dt;
      if (c.stop > 0) {
        c.stop -= dt;
        if (c.stop <= 0) { this.pop(c.x, c.y - 40, MEOW, MEOW_EN, true); events.push({ type: "sfx", name: "meow" }); }
      } else {
        c.x += c.vx * dt * (c.stopped ? 1.5 : 1);
        c.y = c.y0 + Math.sin(c.t * 3.2) * 26;
        if (!c.stopped && (c.x - p.x) * Math.sign(c.vx) > 150) {
          c.stopped = true;
          c.stop = 1.1;
          { this.pop(c.x, c.y - 40, MEOW, MEOW_EN, true); events.push({ type: "sfx", name: "meow" }); }
        }
      }
      if (c.t > 0.4 && c.t - dt <= 0.4) { this.pop(c.x, c.y - 40, MEOW, MEOW_EN, true); events.push({ type: "sfx", name: "meow" }); }
      // Несколько зомби кричат «КИСА!».
      if (Math.floor(c.t / 0.7) !== Math.floor((c.t - dt) / 0.7)) {
        const z = this.enemies.find((e) => e.alive && !e.boss && (e.catT ?? 0) > 0 && this.rng() < 0.5);
        if (z) this.pop(z.x, z.y - z.r * 3, KITTY, KITTY_EN);
      }
      if (Math.abs(c.x - p.x) > 900 || c.t > 9) this.cat = null;
    }
  },

  /** АПЧХИ: брызги вперёд, зомби рядом разлетаются и на миг теряются (боссы только вздрагивают). */
  sneeze(this: Sim, events: SimEvent[]): void {
    const p = this.player;
    const a = p.facing;
    const cx = Math.cos(a);
    const cy = Math.sin(a);
    this.pop(p.x, p.y - 96, ACHOO, ACHOO_EN, true);
    this.sneezePost = 0.8;
    events.push({ type: "sfx", name: "sneeze" });
    this.kick(2.4, 3.6);
    // Облако брызг конусом вперёд и немного во все стороны.
    for (let k = 0; k < 18; k++) {
      const s = a + (this.rng() - 0.5) * 1.3;
      const r = 20 + this.rng() * 120;
      this.burst(p.x + Math.cos(s) * r, p.y - 40 + Math.sin(s) * r * 0.8, 2, 200, 240, 190, 0.5, 140);
    }
    this.burst(p.x, p.y - 30, 10, 230, 230, 220, 0.6, 220);
    for (const e of this.enemies) {
      if (!e.alive) continue;
      const dx = e.x - p.x;
      const dy = e.y - p.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d > SNEEZE_R + e.r) continue;
      // Спереди — сильнее, сзади — слабее.
      const front = (dx * cx + dy * cy) / d > 0 ? 1 : 0.55;
      const push = (e.boss ? 120 : 620) * front * (1 - d / (SNEEZE_R + e.r) * 0.5);
      e.kx += (dx / d) * push;
      e.ky += (dy / d) * push;
      if (!e.boss) e.gag = Math.max(e.gag, 0.9);
      e.flash = Math.max(e.flash, 0.15);
    }
  },

  /** Босс выходит — по экрану пробегает кот, и зомби бегут за ним. */
  catRun(this: Sim): void {
    const p = this.player;
    const dir = this.rng() < 0.5 ? 1 : -1;
    const y = p.y + 210 + (this.rng() - 0.5) * 50;
    this.cat = { x: p.x - dir * 520, y, y0: y, vx: dir * CAT_SPEED, t: 0, stop: 0, stopped: false };
  },
};

export type FunApi = typeof funMethods;
