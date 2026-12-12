import { HERO, SKILL_CD } from "../upgrades";
import { perkMul } from "../perks";
import { modDef, threatDef } from "../runmods";
import { BUNKER_X, BUNKER_Y, inCinemaZone, ABILITY_CD, SLAM_AIR, SALVO_TIME, SALVO_N, SALVO_GAP, SALVO_R, RMARK_MAX, RMARK_TIME, type SimEvent } from "./shared";
import type { Sim } from "./core";

// Герой: настройка, прокачка, навыки
export const heroMethods = {

  livingCount(this: Sim): number {
    let n = 0;
    if (this.slot0in && this.player.alive && !this.player.away && !this.player.dying) n += 1;
    for (const ally of this.allies) if (ally.connected && ally.alive && !ally.away && !ally.dying) n += 1;
    return n;
  },


  offerPicks(this: Sim, events: SimEvent[]): void {
    const slots: number[] = [];
    if (this.slot0in && this.player.alive && !this.player.away && !this.player.dying) slots.push(0);
    for (const a of this.allies) if (a.connected && a.alive && !a.away && !a.dying) slots.push(a.slot);
    for (const slot of slots) this.openSlotOffer(slot, events);
  },


  placeCovers(this: Sim): void {
    this.covers = [];
    const rings = [210, 340];
    for (const ring of rings) {
      const n = ring < 250 ? 4 : 5;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + ring * 0.002;
        this.covers.push({
          alive: true,
          x: Math.cos(a) * ring,
          y: Math.sin(a) * ring,
          r: 22,
          hp: 46,
          max: 46,
          hit: 0,
          burn: 0,
          tree: false,
        });
      }
    }
    // Здание бункера — сплошное: обойти можно, пройти и простреливать насквозь — нет, за ним можно спрятаться.
    // Невидимые круги по основанию нарисованного здания (≈ 190×120 на земле).
    // Дверь (слева, x ≈ −48) — тоже стена, пока закрыта: открывается только когда герой заходит внутрь
    // (locations.ts, ride «door» убирает её круги, prop −21).
    const wallAt = (x: number, y: number, prop = -20) =>
      this.covers.push({ alive: true, x: BUNKER_X + x, y: BUNKER_Y + y, r: 26, hp: 9999, max: 9999, hit: 0, burn: 0, tree: false, wall: true, solid: true, prop });
    for (const y of [-54, -20]) for (const x of [-66, -33, 0, 33, 66]) wallAt(x, y);
    for (const x of [12, 44, 72]) wallAt(x, 12);
    for (const x of [-72, -44, -18]) wallAt(x, 12, -21);
    // Укрытия кольцом не должны торчать из здания.
    for (const c of this.covers) if (!c.wall && Math.abs(c.x - BUNKER_X) < 110 && c.y > BUNKER_Y - 90 && c.y < BUNKER_Y + 60) c.alive = false;
    this.placeTrees();
    this.clearPondShore();
  },


  placeTrees(this: Sim): void {
    const rnd = (i: number) => {
      const n = Math.sin(i * 19.19 + 4.17) * 43758.5453;
      return n - Math.floor(n);
    };
    let placed = 0;
    for (let i = 0; placed < 14 && i < 48; i++) {
      const a = rnd(i) * Math.PI * 2;
      const rad = 280 + rnd(i + 30) * 980;
      const x = Math.cos(a) * rad;
      const y = Math.sin(a) * rad * 0.9;
      if (inCinemaZone(x, y, 50)) continue;
      let ok = true;
      for (const c of this.covers) {
        if (Math.hypot(c.x - x, c.y - y) < 120) {
          ok = false;
          break;
        }
      }
      if (!ok) continue;
      const r = 24 + rnd(i + 9) * 10;
      this.covers.push({ alive: true, x, y, r, hp: 84, max: 84, hit: 0, burn: 0, tree: true });
      placed++;
    }
  },


  setupHero(this: Sim, slot: number): void {
    const arm = () => {
      const body = this.player;
      const pm = perkMul(this.perks);
      body.maxHp = Math.round(HERO.hp * pm.hp);
      body.hp = body.maxHp;
      body.speedMul = HERO.speed * pm.speed;
      body.damageMul = pm.dmg;
      body.cooldownMul = HERO.cd * pm.cd;
      body.regen = 0;
      body.extra = 0;
      body.thorns = 0;
      this.passives = {};
      this.weapons = [{ id: "pulse", level: 1, cd: 0.2, ammo: -1, mag: -1 }];
      this.orbit.count = 0;
      this.orbit.dmg = 0;
    };
    this.skillCd[slot] = 0;
    this.skillLeft[slot] = 0;
    if (slot <= 0) {
      arm();
      if (this.kit && this.kit !== "orbit" && !this.attract) this.addWeapon(this.kit);
      return;
    }
    this.ensureAlly(slot);
    const ally = this.allies.find((a) => a.slot === slot);
    if (ally) this.withAlly(ally, arm);
  },


  bumpUpgrade(this: Sim, id: string): void {
    this.passives[id] = (this.passives[id] ?? 0) + 1;
    const p = this.player;
    if (id === "c-sd") p.damageMul *= 1.12;
    if (id === "c-sr") p.cooldownMul *= 0.88;
    if (id === "c-sx") p.extra += 1;
    if (id === "c-sw") p.speedMul *= 1.08;
    if (id === "c-hp") {
      const add = Math.round(p.maxHp * 0.15);
      p.maxHp += add;
      p.hp = Math.min(p.maxHp, p.hp + add + 10);
    }
  },


  /** Общие множители забега: уровень угрозы × событие уровня. */
  runMul(this: Sim): { hp: number; dmg: number; speed: number; budget: number; xp: number; skill: number; prize: number; heart: number; tokens: number; score: number; combo: number } {
    const t = threatDef(this.attract ? 0 : this.threat);
    const m = this.attract ? null : modDef(this.mod);
    return {
      hp: t.hp * (m?.hp ?? 1),
      dmg: t.dmg * (m?.dmg ?? 1),
      speed: t.speed * (m?.speed ?? 1),
      budget: t.budget * (m?.budget ?? 1),
      xp: m?.xp ?? 1,
      skill: m?.skill ?? 1,
      prize: m?.prize ?? 1,
      heart: m?.heart ?? 1,
      tokens: t.tokens * (m?.tokens ?? 1),
      score: t.score * (m?.score ?? 1),
      combo: m?.combo ?? 1,
    };
  },


  skillMax(this: Sim, _slot: number): number {
    return SKILL_CD * perkMul(this.perks).skill * this.runMul().skill;
  },


  /** Перезарядка способности (перк «Дробь» и событие «Склад патронов» её ускоряют). */
  abilityMax(this: Sim, i: number): number {
    return (ABILITY_CD[i] ?? 10) * perkMul(this.perks).skill * this.runMul().skill;
  },


  /** Способности: 0 — импульс вперёд, 1 — залп ракет, 2 — ульта: прыжок и удар о землю. */
  castAbility(this: Sim, i: number, events: SimEvent[]): void {
    // Импульса (способность 0) больше нет: остались залп ракет и удар о землю.
    if (i === 0) return;
    if (this.attract || this.heroHidden || (this.abilCd[i] ?? 1) > 0 || this.slamT > 0) return;
    // До ящика с оружием способностей нет.
    if (this.intro === 1 || this.intro === 4) return;
    const p = this.player;
    if (!this.slot0in || !p.alive || p.dying || p.away) return;
    this.abilCd[i] = this.abilityMax(i);
    this.skillShots += 1;
    if (i === 0) this.pulseWave(events);
    else if (i === 1) this.rocketSalvo(events);
    else {
      // Прыжок: удар случится при приземлении (stepSlam).
      this.slamT = SLAM_AIR;
      p.iframes = Math.max(p.iframes, SLAM_AIR + 0.3);
      events.push({ type: "sfx", name: "dash" });
    }
  },


  /** Импульс: волна вперёд по направлению взгляда — бьёт и отбрасывает всех в конусе. */
  pulseWave(this: Sim, events: SimEvent[]): void {
    const p = this.player;
    const near = this.nearest();
    const aim = near && Math.hypot(near.x - p.x, near.y - p.y) < 320 ? Math.atan2(near.y - p.y, near.x - p.x) : p.facing;
    p.facing = aim;
    const reach = 260;
    const half = 0.55;
    const ca = Math.cos(aim);
    const sa = Math.sin(aim);
    for (const e of this.enemies) {
      if (!e.alive || e.prize) continue;
      const dx = e.x - p.x;
      const dy = e.y - p.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d > reach + e.r) continue;
      if ((dx * ca + dy * sa) / d < Math.cos(half) && d > e.r + 24) continue;
      this.hurtEnemy(e, 34 * p.damageMul, e.x, e.y, events, true);
      const push = 340 * (1 - (d / (reach + e.r)) * 0.5);
      e.kx += ca * push;
      e.ky += sa * push;
    }
    // Видно волну: голубые искры веером.
    for (let k = 1; k <= 6; k++) {
      const r = (reach * k) / 6;
      for (const off of [-half, -half / 2, 0, half / 2, half]) this.burst(p.x + Math.cos(aim + off) * r, p.y + Math.sin(aim + off) * r - 10, 1, 120, 210, 255, 0.35, 60);
    }
    events.push({ type: "sfx", name: "pulse" });
    this.showGun("pulse", 0.4);
    this.kick(0.8, 2);
  },


  /** «Умные ракеты»: 5 секунд герой сам выпускает до 12 ракет по случайным зомби рядом. Нет зомби — ракеты ждут. */
  rocketSalvo(this: Sim, events: SimEvent[]): void {
    this.salvoT = SALVO_TIME;
    this.salvoLeft = SALVO_N;
    this.salvoCd = 0;
    events.push({ type: "sfx", name: "ring" });
  },


  /** Пока навык активен — по одной ракете из ранца в случайного зомби вокруг. */
  stepSalvo(this: Sim, dt: number, events: SimEvent[]): void {
    for (const e of this.enemies) {
      if (!e.rmarkT) continue;
      e.rmarkT -= dt;
      if (e.rmarkT <= 0 || !e.alive) {
        e.rmarkT = 0;
        e.rmark = 0;
      }
    }
    if (this.salvoT <= 0) return;
    const p = this.player;
    this.salvoT -= dt;
    if (this.salvoT <= 0 || this.salvoLeft <= 0 || !p.alive || p.dying || p.away) {
      this.salvoT = 0;
      this.salvoLeft = 0;
      return;
    }
    this.salvoCd -= dt;
    if (this.salvoCd > 0) return;
    const near = this.enemies.filter((e) => e.alive && e.hide < 2 && Math.hypot(e.x - p.x, e.y - p.y) < SALVO_R);
    if (!near.length) {
      // Врагов нет — ракета не вылетает, проверим чуть позже.
      this.salvoCd = 0.1;
      return;
    }
    const target = near[Math.floor(this.rng() * near.length)]!;
    // Вылет из ранца назад-вверх, каждый раз под чуть другим углом.
    const a = p.facing + Math.PI + (this.rng() - 0.5) * 2.2;
    const spd = 120 + this.rng() * 50;
    this.missiles.push({
      live: true,
      wait: 0,
      x: p.x,
      y: p.y,
      h: 34,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd * 0.7,
      vh: 300 + this.rng() * 90,
      age: 0,
      target,
      tx: target.x,
      ty: target.y,
      trail: [],
      puffT: 0,
      fade: 0,
    });
    this.missileLaunch.push({ t: 0, a: a });
    if (this.missileLaunch.length > 4) this.missileLaunch.shift();
    this.salvoLeft -= 1;
    this.salvoCd = SALVO_GAP * (0.8 + this.rng() * 0.4);
    this.kick(0.3, 0.8);
    events.push({ type: "sfx", name: "rocket" });
    if (this.salvoLeft <= 0) this.salvoT = 0;
  },


  /** Полёт ракет залпа: взлёт, разворот на цель, пике и взрыв. */
  stepMissiles(this: Sim, dt: number, events: SimEvent[]): void {
    for (const b of this.missileBooms) b.t += dt;
    for (const l of this.missileLaunch) l.t += dt;
    if (this.missileBooms.length && this.missileBooms[0]!.t > 0.7) this.missileBooms = this.missileBooms.filter((b) => b.t <= 0.7);
    if (this.missileLaunch.length && this.missileLaunch[0]!.t > 0.4) this.missileLaunch = this.missileLaunch.filter((l) => l.t <= 0.4);
    if (!this.missiles.length) return;
    const p = this.player;
    let booms = 0;
    for (const m of this.missiles) {
      for (const q of m.trail) q.t += dt;
      if (!m.live) {
        m.fade -= dt;
        continue;
      }
      if (m.wait > 0) {
        m.wait -= dt;
        // Пока ждёт — сидит в ранце и едет вместе с героем.
        m.x = p.x;
        m.y = p.y;
        if (m.wait <= 0) events.push({ type: "sfx", name: "rocket" });
        continue;
      }
      m.age += dt;
      const t = m.target;
      if (t && t.alive) {
        m.tx = t.x;
        m.ty = t.y;
      } else if (t) {
        // Цель погибла — берём ближайшего живого рядом с точкой прицела.
        let best: typeof t | null = null;
        let bd = 160;
        for (const e of this.enemies) {
          if (!e.alive || e.hide >= 2) continue;
          const d = Math.hypot(e.x - m.tx, e.y - m.ty);
          if (d < bd) {
            bd = d;
            best = e;
          }
        }
        m.target = best;
      }
      const dx = m.tx - m.x;
      const dy = m.ty - m.y;
      const dist = Math.hypot(dx, dy) || 1;
      if (m.age < 0.2) {
        // Взлёт: тормозит в воздухе, набирает высоту.
        m.vx *= 1 - dt * 2.5;
        m.vy *= 1 - dt * 2.5;
        m.h += m.vh * dt;
        m.vh *= 1 - dt * 4;
      } else {
        // Наведение: поворот к цели всё резче, скорость растёт; высота сходит к нулю у цели.
        const spd = Math.min(510, 210 + m.age * 700);
        const turn = Math.min(1, dt * (5 + m.age * 14));
        m.vx += ((dx / dist) * spd - m.vx) * turn;
        m.vy += ((dy / dist) * spd - m.vy) * turn;
        const want = Math.min(m.h, dist * 0.45);
        m.h += (want - m.h) * Math.min(1, dt * 9);
      }
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      // Дымный след.
      m.puffT -= dt;
      if (m.puffT <= 0) {
        m.puffT = 0.018;
        m.trail.push({ x: m.x, y: m.y - m.h, t: 0 });
        if (m.trail.length > 22) m.trail.shift();
      }
      const hitE = m.age > 0.2 && this.anyEnemy(m.x, m.y, 10);
      if (hitE || (m.age > 0.2 && dist < 14) || m.age > 2.2) {
        m.live = false;
        m.fade = 0.55;
        const dmg = 24 * p.damageMul;
        // Пассивка: каждый задетый зомби получает заряд подавления.
        for (const e of this.enemies) {
          if (!e.alive || e.hide >= 2 || Math.hypot(e.x - m.x, e.y - m.y) > 62 + e.r) continue;
          e.rmark = Math.min(RMARK_MAX, (e.rmark ?? 0) + 1);
          e.rmarkT = RMARK_TIME;
        }
        this.hitCircle(m.x, m.y, 62, dmg, events, 170);
        this.missileBooms.push({ x: m.x, y: m.y, t: 0 });
        if (this.missileBooms.length > 12) this.missileBooms.shift();
        this.scorch(m.x, m.y, 40);
        this.burst(m.x, m.y - 6, 8, 255, 190, 70, 0.4, 200);
        this.addGlow(m.x, m.y, 120, 0.45);
        if (booms++ % 2 === 0) events.push({ type: "sfx", name: "nade" });
      }
    }
    if (booms) this.kick(0.8, 1.8);
    this.missiles = this.missiles.filter((m) => m.live || m.fade > 0);
  },


  /**
   * Ульта без кнопки: герой сам прыгает и бьёт о землю, когда его зажали —
   * вокруг много зомби и они обступили с разных сторон (бежать некуда).
   * При малом здоровье хватает и меньшей толпы.
   */
  autoSlam(this: Sim, events: SimEvent[]): void {
    if ((this.abilCd[2] ?? 1) > 0 || this.slamT > 0 || this.attract || this.heroHidden) return;
    const p = this.player;
    if (!this.slot0in || !p.alive || p.dying || p.away || this.ending || this.arrival || this.heli) return;
    const hit = 200; // радиус удара (как в stepSlam)
    const ring = 260; // откуда считаем «обступили»
    let close = 0;
    let sectors = 0;
    for (const e of this.enemies) {
      if (!e.alive || e.prize || e.hide >= 2 || e.kind === "block") continue;
      const dx = e.x - p.x;
      const dy = e.y - p.y;
      const d = Math.hypot(dx, dy);
      if (d > ring + e.r) continue;
      // 8 направлений вокруг героя: занятое — то, куда не убежишь.
      const k = Math.floor(((Math.atan2(dy, dx) + Math.PI) / (Math.PI * 2)) * 8) & 7;
      sectors |= 1 << k;
      if (d <= hit * 0.8 + e.r) close += e.boss ? 4 : e.kind === "brute" ? 2 : 1;
    }
    let dirs = 0;
    for (let k = 0; k < 8; k++) if (sectors & (1 << k)) dirs++;
    const low = p.hp < p.maxHp * 0.35;
    const trapped = (close >= 7 && dirs >= 5) || close >= 12 || (low && close >= 4 && dirs >= 4);
    if (trapped) this.castAbility(2, events);
  },


  /** Ульта: идёт прыжок; при приземлении — землетрясение, косит всех вокруг (герой не задет). */
  /** Стоит без дела: не бежит, не стреляет, не чинит, не прыгает, и зомби далеко. */
  stepIdle(this: Sim, dt: number): void {
    const p = this.player;
    const still = p.alive && !p.dying && !this.heroHidden && !this.coop && Math.hypot(p.vx, p.vy) < 20 && p.shootT <= 0 && this.slamT <= 0 && this.slamPost <= 0 && this.winT <= 0 && this.fixT <= 0 && this.intro === 0;
    if (!still) {
      this.idleT = 0;
      return;
    }
    this.idleT += dt;
    // Зомби рядом — не до скуки.
    if (this.idleT > 2.5 && this.enemies.some((e) => e.alive && Math.abs(e.x - p.x) < 480 && Math.abs(e.y - p.y) < 560)) this.idleT = 0;
  },

  stepSlam(this: Sim, dt: number, events: SimEvent[]): void {
    if (this.slamPost > 0) this.slamPost = Math.max(0, this.slamPost - dt);
    if (this.healT > 0) this.healT = Math.max(0, this.healT - dt);
    if (this.winT > 0) this.winT = Math.max(0, this.winT - dt);
    this.stepIdle(dt);
    if (this.slamT <= 0) return;
    this.slamT -= dt;
    if (this.slamT > 0) return;
    this.slamT = 0;
    this.slamPost = 0.55;
    const p = this.player;
    const rad = 200;
    this.hitCircle(p.x, p.y, rad, 140 * p.damageMul, events, 420);
    for (let k = 0; k < 3; k++) this.ringBurst(p.x, p.y, rad * (0.4 + k * 0.3));
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2;
      const r = rad * (0.3 + this.rng() * 0.7);
      this.burst(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, 2, 150, 120, 90, 0.7, 70);
    }
    this.addGlow(p.x, p.y, rad, 0.6);
    // Трещины: 11 ломаных лучей от места удара, у части — ответвление.
    const cracks: number[][] = [];
    const n = 11;
    for (let k = 0; k < n; k++) {
      const a0 = (k / n) * Math.PI * 2 + (this.rng() - 0.5) * 0.4;
      const len = rad * (0.6 + this.rng() * 0.45);
      const pts = [p.x, p.y];
      let a = a0;
      for (let s = 1; s <= 5; s++) {
        a += (this.rng() - 0.5) * 0.5;
        const r = (len * s) / 5;
        pts.push(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * 0.8);
      }
      cracks.push(pts);
      if (this.rng() < 0.5) {
        const bx = pts[4]!;
        const by = pts[5]!;
        const ba = a0 + (this.rng() < 0.5 ? -0.7 : 0.7);
        const bl = len * 0.3;
        cracks.push([bx, by, bx + Math.cos(ba) * bl * 0.5, by + Math.sin(ba) * bl * 0.4, bx + Math.cos(ba + 0.2) * bl, by + Math.sin(ba + 0.2) * bl * 0.8]);
      }
    }
    if (this.quakes.length > 3) this.quakes.shift();
    this.quakes.push({ x: p.x, y: p.y, age: 0, rad, cracks });
    // Камни и пыль разлетаются.
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * Math.PI * 2;
      this.burst(p.x + Math.cos(a) * 30, p.y + Math.sin(a) * 24, 2, 120 + this.rng() * 40, 100, 80, 0.8, 260);
    }
    this.flash = Math.min(0.5, this.flash + 0.3);
    events.push({ type: "sfx", name: "slam" });
    this.kick(3.5, 7);
  },


  castSkill(this: Sim, slot: number, events: SimEvent[]): void {
    if ((this.skillCd[slot] ?? 0) > 0 || this.attract) return;
    const body = slot === 0 ? (this.slot0in ? this.player : null) : this.allies.find((a) => a.slot === slot && a.connected);
    if (!body || !body.alive || body.dying || body.away) return;
    this.skillCd[slot] = this.skillMax(slot);
    this.skillLeft[slot] = 0;
    this.skillShots += 1;
    this.asActor(slot, () => {
      this.fireBuck(events);
    });
  },


  asActor(this: Sim, slot: number, fn: () => void): void {
    const p = this.player;
    const saved = { x: p.x, y: p.y, facing: p.facing, shootT: p.shootT, owner: this.shotOwner };
    this.shotOwner = slot;
    if (slot <= 0) {
      fn();
      this.shotOwner = saved.owner;
      return;
    }
    const ally = this.allies.find((a) => a.slot === slot);
    if (!ally) {
      this.shotOwner = saved.owner;
      return;
    }
    p.x = ally.x;
    p.y = ally.y;
    p.facing = ally.facing;
    this.withAlly(ally, fn);
    p.x = saved.x;
    p.y = saved.y;
    p.facing = saved.facing;
    p.shootT = saved.shootT;
    this.shotOwner = saved.owner;
  },
};

export type HeroApi = typeof heroMethods;
