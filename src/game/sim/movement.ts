import { PLAYER_R, type Ally, type SimEvent } from "./shared";
import type { Sim } from "./core";

// Движение героя и напарников, сетевое следование, огонь напарников
export const movementMethods = {

  steer(this: Sim, 
    p: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      facing: number;
      moveAng: number;
      cruise: number;
      dodgeT: number;
      dodgeCd: number;
      dodgeAng: number;
      animT: number;
      iframes: number;
      speedMul?: number;
    },
    mx: number,
    my: number,
    dt: number,
    dodge: boolean,
  ): boolean {
    let popped = false;
    // Поскользнулся на банане: не слушается, едет по инерции.
    if (p === this.player && this.heroSlip > 0) {
      mx = 0;
      my = 0;
      dodge = false;
    }
    if (p === this.player && this.player.eat > 0) {
      mx *= 0.12;
      my *= 0.12;
    }
    if (dodge && p.dodgeCd <= 0 && !this.attract) {
      p.dodgeT = 0.3;
      const boots = this.passives.boots ?? 0;
      p.dodgeCd = Math.max(0.42, 0.85 - boots * 0.09);
      p.iframes = Math.max(p.iframes, 0.34);
      p.dodgeAng = this.pickDodge(p, mx, my);
      popped = true;
    }
    const speed =
      248 *
      (p.speedMul ?? this.player.speedMul) *
      (p === this.player && this.player.hp > 0 && this.player.hp <= 22 ? 1.18 : 1) *
      (this.street && p === this.player && my > 0.2 ? 1.16 : 1) *
      // В слизи от плевка — вдвое медленнее.
      (this.goo > 0 ? 0.5 : 1) *
      // Без каски, звёзды кружатся — еле идёт.
      (p === this.player && this.knockT > 0.45 ? 0.55 : 1);
    if (p.dodgeT > 0) {
      p.moveAng = p.dodgeAng;
      p.cruise = 420;
      p.vx = Math.cos(p.dodgeAng) * 420;
      p.vy = Math.sin(p.dodgeAng) * 420;
    } else {
      const moving = mx !== 0 || my !== 0;
      if (moving) {
        const want = Math.atan2(my, mx);
        if (p.cruise < 28) p.moveAng = want;
        const diff = Math.atan2(Math.sin(want - p.moveAng), Math.cos(want - p.moveAng));
        const rate = 6.2 * dt;
        p.moveAng += Math.abs(diff) <= rate ? diff : Math.sign(diff) * rate;
      }
      const ease = 1 - Math.exp(-(moving ? 5.5 : 7) * dt);
      p.cruise += ((moving ? speed : 0) - p.cruise) * ease;
      p.vx = Math.cos(p.moveAng) * p.cruise;
      p.vy = Math.sin(p.moveAng) * p.cruise;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (this.indoors) {
      const c = this.clampBox(p.x, p.y, PLAYER_R + 8);
      if (c.x !== p.x) p.vx = 0;
      if (c.y !== p.y) p.vy = 0;
      p.x = c.x;
      p.y = c.y;
    } else {
      const lim = this.edgeR(p.x, p.y) - PLAYER_R - 4;
      const pd = Math.hypot(p.x, p.y);
      if (pd > lim) {
        const k = lim / pd;
        p.x *= k;
        p.y *= k;
        const nx = p.x / lim;
        const ny = p.y / lim;
        const vn = p.vx * nx + p.vy * ny;
        if (vn > 0) {
          p.vx -= vn * nx;
          p.vy -= vn * ny;
        }
      }
    }
    const spd = Math.hypot(p.vx, p.vy);
    p.animT += dt * (spd > 18 ? Math.max(1.3, Math.min(2.8, spd / 100)) * 18 : 0);
    const aim = this.nearest() ?? this.closest(p.x, p.y, 520, false);
    const want = aim ? Math.atan2(aim.y - p.y, aim.x - p.x) : mx || my ? Math.atan2(my, mx) : p.facing;
    const turn = Math.atan2(Math.sin(want - p.facing), Math.cos(want - p.facing));
    const maxTurn = 7.2 * dt;
    p.facing += Math.abs(turn) <= maxTurn ? turn : Math.sign(turn) * maxTurn;
    return popped;
  },


  /**
   * Куда кувыркнуться: сам выбирает лучшую сторону. Не в стену и не за край, не сквозь зомби,
   * подальше от них; при прочих равных — туда, куда игрок бежит.
   */
  pickDodge(this: Sim, p: { x: number; y: number; facing: number }, mx: number, my: number): number {
    // Длина кувырка: скорость 420 × 0.3 с.
    const D = 126;
    const want = mx || my ? Math.atan2(my, mx) : null;
    const near = this.enemies.filter((e) => e.alive && Math.abs(e.x - p.x) < 520 && Math.abs(e.y - p.y) < 520);
    const solid = this.covers.filter((c) => c.alive && !c.ghost && Math.abs(c.x - p.x) < D + c.r + 40 && Math.abs(c.y - p.y) < D + c.r + 40);
    let best = -Infinity;
    let bestA = (want ?? p.facing) + Math.PI;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const cx = Math.cos(a);
      const cy = Math.sin(a);
      let score = 0;
      // Путь свободен? Проверяем три точки по дороге.
      for (const f of [0.35, 0.7, 1]) {
        const x = p.x + cx * D * f;
        const y = p.y + cy * D * f;
        let hit = false;
        if (this.indoors) {
          const c = this.clampBox(x, y, PLAYER_R + 8);
          hit = c.x !== x || c.y !== y;
        } else hit = Math.hypot(x, y) > this.edgeR(x, y) - PLAYER_R - 4;
        if (!hit) hit = solid.some((c) => Math.hypot(x - c.x, y - c.y) < c.r + PLAYER_R - 2);
        if (hit) {
          // Чем раньше упрётся, тем хуже.
          score -= 900 * (1.2 - f);
          break;
        }
      }
      const ex = p.x + cx * D;
      const ey = p.y + cy * D;
      let closest = 300;
      for (const e of near) {
        const de = Math.hypot(e.x - ex, e.y - ey) - e.r;
        if (de < closest) closest = de;
        // Общий напор: каждый зомби рядом с точкой приземления — минус.
        if (de < 220) score -= ((220 - Math.max(0, de)) / 220) * 45;
        // Сквозь зомби не катимся.
        const dx = e.x - p.x;
        const dy = e.y - p.y;
        const along = dx * cx + dy * cy;
        if (along > 0 && along < D + e.r && Math.abs(-dx * cy + dy * cx) < e.r + PLAYER_R + 6) score -= 500;
      }
      score += Math.max(-60, closest) * 1.4;
      if (want !== null) score += 80 * Math.cos(a - want);
      // Без врагов и без направления — в сторону от прицела, а не строго назад.
      else score += 12 * Math.cos(a - p.facing - Math.PI * 0.75);
      if (score > best) {
        best = score;
        bestA = a;
      }
    }
    return bestA;
  },


  /** Кухня лечит куском, лазарет — пока стоишь, склад даёт патроны. */
  stepRooms(this: Sim, dt: number, events: SimEvent[]): void {
    if (!this.indoors || this.street || this.tunnel || this.attract || !this.player.alive) return;
    const p = this.player;
    const foodX = -360;
    const foodY = -8;
    const nearFood = this.ration && Math.hypot(p.x - foodX, p.y - foodY) < 64;
    if (nearFood && p.hp < p.maxHp - 0.4) {
      if (p.meal !== 1) p.eat = 0.9;
      p.meal = 1;
      p.eat -= dt;
      p.vx *= 0.1;
      p.vy *= 0.1;
      p.facing = Math.atan2(foodY - p.y, foodX - p.x);
      p.hp = Math.min(p.maxHp, p.hp + (36 / 0.9) * dt);
      if (p.eat <= 0) {
        this.ration = false;
        p.eat = 0;
        p.meal = 0;
        events.push({ type: "sfx", name: "pickup" });
      }
    } else if (p.meal === 1) {
      p.eat = 0;
      p.meal = 0;
    }
    if (this.crate && p.x > 210 && Math.hypot(p.x - 310, p.y - 16) < 46) {
      this.crate = false;
      p.damageMul *= 1.12;
      this.banner = "ПАТРОНЫ";
      this.bannerT = 1.3;
      events.push({ type: "sfx", name: "pickup" });
    }
    if (this.gunL && Math.hypot(p.x + 460, p.y + 500) < 40) {
      this.gunL = false;
      this.giveMg();
      this.banner = "ПУЛЕМЁТ";
      this.bannerT = 1.3;
      events.push({ type: "sfx", name: "pickup" });
    }
    if (this.gunR && Math.hypot(p.x - 460, p.y + 500) < 40) {
      this.gunR = false;
      this.giveMg();
      this.banner = "ПУЛЕМЁТ";
      this.bannerT = 1.3;
      events.push({ type: "sfx", name: "pickup" });
    }
  },


  shoveDodge(this: Sim, body: { x: number; y: number }, events: SimEvent[]): void {
    const boots = this.passives.boots ?? 0;
    const reach = 78 + boots * 16;
    const reach2 = reach * reach;
    const kick = 230 + boots * 46;
    let n = 0;
    for (const e of this.enemies) {
      if (!e.alive || e.prize) continue;
      const dx = e.x - body.x;
      const dy = e.y - body.y;
      const d2 = dx * dx + dy * dy;
      if (d2 > reach2 || d2 < 1) continue;
      const d = Math.sqrt(d2);
      e.kx += (dx / d) * kick;
      e.ky += (dy / d) * kick;
      e.x += (dx / d) * 10;
      e.y += (dy / d) * 10;
      if (e.poke <= 0) {
        e.poke = 0.22;
        this.hurtEnemy(e, 6 + this.player.level * 0.4, e.x, e.y, events, false);
      }
      n += 1;
    }
    this.toss(body.x, body.y, 5, 226, 214, 186);
    const swat = 96;
    const swat2 = swat * swat;
    for (const b of this.bullets) {
      if (!b.alive || b.friend) continue;
      const dx = b.x - body.x;
      const dy = b.y - body.y;
      if (dx * dx + dy * dy > swat2) continue;
      b.alive = false;
      n += 1;
    }
    if (n > 0) events.push({ type: "sfx", name: "hit" });
  },


  followNet(this: Sim, dt: number, slot: number, mx: number, my: number, dodge = false): boolean {
    this.netClock += dt * 1000;
    let dashed = false;
    const pull = (
      body: { x: number; y: number; vx: number; vy: number; alive: boolean; dying: boolean; facing: number; moveAng: number; cruise: number; dodgeT: number; dodgeCd: number; dodgeAng: number; animT: number; iframes: number; away?: boolean },
      index: number,
    ) => {
      if (!body.alive) return;
      if (body.away) {
        body.vx = 0;
        body.vy = 0;
        return;
      }
      if (index === slot && !body.dying) {
        if (this.steer(body, mx, my, dt, dodge)) dashed = true;
        this.shoveCover(body, PLAYER_R);
        const gx = this.ghostX[index];
        const gy = this.ghostY[index];
        if (!this.ghostOn[index] || gx === undefined || gy === undefined) return;
        const d = Math.hypot(gx - body.x, gy - body.y);
        if (d > 900) {
          body.x = gx;
          body.y = gy;
        }
        return;
      }
      if (!this.ghostOn[index]) {
        body.x += body.vx * dt;
        body.y += body.vy * dt;
        return;
      }
      const at = this.present(
        this.ghostPX[index]!,
        this.ghostPY[index]!,
        this.ghostPT[index]!,
        this.ghostX[index]!,
        this.ghostY[index]!,
        this.ghostT[index]!,
        body.vx,
        body.vy,
      );
      const moved = this.glide(body.x, body.y, at.x, at.y, body.vx, body.vy, dt);
      body.x = moved.x;
      body.y = moved.y;
    };
    pull(this.player, 0);
    for (const ally of this.allies) pull(ally, ally.slot);
    for (const e of this.enemies) {
      if (!e.alive) continue;
      if (e.netT <= 0) {
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        continue;
      }
      const at = this.present(e.prevX, e.prevY, e.prevT, e.netX, e.netY, e.netT, e.vx, e.vy);
      const moved = this.glide(e.x, e.y, at.x, at.y, e.vx, e.vy, dt);
      e.x = moved.x;
      e.y = moved.y;
    }
    for (const b of this.bullets) {
      if (!b.alive) continue;
      if (b.netT <= 0) {
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        continue;
      }
      const at = this.present(b.prevX, b.prevY, b.prevT, b.netX, b.netY, b.netT, b.vx, b.vy);
      b.x = at.x;
      b.y = at.y;
    }
    return dashed;
  },


  present(this: Sim, x0: number, y0: number, t0: number, x1: number, y1: number, t1: number, vx: number, vy: number): { x: number; y: number; } {
    const view = this.netClock - this.netDelay;
    if (t1 <= 0) return { x: x1, y: y1 };
    const span = t1 - t0;
    if (t0 <= 0 || span < 1) {
      const over = Math.max(0, (view - t1) / 1000);
      const extra = over < 0.45 ? over : 0.45 + (over - 0.45) * 0.4;
      return { x: x1 + vx * extra, y: y1 + vy * extra };
    }
    if (view <= t0) return { x: x0, y: y0 };
    if (view >= t1) {
      const over = Math.max(0, (view - t1) / 1000);
      const extra = over < 0.45 ? over : 0.45 + (over - 0.45) * 0.4;
      return { x: x1 + vx * extra, y: y1 + vy * extra };
    }
    const u = (view - t0) / span;
    return { x: x0 + (x1 - x0) * u, y: y0 + (y1 - y0) * u };
  },


  glide(this: Sim, x: number, y: number, tx: number, ty: number, vx: number, vy: number, dt: number): { x: number; y: number; } {
    const dx = tx - x;
    const dy = ty - y;
    const d2 = dx * dx + dy * dy;
    if (d2 < 16 || d2 > 640 * 640) return { x: tx, y: ty };
    const d = Math.sqrt(d2);
    const cap = Math.max(720, Math.hypot(vx, vy) * 2) * dt;
    if (d <= cap) return { x: tx, y: ty };
    const k = cap / d;
    return { x: x + dx * k, y: y + dy * k };
  },


  cdsFor(this: Sim, slot: number): number[] {
    let row = this.gunCds[slot];
    if (!row) {
      row = [];
      this.gunCds[slot] = row;
    }
    while (row.length < this.weapons.length) row.push(0);
    return row;
  },


  stepCoopGuns(this: Sim, dt: number, events: SimEvent[]): void {
    const actors: Array<{ slot: number; x: number; y: number; facing: number; shootT: number; held: "" | "mg" | "lance"; heldT: number; ally?: Ally }> = [];
    if (this.slot0in && this.player.alive && !this.player.dying && !this.player.away) {
      actors.push({ slot: 0, x: this.player.x, y: this.player.y, facing: this.player.facing, shootT: this.player.shootT, held: this.player.held, heldT: this.player.heldT });
    }
    for (const ally of this.allies) {
      if (!ally.connected || !ally.alive || ally.dying || ally.away) continue;
      actors.push({ slot: ally.slot, x: ally.x, y: ally.y, facing: ally.facing, shootT: ally.shootT, held: ally.held, heldT: ally.heldT, ally });
    }
    const saved = { x: this.player.x, y: this.player.y, facing: this.player.facing, shootT: this.player.shootT, held: this.player.held, heldT: this.player.heldT };
    let shoot0 = saved.shootT;
    let held0 = saved.held;
    let heldT0 = saved.heldT;
    let faced0 = false;
    for (const actor of actors) {
      this.player.x = actor.x;
      this.player.y = actor.y;
      this.player.facing = actor.facing;
      this.player.shootT = actor.shootT;
      this.player.held = actor.held;
      this.player.heldT = actor.heldT;
      this.shotOwner = actor.slot;
      if (actor.ally) {
        this.withAlly(actor.ally, () => {
          const row = this.cdsFor(actor.slot);
          for (let i = 0; i < this.weapons.length; i++) this.weapons[i]!.cd = row[i] ?? 0;
          this.weaponPass(dt, events);
          for (let i = 0; i < this.weapons.length; i++) row[i] = this.weapons[i]!.cd;
        });
        actor.ally.shootT = this.player.shootT;
        actor.ally.facing = this.player.facing;
        actor.ally.held = this.player.held;
        actor.ally.heldT = this.player.heldT;
      } else {
        const row = this.cdsFor(0);
        for (let i = 0; i < this.weapons.length; i++) this.weapons[i]!.cd = row[i] ?? 0;
        this.weaponPass(dt, events);
        for (let i = 0; i < this.weapons.length; i++) row[i] = this.weapons[i]!.cd;
        shoot0 = this.player.shootT;
        held0 = this.player.held;
        heldT0 = this.player.heldT;
        faced0 = true;
      }
    }
    this.player.x = saved.x;
    this.player.y = saved.y;
    this.player.facing = saved.facing;
    this.player.shootT = faced0 ? shoot0 : saved.shootT;
    this.player.held = faced0 ? held0 : saved.held;
    this.player.heldT = faced0 ? heldT0 : saved.heldT;
    this.shotOwner = 0;
  },
};

export type MovementApi = typeof movementMethods;
