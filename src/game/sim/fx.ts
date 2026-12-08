
import type { Sim } from "./core";

// Частицы и всплывающие числа
import { QUAKE_LIFE } from "./shared";

export const fxMethods = {

  kick(this: Sim, add: number, cap: number): void {
    this.shake = Math.min(cap, this.shake + add);
  },


  toss(this: Sim, x: number, y: number, n: number, r: number, g: number, b: number): void {
    const count = this.aliveN > 40 ? Math.min(n, 3) : n;
    let spawned = 0;
    const list = this.particles;
    const start = this.pCursor;
    for (let k = 0; k < list.length && spawned < count; k++) {
      const q = list[(start + k) % list.length]!;
      if (q.alive) continue;
      q.alive = true;
      q.x = x;
      q.y = y;
      q.vx = (this.rng() - 0.5) * 160;
      q.vy = -70 - this.rng() * 90;
      q.life = 0.42 + this.rng() * 0.16;
      q.max = q.life;
      q.size = 2.4 + this.rng() * 2.2;
      q.r = r;
      q.g = g;
      q.b = b;
      q.add = false;
      q.grav = 520;
      spawned++;
      this.pCursor = (start + k + 1) % list.length;
    }
  },


  burst(this: Sim, x: number, y: number, n: number, r: number, g: number, b: number, life: number, spd: number): void {
    const count = this.aliveN > 36 ? Math.min(n, 2) : n;
    let spawned = 0;
    const list = this.particles;
    const start = this.pCursor;
    for (let k = 0; k < list.length && spawned < count; k++) {
      const q = list[(start + k) % list.length]!;
      if (q.alive) continue;
      const a = this.rng() * Math.PI * 2;
      const s = this.rng() * spd;
      q.alive = true;
      q.x = x;
      q.y = y;
      q.vx = Math.cos(a) * s;
      q.vy = Math.sin(a) * s;
      q.life = life * (0.6 + this.rng() * 0.5);
      q.max = q.life;
      q.size = 1.4 + this.rng() * 2.4;
      q.r = r;
      q.g = g;
      q.b = b;
      q.add = true;
      q.grav = 0;
      spawned++;
      this.pCursor = (start + k + 1) % list.length;
    }
  },


  /** Язык огня, летящий по направлению a: светится, остывает, чуть поднимается. */
  fling(this: Sim, x: number, y: number, a: number, spd: number, hot: boolean): void {
    if (this.aliveN > 40 && this.rng() < 0.5) return;
    const list = this.particles;
    const start = this.pCursor;
    for (let k = 0; k < list.length; k++) {
      const q = list[(start + k) % list.length]!;
      if (q.alive) continue;
      q.alive = true;
      q.x = x;
      q.y = y;
      q.vx = Math.cos(a) * spd;
      q.vy = Math.sin(a) * spd * 0.85;
      q.life = 0.38 + this.rng() * 0.3;
      q.max = q.life;
      q.size = 3 + this.rng() * 3.2;
      q.r = 255;
      q.g = hot ? 200 : 130;
      q.b = hot ? 90 : 40;
      q.add = true;
      q.grav = -90;
      this.pCursor = (start + k + 1) % list.length;
      return;
    }
  },


  ringBurst(this: Sim, x: number, y: number, rad: number): void {
    const n = this.aliveN > 36 ? 4 : 8;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      this.burst(x + Math.cos(a) * rad * 0.25, y + Math.sin(a) * rad * 0.25, 1, 230, 140, 60, 0.28, 50);
    }
  },


  /** Крупная надпись за стиль: держится дольше обычной цифры. */
  /** Крупная надпись над героем (прокачка): держится дольше обычной цифры. */
  floatBig(this: Sim, text: string, x: number, y: number, r: number, g: number, b: number): void {
    const f = this.floaters.find((s) => !s.alive);
    if (!f) return;
    f.alive = true;
    f.x = x;
    f.y = y;
    f.vy = -20;
    f.life = 1.1;
    f.text = text;
    f.r = r;
    f.g = g;
    f.b = b;
    f.big = true;
  },


  floatStyle(this: Sim, text: string, x: number, y: number): void {
    const f = this.floaters.find((s) => !s.alive);
    if (!f) return;
    f.alive = true;
    f.x = x;
    f.y = y;
    f.vy = -22;
    f.life = 1.1;
    f.text = text;
    f.r = 255;
    f.g = 120;
    f.b = 190;
    f.big = true;
  },


  float(this: Sim, text: string, x: number, y: number, r: number, g: number, b: number): void {
    const f = this.floaters.find((s) => !s.alive);
    if (!f) return;
    f.alive = true;
    f.x = x;
    f.y = y;
    f.vy = -28;
    f.life = 0.6;
    f.big = false;
    f.text = text;
    f.r = r;
    f.g = g;
    f.b = b;
  },


  stepParticles(this: Sim, dt: number): void {
    for (const q of this.particles) {
      if (!q.alive) continue;
      q.life -= dt;
      if (q.life <= 0) {
        q.alive = false;
        continue;
      }
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      if (q.grav) q.vy += q.grav * dt;
      else {
        q.vx *= 0.96;
        q.vy *= 0.96;
      }
    }
  },


  stepFloaters(this: Sim, dt: number): void {
    if (this.bolts.length) {
      for (const b of this.bolts) b.life -= dt;
      this.bolts = this.bolts.filter((b) => b.life > 0);
    }
    if (this.quakes.length) {
      for (const q of this.quakes) q.age += dt;
      this.quakes = this.quakes.filter((q) => q.age < QUAKE_LIFE);
    }
    for (const f of this.floaters) {
      if (!f.alive) continue;
      f.life -= dt;
      f.y += f.vy * dt;
      if (f.life <= 0) f.alive = false;
    }
  },
};

export type FxApi = typeof fxMethods;
