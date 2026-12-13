import type { Sim } from "./core";
import type { Enemy, SimEvent } from "./shared";
import type { EnemyKind } from "../types";

// Боссы посреди заданий (без отдельной «боссовой» волны):
// — Вожак в конце города: хватает зомби из своей стаи и швыряет в героя;
// — Тень в туннеле: пока герой занят делом (бензин, бульдозер), подкрадывается невидимкой и отталкивает его, сбивая работу.

const GRAB = ["ХВАТЬ!", "А НУ-КА!", "ИДИ СЮДА!"];
const GRAB_EN = ["GRAB!", "C'MERE!", "GOTCHA!"];
const THROW = ["ЛОВИ!", "ДЕРЖИ!", "ПОЛЕТЕЛ!"];
const THROW_EN = ["CATCH!", "INCOMING!", "FLY!"];
const LAND = ["БУХ!", "ШМЯК!", "БАЦ!"];
const LAND_EN = ["THUD!", "SPLAT!", "BONK!"];
const SHOVE = ["ПРОЧЬ!", "КЫШ!", "НЕ ТРОЖЬ!"];
const SHOVE_EN = ["BEGONE!", "SHOO!", "HANDS OFF!"];

/** Сколько держит зомби над головой перед броском (с). */
const WINDUP = 0.6;

export const bossMethods = {
  /** Босс посреди обычной волны (фаза не меняется): своё имя на экране, полоска здоровья. */
  spawnSideBoss(this: Sim, kind: EnemyKind, name: string, hpMul: number): Enemy | null {
    const kit = this.bossKit(kind);
    this.allowBoss = true;
    const at = this.offscreenPoint();
    const b = this.spawnEnemy(kit.kind, true, at, false, true);
    this.allowBoss = false;
    if (!b) return null;
    b.hp = b.maxHp = kit.hp * hpMul;
    b.r = kit.r * (kind === "elite" ? 0.8 : 1);
    b.speed = kit.speed;
    b.dmg = kit.dmg;
    // Городской Вожак попроще (два приёма вместо пяти): это ещё начало игры.
    b.skin = kind === "elite" ? 0 : kit.skin;
    b.atk = 0;
    b.atkT = 1.4;
    b.cd = 2.5;
    b.seq = 0;
    this.bossAlive = true;
    this.bossName = name;
    this.banner = name;
    this.bannerT = 2.4;
    this.kick(2.4, 3);
    this.sideBoss = b;
    this.sideBossName = name;
    this.catRun();
    return b;
  },

  /** Босс ушёл без боя (сцена кончилась) — тихо убираем. */
  dropSideBoss(this: Sim): void {
    const b = this.sideBoss;
    if (b && b.alive) {
      b.alive = false;
      this.burst(b.x, b.y, 14, 40, 40, 60, 0.8, 120);
    }
    this.sideBoss = null;
    this.bossAlive = false;
    this.bossName = null;
  },

  stepSideBoss(this: Sim, dt: number, events: SimEvent[]): void {
    const b = this.sideBoss;
    if (!b) return;
    if (!b.alive) {
      // Повержен.
      this.sideBoss = null;
      this.bossAlive = false;
      this.bossName = null;
      const nm = this.sideBossName ?? "Босс";
      this.banner = this.lang === "en" ? `${nm.toUpperCase()} DEFEATED` : `${nm.toUpperCase()} ${nm === "Тень" ? "ПОВЕРЖЕНА" : "ПОВЕРЖЕН"}`;
      this.bannerT = 2.4;
      this.winT = 1.8;
      return;
    }
    if (b.kind === "howler") {
      // Тень: герой занят заданием — резкий выпад из темноты и толчок прочь.
      const p = this.player;
      const dx = p.x - b.x;
      const dy = p.y - b.y;
      const d = Math.hypot(dx, dy) || 1;
      b.throwCd = (b.throwCd ?? 1.5) - dt;
      if (this.tunnelGuard && p.alive && b.throwCd <= 0 && d < 300) {
        b.kx += (dx / d) * 980;
        b.ky += (dy / d) * 980;
        b.hide = 0;
        b.throwCd = 2.4 + this.rng() * 1.2;
        this.burst(b.x, b.y, 10, 40, 30, 70, 0.6, 140);
      }
      if (this.tunnelGuard && d < b.r + 40 && b.bite <= 0) this.shadeShove(b, dx / d, dy / d, events);
      return;
    }
    if (b.kind !== "elite") return;
    // Вожак: держит зомби над головой — бросает; иначе ищет, кого схватить.
    const p = this.player;
    const held = this.enemies.find((e) => e.alive && e.held && e.held > 0);
    b.throwCd = (b.throwCd ?? 2) - dt;
    if (held) return;
    const d = Math.hypot(p.x - b.x, p.y - b.y);
    if (b.throwCd > 0 || d < 120 || d > 760 || !p.alive) return;
    let pick: Enemy | null = null;
    let pd = 190;
    for (const e of this.enemies) {
      if (!e.alive || e.boss || e.thrown || e.prize || e.kind === "ape" || e.kind === "blob") continue;
      const q = Math.hypot(e.x - b.x, e.y - b.y);
      if (q < pd) {
        pd = q;
        pick = e;
      }
    }
    if (!pick) {
      // Стаи рядом нет — подзывает двоих.
      for (let i = 0; i < 2; i++) {
        const a = this.rng() * Math.PI * 2;
        this.spawnEnemy("wisp", false, { x: b.x + Math.cos(a) * 90, y: b.y + Math.sin(a) * 60 }, false, true);
      }
      b.throwCd = 1.2;
      return;
    }
    pick.held = WINDUP;
    pick.fall = 0;
    pick.dance = 0;
    this.pop(b.x, b.y - b.r * 2.6, GRAB, GRAB_EN);
    b.throwCd = 3.4 + this.rng() * 1.2;
  },

  /** Шаг зомби, которого держат или который летит. true — двигать его как обычно не надо. */
  carried(this: Sim, e: Enemy, dt: number, events: SimEvent[]): boolean {
    const b = this.sideBoss;
    if (e.held && e.held > 0) {
      if (!b || !b.alive) {
        e.held = 0;
        e.lift = 0;
        return false;
      }
      e.held -= dt;
      // Над головой босса, раскачивается.
      e.x = b.x + Math.sin(e.held * 12) * 6;
      e.y = b.y + 2;
      e.lift = b.r * 1.9;
      e.spin = Math.sin(e.held * 9) * 0.5;
      e.vx = e.vy = e.kx = e.ky = 0;
      if (e.held <= 0) {
        const p = this.player;
        // Целит чуть вперёд по ходу героя.
        const tx = p.x + p.vx * 0.35;
        const ty = p.y + p.vy * 0.35;
        const dist = Math.hypot(tx - e.x, ty - e.y);
        e.thrown = { t: 0, dur: Math.max(0.45, Math.min(0.95, dist / 560)), sx: e.x, sy: e.y, tx, ty, h: 70 + dist * 0.18, z0: e.lift };
        this.pop(b.x, b.y - b.r * 2.6, THROW, THROW_EN, true);
        events.push({ type: "sfx", name: "dash" });
      }
      return true;
    }
    const th = e.thrown;
    if (th) {
      th.t += dt;
      const k = Math.min(1, th.t / th.dur);
      e.x = th.sx + (th.tx - th.sx) * k;
      e.y = th.sy + (th.ty - th.sy) * k;
      e.lift = th.z0 * (1 - k) + Math.sin(Math.PI * k) * th.h;
      e.spin = k * Math.PI * 3;
      e.vx = e.vy = e.kx = e.ky = 0;
      if (k >= 1) {
        e.thrown = undefined;
        e.lift = 0;
        e.spin = 0;
        // Шлёпается и лежит со звёздочками.
        e.fall = 1.3;
        e.fallDir = th.tx >= th.sx ? 1 : -1;
        this.burst(e.x, e.y, 12, 150, 138, 118, 0.7, 150);
        this.kick(1.6, 2.4);
        this.pop(e.x, e.y - 50, LAND, LAND_EN);
        events.push({ type: "sfx", name: "slam" });
        const p = this.player;
        if (Math.hypot(p.x - e.x, p.y - e.y) < 58) this.hurtPlayer(18, events, e.x, e.y);
      }
      return true;
    }
    return false;
  },

  /** Тень в туннеле: герой у задания — толкает его прочь и сбивает работу, без укуса. true — удар заменён толчком. */
  shadeShove(this: Sim, e: Enemy, fx: number, fy: number, events: SimEvent[]): boolean {
    if (!e.boss || e.kind !== "howler" || !this.tunnel || !this.tunnelGuard) return false;
    const p = this.player;
    p.vx += fx * 640;
    p.vy += fy * 640;
    p.hurtT = Math.max(p.hurtT, 0.25);
    this.tunnelFix = Math.max(0, this.tunnelFix - 0.3);
    e.bite = 1.4;
    this.pop(e.x, e.y - e.r * 2.4, SHOVE, SHOVE_EN, true);
    this.burst(p.x, p.y - 20, 10, 60, 50, 90, 0.5, 160);
    this.kick(2, 2.6);
    events.push({ type: "sfx", name: "hit" });
    return true;
  },
};

export type BossApi = typeof bossMethods;
