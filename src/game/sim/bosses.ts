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

  /**
   * Сгусток живёт по кругу: собран — ползёт и наваливается рывками; распад — зомби отрываются и бегут на героя;
   * сбор — выжившие сбегаются обратно и прилипают. Убитые во время распада не возвращаются: гора тает.
   */
  stepBlobMoods(this: Sim, dt: number, events: SimEvent[]): void {
    const b = this.enemies.find((e) => e.alive && e.boss && e.kind === "blob");
    const st = this.blobMood;
    if (!b || (b.hide ?? 0) >= 1) {
      st.mode = 0;
      st.t = 4;
      return;
    }
    const p = this.player;
    st.t -= dt;
    if (st.mode === 0) {
      // Собран: рывок-навал на героя время от времени.
      st.roll -= dt;
      const d = Math.hypot(p.x - b.x, p.y - b.y) || 1;
      if (st.roll <= 0 && d < 420 && d > 90) {
        b.kx += ((p.x - b.x) / d) * 760;
        b.ky += ((p.y - b.y) / d) * 760;
        st.roll = 4.5 + this.rng() * 2;
        this.pop(b.x, b.y - b.r * 2, ["НАВАЛИВАЮСЬ!", "ОБНИМУ!", "ВСЕ НА ОДНОГО!"], ["PILE ON!", "GROUP HUG!", "ALL AT ONCE!"], true);
        this.burst(b.x, b.y, 10, 150, 30, 44, 0.5, 120);
        events.push({ type: "sfx", name: "dash" });
      }
      // Пора разлететься (если есть кем).
      if (st.t <= 0 && this.blobBodies.length >= 6) {
        st.mode = 1;
        st.t = 6.5;
        const n = Math.min(8, this.blobBodies.length - 3);
        for (let i = 0; i < n; i++) {
          const body = this.blobBodies.pop()!;
          const a = (i / n) * Math.PI * 2 + this.rng() * 0.4;
          const z = this.spawnEnemy(body.kind as Enemy["kind"], false, { x: b.x + Math.cos(a) * b.r * 0.6, y: b.y + Math.sin(a) * b.r * 0.4 }, false, true);
          if (!z) {
            this.blobBodies.push(body);
            continue;
          }
          z.look = body.look;
          z.army = body.army;
          z.skin = body.skin;
          z.fromBlob = true;
          z.kx += Math.cos(a) * 520;
          z.ky += Math.sin(a) * 420;
          z.flash = 0.2;
        }
        this.pop(b.x, b.y - b.r * 2.2, ["РАЗБЕГАЙСЯ!", "В АТАКУ!", "ПО ОДНОМУ!"], ["SCATTER!", "CHARGE!", "SPLIT UP!"], true);
        this.burst(b.x, b.y, 26, 150, 30, 44, 0.8, 220);
        this.kick(2.4, 3);
        events.push({ type: "sfx", name: "slam" });
      }
    } else if (st.mode === 1) {
      // Распад: ядро ползёт медленно, оторвавшиеся воюют сами.
      b.kx *= 0.9;
      b.ky *= 0.9;
      if (st.t <= 0) {
        st.mode = 2;
        st.t = 4.5;
        this.pop(b.x, b.y - b.r * 2, ["КО МНЕ!", "СОБИРАЕМСЯ!", "ДОМОЙ!"], ["REGROUP!", "BACK TO ME!", "COME HOME!"], true);
        events.push({ type: "sfx", name: "wind" });
      }
    } else {
      // Сбор: выжившие бегут обратно и прилипают.
      for (const z of this.enemies) {
        if (!z.alive || !z.fromBlob) continue;
        if (Math.hypot(z.x - b.x, z.y - b.y) < b.r * 0.9) {
          z.alive = false;
          this.blobBodies.push({ kind: z.kind, look: z.look, army: z.army, skin: z.skin % 10, seed: z.gid });
          b.hp = Math.min(b.maxHp, b.hp + b.maxHp * 0.01);
          this.pop(z.x, z.y - 40, ["ШЛЁП!", "ПРИЛИП!", "ЧВЯК!"], ["SPLOT!", "STUCK!", "SQUELCH!"]);
          this.burst(z.x, z.y, 6, 150, 30, 44, 0.4, 80);
        }
      }
      if (st.t <= 0 || !this.enemies.some((z) => z.alive && z.fromBlob)) {
        // Кто не успел — остаётся обычным зомби.
        for (const z of this.enemies) if (z.alive && z.fromBlob) z.fromBlob = false;
        st.mode = 0;
        st.t = 9 + this.rng() * 4;
        st.roll = 1.5;
      }
    }
  },

  /** Оторвавшийся от Сгустка зомби во время сбора бежит обратно к нему. */
  blobHome(this: Sim, e: Enemy): [number, number] | null {
    if (!e.fromBlob || this.blobMood.mode !== 2) return null;
    const b = this.enemies.find((q) => q.alive && q.boss && q.kind === "blob");
    if (!b) return null;
    const dx = b.x - e.x;
    const dy = b.y - e.y;
    const d = Math.hypot(dx, dy) || 1;
    const v = Math.max(120, e.speed * 1.6);
    return [(dx / d) * v, (dy / d) * v];
  },
};

export type BossApi = typeof bossMethods;

