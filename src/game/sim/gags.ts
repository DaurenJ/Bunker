import { SLIP_TIME } from "./shared";
import type { Sim } from "./core";
import type { Enemy, SimEvent } from "./shared";

// Приколы в бою:
// — герой подкидывает банановые шкурки под ноги зомби, те поскальзываются, проезжают на спине и лежат;
// — подстреленная машина воет сигнализацией и мигает фарами, зомби бегут колотить её, а не героя;
// — из пары машин в городе играет музыка: зомби рядом пританцовывают и еле идут.

export type Peel = { x: number; y: number; sx: number; sy: number; tx: number; ty: number; t: number; fly: number; spin: number; alive: boolean };
export type Alarm = { prop: number; x: number; y: number; t: number; beep: number; pop: number };

const PEEL_EVERY = 4.2;
const PEEL_FLY = 0.55;
const PEEL_LIFE = 22;
const PEEL_MAX = 6;
const ALARM_TIME = 8;
const ALARM_R = 520;
const MUSIC_R = 175;
const CARS = new Set(["sedan", "taxi", "hatch", "van", "police", "suv", "pickup", "truck", "ambulance", "bus", "sport", "wagon", "coupe", "jeep"]);

const SLIP = ["ВЖУХ!", "ОП-ПА!", "ШЛЁП!", "АЙ-ЯЙ!"];
const SLIP_EN = ["WHOOSH!", "OOPS!", "SPLAT!", "WHOA!"];
const ALARM_POP = ["ВИУ-ВИУ!", "БИП-БИП!", "УИ-УИ!"];
const ALARM_POP_EN = ["WEE-WOO!", "BEEP-BEEP!", "WOO-WOO!"];


export const gagMethods = {
  /** В начале каждой волны: машины с музыкой (только в городе), шкурки и тревоги сбрасываются. */
  resetGags(this: Sim): void {
    this.peels = [];
    this.alarms = [];
    this.peelT = 2;
    this.music = [];
    this.spawnPigeons();
    const city = this.street ? this.city : null;
    if (!city) return;
    const cars = city.props.filter((p) => CARS.has(p.type) && p.dmg < 0.85 && p.role !== "getaway");
    // Две машины поближе к началу: дверь открыта, играет магнитола.
    for (let i = 0; i < 2 && cars.length; i++) {
      const k = Math.floor(this.rng() * cars.length);
      const car = cars.splice(k, 1)[0]!;
      if (!car.door) car.door = this.rng() < 0.5 ? -1 : 1;
      this.music.push({ x: car.x, y: car.y, prop: car.id });
    }
  },

  /** Шкурки: подкинуть, долететь, лежать; подстреленные машины: выть и мигать. */
  stepGags(this: Sim, dt: number, events: SimEvent[]): void {
    if (this.gagStage !== this.stageN || this.gagStreet !== this.street) {
      this.gagStage = this.stageN;
      this.gagStreet = this.street;
      this.resetGags();
    }
    const p = this.player;
    // Герой сам подкидывает шкурку под ноги ближайшему зомби, если тот идёт к нему.
    this.peelT -= dt;
    if (this.peelT <= 0 && p.alive && !p.dying && !this.heroHidden && (!this.indoors || this.street || this.tunnel) && !this.attract) {
      const near = this.nearest();
      const d = near ? Math.hypot(near.x - p.x, near.y - p.y) : Infinity;
      if (near && !near.boss && d < 560 && d > 70 && this.peels.filter((q) => q.alive).length < PEEL_MAX) {
        // Бросает на путь зомби — чуть ближе к себе, чтобы тот точно наступил.
        const k = Math.min(0.62, 170 / d);
        this.peels.push({ x: p.x, y: p.y - 30, sx: p.x, sy: p.y - 30, tx: p.x + (near.x - p.x) * k + (this.rng() - 0.5) * 20, ty: p.y + (near.y - p.y) * k + (this.rng() - 0.5) * 20, t: 0, fly: 0, spin: (this.rng() - 0.5) * 2, alive: true });
        events.push({ type: "sfx", name: "toss" });
        this.peelT = PEEL_EVERY + this.rng() * 1.5;
      } else this.peelT = 0.5;
    }
    for (const q of this.peels) {
      if (!q.alive) continue;
      q.t += dt;
      if (q.fly < 1) {
        q.fly = Math.min(1, q.t / PEEL_FLY);
        q.x = q.sx + (q.tx - q.sx) * q.fly;
        q.y = q.sy + (q.ty - q.sy) * q.fly;
      } else if (q.t > PEEL_LIFE) q.alive = false;
    }
    // Герой тоже скользит на своих шкурках (через секунду после броска, если бежит прямо по ней).
    if (this.heroSlip > 0) {
      const was = this.heroSlip;
      this.heroSlip = Math.max(0, this.heroSlip - dt);
      // Шлепок о землю: пыль, тряска, звук.
      // Шлепок о землю — когда в листе heroslip начинается кадр удара спиной (0.3 с).
      const hit = SLIP_TIME - 0.3;
      if (was > hit && this.heroSlip <= hit) {
        this.burst(p.x - this.heroSlipDir * 18, p.y, 12, 170, 150, 120, 0.5, 130);
        this.kick(1.8, 2.6);
        events.push({ type: "sfx", name: "slam" });
      }
    }
    else if (p.alive && !p.dying && !this.heroHidden && p.dodgeT <= 0 && Math.hypot(p.vx, p.vy) > 60) {
      for (const q of this.peels) {
        if (!q.alive || q.fly < 1 || q.t < 1 || Math.abs(q.x - p.x) > 16 || Math.abs(q.y - p.y) > 14) continue;
        q.alive = false;
        this.heroSlip = SLIP_TIME;
        this.heroSlipDir = p.vx >= 0 ? 1 : -1;
        // Проезжает вперёд на спине.
        p.cruise = Math.max(p.cruise, 340);
        this.pop(p.x, p.y - 80, ["ОЙ-ОЙ!", "УПС!", "МОЙ БАНАН!"], ["OOPS!", "WHOA!", "MY BANANA!"], true);
        this.burst(p.x, p.y, 6, 250, 220, 90, 0.4, 90);
        events.push({ type: "sfx", name: "slip" });
        this.kick(0.8, 1.4);
        break;
      }
    }
    if (this.peels.length > 16) this.peels = this.peels.filter((q) => q.alive);
    for (const a of this.alarms) {
      a.t -= dt;
      a.beep -= dt;
      a.pop -= dt;
      const seen = Math.abs(a.x - p.x) < 520 && Math.abs(a.y - p.y) < 820;
      if (a.t > 0 && a.beep <= 0) {
        a.beep = 0.62;
        if (seen) events.push({ type: "sfx", name: "alarm" });
      }
      if (a.t > 0 && a.pop <= 0) {
        a.pop = 1.4;
        if (seen) this.pop(a.x, a.y - 46, ALARM_POP, ALARM_POP_EN);
      }
    }
    this.alarms = this.alarms.filter((a) => a.t > -4);
  },

  /** Попали в машину — включается сигнализация (не чаще раза в несколько секунд на машину). */
  carAlarm(this: Sim, prop: number): void {
    const city = this.street ? this.city : null;
    const car = city?.props[prop];
    if (!car || !CARS.has(car.type) || car.dmg >= 0.85) return;
    const on = this.alarms.find((a) => a.prop === prop);
    if (on) {
      if (on.t > 0) on.t = ALARM_TIME;
      return;
    }
    if (this.alarms.filter((a) => a.t > 0).length >= 3) return;
    this.alarms.push({ prop, x: car.x, y: car.y, t: ALARM_TIME, beep: 0, pop: 0 });
  },

  /**
   * Поправка к шагу зомби: поскользнулся — лежит; рядом музыка — танцует и еле идёт;
   * воет сигнализация — бежит колотить машину. Возвращает новую скорость [tx, ty].
   */
  gagSteer(this: Sim, e: Enemy, tx: number, ty: number, dt: number, events: SimEvent[]): [number, number] {
    if (this.carried(e, dt, events)) return [0, 0];
    const home = this.blobHome(e);
    if (home) return home;
    if (e.fall && e.fall > 0) {
      e.fall = Math.max(0, e.fall - dt);
      return [0, 0];
    }
    const light = !e.boss && !e.prize && e.kind !== "block" && e.kind !== "ape" && e.kind !== "blob";
    if (!light) return [tx, ty];
    // Банановая шкурка под ногой.
    for (const q of this.peels) {
      if (!q.alive || q.fly < 1) continue;
      if (Math.abs(q.x - e.x) > e.r + 12 || Math.abs(q.y - e.y) > e.r + 10) continue;
      q.alive = false;
      const sp = Math.hypot(e.vx, e.vy) || 1;
      // Проезжает вперёд на спине.
      e.kx += (e.vx / sp) * 300;
      e.ky += (e.vy / sp) * 300;
      e.fall = 1.5;
      e.fallDir = e.vx >= 0 ? 1 : -1;
      e.dance = 0;
      this.pop(e.x, e.y - 50, SLIP, SLIP_EN);
      this.burst(e.x, e.y, 5, 250, 220, 90, 0.4, 90);
      events.push({ type: "sfx", name: "slip" });
      this.kick(0.5, 1);
      return [0, 0];
    }
    // Музыка: в зоне — танцует (и ещё чуть-чуть после).
    let dancing = false;
    for (const m of this.music) {
      if (Math.abs(m.x - e.x) < MUSIC_R && Math.abs(m.y - e.y) < MUSIC_R && Math.hypot(m.x - e.x, m.y - e.y) < MUSIC_R) {
        dancing = true;
        break;
      }
    }
    if (dancing) e.dance = 1.4;
    else if (e.dance && e.dance > 0) e.dance = Math.max(0, e.dance - dt);
    if (e.dance && e.dance > 0) {
      tx *= 0.22;
      ty *= 0.22;
    }
    // Кот: все, кто рядом, бросают героя и несутся за ним; кот убежал — ещё немного бегут по инерции.
    const cat = this.cat;
    if (cat && Math.abs(cat.x - e.x) < 700 && Math.abs(cat.y - e.y) < 650) {
      const dx = cat.x - e.x;
      const dy = cat.y - e.y;
      const d = Math.hypot(dx, dy) || 1;
      e.catT = 1.4;
      // Рядом с сидящим котом топчутся кругом, а не лезут в одну точку.
      if (d < 60) return [-(dy / d) * e.speed, (dx / d) * e.speed];
      const v = e.speed * 2;
      return [(dx / d) * v, (dy / d) * v];
    }
    if (e.catT && e.catT > 0) {
      e.catT = Math.max(0, e.catT - dt);
      const v = Math.hypot(e.vx, e.vy) || 1;
      return [(e.vx / v) * e.speed * 1.6, (e.vy / v) * e.speed * 1.6];
    }
    // Сигнализация: ближние к машине зомби (кому герой не под носом) идут к ней.
    const p = this.player;
    if (this.alarms.length && Math.hypot(p.x - e.x, p.y - e.y) > 120) {
      for (const a of this.alarms) {
        if (a.t <= 0) continue;
        const dx = a.x - e.x;
        const dy = a.y - e.y;
        const d = Math.hypot(dx, dy);
        if (d > ALARM_R) continue;
        if (d < 46) return [0, 0];
        const v = e.speed * (e.dance && e.dance > 0 ? 0.22 : 0.95);
        return [(dx / d) * v, (dy / d) * v];
      }
    }
    return [tx, ty];
  },
};

export type GagApi = typeof gagMethods;
