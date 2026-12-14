import { LAST_FEW } from "./shared";
import type { Actions } from "../types";
import { PLAYER_R, BUNKER_X, BUNKER_Y, type SimEvent } from "./shared";
import type { Sim } from "./core";

// Главный шаг симуляции, смерть/воскрешение, режим attract
export const loopMethods = {

  step(this: Sim, dt: number, actions: Actions): SimEvent[] {
    if (this.bridgeDown) this.bridgeT += dt;
    // Кино-выезд из города: полосы во время отъезда, затемнение уходит уже в туннеле.
    const leaving = this.ending?.stage === "leave";
    this.cine += ((leaving ? 1 : 0) - this.cine) * Math.min(1, dt * 3);
    if (this.cine < 0.002) this.cine = 0;
    if (!leaving && this.fade > 0) this.fade = Math.max(0, this.fade - dt / 1.1);
    this.plantPonds();
    if (this.passives.back) delete this.passives.back;
    if (this.passives.multi) delete this.passives.multi;
    if (this.passives.regen) delete this.passives.regen;
    const burst = Math.max(0, Math.floor((Math.max(1, this.stageN) - 1) / 2));
    this.player.extra = burst + (this.passives["c-sx"] ?? 0);
    for (const ally of this.allies) {
      if (ally.passives.multi) delete ally.passives.multi;
      ally.extra = burst + (ally.passives["c-sx"] ?? 0);
    }
    const events: SimEvent[] = [];
    if (this.offers.size > 0 && !this.attract) dt *= 0.18;
    if (this.frozen) return events;
    const p = this.player;
    if (!this.coop && p.dying) {
      p.deadT -= dt;
      this.stepParticles(dt);
      this.stepFloaters(dt);
      if (p.deadT <= 0 && p.alive) {
        p.alive = false;
        if (!this.attract) events.push({ type: "gameover", stats: this.stats() });
        else this.reset({ starter: this.weapons[0]?.id ?? "pulse", attract: true, mobile: this.mobile });
      }
      return events;
    }
    if (!this.coop && !p.alive) return events;
    if (this.coop && this.coopOver) return events;
    this.gridReady = false;

    p.time += dt;
    this.wave = this.stageN;
    p.comboT -= dt / (this.mod === "frenzy" ? this.runMul().combo : 1);
    if (p.comboT <= 0) p.combo = 0;
    this.stepStyle(dt);
    p.novaFlash = Math.max(0, p.novaFlash - dt);
    this.gunShowT = Math.max(0, this.gunShowT - dt);
    this.heroActT = Math.max(0, this.heroActT - dt);
    if (p.alive && !p.dying) {
      p.iframes = Math.max(0, p.iframes - dt);
      p.shootT = Math.max(0, p.shootT - dt);
      p.heldT = Math.max(0, p.heldT - dt);
      if (p.heldT <= 0) p.held = "";
      p.hurtT = Math.max(0, p.hurtT - dt);
      p.dodgeT = Math.max(0, p.dodgeT - dt);
      p.dodgeCd = Math.max(0, p.dodgeCd - dt);
    }

    let mx = actions.mx;
    let my = actions.my;
    // Переодевается у ящика или слушает рацию — стоит на месте.
    if (this.intro === 4 || this.intro === 3) {
      mx = 0;
      my = 0;
    }
    if (this.exitWalk > 0 && p.alive && !p.dying && !p.away) {
      this.exitWalk = Math.max(0, this.exitWalk - dt);
      const gx = BUNKER_X - 16;
      const gy = BUNKER_Y + 158;
      const dx = gx - p.x;
      const dy = gy - p.y;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist > 8) {
        const step = Math.min(dist, 150 * dt);
        p.x += (dx / dist) * step;
        p.y += (dy / dist) * step;
        p.vx = (dx / dist) * 150;
        p.vy = (dy / dist) * 150;
        p.animT += dt * 16;
      } else {
        p.vx = 0;
        p.vy = 0;
      }
      p.facing = Math.PI / 2;
      p.moveAng = Math.PI / 2;
    } else if (!this.ending && !this.arrival && !this.heli) {
      if (this.attract) {
        const ai = this.attractMove(dt);
        mx = ai.x;
        my = ai.y;
      }
      if (p.alive && !p.dying && !p.away && this.slot0in && this.steer(p, mx, my, dt, actions.dodge && this.intro !== 3 && this.intro !== 4)) {
        this.shoveDodge(p, events);
        events.push({ type: "sfx", name: "dodge" });
        this.toss(p.x, p.y, 5, 190, 184, 160);
      }
    }
    if (!this.ending && !this.arrival && !this.heli) this.shoveCover(p, PLAYER_R);
    if (this.convoy && !this.arrival) this.shoveFromCar(p, PLAYER_R);
    this.stepRooms(dt, events);
    if (p.alive && !p.dying && !p.away && p.dodgeT <= 0 && actions.mx === 0 && actions.my === 0) this.standingKit(p, dt);
    for (let i = 0; i < 4; i++) {
      this.skillCd[i] = Math.max(0, (this.skillCd[i] ?? 0) - dt);
      this.skillLeft[i] = Math.max(0, (this.skillLeft[i] ?? 0) - dt);
    }
    for (let i = 0; i < 3; i++) this.abilCd[i] = Math.max(0, (this.abilCd[i] ?? 0) - dt);
    // Ульта (2) больше не на кнопке — срабатывает сама, когда героя зажали.
    if ((actions.ability ?? -1) >= 0 && actions.ability !== 2 && !this.heli) this.castAbility(actions.ability!, events);
    this.autoSlam(events);
    this.stepSlam(dt, events);
    this.stepGags(dt, events);
    this.stepFun(dt, events);
    this.stepCrows(dt, events);
    this.stepBattery(dt, events);
    if (this.hurtAnim > 0) this.hurtAnim = Math.max(0, this.hurtAnim - dt);
    if (this.flyers.length && this.player.time - this.flyers[0]!.at > 1) this.flyers = this.flyers.filter((q) => this.player.time - q.at <= 1);
    this.stepSideBoss(dt, events);
    this.stepBlobMoods(dt, events);
    if (this.coop) {
      for (const ally of this.allies) {
        if (!ally.connected || !ally.alive || ally.dying) continue;
        if (ally.away) {
          ally.vx = 0;
          ally.vy = 0;
          ally.cruise = 0;
          continue;
        }
        ally.iframes = Math.max(0, ally.iframes - dt);
        ally.shootT = Math.max(0, ally.shootT - dt);
        ally.heldT = Math.max(0, ally.heldT - dt);
        if (ally.heldT <= 0) ally.held = "";
        ally.hurtT = Math.max(0, ally.hurtT - dt);
        ally.dodgeT = Math.max(0, ally.dodgeT - dt);
        ally.dodgeCd = Math.max(0, ally.dodgeCd - dt);
        ally.popT = Math.max(0, ally.popT - dt);
        const dodge = ally.dodge;
        ally.dodge = false;
        if (this.steer(ally, ally.mx, ally.my, dt, dodge)) {
          this.shoveDodge(ally, events);
          events.push({ type: "sfx", name: "dodge" });
        }
        if (ally.dodgeT <= 0 && ally.mx === 0 && ally.my === 0) this.standingKit(ally, dt);
        if (ally.have) {
          const age = Math.min(1.1, Math.max(0, p.time - ally.rt));
          const tx = ally.rx + ally.rvx * age;
          const ty = ally.ry + ally.rvy * age;
          const dx = tx - ally.x;
          const dy = ty - ally.y;
          const d = Math.hypot(dx, dy);
          if (d > 640) {
            ally.x = tx;
            ally.y = ty;
          } else if (d > 10) {
            const step = Math.min(d, Math.max(160, d * 4) * dt);
            ally.x += (dx / d) * step;
            ally.y += (dy / d) * step;
          }
        }
        this.shoveCover(ally, PLAYER_R);
        if (this.indoors) {
          const c = this.clampBox(ally.x, ally.y, PLAYER_R + 8);
          ally.x = c.x;
          ally.y = c.y;
        } else {
          const lim = this.edgeR(ally.x, ally.y) - PLAYER_R - 4;
          const ad = Math.hypot(ally.x, ally.y);
          if (ad > lim && ad > 0) {
            ally.x *= lim / ad;
            ally.y *= lim / ad;
          }
        }
        if (ally.skill) {
          ally.skill = false;
          this.castSkill(ally.slot, events);
        }
      }
    }

    this.stepDirector(dt, events);
    this.stepGroans(dt, events);
    {
      let n = 0;
      for (const e of this.enemies) if (e.alive && !e.boss && !e.prize && e.kind !== "ape") n++;
      this.lastFew = !this.attract && this.waveSpawned >= this.waveBudget && !(this.bridgePhase > 0) && !this.convoy && n > 0 && n <= LAST_FEW;
    }
    this.stepEnemies(dt, events);
    if (this.dirtSfx) {
      this.dirtSfx = false;
      events.push({ type: "sfx", name: "dirt" });
    }
    if (this.spitCue) {
      this.spitCue = false;
      events.push({ type: "sfx", name: "spit" });
    }
    this.stepRemains(dt, events);
    this.stepCorpses(dt);
    this.rebuildGrid();
    this.stepWeapons(dt, events);
    this.stepRear(dt, events);
    this.stylePop = Math.max(0, this.stylePop - dt);
    this.stepTurrets(dt, events);
    this.stepWells(dt);
    this.stepGlows(dt);
    this.stepBullets(dt, events);
    this.stirScenery(dt, true);
    this.stepGems(dt, events);
    this.stepDrops(events, dt);
    this.stepParticles(dt);
    this.stepFloaters(dt);
    this.stepZone(dt, events);
    this.stepStory(dt, events);
    this.stepPops(dt);
    this.goo = Math.max(0, this.goo - dt);
    this.bannerT = Math.max(0, this.bannerT - dt);
    if (this.bannerT <= 0) this.banner = "";
    this.warnT = Math.max(0, this.warnT - dt);
    this.eclipseT = Math.max(0, this.eclipseT - dt);
    this.light = 0;
    if (this.biome === "night" && this.stageT >= 2.5 && !this.nightLatch) {
      this.nightLatch = true;
      this.advanceGround();
    }
    if (this.biome !== "night") this.nightLatch = false;
    this.groundMix = Math.min(1, this.groundMix + dt * 0.32);
    this.shake = Math.max(0, this.shake - dt * 18);
    this.punch = Math.max(0, this.punch - dt * 1.6);
    this.flash = Math.max(0, this.flash - dt * 1.7);
    for (const m of this.hurtMarks) m.t -= dt;
    if (this.hurtMarks.length && this.hurtMarks[0]!.t <= 0) this.hurtMarks = this.hurtMarks.filter((m) => m.t > 0);
    this.flameT = Math.max(0, this.flameT - dt);
    if (this.flameT > 0) {
      // Струя идёт за героем и поворачивается вместе с ним.
      this.flameX = p.x;
      this.flameY = p.y;
      this.flameAng = p.facing;
    }
    this.stepScorches(dt);
    this.stepSalvo(dt, events);
    this.stepMissiles(dt, events);
    this.rush = Math.max(0, this.rush - dt);
    p.popT = Math.max(0, p.popT - dt);
    this.rumble = 0;

    if (!this.coop) {
      if (p.hp <= 0 && !p.dying && !this.attract && (this.perks.rev ?? 0) > 0 && !this.revUsed) {
        // «Второе дыхание»: раз за уровень герой встаёт и отбрасывает всех вокруг.
        this.revUsed = true;
        p.hp = Math.round(p.maxHp * 0.4);
        p.iframes = 2.5;
        this.banner = "ВТОРОЕ ДЫХАНИЕ";
        this.bannerT = 2.2;
        this.flash = Math.min(0.5, this.flash + 0.4);
        this.punch = 1;
        this.kick(3, 4);
        for (const e of this.enemies) {
          if (!e.alive || e.boss) continue;
          const dx = e.x - p.x;
          const dy = e.y - p.y;
          const d = Math.hypot(dx, dy) || 1;
          if (d > 260) continue;
          const k = 1 - d / 260;
          e.kx += (dx / d) * 760 * k;
          e.ky += (dy / d) * 760 * k;
        }
        this.ringBurst(p.x, p.y, 160);
        this.burst(p.x, p.y, 28, 255, 140, 160, 0.6, 320);
        events.push({ type: "sfx", name: "levelup" });
      }
      if (p.hp <= 0 && !p.dying) {
        p.hp = 0;
        p.dying = true;
        p.deadT = 1.2;
        p.vx = 0;
        p.vy = 0;
        this.burst(p.x, p.y, 24, 238, 238, 245, 0.7, 220);
        if (!this.attract) events.push({ type: "sfx", name: "explode" });
      }
      return events;
    }
    this.tickDown(p, dt, events);
    for (const ally of this.allies) {
      if (!ally.connected) continue;
      this.tickDown(ally, dt, events);
    }
    if (!this.someoneUp() && !this.coopOver) {
      this.coopOver = true;
      events.push({ type: "gameover", stats: this.stats() });
    }
    return events;
  },


  someoneUp(this: Sim): boolean {
    if (this.slot0in && !this.player.away && (this.player.alive || this.player.dying)) return true;
    for (const ally of this.allies) if (ally.connected && !ally.away && (ally.alive || ally.dying)) return true;
    return false;
  },


  tickDown(this: Sim, 
    body: { hp: number; alive: boolean; dying: boolean; deadT: number; vx: number; vy: number; x: number; y: number; away?: boolean },
    dt: number,
    events: SimEvent[],
  ): void {
    if (body.hp <= 0 && body.alive && !body.dying) {
      body.hp = 0;
      body.dying = true;
      body.deadT = 1.05;
      body.vx = 0;
      body.vy = 0;
      this.burst(body.x, body.y, 16, 238, 238, 245, 0.55, 160);
      events.push({ type: "sfx", name: "explode" });
    }
    if (!body.dying) return;
    const slotId = body === (this.player as unknown) ? 0 : (body as { slot?: number }).slot ?? -1;
    if (slotId >= 0 && this.offers.has(slotId)) {
      this.offers.delete(slotId);
      events.push({ type: "offerEnd", slot: slotId });
    }
    body.deadT -= dt;
    if (body.deadT > 0) return;
    body.dying = false;
    body.alive = false;
    body.hp = 0;
    body.away = true;
  },


  tryRevive(this: Sim, body: { x: number; y: number; hp: number; maxHp: number; alive: boolean; dying: boolean; iframes: number; vx: number; vy: number }): void {
    const host = this.slot0in && this.player.alive && body !== this.player ? this.player : this.allies.find((a) => a.connected && a.alive);
    const anchor = body === this.player ? this.allies.find((a) => a.connected && a.alive) : host;
    if (!anchor) return;
    body.x = anchor.x + 28;
    body.y = anchor.y + 12;
    body.hp = Math.max(20, body.maxHp * 0.5);
    body.alive = true;
    body.dying = false;
    body.iframes = 1.5;
    body.vx = 0;
    body.vy = 0;
  },


  attractMove(this: Sim, dt: number): { x: number; y: number; } {
    this.aiT -= dt;
    if (this.aiT <= 0) {
      this.aiT = 1.4 + this.rng() * 1.6;
      const a = this.rng() * Math.PI * 2;
      this.aiTx = Math.cos(a);
      this.aiTy = Math.sin(a);
    }
    const near = this.nearest();
    if (near) {
      const dx = near.x - this.player.x;
      const dy = near.y - this.player.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d < 90) return { x: -dx / d, y: -dy / d };
    }
    return { x: this.aiTx, y: this.aiTy };
  },
};

export type LoopApi = typeof loopMethods;
