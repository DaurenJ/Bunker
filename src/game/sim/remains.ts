import { remainsStage, stageDef } from "../stages";
import { clampDisk, type BlobBody, type Enemy, type Remain, type SimEvent } from "./shared";
import type { Sim } from "./core";

// Останки убитых зомби. На уровне с боссом-сгустком (stages.ts, boss: "blob") они тянутся друг к другу,
// сливаются в один ком и в конце волны встают боссом. Пока босс жив, павшие зомби ползут к нему и лечат его.

export const REMAIN_MAX = 140;

/** Радиус сгустка по массе: 1 зомби ≈ 9, 16 зомби ≈ 22, 50 зомби ≈ 35. */
export function remainR(mass: number) {
  return Math.min(78, 6 + Math.sqrt(mass) * 5.2);
}

const live: Remain[] = [];

export const remainsMethods = {

  mkRemain(this: Sim): Remain {
    return { alive: false, x: 0, y: 0, vx: 0, vy: 0, mass: 1, skin: 0, age: 0, pop: 0, re: 0, tref: null, rush: false, seed: 0, bodies: [] };
  },


  /** Идёт ли сейчас бой, в котором останки что-то значат. */
  blobFight(this: Sim): boolean {
    if (this.attract || !remainsStage(this.stageN)) return false;
    if (this.phase === "wave") return true;
    return this.phase === "boss" && this.bossAlive && stageDef(this.stageN).boss === "blob";
  },


  clearRemains(this: Sim): void {
    for (const r of this.remains) {
      r.alive = false;
      r.tref = null;
    }
    this.blobWarned = false;
    this.blobBodies = [];
  },


  /** Убитый зомби оставляет ком плоти. Вызывается из hurtEnemy. */
  leaveRemains(this: Sim, e: Enemy): void {
    if (e.boss || e.prize || e.kind === "ape" || e.kind === "block" || !this.blobFight()) return;
    const mass = (e.kind === "elite" ? 4 : e.kind === "brute" ? 2.5 : e.kind === "swarm" ? 0.5 : 1) * 1.3;
    // Запоминаем, кем он был: потом из этих тел и сложится Сгусток.
    const body: BlobBody = { kind: e.kind, look: e.look, army: e.army, skin: e.skin % 10, seed: e.gid };
    // Отлетают ещё куски поменьше — потом сползаются обратно в общий ком.
    const bits = e.kind === "swarm" ? 0 : e.kind === "elite" || e.kind === "brute" ? 3 : 2;
    for (let i = 0; i < bits; i++) {
      const bit = this.remains.find((r) => !r.alive);
      if (!bit) break;
      const a = this.rng() * Math.PI * 2;
      const v = 110 + this.rng() * 90;
      bit.alive = true;
      bit.x = e.x + Math.cos(a) * 10;
      bit.y = e.y + Math.sin(a) * 10;
      bit.vx = Math.cos(a) * v;
      bit.vy = Math.sin(a) * v;
      bit.mass = 0.6;
      bit.skin = (e.skin + i * 3) % 10;
      bit.age = 0;
      bit.pop = 0;
      bit.re = 0.4 + this.rng() * 0.3;
      bit.tref = null;
      bit.rush = false;
      bit.seed = e.gid * 7 + i + 1;
      bit.bodies = [];
    }
    const slot = this.remains.find((r) => !r.alive);
    if (!slot) {
      // место закончилось: кормим ближайший сгусток
      let best: Remain | undefined;
      let bd = 1e12;
      for (const r of this.remains) {
        const d = (r.x - e.x) * (r.x - e.x) + (r.y - e.y) * (r.y - e.y);
        if (d < bd) {
          bd = d;
          best = r;
        }
      }
      if (best) {
        best.mass += mass;
        best.pop = 1;
        if (best.bodies.length < 40) best.bodies.push(body);
      }
      return;
    }
    slot.alive = true;
    slot.x = e.x;
    slot.y = e.y;
    slot.vx = (this.rng() - 0.5) * 40;
    slot.vy = (this.rng() - 0.5) * 40;
    slot.mass = mass;
    slot.skin = e.skin % 10;
    slot.age = 0;
    slot.pop = 0;
    slot.re = 0.15 + this.rng() * 0.35;
    slot.tref = null;
    slot.rush = false;
    slot.seed = e.gid;
    slot.bodies = [body];
  },


  /** Выстрел разбивает ком. Мелочь лопается сразу, крупный худеет. */
  hitRemain(this: Sim, x: number, y: number, rad: number, dmg: number, events: SimEvent[]): boolean {
    if (!this.blobFight()) return false;
    let hit: Remain | undefined;
    let best = 1e12;
    for (const r of this.remains) {
      if (!r.alive) continue;
      const need = remainR(r.mass) + rad;
      const dx = r.x - x;
      const dy = r.y - y;
      const d2 = dx * dx + dy * dy;
      if (d2 > need * need || d2 >= best) continue;
      best = d2;
      hit = r;
    }
    if (!hit) return false;
    hit.mass -= Math.max(0.4, dmg / 20);
    hit.pop = 1;
    if (hit.mass <= 0.45) {
      hit.alive = false;
      hit.tref = null;
      this.burst(hit.x, hit.y, 5, 150, 48, 58, 0.32, 60);
      this.objectiveRemain(events);
    }
    return true;
  },


  remainMass(this: Sim): number {
    let m = 0;
    for (const r of this.remains) if (r.alive) m += r.mass;
    return m;
  },


  /** Самый крупный сгусток: здесь поднимется босс. */
  blobSpot(this: Sim): { x: number; y: number } | null {
    let best: Remain | null = null;
    for (const r of this.remains) if (r.alive && (!best || r.mass > best.mass)) best = r;
    return best ? { x: best.x, y: best.y } : null;
  },


  /** Босс пробуждается: все останки на арене стремглав летят в него. */
  rushRemains(this: Sim): void {
    // Все, кто слипся, — и есть тело босса (по кругу из разных комков, чтобы куча была пёстрой).
    const lists = this.remains.filter((r) => r.alive && r.bodies.length).map((r) => r.bodies.slice());
    const all: BlobBody[] = [];
    for (let k = 0; all.length < 30 && lists.some((l) => l.length); k++) for (const l of lists) if (l.length && all.length < 30) all.push(l.pop()!);
    this.blobBodies = all;
    let core: Remain | null = null;
    for (const r of this.remains) if (r.alive && (!core || r.mass > core.mass)) core = r;
    for (const r of this.remains) {
      if (!r.alive) continue;
      if (r === core) {
        // самый крупный ком и есть тело босса: он вскипает и исчезает, уступая место боссу
        r.alive = false;
        r.tref = null;
        continue;
      }
      r.rush = true;
      r.tref = null;
    }
  },


  /** Босс повержен: всё, что от него ползло, рассыпается. */
  dissolveRemains(this: Sim): void {
    let n = 0;
    for (const r of this.remains) {
      if (!r.alive) continue;
      r.alive = false;
      r.tref = null;
      if (n++ < 14) this.burst(r.x, r.y, 2, 150, 30, 44, 0.5, 70);
    }
  },


  stepRemains(this: Sim, dt: number, events: SimEvent[]): void {
    live.length = 0;
    for (const r of this.remains) {
      if (!r.alive) continue;
      r.age += dt;
      r.pop = Math.max(0, r.pop - dt * 3.2);
      live.push(r);
    }
    if (!live.length) return;

    let boss: Enemy | undefined;
    if (this.bossAlive) {
      for (const e of this.enemies) {
        if (e.alive && e.boss && e.kind === "blob") {
          boss = e;
          break;
        }
      }
    }

    // движение
    for (const r of live) {
      let tx = r.x;
      let ty = r.y;
      let spd = 0;
      if (boss && (r.rush || boss.hide < 2)) {
        tx = boss.x;
        ty = boss.y;
        spd = r.rush ? 360 : 66 + Math.min(40, r.mass * 6);
      } else {
        r.re -= dt;
        if (r.re <= 0 || !r.tref || !r.tref.alive) {
          r.re = 0.35 + this.rng() * 0.25;
          let best: Remain | null = null;
          let bs = 1e12;
          for (const o of live) {
            if (o === r || o.rush) continue;
            const d = Math.hypot(o.x - r.x, o.y - r.y) - o.mass * 4;
            if (d < bs) {
              bs = d;
              best = o;
            }
          }
          r.tref = best;
        }
        if (r.tref) {
          tx = r.tref.x;
          ty = r.tref.y;
          spd = 50 + Math.min(40, r.mass * 1.6);
        }
      }
      const dx = tx - r.x;
      const dy = ty - r.y;
      const d = Math.hypot(dx, dy) || 1;
      // ползут рывками: подтягиваются и замирают
      const crawl = r.rush ? 1 : 0.55 + 0.45 * Math.max(0, Math.sin(r.age * 5 + r.seed));
      const wob = r.rush ? 0 : Math.sin(r.age * 3.3 + r.seed * 1.7) * 0.35;
      const ux = dx / d;
      const uy = dy / d;
      const vx = (ux - uy * wob) * spd * crawl;
      const vy = (uy + ux * wob) * spd * crawl;
      const k = Math.min(1, dt * 4);
      r.vx += (vx - r.vx) * k;
      r.vy += (vy - r.vy) * k;
      r.x += r.vx * dt;
      r.y += r.vy * dt;
      const held = clampDisk(r.x, r.y, 18, this.arenaR());
      r.x = held.x;
      r.y = held.y;
    }

    // босс поглощает ползущие к нему останки
    if (boss) {
      for (const r of live) {
        if (!r.alive) continue;
        if (Math.hypot(r.x - boss.x, r.y - boss.y) > boss.r * 0.7) continue;
        r.alive = false;
        r.tref = null;
        if (boss.hide < 2 && !r.rush) {
          const heal = Math.min(boss.maxHp * 0.05, boss.maxHp * 0.004 * r.mass);
          boss.hp = Math.min(boss.maxHp, boss.hp + heal);
          this.burst(r.x, r.y, 3, 150, 235, 130, 0.45, 38);
        } else this.burst(r.x, r.y, 2, 150, 30, 44, 0.35, 60);
      }
      return;
    }

    // слияние: крупный сгусток съедает мелкий
    for (let i = 0; i < live.length; i++) {
      const a = live[i]!;
      if (!a.alive || a.rush) continue;
      for (let j = i + 1; j < live.length; j++) {
        const b = live[j]!;
        if (!b.alive || b.rush) continue;
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const rr = (remainR(a.mass) + remainR(b.mass)) * 0.55;
        if (dx * dx + dy * dy > rr * rr) continue;
        const big = a.mass >= b.mass ? a : b;
        const small = big === a ? b : a;
        const m = big.mass + small.mass;
        big.x = (big.x * big.mass + small.x * small.mass) / m;
        big.y = (big.y * big.mass + small.y * small.mass) / m;
        big.vx = (big.vx * big.mass + small.vx * small.mass) / m;
        big.vy = (big.vy * big.mass + small.vy * small.mass) / m;
        big.mass = m;
        big.pop = 1;
        if (small.bodies.length) big.bodies = big.bodies.concat(small.bodies).slice(-40);
        small.alive = false;
        small.tref = null;
        this.burst(big.x, big.y, 3, 160, 34, 46, 0.4, 44);
        if (m >= 8 && !this.blobWarned && this.phase === "wave") {
          this.blobWarned = true;
          this.banner = "ОСТАНКИ СЛИВАЮТСЯ";
          this.bannerT = 2.4;
          events.push({ type: "sfx", name: "wind" });
        }
        if (small === a) break;
      }
    }
  },
};

export type RemainsApi = typeof remainsMethods;
