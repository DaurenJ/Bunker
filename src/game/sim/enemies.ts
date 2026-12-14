import { BOSS_SWING, SWING_REACH } from "./shared";
import { stageDef } from "../stages";
import { clampDisk, BUNKER_B, BUNKER_X, BUNKER_Y, PLAYER_R, CULL_R, CINEMA_X, CINEMA_Y, SCREEN_HALF, SCREEN_TOP, SCREEN_BOTTOM, type Enemy, type SimEvent, BRIDGE_HW, BRIDGE_X, BRIDGE_Y0 } from "./shared";
import type { Sim } from "./core";

// Поведение и движение врагов (stepEnemies)

export const enemiesMethods = {

  stepEnemies(this: Sim, dt: number, events: SimEvent[]): void {
    this.tele = null;
    for (const e of this.enemies) {
      if (!e.alive) continue;
      e.flash = Math.max(0, e.flash - dt);
      e.poke = Math.max(0, e.poke - dt);
      e.gag = Math.max(0, e.gag - dt);
      e.burn = Math.max(0, e.burn - dt);
      if (e.burn > 0 && e.kind !== "ape") {
        e.hp -= 9 * dt;
        if (e.hp <= 0) this.hurtEnemy(e, 0.01, e.x, e.y, [], false);
      }
      if (!e.boss && e.seq > 0) e.seq = Math.max(0, e.seq - dt);
      e.cd -= dt;
      e.mark = 0;
      if (e.kind !== "ape" && e.gag <= 0) e.phase += dt;
      const hunt = this.coop ? this.nearestBody(e.x, e.y) : this.player.away ? null : this.player;
      const p = hunt ?? this.player;
      let ax = hunt ? hunt.x : 0;
      let ay = hunt ? hunt.y : 0;
      if (hunt && !e.boss && !e.prize && e.kind !== "block") {
        if (this.street) {
          const side = e.gid % 2 === 0 ? -1 : 1;
          ax += side * (this.stillT > 0.85 ? 88 : 34);
        } else if (this.indoors && !this.tunnel && e.y > BUNKER_B - 200) {
          const side = e.gid % 2 === 0 ? -1 : 1;
          ax = side * 170;
          ay = BUNKER_B - 250;
        }
      }
      // Конвой: часть зомби идёт грызть машину. Если герой рядом — переключаются на него.
      const car = this.convoy && e.car ? this.tunnelCar : null;
      const toCar = !!car && !(hunt && Math.abs(hunt.x - e.x) < 70 && Math.abs(hunt.y - e.y) < 70);
      if (car && toCar) {
        ax = car.x + Math.max(-14, Math.min(14, e.x - car.x));
        ay = car.y + Math.max(-34, Math.min(34, e.y - car.y));
      }
      // Экран кинотеатра в поле — длинная стена: если он на пути, идут к ближнему (к цели) краю и огибают.
      if (hunt && !this.indoors && !this.ship && !this.street && e.kind !== "ape" && Math.abs(e.x - CINEMA_X) < SCREEN_HALF + 260 && e.y > CINEMA_Y - SCREEN_TOP - 260 && e.y < CINEMA_Y + 120 && this.cinemaUp()) {
        const l = CINEMA_X - SCREEN_HALF - 22;
        const r = CINEMA_X + SCREEN_HALF + 22;
        const t = CINEMA_Y - SCREEN_TOP - 22;
        const b = CINEMA_Y - SCREEN_BOTTOM + 22;
        let blocked = false;
        for (let k = 1; k <= 8 && !blocked; k++) {
          const sx = e.x + ((ax - e.x) * k) / 8;
          const sy = e.y + ((ay - e.y) * k) / 8;
          if (sx > l && sx < r && sy > t && sy < b) blocked = true;
        }
        if (blocked) {
          // Огибаем с той стороны, где цель (обычно — к бункеру, вправо).
          const side = ax >= CINEMA_X ? 1 : -1;
          const cx = side > 0 ? r + 46 : l - 46;
          const inX = e.x > l - 10 && e.x < r + 10;
          ax = cx;
          ay = inX ? e.y : ay > e.y ? b + 40 : t - 40;
        }
      }
      // Здание бункера в поле — стена: если оно на пути к цели, обходят его сбоку, а не упираются.
      if (hunt && !this.indoors && !this.ship && e.kind !== "ape" && Math.abs(e.x - BUNKER_X) < 220 && Math.abs(e.y - BUNKER_Y) < 220) {
        let blocked = false;
        for (let k = 1; k <= 6 && !blocked; k++) {
          const sx = e.x + ((ax - e.x) * k) / 6 - BUNKER_X;
          const sy = e.y + ((ay - e.y) * k) / 6 - BUNKER_Y;
          if (Math.abs(sx) < 104 && sy > -96 && sy < 46) blocked = true;
        }
        if (blocked) {
          const side = e.x + ax - 2 * BUNKER_X >= 0 ? 1 : -1;
          // Идут к углу здания с той стороны, где цель: вдоль стены, а потом уже к ней.
          // Над или под зданием — сначала вбок, вдоль стены; сбоку — к углу со стороны цели.
          const goS = ay > e.y;
          ax = BUNKER_X + side * 145;
          ay = Math.abs(e.x - BUNKER_X) < 125 ? e.y : BUNKER_Y + (goS ? 80 : -130);
        }
      }
      // Страховка: обычный зомби слишком долго торчит далеко от героя (застрял у края карты или за препятствием) —
      // переносим его за край экрана рядом с героем. Иначе уровень, который ждёт «убей всех», не закончится.
      {
        const pl = this.player;
        // Только когда уровень уже ждёт последних зомби, и не на мосту (там идут издалека нарочно).
        const waiting = this.waveSpawned >= this.waveBudget && !(this.bridgePhase > 0);
        const away = waiting && (Math.abs(e.x - pl.x) > 560 || Math.abs(e.y - pl.y) > 900);
        e.away = away ? (e.away ?? 0) + dt : 0;
        if (e.away > 12 && (!e.boss || e === this.sideBoss) && !e.prize && e.kind !== "ape" && !this.heroHidden) {
          const q = this.offscreenPoint();
          e.x = q.x;
          e.y = q.y;
          e.vx = 0;
          e.vy = 0;
          e.away = 0;
          e.stuckT = 0;
          e.lx = undefined;
          e.ly = undefined;
        }
        // Последние зомби уровня: если за 6 с ни на шаг не приблизились (застряли за чем-то) — переносим
        // за край экрана рядом с героем; искать их по карте не приходится.
        if (this.lastFew && !e.boss && !e.prize && e.kind !== "ape" && !this.heroHidden && !e.bridge) {
          const d = Math.hypot(e.x - pl.x, e.y - pl.y);
          if (e.best === undefined || d < e.best - 30) {
            e.best = d;
            e.idleT = 0;
          } else e.idleT = (e.idleT ?? 0) + dt;
          if ((e.idleT ?? 0) > 6 && d > 160) {
            const q = this.offscreenPoint();
            e.x = q.x;
            e.y = q.y;
            e.vx = 0;
            e.vy = 0;
            e.best = undefined;
            e.idleT = 0;
            e.stuckT = 0;
            e.lx = undefined;
            e.ly = undefined;
          }
        } else {
          e.best = undefined;
          e.idleT = 0;
        }
      }
      let fx = ax - e.x;
      let fy = ay - e.y;
      const dist = Math.hypot(fx, fy) || 1;
      fx /= dist;
      fy /= dist;
      // Упёрся (в здание, ящик, дерево) и за полсекунды почти не сдвинулся — немного идёт боком, чтобы обойти.
      if (!e.boss && hunt && !this.street && Math.hypot(hunt.x - e.x, hunt.y - e.y) > 70 && e.gag <= 0) {
        e.stuckT = (e.stuckT ?? 0) + dt;
        if (e.lx === undefined || e.ly === undefined) {
          e.lx = e.x;
          e.ly = e.y;
        } else if (e.stuckT >= 0.5) {
          if (Math.hypot(e.x - e.lx, e.y - e.ly) < e.speed * 0.5 * 0.3 && !(e.slip && e.slip > 0)) e.slip = 0.9;
          e.stuckT = 0;
          e.lx = e.x;
          e.ly = e.y;
        }
      }
      if (e.slip && e.slip > 0) {
        e.slip -= dt;
        const s = e.gid % 2 === 0 ? 1 : -1;
        const nx = fx * 0.35 - fy * s;
        const ny = fy * 0.35 + fx * s;
        const nl = Math.hypot(nx, ny) || 1;
        fx = nx / nl;
        fy = ny / nl;
      }

      let tx = fx * e.speed;
      let ty = fy * e.speed;
      if (e.prize) {
        tx = -fx * e.speed;
        ty = -fy * e.speed;
        if (this.rng() < dt * 10) this.burst(e.x, e.y, 1, 255, 210, 70, 0.25, 24);
        if (dist > 980) {
          e.alive = false;
          continue;
        }
      } else if (e.kind === "titan" && e.boss) {
        const period = 2.15;
        const wind = Math.floor(e.phase / period);
        const prev = Math.floor((e.phase - dt) / period);
        const slam = wind % 2 === 1;
        const left = period - (e.phase % period);
        if (!slam && left < 0.8) {
          tx = fx * e.speed * 0.08;
          ty = fy * e.speed * 0.08;
          this.arm(e, left, 0.8);
          this.tele = { k: 1, x: e.x, y: e.y, r: 190, a: 0, t: left, max: 0.8 };
        } else {
          tx = fx * e.speed * (slam ? 0.16 : 0.9);
          ty = fy * e.speed * (slam ? 0.16 : 0.9);
          if (!slam) this.tele = null;
        }
        if (wind !== prev && slam) {
          this.hitCircle(e.x, e.y, 190, e.dmg * 1.4, events, 220);
          this.ringBurst(e.x, e.y, 180);
          this.fan(e, fx, fy, 8, 1.7, 210);
          this.tele = null;
          events.push({ type: "sfx", name: "explode" });
        }
      } else if (e.kind === "hydra" && e.boss) {
        [tx, ty] = this.stepRush(e, fx, fy, dist, dt, events);
      } else if (e.kind === "core" && e.boss) {
        if (e.cd <= 0) {
          e.cd = 2.4;
          for (let i = 0; i < 5; i++) this.spawnEnemy("swarm", false, { x: e.x, y: e.y }, true);
          this.spray(e, 10, 170, e.phase);
          this.hitCircle(e.x, e.y, 120, e.dmg, events, 80);
          this.ringBurst(e.x, e.y, 110);
          this.tele = null;
        } else if (e.cd < 0.85) {
          tx *= 0.08;
          ty *= 0.08;
          this.arm(e, e.cd, 0.85);
          this.tele = { k: 1, x: e.x, y: e.y, r: 120, a: 0, t: e.cd, max: 0.85 };
        }
      } else if (e.kind === "blob" && e.boss) {
        // Сгусток: медленно ползёт, по очереди плюётся ошмётками, рожает мелких и давит собой.
        // Пока босс «встаёт» из останков, он неуязвим (hide = 2). Удар во время замаха сбивает атаку.
        const rising = e.phase < 1.7;
        e.hide = rising ? 2 : 0;
        const rage = e.hp < e.maxHp * 0.35;
        const pace = e.speed * (rage ? 1.6 : 1);
        if (rising) {
          tx = 0;
          ty = 0;
          this.tele = null;
        } else if (e.atk === 0) {
          tx = fx * pace;
          ty = fy * pace;
          this.tele = null;
          if (e.cd <= 0) {
            const pick = e.seq % 3;
            e.seq += 1;
            e.atk = 11 + pick;
            e.atkT = pick === 0 ? 0.95 : pick === 1 ? 0.8 : 1.05;
          }
        } else if (e.gag > 0) {
          // сбит ударом: замах сорван
          e.atk = 0;
          e.cd = Math.max(e.cd, 1.4);
          tx = 0;
          ty = 0;
          this.tele = null;
        } else {
          const wind = e.atk === 11 ? 0.95 : e.atk === 12 ? 0.8 : 1.05;
          e.atkT -= dt;
          tx = fx * pace * 0.05;
          ty = fy * pace * 0.05;
          this.arm(e, e.atkT, wind);
          const left = Math.max(0, e.atkT);
          if (e.atk === 11) this.tele = { k: 2, x: e.x, y: e.y, r: 460, a: Math.atan2(fy, fx), t: left, max: wind };
          else if (e.atk === 12) this.tele = { k: 1, x: e.x, y: e.y, r: 120, a: 0, t: left, max: wind };
          else this.tele = { k: 1, x: e.x, y: e.y, r: e.r * 1.9, a: 0, t: left, max: wind };
          if (e.atkT <= 0) {
            if (e.atk === 11) {
              this.fan(e, fx, fy, rage ? 13 : 9, 1.6, 190);
              this.burst(e.x + fx * e.r, e.y + fy * e.r, 10, 170, 40, 54, 0.5, 120);
            } else if (e.atk === 12) {
              const kids = rage ? 6 : 4;
              for (let i = 0; i < kids; i++) {
                const a = (i / kids) * Math.PI * 2 + e.phase;
                const kid = this.spawnEnemy("swarm", false, {
                  x: e.x + Math.cos(a) * e.r * 0.72,
                  y: e.y + Math.sin(a) * e.r * 0.72,
                }, true);
                if (!kid) continue;
                kid.heading = a;
                kid.kx = Math.cos(a) * 340;
                kid.ky = Math.sin(a) * 340;
                kid.cruise = 220;
              }
              this.burst(e.x, e.y, 16, 160, 36, 48, 0.55, 140);
              this.ringBurst(e.x, e.y, 90);
            } else {
              this.hitCircle(e.x, e.y, e.r * 1.9, e.dmg * 1.5, events, 210);
              this.ringBurst(e.x, e.y, e.r * 1.7);
              this.spray(e, rage ? 14 : 10, 165, e.phase);
              events.push({ type: "sfx", name: "explode" });
            }
            e.atk = 0;
            e.cd = rage ? 1.0 : 1.5;
            this.tele = null;
          }
        }
      } else if (e.kind === "howler" && e.boss && e !== this.sideBoss) {
        const cycle = e.phase % 7;
        // Невидимым не кусает (enemies: canScratch); вблизи героя проявляется — удар должен быть виден.
        const cloaked = cycle > 4.6 && dist > e.r + PLAYER_R + 60;
        e.hide = cloaked ? 1 : 0;
        if (cloaked) {
          tx = fx * e.speed * 2.1;
          ty = fy * e.speed * 2.1;
          this.tele = null;
        } else {
          const period = 1.15;
          const now = Math.floor(e.phase / period);
          const prev = Math.floor((e.phase - dt) / period);
          const air = now % 2 === 1;
          tx = fx * e.speed * (air ? 2.8 : 0.32);
          ty = fy * e.speed * (air ? 2.8 : 0.32);
          if (prev !== now && !air) {
            this.hitCircle(e.x, e.y, 175, e.dmg * 1.25, events, 200);
            this.ringBurst(e.x, e.y, 165);
            this.fan(e, fx, fy, 8, 2.2, 240);
            this.tele = null;
            events.push({ type: "sfx", name: "explode" });
          }
          if (air) {
            const left = period - (e.phase % period);
            if (left < 0.7) {
              tx = fx * e.speed * 0.2;
              ty = fy * e.speed * 0.2;
            }
            this.arm(e, left, 0.7);
            this.tele = { k: 1, x: e.x + fx * 36, y: e.y + fy * 36, r: 175, a: 0, t: Math.max(0, left), max: 0.7 };
          }
        }
      } else if (e.kind === "elite" && e.boss && e !== this.sideBoss) {
        // Городской Вожак (sideBoss) без этого набора: только бросает зомби и бьёт вплотную с замахом.
        const rage = e.hp / e.maxHp < 0.34 ? 2 : e.hp / e.maxHp < 0.66 ? 1 : 0;
        const variant = e.skin >= 9 ? 2 : e.skin >= 6 ? 1 : 0;
        {
          const tgt = hunt ?? this.player;
          const rest = (rage === 2 ? 1.1 : rage === 1 ? 1.6 : 2.2) * (variant === 0 ? 1.3 : 1);
          if (e.atk === 0) {
            tx = fx * e.speed * (0.9 + rage * 0.25);
            ty = fy * e.speed * (0.9 + rage * 0.25);
            e.atkT -= dt;
            if (e.atkT <= 0) {
              const order = variant === 0 ? [1, 2, 1, 2] : variant === 1 ? [3, 2, 3, 1] : [1, 2, 3, 2, 1, 3];
              e.atk = order[e.seq % order.length]!;
              if (variant === 2 && rage === 2 && e.seq % 3 === 2) e.atk = 5;
              e.seq += 1;
              e.ax = tgt.x;
              e.ay = tgt.y;
              e.atkT = e.atk === 1 ? 1.2 : e.atk === 2 ? 0.9 : e.atk === 5 ? 1.1 : 1.05;
            }
          } else if (e.atk <= 3 || e.atk === 5) {
            tx = 0;
            ty = 0;
            const wind = e.atk === 1 ? 1.2 : e.atk === 2 ? 0.9 : e.atk === 5 ? 1.1 : 1.05;
            e.atkT -= dt;
            this.arm(e, e.atkT, wind);
            const slamR = 135 + rage * 15;
            if (e.atk === 1) this.tele = { k: 1, x: e.ax, y: e.ay, r: slamR, a: 0, t: Math.max(0, e.atkT), max: wind };
            else if (e.atk === 5) this.tele = { k: 1, x: e.x, y: e.y, r: 210, a: 0, t: Math.max(0, e.atkT), max: wind };
            else if (e.atk === 2) {
              if (e.atkT > 0.25) {
                e.ax = tgt.x;
                e.ay = tgt.y;
              }
              this.tele = { k: 2, x: e.x, y: e.y, r: 480, a: Math.atan2(e.ay - e.y, e.ax - e.x), t: Math.max(0, e.atkT), max: wind };
            } else {
              if (e.atkT > 0.3) {
                e.ax = tgt.x;
                e.ay = tgt.y;
              }
              this.tele = { k: 3, x: e.x, y: e.y, r: e.r, a: Math.atan2(e.ay - e.y, e.ax - e.x), t: Math.max(0, e.atkT), max: wind };
            }
            if (e.atkT <= 0) {
              if (e.atk === 1) {
                this.hurtBodiesIn(e.ax, e.ay, slamR, e.dmg * 1.3, events);
                this.ringBurst(e.ax, e.ay, slamR);
                this.addGlow(e.ax, e.ay, slamR * 1.3, 0.5);
                this.kick(3, 4);
                events.push({ type: "sfx", name: "explode" });
                if (rage >= 1) {
                  const ang0 = e.phase;
                  for (let i = 0; i < 8 + rage * 4; i++) {
                    const a = ang0 + (i / (8 + rage * 4)) * Math.PI * 2;
                    this.shootEnemy({ ...e, x: e.ax, y: e.ay, r: 0 } as Enemy, Math.cos(a), Math.sin(a), 200);
                  }
                }
                e.atk = 0;
                e.atkT = rest;
                this.tele = null;
              } else if (e.atk === 5) {
                this.hurtBodiesIn(e.x, e.y, 210, e.dmg * 1.2, events);
                this.ringBurst(e.x, e.y, 210);
                this.addGlow(e.x, e.y, 260, 0.5);
                this.kick(3, 4);
                for (let ring = 0; ring < 2; ring++) {
                  for (let i = 0; i < 14; i++) {
                    const a = (i / 14) * Math.PI * 2 + ring * 0.22;
                    this.shootEnemy(e, Math.cos(a), Math.sin(a), 170 + ring * 60);
                  }
                }
                events.push({ type: "sfx", name: "explode" });
                e.atk = 0;
                e.atkT = rest;
                this.tele = null;
              } else if (e.atk === 2) {
                const base = Math.atan2(e.ay - e.y, e.ax - e.x);
                const n = (variant === 0 ? 5 : 7) + rage * 2;
                for (let i = 0; i < n; i++) {
                  const a = base - 0.55 + (1.1 * i) / (n - 1);
                  this.shootEnemy(e, Math.cos(a), Math.sin(a), 230);
                }
                events.push({ type: "sfx", name: "rocket" });
                e.atk = 0;
                e.atkT = rest;
                this.tele = null;
              } else {
                e.ax = Math.atan2(e.ay - e.y, e.ax - e.x);
                e.atk = 4;
                e.atkT = 0.7;
                e.heading = e.ax;
                e.cruise = 520;
                this.tele = null;
              }
            }
          } else {
            e.atkT -= dt;
            e.heading = e.ax;
            tx = Math.cos(e.ax) * 520;
            ty = Math.sin(e.ax) * 520;
            if (e.atkT <= 0) {
              e.atk = 0;
              e.atkT = rest;
              e.cruise = e.speed;
              this.ringBurst(e.x, e.y, 60);
            }
          }
          if (variant >= 1 && rage >= 1 && e.atk === 0) {
            const call = Math.floor(e.phase / 6.5);
            if (call !== Math.floor((e.phase - dt) / 6.5)) {
              let minions = 0;
              for (const o of this.enemies) if (o.alive && !o.boss) minions++;
              if (minions < 12 && this.aliveEnemies() < this.enemyCap - 4) {
                for (let i = 0; i < 2 + rage; i++) this.spawnEnemy(rage === 2 ? "dart" : "wisp", false, { x: e.x, y: e.y });
              }
            }
          }
        }
      } else if (e.atk === 6) {
        e.atkT -= dt;
        const lx = e.ax - e.x;
        const ly = e.ay - e.y;
        const ld = Math.hypot(lx, ly) || 1;
        tx = (lx / ld) * 460;
        ty = (ly / ld) * 460;
        if (e.atkT <= 0 || ld < 18) {
          e.atk = 0;
          e.seq = 1.35;
        }
      } else if (e.kind === "spitter") {
        const outside = e.bits === 1;
        const reach = outside ? 760 : 320;
        const back = dist < 150 ? -0.55 : dist > (outside ? 520 : 260) ? 1 : 0.2;
        tx = fx * e.speed * (outside ? 0.35 : back);
        ty = fy * e.speed * (outside ? 0.35 : back);
        if (outside) {
          tx += -fy * e.speed * 0.85;
          ty += fx * e.speed * 0.85;
        }
        // Плюётся только целиком в кадре: удар из-за края экрана раздражает и непонятен.
        const v = this.view;
        const inView = !v || (Math.abs(e.x - v.x) < v.hw - e.r - 16 && Math.abs(e.y - v.y) < v.hh - e.r - 40);
        if (e.cd <= 0 && dist < reach && inView) {
          e.cd = outside ? 1.15 : 1.45;
          this.shootEnemy(e, fx, fy, outside ? 210 : 188);
        }
        if (dist < reach && e.cd < 0.55) {
          tx *= 0.12;
          ty *= 0.12;
        }
        if (dist < reach) this.arm(e, e.cd, 0.55);
      } else if (e.kind === "bomber") {
        const near = dist < e.r + 34;
        tx = fx * e.speed * (near ? 1.65 : 1.28);
        ty = fy * e.speed * (near ? 1.65 : 1.28);
        if (near && e.cd > 0.38) e.cd = 0.38;
        if (!near && e.cd < 0.9) e.cd = 1.1;
        if (near && e.cd <= 0) {
          e.cd = 99;
          this.detonate(e.x, e.y, 74, 18, events);
          this.hurtEnemy(e, e.hp + 1, e.x, e.y, events, true);
          continue;
        }
        if (near) this.arm(e, e.cd, 0.38);
      } else if (e.kind === "ape") {
        const flee = e.phase >= 1;
        // Бежит к герою заметно медленнее, чем раньше (460), чтобы успеть среагировать; удирает быстро.
        const spd = flee ? 480 : 290;
        // Приближается — своё уханье, заранее: слышно, что обезьяна идёт.
        if (!flee && !e.warned && dist < 620) {
          e.warned = true;
          events.push({ type: "sfx", name: "apeComing" });
        }
        tx = (flee ? -fx : fx) * spd;
        ty = (flee ? -fy : fy) * spd;
        if (flee && (dist > 980 || e.cd <= 0)) e.alive = false;
      } else if (e.bits === 4 || e.bits === 5) {
        const pull = this.purplePull(e, fx, fy, dist);
        if (!e.alive) continue;
        tx = pull.tx;
        ty = pull.ty;
      } else if (stageDef(this.stageN).rule === "hop" && !e.boss && !e.prize && dist > 230 && e.cd <= 0 && e.r >= 12) {
        if (this.splitPurple(e)) continue;
        const aim = this.crowdAim(e, fx, fy, dist);
        const gait = this.chaseGait(e, aim.fx, aim.fy);
        tx = gait.tx;
        ty = gait.ty;
      } else {
        const aim = this.crowdAim(e, fx, fy, dist);
        const trick = this.trickMove(e, aim.fx, aim.fy, dist, dt);
        if (trick) {
          tx = trick.tx;
          ty = trick.ty;
        } else {
          const gait = this.chaseGait(e, aim.fx, aim.fy);
          tx = gait.tx;
          ty = gait.ty;
        }
      }
      if (
        e.alive &&
        !e.boss &&
        !e.prize &&
        e.kind !== "ape" &&
        e.bits !== 1 &&
        e.bits < 4 &&
        this.orbit.count > 0 &&
        e.atk !== 6 &&
        e.seq <= 0 &&
        dist < 118
      ) {
        const body = hunt ?? this.player;
        const rear = body.facing + Math.PI + (this.rng() - 0.5) * 0.7;
        e.atk = 6;
        e.atkT = 0.42;
        e.ax = body.x + Math.cos(rear) * (PLAYER_R + 8);
        e.ay = body.y + Math.sin(rear) * (PLAYER_R + 8);
        const lx = e.ax - e.x;
        const ly = e.ay - e.y;
        const ld = Math.hypot(lx, ly) || 1;
        tx = (lx / ld) * 460;
        ty = (ly / ld) * 460;
      }
      if (this.stageN > 6 && !e.boss && !e.prize && e.kind !== "ape" && e.kind !== "bomber" && e.kind !== "block" && (e.kind === "dart" || e.gid % 4 === 0)) {
        const side = e.poke <= 0 ? this.dodgeShot(e) : null;
        if (side) {
          tx = side.x * e.speed * 1.85;
          ty = side.y * e.speed * 1.85;
          e.kx += side.x * 240;
          e.ky += side.y * 240;
          e.poke = 0.42;
        } else if (e.poke > 0.16) {
          tx *= 0.28;
          ty *= 0.28;
        }
      }
      if (e.swing && e.swing > 0) {
        tx *= 0.15;
        ty *= 0.15;
      }
      if (e.weak && e.weak > 0) e.weak = Math.max(0, e.weak - dt);
      // Вылезает из земли: стоит на месте и не кусает.
      if (e.rise && e.rise > 0) {
        e.rise = Math.max(0, e.rise - dt);
        tx = 0;
        ty = 0;
        e.cruise = 0;
        e.bite = Math.max(e.bite, 0.2);
      }
      // Босс готовит приём (прыжок, выпад) — стоит на месте.
      if (e.freeze && e.freeze > 0) {
        e.freeze = Math.max(0, e.freeze - dt);
        tx = 0;
        ty = 0;
        e.cruise = 0;
      }
      // Вожак поднял стаю — бегут злее.
      if (e.rally && e.rally > 0) {
        e.rally = Math.max(0, e.rally - dt);
        tx *= 1.55;
        ty *= 1.55;
      }
      if (e.bite > 0.12 && !e.boss && e.kind !== "bomber") {
        tx *= 0.4;
        ty *= 0.4;
      }
      if (e.gag > 0) {
        tx *= 0.22;
        ty *= 0.22;
      } else if (this.street && !e.boss && !e.prize && e.kind !== "block" && e.kind !== "ape") {
        if (Math.hypot(e.x, e.y) > Math.hypot(this.player.x, this.player.y) + 50) {
          tx *= 0.7;
          ty *= 0.7;
        }
        if (this.stillT > 0.85) {
          tx *= 1.34;
          ty *= 1.34;
        }
      }
      if (e.boss && e.mark > 0.16) {
        if (e.told === 0) {
          e.told = 1;
          events.push({ type: "sfx", name: "wind" });
        }
      } else e.told = 0;
      [tx, ty] = this.gagSteer(e, tx, ty, dt, events);
      if (this.street || this.tunnel) {
        const turned = this.steerAround(e, tx, ty);
        tx = turned[0];
        ty = turned[1];
      }
      if (e.kind === "ape") {
        e.heading = Math.atan2(ty, tx);
        e.cruise = Math.hypot(tx, ty);
      } else {
        const wantSpd = Math.hypot(tx, ty);
        if (wantSpd > 4) {
          const wantAng = Math.atan2(ty, tx);
          const diff = Math.atan2(Math.sin(wantAng - e.heading), Math.cos(wantAng - e.heading));
          const rate = (e.kind === "block" ? 2.3 : wantSpd > e.speed * 1.7 ? 8 : 3.1) * dt;
          e.heading += Math.abs(diff) <= rate ? diff : Math.sign(diff) * rate;
        }
        const snap = wantSpd > e.speed * 1.7 || wantSpd < e.cruise * 0.35 ? 12 : 3.4;
        const ease = 1 - Math.exp(-snap * dt);
        e.cruise += (wantSpd - e.cruise) * ease;
      }
      e.vx = Math.cos(e.heading) * e.cruise + e.kx;
      e.vy = Math.sin(e.heading) * e.cruise + e.ky;
      e.kx *= Math.max(0, 1 - 8 * dt);
      e.ky *= Math.max(0, 1 - 8 * dt);
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      this.shoveCover(e, e.r);
      if (this.indoors) {
        const c = this.clampBox(e.x, e.y, e.r + 6, true);
        e.x = c.x;
        e.y = c.y;
      } else if (e.bridge && !this.bridgeDown) {
        // На мосту: держится настила, к острову идёт вдоль моста.
        e.x = Math.max(BRIDGE_X - BRIDGE_HW + e.r, Math.min(BRIDGE_X + BRIDGE_HW - e.r, e.x));
        if (e.y < BRIDGE_Y0 - 30) e.bridge = false;
      } else if (e.bits === 1 && this.zoneR > 0.92) {
        const ed = Math.hypot(e.x, e.y) || 1;
        const minR = this.edgeR(e.x, e.y) + 22;
        const maxR = this.edgeR(e.x, e.y) + 96;
        const want = Math.min(maxR, Math.max(minR, ed));
        e.x = (e.x / ed) * want;
        e.y = (e.y / ed) * want;
      } else {
        const lim = this.edgeR(e.x, e.y) - e.r - 2;
        const ed = Math.hypot(e.x, e.y);
        if (ed > lim && ed > 0) {
          const k = lim / ed;
          e.x *= k;
          e.y *= k;
          const nx = e.x / lim;
          const ny = e.y / lim;
          const vn = e.vx * nx + e.vy * ny;
          if (vn > 0) {
            e.vx -= vn * nx;
            e.vy -= vn * ny;
          }
        }
      }
      this.loose(e, p, dt);
      // Туннель тянется вниз далеко за экран. Зомби, ушедший глубоко вниз (отбросило, убегал),
      // возвращается к нижнему краю экрана и снова идёт к герою — иначе волна не кончится.
      if (this.tunnel && !e.boss && this.viewBottom > 0 && e.y > Math.max(this.viewBottom, p.y + 300) + 420) {
        const at = this.tunnelSpot();
        e.x = at.x;
        e.y = at.y;
        e.prevX = e.x;
        e.prevY = e.y;
        e.kx = 0;
        e.ky = 0;
      }

      if (Math.hypot(e.x - p.x, e.y - p.y) > CULL_R) {
        e.alive = false;
        if (e.boss) this.bossAlive = false;
        continue;
      }

      if (e.bite > 0) e.bite = Math.max(0, e.bite - dt);
      if (e.swing && e.swing > 0) {
        e.swing -= dt;
        if (e.swing <= 0 || !e.alive) {
          e.swing = 0;
          e.bite = 1.3;
          const tgt = hunt && !toCar ? hunt : p;
          const gx = tgt.x - e.x;
          const gy = tgt.y - e.y;
          const gd = Math.hypot(gx, gy) || 1;
          this.burst(e.x + (gx / gd) * e.r, e.y + (gy / gd) * e.r, 12, 170, 150, 120, 0.5, 150);
          this.kick(2.2, 3);
          events.push({ type: "sfx", name: "slam" });
          if (gd < e.r + PLAYER_R + SWING_REACH && tgt.alive && tgt.iframes <= 0) {
            // Попал: сильно отбрасывает — второй удар подряд не прилетит.
            tgt.vx += (gx / gd) * 620;
            tgt.vy += (gy / gd) * 620;
            tgt.hurtT = Math.max(tgt.hurtT, 0.3);
            this.hurtBody(tgt, e.dmg, events, e.x, e.y);
          } else if (tgt === p) {
            this.pop(e.x, e.y - e.r * 2.5, ["МИМО!", "УВЕРНУЛСЯ!"], ["MISSED!", "DODGED!"]);
          }
        }
      }
      const touching = dist < e.r + PLAYER_R + (e.atk === 6 ? 10 : 2);
      const canScratch = touching && !e.prize && e.hide < 1 && e.bite <= 0 && !(e.lift && e.lift > 0) && !(e.fall && e.fall > 0) && !e.thrown && !(e.held && e.held > 0) && !(e.kind === "ape" && e.phase >= 1);
      // Тень в туннеле толкает героя от задания вместо укуса.
      if (canScratch && hunt && !toCar && hunt === this.player && this.shadeShove(e, fx, fy, events)) {
        // толчок уже сделан
      } else if (canScratch && hunt && !toCar && e.boss) {
        // Босс не кусает мгновенно: замах с кольцом на земле — успел отбежать, значит мимо.
        e.swing = BOSS_SWING;
        e.bite = 9;
        this.pop(e.x, e.y - e.r * 2.5, ["ЗАМАХ!", "А НУ!", "ЩАС!"], ["WINDUP!", "HERE IT COMES!", "BRACE!"]);
        events.push({ type: "sfx", name: "whoosh" });
      } else if (canScratch && hunt && !toCar) {
        e.bite = e.boss ? 0.62 : 0.46;
        hunt.vx += fx * (e.boss ? 40 : 86);
        hunt.vy += fy * (e.boss ? 40 : 86);
        hunt.hurtT = Math.max(hunt.hurtT, 0.2);
        const nick = e.x + fx * (dist - e.r);
        const niky = e.y + fy * (dist - e.r);
        this.burst(nick, niky, 4, 168, 42, 48, 0.35, 70);
        if (!e.boss) this.zsfx("zbite", e, events);
        if (e.atk !== 6) {
          e.kx -= fx * 160;
          e.ky -= fy * 160;
        }
        if (hunt.iframes <= 0) {
          // Неуязвимость после удара не урезаем: герой мигает ~2 с и за это время не получает новый урон.
          this.hurtBody(hunt, e.dmg * (e.boss ? 1 : 0.7), events, e.x, e.y);
        }
      }
      if (e.kind === "ape" && e.phase < 1 && touching && !this.bladeTouches(e)) {
        e.phase = 1;
        e.cd = 2.4;
        events.push({ type: "sfx", name: "ape" });
      }
      this.biteTurret(e);
    }

    const near = this.sepBuf;
    near.length = 0;
    const anchor = (this.coop ? this.nearestBody(this.player.x, this.player.y) : this.player) ?? this.player;
    for (const e of this.enemies) {
      if (e.alive && Math.abs(e.x - anchor.x) < 420 && Math.abs(e.y - anchor.y) < 420) near.push(e);
    }
    // Расталкиваем окно из 28 зомби, окно сдвигается каждый тик, а соседей ищем среди всех:
    // раньше дальше 28-го зомби в толпе слипались в один комок.
    const n = near.length;
    const lim = Math.min(n, 28);
    const off = n > lim ? (this.sepOff = (this.sepOff + lim) % n) : 0;
    const gain = n > lim ? 0.36 : 0.3;
    for (let k = 0; k < lim; k++) {
      const a = near[(off + k) % n]!;
      for (let j = 0; j < n; j++) {
        const b = near[j]!;
        if (b === a) continue;
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const min = (a.r + b.r) * 0.65;
        const d2 = dx * dx + dy * dy;
        if (d2 > 0 && d2 < min * min) {
          const d = Math.sqrt(d2) || 1;
          const push = ((min - d) / d) * gain;
          a.x += dx * push;
          a.y += dy * push;
        }
      }
    }
    for (const e of near) {
      if (e.bits === 1 || e.atk === 6) continue;
      // Идёт по мосту: держится настила, на берегу — дальше как все.
      if (e.bridge) {
        if (e.y < BRIDGE_Y0 - 30 || this.bridgeDown) e.bridge = false;
        else {
          e.x = Math.max(BRIDGE_X - BRIDGE_HW + e.r, Math.min(BRIDGE_X + BRIDGE_HW - e.r, e.x));
          continue;
        }
      }
      const held = clampDisk(e.x, e.y, e.r + 2, this.arenaR());
      e.x = held.x;
      e.y = held.y;
    }
  },
};

export type EnemiesApi = typeof enemiesMethods;
