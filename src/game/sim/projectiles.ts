import { PLAYER_R, CULL_R, type Enemy, type SimEvent } from "./shared";
import type { Sim } from "./core";

// Снаряды, гранаты, огонь, дроны, дуги, взрывы
export const projectilesMethods = {

  /** Попал плевок: слизь, замедление на ~1,2 с (sim.goo), «ЛИПКО!». Без урона. */
  gooHit(this: Sim, x: number, y: number, events: SimEvent[]): void {
    const fresh = this.goo <= 0.2;
    this.goo = 1.2;
    this.burst(x, y - 10, 10, 150, 235, 60, 0.45, 110);
    if (fresh) {
      this.pop(x, y - 64, ["ЛИПКО!", "ФУ!", "БЛЕ!"], ["STICKY!", "EW!", "YUCK!"]);
      events.push({ type: "sfx", name: "spit" });
    }
  },


  throwGrenade(this: Sim, dmg: number, rad: number, events: SimEvent[]): boolean {
    const p = this.player;
    const target = this.targetWithin(190);
    if (!target) return false;
    const base = Math.atan2(target.y - p.y, target.x - p.x);
    if (!this.barrelReady(base)) return false;
    const aim = p.facing;
    this.spawnBullet(
      true,
      p.x + Math.cos(aim) * 22,
      p.y + Math.sin(aim) * 22 - 8,
      Math.cos(aim) * 250,
      Math.sin(aim) * 250,
      dmg * p.damageMul,
      7,
      0.78,
      rad,
      0,
      4,
    );
    events.push({ type: "sfx", name: "toss" });
    return true;
  },


  fireLauncher(this: Sim, events: SimEvent[]): boolean {
    const p = this.player;
    const target = this.targetWithin(280);
    if (!target) return false;
    const base = Math.atan2(target.y - p.y, target.x - p.x);
    if (!this.barrelReady(base)) return false;
    const aim = p.facing;
    this.spawnBullet(
      true,
      p.x + Math.cos(aim) * 26,
      p.y + Math.sin(aim) * 26 - 8,
      Math.cos(aim) * 300,
      Math.sin(aim) * 300,
      70 * p.damageMul,
      9,
      0.62,
      130,
      0,
      5,
    );
    events.push({ type: "sfx", name: "launch" });
    return true;
  },


  fireRocket(this: Sim, dmg: number, events: SimEvent[]): boolean {
    const p = this.player;
    const target = this.targetWithin(420);
    if (!target) return false;
    const base = Math.atan2(target.y - p.y, target.x - p.x);
    if (!this.barrelReady(base)) return false;
    const aim = p.facing;
    this.spawnBullet(
      true,
      p.x + Math.cos(aim) * 30,
      p.y + Math.sin(aim) * 30 - 11,
      Math.cos(aim) * 340,
      Math.sin(aim) * 340,
      dmg * p.damageMul,
      8,
      1.4,
      0,
      0.08,
      3,
    );
    events.push({ type: "sfx", name: "rocket" });
    p.shootT = 0.32;
    return true;
  },


  spawnBullet(this: Sim, 
    friend: boolean,
    x: number,
    y: number,
    vx: number,
    vy: number,
    dmg: number,
    r: number,
    ttl: number,
    pierce: number,
    homing: number,
    kind: number,
    fromGun = true,
    lift = 0,
  ): void {
    const b = this.bullets.find((s) => !s.alive);
    if (!b) return;
    b.alive = true;
    b.friend = friend;
    b.x = x;
    b.y = y;
    b.vx = vx;
    b.vy = vy;
    b.dmg = dmg;
    b.r = r;
    b.ttl = ttl;
    b.pierce = pierce;
    b.homing = homing;
    b.kind = kind;
    b.owner = friend ? this.shotOwner : -1;
    b.nid = ++this.nextNid;
    // Пуля вылетает из кончика ствола, а потом плавно сходит на боевую траекторию.
    b.ox = 0;
    b.oy = 0;
    b.age = 1;
    const m = friend && fromGun ? this.muzzleOff[this.shotOwner] : undefined;
    if (m) {
      b.ox = this.player.x + m.x - x;
      b.oy = this.player.y + m.y - y;
      b.age = 0;
    } else if (lift > 0) {
      // Пуля турели вылетает из ствола на высоте башни и опускается на боевую линию.
      b.oy = -lift;
      b.age = 0;
    }
  },


  advanceGround(this: Sim): void {
    const next = this.ground === "field" ? "desert" : this.ground === "desert" ? "meadow" : "field";
    this.groundFrom = this.ground;
    this.ground = next;
    this.groundMix = 0;
  },


  dodgeShot(this: Sim, e: Enemy): { x: number; y: number; } | null {
    let bx = 0;
    let by = 0;
    let best = 130 * 130;
    for (const b of this.bullets) {
      if (!b.alive || !b.friend) continue;
      const dx = e.x - b.x;
      const dy = e.y - b.y;
      const d2 = dx * dx + dy * dy;
      if (d2 > best || d2 < 36) continue;
      const d = Math.sqrt(d2);
      if ((b.vx * dx + b.vy * dy) / d < 90) continue;
      best = d2;
      bx = dx / d;
      by = dy / d;
    }
    if (best > 120 * 120) return null;
    const side = (e.gid & 1) === 0 ? 1 : -1;
    return { x: -by * side, y: bx * side };
  },


  breatheFire(this: Sim, reach: number, dmg: number, gate: number, events: SimEvent[]): void {
    const p = this.player;
    const ang = p.facing;
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    this.forNear(p.x, p.y, reach, (e) => {
      if (e.kind === "ape") return;
      if (this.solidWalls && !this.shotClear(p.x, p.y, e)) return;
      const dx = e.x - p.x;
      const dy = e.y - p.y;
      const dist2 = dx * dx + dy * dy;
      const reachHit = reach + e.r;
      if (dist2 > reachHit * reachHit || dist2 < 36) return;
      const dist = Math.sqrt(dist2);
      const aim = (dx / dist) * cosA + (dy / dist) * sinA;
      if (aim < gate) return;
      this.hurtEnemy(e, dmg * p.damageMul, e.x, e.y, events, true);
      e.kx += cosA * 28;
      e.ky += sinA * 28;
      e.burn = Math.max(e.burn, 2.1);
    });
    this.flameT = 0.28;
    this.flameReach = reach;
    this.flameDot = gate;
    this.flameX = p.x;
    this.flameY = p.y;
    this.flameAng = ang;
    const fan = Math.acos(Math.min(0.99, gate));
    for (let i = 0; i < 7; i++) {
      const t = 0.2 + (i / 6) * 0.75;
      const spread = (this.rng() - 0.5) * fan * 1.6;
      const d = reach * t;
      this.burst(
        p.x + Math.cos(ang + spread) * d,
        p.y + Math.sin(ang + spread) * d,
        1,
        255,
        140 + this.rng() * 80,
        30,
        0.22,
        30,
      );
    }
    this.addGlow(p.x + cosA * reach * 0.45, p.y + sinA * reach * 0.45, 70, 0.28);
    // Два горящих пятна за «вдох» (было 4): огни накладывались друг на друга и тормозили телефон.
    for (let i = 0; i < 2; i++) {
      const t = 0.4 + i * 0.45;
      const spread = (this.rng() - 0.5) * fan;
      this.dropScorch(p.x + Math.cos(ang + spread) * reach * t, p.y + Math.sin(ang + spread) * reach * t, 20 + i * 4);
    }
  },


  dropScorch(this: Sim, x: number, y: number, r: number): void {
    const s = this.scorches.find((q) => !q.alive) ?? this.scorches[0];
    if (!s) return;
    s.alive = true;
    s.x = x;
    s.y = y;
    s.r = r;
    s.max = 2.2 + this.rng() * 0.9;
    s.ttl = s.max;
  },


  stepScorches(this: Sim, dt: number): void {
    for (const s of this.scorches) {
      if (!s.alive) continue;
      s.ttl -= dt;
      if (s.ttl <= 0) {
        s.alive = false;
        continue;
      }
      const r2 = (s.r + 8) * (s.r + 8);
      for (const e of this.enemies) {
        if (!e.alive || e.kind === "ape") continue;
        const dx = e.x - s.x;
        const dy = e.y - s.y;
        if (dx * dx + dy * dy > r2) continue;
        e.burn = Math.max(e.burn, 0.35);
        e.hp -= 6 * dt;
      }
    }
  },


  campSpot(this: Sim): { x: number; y: number } | null {
    const p = this.player;
    let bestN = 0;
    let cx = 0;
    let cy = 0;
    for (const e of this.enemies) {
      if (!e.alive || e.kind === "ape") continue;
      const pd = Math.hypot(e.x - p.x, e.y - p.y);
      if (pd > 380 || pd < 56) continue;
      let n = 0;
      let sx = 0;
      let sy = 0;
      for (const o of this.enemies) {
        if (!o.alive || o.kind === "ape") continue;
        if (Math.hypot(o.x - e.x, o.y - e.y) < 84) {
          n += o.boss ? 3 : 1;
          sx += o.x;
          sy += o.y;
        }
      }
      if (n > bestN) {
        bestN = n;
        cx = sx / Math.max(1, n);
        cy = sy / Math.max(1, n);
      }
    }
    if (bestN < 2) return null;
    for (const w of this.wells) {
      if (w.alive && Math.hypot(w.x - cx, w.y - cy) < w.r * 0.8) return null;
    }
    const dx = cx - p.x;
    const dy = cy - p.y;
    const dist = Math.hypot(dx, dy) || 1;
    const place = Math.max(78, Math.min(dist - 20, 260));
    return { x: p.x + (dx / dist) * place, y: p.y + (dy / dist) * place };
  },


  spawnWell(this: Sim, x: number, y: number, r: number, ttl: number, dps: number, pull: number): void {
    const w = this.wells.find((s) => !s.alive);
    if (!w) return;
    w.alive = true;
    w.x = x;
    w.y = y;
    w.r = r;
    w.ttl = ttl;
    w.dps = dps;
    w.pull = pull;
  },


  stepWells(this: Sim, dt: number): void {
    for (const w of this.wells) {
      if (!w.alive) continue;
      w.ttl -= dt;
      if (w.ttl <= 0) {
        w.alive = false;
        continue;
      }
      const reach = w.r * 0.78;
      const reach2 = reach * reach;
      this.forNear(w.x, w.y, reach, (e) => {
        const dx = w.x - e.x;
        const dy = w.y - e.y;
        if (dx * dx + dy * dy >= reach2) return;
        e.burn = 0.35;
        e.flash = Math.max(e.flash, 0.08);
        if (this.rng() < dt * 10) {
          this.burst(e.x + (this.rng() - 0.5) * 10, e.y - 12, 3, 255, 90 + this.rng() * 80, 20, 0.4, 70);
        }
        this.hurtEnemy(e, w.dps * dt, e.x, e.y, [], false);
      });
      if (this.rng() < dt * 10) this.burst(w.x + (this.rng() - 0.5) * 16, w.y - 8, 1, 255, 150, 40, 0.4, 40);
    }
  },


  castArc(this: Sim, jumps: number, dmg: number, events: SimEvent[]): void {
    const p = this.player;
    const hit: Enemy[] = [];
    const m = this.muzzleOff[this.shotOwner];
    let cx = p.x + (m?.x ?? 0);
    let cy = p.y + (m?.y ?? 0);
    const pts = [cx, cy];
    for (let n = 0; n < jumps; n++) {
      let best: Enemy | null = null;
      let bestD = 220 * 220;
      for (const e of this.enemies) {
        if (!e.alive || hit.includes(e)) continue;
        const dx = e.x - cx;
        const dy = e.y - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 < bestD && (!this.solidWalls || this.shotClear(cx, cy, e))) {
          bestD = d2;
          best = e;
        }
      }
      if (!best) break;
      hit.push(best);
      this.hurtEnemy(best, dmg, best.x, best.y, events, true);
      best.flash = Math.max(best.flash, 0.12);
      pts.push(best.x, best.y - 14);
      this.burst(best.x, best.y - 14, 5, 170, 220, 255, 0.3, 110);
      cx = best.x;
      cy = best.y;
    }
    if (hit.length) {
      if (this.bolts.length < 8) this.bolts.push({ pts, life: 0.3, max: 0.3 });
      events.push({ type: "sfx", name: "zap" });
    }
  },


  stepBullets(this: Sim, dt: number, events: SimEvent[]): void {
    const p = this.player;
    for (const b of this.bullets) {
      if (!b.alive) continue;
      b.ttl -= dt;
      b.age += dt;
      if (b.ttl <= 0) {
        if (b.kind === 3 && b.friend) this.detonate(b.x, b.y, 82, b.dmg, events);
        if (b.kind === 4 && b.friend) this.detonate(b.x, b.y, b.pierce || 78, b.dmg, events, "nade");
        if (b.kind === 5 && b.friend) this.detonate(b.x, b.y, b.pierce || 130, b.dmg, events, "nade");
        b.alive = false;
        continue;
      }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (this.solidWalls && this.hitCover(b.x - b.vx * dt * 0.5, b.y - b.vy * dt * 0.5, b.r, 0)) {
        b.alive = false;
        continue;
      }
      if (this.hitCover(b.x, b.y, b.r, 8 + b.dmg * 0.15)) {
        b.alive = false;
        continue;
      }
      // Туннель: плевок зомби бьётся о бульдозер целиком (он высокий — кабина закрывает и того, кто стоит за ней)
      // и о брошенные машины у стен — за ними можно спрятаться.
      if (this.tunnel && !b.friend && this.tunnelShield(b.x, b.y, b.r)) {
        this.burst(b.x, b.y, 4, 180, 240, 90, 0.25, 60);
        b.alive = false;
        continue;
      }
      if (b.friend && b.kind !== 3 && b.kind !== 4 && b.kind !== 5 && b.kind !== 7 && this.hitScenery(b.x, b.y, b.r, 8 + b.dmg * 0.22)) {
        if (b.pierce > 0) b.pierce -= 1;
        else {
          b.alive = false;
          continue;
        }
      }
      if (this.hitPond(b.x, b.y, b.r)) {
        this.burst(b.x, b.y, 4, 180, 210, 220, 0.25, 40);
        b.alive = false;
        continue;
      }
      const edge = this.edgeR(b.x, b.y);
      if (b.x * b.x + b.y * b.y > edge * edge) {
        if (b.friend && b.kind === 3) this.detonate(b.x, b.y, 82, b.dmg, events);
        if (b.friend && b.kind === 4) this.detonate(b.x, b.y, b.pierce || 78, b.dmg, events, "nade");
        if (b.friend && b.kind === 7) this.detonate(b.x, b.y, b.pierce || 78, b.dmg, events, "nade");
        if (b.friend && b.kind === 5) this.detonate(b.x, b.y, b.pierce || 130, b.dmg, events, "nade");
        b.alive = false;
        continue;
      }
      if (Math.hypot(b.x - p.x, b.y - p.y) > CULL_R) {
        b.alive = false;
        continue;
      }
      if (b.friend) {
        if (b.kind === 3) {
          if (this.anyEnemy(b.x, b.y, b.r + 6)) {
            this.detonate(b.x, b.y, 82, b.dmg, events);
            b.alive = false;
          }
        } else if (b.kind === 4) {
          if (b.ttl < 0.71 && this.anyEnemy(b.x, b.y, b.r + 8)) {
            this.detonate(b.x, b.y, b.pierce || 78, b.dmg, events, "nade");
            b.alive = false;
          }
        } else if (b.kind === 5) {
          if (b.ttl < 0.57 && this.anyEnemy(b.x, b.y, b.r + 10)) {
            this.detonate(b.x, b.y, b.pierce || 130, b.dmg, events, "nade");
            b.alive = false;
          }
        } else {
          const shot = this.bulletCrit(b.dmg);
          this.basicHit = true;
          const hitNow = this.hitCircle(b.x, b.y, b.r, shot, events, 12);
          this.basicHit = false;
          if (hitNow) {
            if (b.pierce > 0) b.pierce -= 1;
            else b.alive = false;
          } else if (this.hitRemain(b.x, b.y, b.r + 8, shot, events)) {
            if (b.pierce > 0) b.pierce -= 1;
            else b.alive = false;
          }
          this.critFlash = false;
        }
      } else if (this.coop) {
        const hit = this.bodyHit(b.x, b.y, b.r + PLAYER_R);
        if (hit) {
          this.gooHit(hit.x, hit.y, events);
          b.alive = false;
        }
      } else if (Math.hypot(b.x - p.x, b.y - p.y) < b.r + PLAYER_R) {
        // Плевок не отнимает сердечко — герой вязнет в слизи и на секунду замедляется.
        this.gooHit(p.x, p.y, events);
        b.alive = false;
      }
    }
    this.clashShots();
  },


  clashShots(this: Sim): void {
    const foe = this.foeBuf;
    const pal = this.palBuf;
    foe.length = 0;
    pal.length = 0;
    for (const b of this.bullets) {
      if (!b.alive) continue;
      if (b.friend) {
        if (b.kind < 3) pal.push(b);
      } else foe.push(b);
    }
    if (!foe.length) return;
    for (const a of pal) {
      for (const b of foe) {
        if (!a.alive || !b.alive) continue;
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const rad = a.r + b.r + 6;
        if (dx * dx + dy * dy > rad * rad) continue;
        b.alive = false;
        this.toss(b.x, b.y, 2, 255, 196, 130);
        if (a.pierce > 0) a.pierce -= 1;
        else a.alive = false;
      }
    }
    const n = this.orbit.count;
    if (n <= 0) return;
    const p = this.player;
    const hit = this.orbit.size + 10;
    const hit2 = hit * hit;
    for (let i = 0; i < n; i++) {
      const a = this.bayonetAng[i] ?? 0;
      const x = p.x + Math.cos(a) * this.bayonetReach;
      const y = p.y + Math.sin(a) * this.bayonetReach;
      for (const b of foe) {
        if (!b.alive) continue;
        const dx = b.x - x;
        const dy = b.y - y;
        if (dx * dx + dy * dy > hit2) continue;
        b.alive = false;
        this.toss(b.x, b.y, 2, 236, 226, 200);
      }
    }
  },


  detonate(this: Sim, x: number, y: number, rad: number, dmg: number, events: SimEvent[], sound: "explode" | "nade" = "explode"): void {
    this.hitCircle(x, y, rad, dmg, events, 70);
    const r2 = rad * rad;
    for (const b of this.bullets) {
      if (!b.alive || b.friend) continue;
      const dx = b.x - x;
      const dy = b.y - y;
      if (dx * dx + dy * dy <= r2) b.alive = false;
    }
    this.ringBurst(x, y, rad * 0.6);
    this.scorch(x, y, rad);
    if (sound === "nade" && this.weapons.some((w) => w.id === "well")) {
      const n = 4;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + this.rng();
        const d = rad * (0.25 + this.rng() * 0.45);
        this.dropScorch(x + Math.cos(a) * d, y + Math.sin(a) * d, 14 + this.rng() * 8);
      }
    }
    if (sound === "nade") this.addGlow(x, y, rad * 1.6, 0.7);
    events.push({ type: "sfx", name: sound });
  },


  addGlow(this: Sim, x: number, y: number, r: number, life: number): void {
    const g = this.glows.find((s) => !s.alive);
    if (!g) return;
    g.alive = true;
    g.x = x;
    g.y = y;
    g.r = r;
    g.life = life;
    g.max = life;
  },


  stepGlows(this: Sim, dt: number): void {
    for (const g of this.glows) {
      if (!g.alive) continue;
      g.life -= dt;
      if (g.life <= 0) g.alive = false;
    }
  },
};

export type ProjectilesApi = typeof projectilesMethods;
