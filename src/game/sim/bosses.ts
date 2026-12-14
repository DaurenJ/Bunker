import type { Sim } from "./core";
import { PLAYER_R, type Enemy, type SimEvent } from "./shared";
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

const RUSH = ["РЫВОК!", "С ДОРОГИ!", "ЛЕЧУ!"];
const RUSH_EN = ["RUSH!", "OUTTA MY WAY!", "CHARGE!"];
const PANT = ["ФУХ…", "ВЫДОХСЯ…", "ПЕРЕДЫШКА…"];
const PANT_EN = ["PHEW…", "OUT OF BREATH…", "BREATHER…"];
const STRIKE = ["СТРАЙК!", "КЕГЛИ!", "РАЗОЙДИСЬ!"];
const STRIKE_EN = ["STRIKE!", "BOWLED!", "MAKE WAY!"];
const SIC = ["АТУ ЕГО!", "СТАЯ, КО МНЕ!"];
const SIC_EN = ["GET HIM!", "PACK, TO ME!"];
const LEAP = ["ПРЫГАЮ!", "ПОЛУЧАЙ!", "СВЕРХУ!"];
const LEAP_EN = ["JUMP!", "TAKE THIS!", "FROM ABOVE!"];
const BOOM = ["БУМ!", "БАБАХ!"];
const BOOM_EN = ["BOOM!", "KA-BOOM!"];
const BACK = ["ОЙ, СПИНА!", "ОХ…"];
const BACK_EN = ["OW, MY BACK!", "OOF…"];
const RALLY = ["СТАЯ, ВПЕРЁД!", "ВСЕ НА НЕГО!", "РВИТЕ!"];
const RALLY_EN = ["PACK, GO!", "ALL ON HIM!", "TEAR HIM UP!"];
const GIGGLE = ["ХИ-ХИ…", "Я ТУТ…", "ШШШ…"];
const GIGGLE_EN = ["HEE-HEE…", "I'M HERE…", "SHHH…"];
const LAUGH = ["ХЕ-ХЕ-ХЕ!", "ПОПАЛСЯ!", "БУ!"];
const LAUGH_EN = ["HEH-HEH!", "GOTCHA!", "BOO!"];

/** Радиус приземления Вожака. */
const LEAP_R = 120;
/** Сколько Вожак целится перед прыжком и сколько летит (с). */
const LEAP_AIM = 1.15;
const LEAP_AIR = 0.55;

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
    b.cd = kind === "elite" ? 5 : 2.5;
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
    this.tele = null;
    this.leap = null;
  },

  stepSideBoss(this: Sim, dt: number, events: SimEvent[]): void {
    const b = this.sideBoss;
    if (!b) return;
    if (!b.alive) {
      // Повержен.
      this.sideBoss = null;
      this.bossAlive = false;
      this.bossName = null;
      this.tele = null;
      this.leap = null;
      const nm = this.sideBossName ?? "Босс";
      this.banner = this.lang === "en" ? `${nm.toUpperCase()} DEFEATED` : `${nm.toUpperCase()} ${nm === "Тень" ? "ПОВЕРЖЕНА" : "ПОВЕРЖЕН"}`;
      this.bannerT = 2.4;
      this.winT = 1.8;
      events.push({ type: "sfx", name: "victory" });
      return;
    }
    if (b.kind === "howler") {
      this.shadeMoves(b, dt, events);
      return;
    }
    if (b.kind !== "elite") return;
    // Вожак: держит зомби над головой — бросает; иначе ищет, кого схватить.
    if (this.alphaMoves(b, dt, events)) return;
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
    b.throwCd = (b.hp < b.maxHp * 0.5 ? 3 : 4.2) + this.rng() * 1.2;
  },

  /** Рывок (этап 8): кружит, целится (линия), несётся по прямой и сбивает свою же стаю, после 3–4 рывков выдыхается — бей! */
  stepRush(this: Sim, e: Enemy, fx: number, fy: number, dist: number, dt: number, events: SimEvent[]): [number, number] {
    const rage = e.hp < e.maxHp * 0.45;
    const p = this.player;
    e.atkT -= dt;
    if (e.atk === 1) {
      // Целится: линия на земле, в последний миг направление фиксируется.
      const wind = rage ? 0.5 : 0.75;
      if (e.atkT > 0.18) {
        e.ax = fx;
        e.ay = fy;
      }
      this.arm(e, e.atkT, wind);
      this.tele = { k: 2, x: e.x, y: e.y, r: 560, a: Math.atan2(e.ay, e.ax), t: Math.max(0, e.atkT), max: wind };
      e.bite = 2;
      if (e.atkT <= 0) {
        e.atk = 2;
        e.atkT = 0.55;
        e.rushHit = false;
        e.heading = Math.atan2(e.ay, e.ax);
        e.cruise = e.speed * 4.4;
        e.throwCd = 0;
        this.tele = null;
        this.ringBurst(e.x, e.y, 40);
        this.kick(1.6, 2.2);
        events.push({ type: "sfx", name: "dash" });
      }
      return [0, 0];
    }
    if (e.atk === 2) {
      // Несётся: сбивает своих, задевает героя один раз.
      e.bite = 2;
      let bowled = 0;
      for (const z of this.enemies) {
        if (!z.alive || z.boss || z === e || (z.fall && z.fall > 0)) continue;
        const dx = z.x - e.x;
        const dy = z.y - e.y;
        if (dx * dx + dy * dy > (e.r + z.r + 8) ** 2) continue;
        const side = dx * -e.ay + dy * e.ax >= 0 ? 1 : -1;
        z.kx += -e.ay * side * 420 + e.ax * 160;
        z.ky += e.ax * side * 420 + e.ay * 160;
        z.fall = 1.3;
        z.fallDir = side;
        z.flash = 0.2;
        bowled++;
      }
      if (bowled) {
        const was = e.throwCd ?? 0;
        e.throwCd = was + bowled;
        if (was < 3 && e.throwCd >= 3) this.pop(e.x, e.y - e.r * 2.6, STRIKE, STRIKE_EN, true);
        events.push({ type: "sfx", name: "hit" });
      }
      if (!e.rushHit && p.alive && Math.hypot(p.x - e.x, p.y - e.y) < e.r + PLAYER_R + 8 && p.iframes <= 0) {
        e.rushHit = true;
        const side = (p.x - e.x) * -e.ay + (p.y - e.y) * e.ax >= 0 ? 1 : -1;
        p.vx += -e.ay * side * 560 + e.ax * 260;
        p.vy += e.ax * side * 560 + e.ay * 260;
        this.hurtPlayer(e.dmg, events, e.x, e.y);
      }
      if (Math.floor(e.atkT * 20) !== Math.floor((e.atkT + dt) * 20)) this.burst(e.x - e.ax * e.r, e.y - e.ay * e.r + 6, 3, 150, 130, 110, 0.4, 60);
      if (e.atkT <= 0) {
        e.seq += 1;
        if (e.seq >= (rage ? 4 : 3)) {
          e.atk = 3;
          e.atkT = 2.6;
          e.weak = 2.6;
          e.seq = 0;
          e.cd = 0;
          this.pop(e.x, e.y - e.r * 2.6, PANT, PANT_EN, true);
          events.push({ type: "sfx", name: "pant" });
        } else {
          e.atk = 1;
          e.atkT = rage ? 0.42 : 0.6;
        }
      }
      return [e.ax * e.speed * 4.4, e.ay * e.speed * 4.4];
    }
    if (e.atk === 3) {
      // Выдохся: стоит, тяжело дышит, урон по нему ×2.
      e.bite = Math.max(e.bite, 0.3);
      if (Math.floor(e.atkT * 2.5) !== Math.floor((e.atkT + dt) * 2.5)) this.burst(e.x, e.y - e.r * 1.8, 4, 200, 230, 255, 0.5, 50);
      if (e.atkT <= 0) {
        e.atk = 0;
        e.atkT = 1.4 + this.rng() * 0.8;
      }
      return [0, 0];
    }
    // Кружит вокруг героя на расстоянии; в начале круга зовёт стаю.
    if (e.seq === 0 && e.cd <= 0) {
      e.cd = 999;
      const n = rage ? 3 : 2;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        this.spawnEnemy("dart", false, { x: e.x + Math.cos(a) * 70, y: e.y + Math.sin(a) * 50 }, false, true);
      }
      this.pop(e.x, e.y - e.r * 2.6, SIC, SIC_EN);
      events.push({ type: "sfx", name: "wind" });
    }
    if (e.atkT <= 0 && p.alive) {
      e.atk = 1;
      e.atkT = rage ? 0.5 : 0.75;
      this.pop(e.x, e.y - e.r * 2.6, RUSH, RUSH_EN);
      return [0, 0];
    }
    const rad = Math.max(-1, Math.min(1, (dist - 280) / 120));
    const side = e.gid % 2 ? 1 : -1;
    return [(fx * rad - fy * side * 0.9) * e.speed * 1.2, (fy * rad + fx * side * 0.9) * e.speed * 1.2];
  },

  /** Вожак: по очереди прыгает на героя (кольцо на земле) и поднимает стаю кличем. true — занят приёмом. */
  alphaMoves(this: Sim, b: Enemy, dt: number, events: SimEvent[]): boolean {
    const p = this.player;
    const lp = this.leap;
    if (b.atk === 21) {
      b.atkT -= dt;
      b.freeze = 0.1;
      b.bite = 2;
      this.arm(b, b.atkT, LEAP_AIM);
      if (lp) this.tele = { k: 1, x: lp.tx, y: lp.ty, r: LEAP_R, a: 0, t: Math.max(0, b.atkT), max: LEAP_AIM };
      if (b.atkT <= 0 && lp) {
        b.atk = 22;
        lp.sx = b.x;
        lp.sy = b.y;
        lp.t = 0;
        events.push({ type: "sfx", name: "dash" });
      }
      return true;
    }
    if (b.atk === 22 && lp) {
      lp.t += dt;
      const k = Math.min(1, lp.t / LEAP_AIR);
      b.x = lp.sx + (lp.tx - lp.sx) * k;
      b.y = lp.sy + (lp.ty - lp.sy) * k;
      b.lift = Math.sin(Math.PI * k) * 150;
      b.spin = 0;
      b.freeze = 0.1;
      b.bite = 2;
      b.kx = b.ky = 0;
      this.tele = { k: 1, x: lp.tx, y: lp.ty, r: LEAP_R, a: 0, t: 0, max: LEAP_AIM };
      if (k >= 1) {
        b.lift = 0;
        b.atk = 0;
        b.bite = 0.6;
        this.tele = null;
        this.leap = null;
        // Приземление: удар по кругу, стаю раскидывает и роняет, сам открылся.
        if (p.alive && Math.hypot(p.x - lp.tx, p.y - lp.ty) < LEAP_R + PLAYER_R && p.iframes <= 0) {
          const d = Math.hypot(p.x - lp.tx, p.y - lp.ty) || 1;
          p.vx += ((p.x - lp.tx) / d) * 620;
          p.vy += ((p.y - lp.ty) / d) * 620;
        }
        this.hurtBodiesIn(lp.tx, lp.ty, LEAP_R, b.dmg, events);
        for (const z of this.enemies) {
          if (!z.alive || z.boss) continue;
          const dx = z.x - lp.tx;
          const dy = z.y - lp.ty;
          const d = Math.hypot(dx, dy) || 1;
          if (d > LEAP_R + 50) continue;
          z.kx += (dx / d) * 380;
          z.ky += (dy / d) * 380;
          z.fall = 1.3;
          z.fallDir = dx >= 0 ? 1 : -1;
        }
        this.ringBurst(lp.tx, lp.ty, LEAP_R);
        this.burst(lp.tx, lp.ty, 22, 150, 130, 110, 0.7, 200);
        this.kick(3.6, 4.6);
        events.push({ type: "sfx", name: "explode" });
        this.pop(b.x, b.y - b.r * 2.6, BOOM, BOOM_EN, true);
        b.weak = 1.8;
        b.freeze = 1.4;
        this.pop(b.x + 40, b.y - b.r * 3.4, BACK, BACK_EN);
        events.push({ type: "sfx", name: "pant" });
      }
      return true;
    }
    const held = this.enemies.some((e) => e.alive && e.held && e.held > 0);
    const d = Math.hypot(p.x - b.x, p.y - b.y);
    if (b.cd > 0 || held || !p.alive || d > 720) return false;
    b.seq += 1;
    b.cd = b.hp < b.maxHp * 0.5 ? 7 : 9;
    if (b.seq % 2 === 1) {
      // Прыжок туда, где герой сейчас: кольцо на месте приземления — кто не стоит на месте, успевает уйти.
      const tx = p.x;
      const ty = p.y;
      const at = this.reachable(tx, ty);
      this.leap = { sx: b.x, sy: b.y, tx: at.x, ty: at.y, t: 0 };
      b.atk = 21;
      b.atkT = LEAP_AIM;
      this.pop(b.x, b.y - b.r * 2.6, LEAP, LEAP_EN, true);
      events.push({ type: "sfx", name: "whoosh" });
      return true;
    }
    // Клич: стая рядом злеет и бежит быстрее.
    let n = 0;
    for (const z of this.enemies) {
      if (!z.alive || z.boss || Math.hypot(z.x - b.x, z.y - b.y) > 650) continue;
      z.rally = 4.5;
      this.burst(z.x, z.y - z.r * 2, 3, 230, 60, 50, 0.4, 60);
      n++;
    }
    if (n < 3) {
      for (let i = 0; i < 3; i++) {
        const a = this.rng() * Math.PI * 2;
        const z = this.spawnEnemy("wisp", false, { x: b.x + Math.cos(a) * 100, y: b.y + Math.sin(a) * 70 }, false, true);
        if (z) z.rally = 4.5;
      }
    }
    b.freeze = 0.8;
    this.ringBurst(b.x, b.y, 140);
    this.kick(2.4, 3.2);
    this.pop(b.x, b.y - b.r * 2.6, RALLY, RALLY_EN, true);
    events.push({ type: "sfx", name: "boss", cry: "elite" });
    return true;
  },

  /** Тень: крадётся невидимкой (видны только глаза), сверкнула глазами — выпад; после выпада хохочет и открыта для урона. */
  shadeMoves(this: Sim, b: Enemy, dt: number, events: SimEvent[]): void {
    const p = this.player;
    const dx = p.x - b.x;
    const dy = p.y - b.y;
    const d = Math.hypot(dx, dy) || 1;
    b.atkT -= dt;
    if (b.atk === 31) {
      // Глаза вспыхнули: линия выпада.
      b.hide = 1;
      b.freeze = 0.1;
      b.bite = 2;
      if (b.atkT > 0.15) {
        b.ax = dx / d;
        b.ay = dy / d;
      }
      this.tele = { k: 2, x: b.x, y: b.y, r: 380, a: Math.atan2(b.ay, b.ax), t: Math.max(0, b.atkT), max: 0.65 };
      if (b.atkT <= 0) {
        b.atk = 32;
        b.atkT = 0.5;
        b.hide = 0;
        b.rushHit = false;
        b.kx += b.ax * 1150;
        b.ky += b.ay * 1150;
        this.tele = null;
        this.burst(b.x, b.y, 12, 40, 30, 70, 0.6, 160);
        events.push({ type: "sfx", name: "dash" });
      }
      return;
    }
    if (b.atk === 32) {
      b.hide = 0;
      b.bite = 2;
      if (!b.rushHit && p.alive && d < b.r + PLAYER_R + 16) {
        b.rushHit = true;
        if (this.tunnelGuard) {
          b.bite = 0;
          this.shadeShove(b, dx / d, dy / d, events);
        } else if (p.iframes <= 0) {
          p.vx += (dx / d) * 560;
          p.vy += (dy / d) * 560;
          this.hurtPlayer(b.dmg, events, b.x, b.y);
        }
      }
      if (b.atkT <= 0) {
        b.atk = 33;
        b.atkT = 2.3;
        b.weak = 2.3;
        b.freeze = 1.3;
        b.bite = 2.3;
        this.pop(b.x, b.y - b.r * 2.6, LAUGH, LAUGH_EN, true);
        events.push({ type: "sfx", name: "giggle", big: true });
      }
      return;
    }
    if (b.atk === 33) {
      b.hide = 0;
      if (b.atkT <= 0) {
        b.atk = 0;
        b.atkT = 2.2 + this.rng() * 1.6;
        b.hide = 1;
        this.burst(b.x, b.y - b.r, 16, 30, 24, 50, 0.7, 120);
      }
      return;
    }
    // Крадётся.
    b.hide = 1;
    b.bite = Math.max(b.bite, 0.3);
    const busy = this.tunnelGuard;
    if (b.atkT <= 0 && p.alive && d < (busy ? 300 : 240)) {
      b.atk = 31;
      b.atkT = 0.65;
      this.pop(b.x, b.y - b.r * 2.4, GIGGLE, GIGGLE_EN);
      events.push({ type: "sfx", name: "giggle" });
    }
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
          z.rise = 0;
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

