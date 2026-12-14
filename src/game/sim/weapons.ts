import { BATT_SHOTS, SWAP_TIME } from "./shared";
import { clampDisk, isGun, WEAPON_NAME_RU, PLAYER_R, BUNKER_X, BUNKER_Y, BUNKER_MOUNT_Y, TURRET_REBUILD, type Enemy, type SimEvent } from "./shared";
import type { Sim } from "./core";

// Оружие героя: стрельба, штыки, турели
export const weaponsMethods = {

  shootEnemy(this: Sim, e: Enemy, fx: number, fy: number, spd: number): void {
    // Никто не стреляет из-за края экрана: снаряд должен быть виден с самого вылета.
    const v = this.view;
    if (v && (Math.abs(e.x - v.x) > v.hw - 10 || Math.abs(e.y - v.y) > v.hh - 10)) return;
    const b = this.bullets.find((x) => !x.alive);
    if (!b) return;
    b.alive = true;
    b.friend = false;
    b.x = e.x + fx * (e.r + 6);
    b.y = e.y + fy * (e.r + 6);
    b.vx = fx * spd;
    b.vy = fy * spd;
    b.r = 8;
    b.dmg = e.dmg * 0.7;
    b.ttl = 2.4;
    b.pierce = 0;
    b.homing = 0;
    b.kind = 2;
    b.owner = -1;
    b.nid = ++this.nextNid;
    // Звук плевка — один на кадр, сколько бы снарядов ни вылетело.
    this.spitCue = true;
  },


  spray(this: Sim, e: Enemy, n: number, spd: number, spin = 0): void {
    for (let i = 0; i < n; i++) {
      const a = spin + (i / n) * Math.PI * 2;
      this.shootEnemy(e, Math.cos(a), Math.sin(a), spd);
    }
  },


  fan(this: Sim, e: Enemy, fx: number, fy: number, n: number, spread: number, spd: number): void {
    const base = Math.atan2(fy, fx);
    for (let i = 0; i < n; i++) {
      const a = n === 1 ? base : base - spread * 0.5 + (spread * i) / (n - 1);
      this.shootEnemy(e, Math.cos(a), Math.sin(a), spd);
    }
  },


  aimBayonets(this: Sim, dt: number): void {
    const n = this.orbit.count;
    if (n <= 0) return;
    const p = this.player;
    while (this.bayonetAng.length < n) this.bayonetAng.push(this.orbit.ang + (this.bayonetAng.length / n) * Math.PI * 2);
    let best = 1e12;
    let face = this.orbit.ang;
    let found = false;
    for (const e of this.enemies) {
      if (!e.alive || e.prize) continue;
      const dx = e.x - p.x;
      const dy = e.y - p.y;
      const d = dx * dx + dy * dy;
      if (d < best) {
        best = d;
        face = Math.atan2(dy, dx);
        found = true;
      }
    }
    const wantR = 36 + this.orbit.level * 2;
    this.bayonetReach += (wantR - this.bayonetReach) * Math.min(1, dt * 6);
    const braced = p.cruise < 24 && p.alive && !p.dying;
    if (!found) this.orbit.ang += dt * 0.85;
    else {
      const diff = Math.atan2(Math.sin(face - this.orbit.ang), Math.cos(face - this.orbit.ang));
      const turn = (braced ? 9 : 5.5) * dt;
      this.orbit.ang += Math.max(-turn, Math.min(turn, diff));
    }
    const gap = found ? Math.min(0.48, 1.5 / n) : (Math.PI * 2) / n;
    const step = 11 * dt;
    for (let i = 0; i < n; i++) {
      const want = this.orbit.ang + (i - (n - 1) / 2) * gap;
      const cur = this.bayonetAng[i] ?? want;
      const diff = Math.atan2(Math.sin(want - cur), Math.cos(want - cur));
      this.bayonetAng[i] = cur + Math.max(-step, Math.min(step, diff));
    }
  },


  bladeTouches(this: Sim, e: Enemy): boolean {
    const n = this.orbit.count;
    if (n <= 0) return false;
    const p = this.player;
    const rad = this.orbit.size + e.r * 0.45;
    const rad2 = rad * rad;
    const R = this.bayonetReach;
    for (let i = 0; i < n; i++) {
      const a = this.bayonetAng[i] ?? 0;
      const dx = e.x - (p.x + Math.cos(a) * R);
      const dy = e.y - (p.y + Math.sin(a) * R);
      if (dx * dx + dy * dy < rad2) return true;
    }
    return false;
  },


  stabBayonets(this: Sim, events: SimEvent[]): void {
    if (this.orbit.count <= 0) {
      this.stabKnife(events);
      return;
    }
    const p = this.player;
    for (const e of this.enemies) {
      if (!e.alive || e.prize || e.atk === 6) continue;
      if (!this.bladeTouches(e)) continue;
      const dx = e.x - p.x;
      const dy = e.y - p.y;
      const d = Math.hypot(dx, dy) || 1;
      e.kx += (dx / d) * 70;
      e.ky += (dy / d) * 70;
      if (e.poke > 0) continue;
      e.poke = 0.4;
      this.hurtEnemy(e, this.orbit.dmg * p.damageMul, e.x, e.y, events, false);
      this.heroDo("melee", 0.32);
      const flame = this.weapons.find((w) => w.id === "well");
      if (flame) {
        e.burn = Math.max(e.burn, 1.4 + flame.level * 0.35);
        this.dropScorch(e.x, e.y, 12);
      }
    }
  },


  /** Нож в руках: зомби вплотную — короткий удар с отбросом. Всегда есть, не прокачивается. */
  stabKnife(this: Sim, events: SimEvent[]): void {
    const p = this.player;
    if (p.dying || p.dodgeT > 0) return;
    for (const e of this.enemies) {
      if (!e.alive || e.prize || e.atk === 6 || e.hide >= 2 || e.poke > 0) continue;
      const dx = e.x - p.x;
      const dy = e.y - p.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d > e.r + PLAYER_R + 12) continue;
      e.kx += (dx / d) * 60;
      e.ky += (dy / d) * 60;
      e.poke = 0.55;
      this.hurtEnemy(e, 10 * p.damageMul, e.x, e.y, events, false);
      this.heroDo("melee", 0.32);
      return;
    }
  },


  stepWeapons(this: Sim, dt: number, events: SimEvent[]): void {
    if (this.ending || this.arrival || this.heli) return;
    // Пока не взял оружие из ящика — стрелять нечем.
    if (this.intro === 1 || this.intro === 4) return;
    this.aimBayonets(dt);
    this.stabBayonets(events);
    if (this.coop) {
      this.stepCoopGuns(dt, events);
      return;
    }
    this.weaponPass(dt, events);
  },


  stepRear(this: Sim, dt: number, events: SimEvent[]): void {
    const n = this.passives.back ?? 0;
    if (n <= 0) return;
    this.rearT -= dt;
    if (this.rearT > 0) return;
    this.rearT = Math.max(0.26, 0.52 - n * 0.04);
    const p = this.player;
    const back = p.facing + Math.PI;
    const reach = 150 + n * 24;
    const reach2 = reach * reach;
    let best: Enemy | null = null;
    let bestD = reach2;
    for (const e of this.enemies) {
      if (!e.alive || e.prize) continue;
      const dx = e.x - p.x;
      const dy = e.y - p.y;
      const d2 = dx * dx + dy * dy;
      if (d2 > bestD || d2 < 16) continue;
      const ang = Math.atan2(dy, dx);
      const diff = Math.abs(Math.atan2(Math.sin(ang - back), Math.cos(ang - back)));
      if (diff > 0.85) continue;
      bestD = d2;
      best = e;
    }
    if (!best) return;
    const dx = best.x - p.x;
    const dy = best.y - p.y;
    const d = Math.hypot(dx, dy) || 1;
    best.kx += (dx / d) * (90 + n * 24);
    best.ky += (dy / d) * (90 + n * 24);
    this.hurtEnemy(best, (8 + n * 3) * p.damageMul, best.x, best.y, events, false);
  },


  weaponPass(this: Sim, dt: number, events: SimEvent[]): void {
    const p = this.player;
    // С подобранным оружием в руках пистолет молчит.
    const armed = this.weapons.some((w) => isGun(w.id) && w.ammo > 0 && !w.stow);
    for (const w of this.weapons) {
      w.cd -= dt;
      if (w.cd > 0) continue;
      const lv = w.level;
      let haste = p.cooldownMul * (p.combo >= 12 ? 0.68 : p.combo >= 6 ? 0.82 : 1);
      if (this.rush > 0) haste *= 0.48;
      if (isGun(w.id) && (w.ammo <= 0 || w.stow)) continue;
      if (w.id === "pulse") {
        if (armed) {
          w.cd = 0.1;
          continue;
        }
        // Меняет батарейку — не стреляет.
        if (this.swapT > 0) {
          w.cd = 0.05;
          continue;
        }
        const burst = (this.skillLeft[this.shotOwner] ?? 0) > 0;
        const gap = 0.52 * (burst ? 0.55 : 1);
        const vel = this.passives["c-ss"] ?? 0;
        const spd = 740 * (1 + 0.12 * vel);
        const pierce = (this.passives["c-sp"] ?? 0) + (burst ? 1 : 0);
        const count = 1 + p.extra + (burst ? 1 : 0);
        const fired = this.fireAimed(spd, 13 + (burst ? 3 : 0), 3.2, 0.46 * (1 + 0.1 * vel), pierce, 0, count, events, burst ? "auto" : "blaster", 330 + 30 * vel);
        w.cd = fired ? gap * haste : 0.1;
        if (fired) {
          this.showGun("pulse", 0.3);
          this.batt -= 1;
          if (this.batt <= 0) this.startSwap(events, true);
        }
      } else if (w.id === "mg") {
        const fired = this.fireAimed(700, 7 + lv, 3.2, 0.5, 1, 0, 1, events, "auto");
        if (!fired) {
          w.cd = 0.08;
          continue;
        }
        w.cd = 0.06 * haste;
        w.ammo -= 1;
        p.shootT = 0.12;
        this.flashGun("mg");
        this.showGun("mg", 0.35);
      } else if (w.id === "bazooka") {
        const fired = this.fireRocket(28 + lv * 10, events);
        if (!fired) {
          w.cd = 0.1;
          continue;
        }
        w.cd = 0.9 * haste;
        w.ammo -= 1;
        p.shootT = 0.2;
        this.showGun("bazooka", 0.9);
      } else if (w.id === "lance") {
        // Дробовик стреляет тем же залпом дроби, что был на кнопке.
        const aim = this.nearest();
        if (!aim || Math.hypot(aim.x - p.x, aim.y - p.y) > 300) {
          w.cd = 0.1;
          continue;
        }
        p.facing = Math.atan2(aim.y - p.y, aim.x - p.x);
        this.fireBuck(events);
        this.showGun("lance", 0.6);
        this.heroDo("pump", 0.5);
        w.ammo -= 1;
        w.cd = 0.9 * haste;
      } else if (w.id === "nova") {
        const rad = 72 + lv * 10;
        const fired = this.throwGrenade(20 + lv * 8, rad, events);
        w.cd = fired ? (1.9 - lv * 0.1) * haste : 0.12;
        if (fired) {
          w.ammo -= 1;
          p.shootT = 0.32;
          this.heroDo("throw", 0.45);
        }
      } else if (w.id === "gl") {
        const fired = this.fireLauncher(events);
        if (!fired) {
          w.cd = 0.1;
          continue;
        }
        w.ammo -= 1;
        w.cd = 0.85 * haste;
        p.shootT = 0.34;
        this.showGun("gl", 0.8);
      } else if (w.id === "well") {
        const shape = lv <= 1 ? { reach: 95, dot: 0.94 } : lv === 2 ? { reach: 126, dot: 0.88 } : { reach: 164 + (lv - 3) * 28, dot: Math.max(0.58, 0.76 - (lv - 3) * 0.06) };
        if (!this.targetWithin(shape.reach)) {
          w.cd = 0.12;
          continue;
        }
        const aim = this.nearest();
        if (aim && !this.barrelReady(Math.atan2(aim.y - p.y, aim.x - p.x))) {
          w.cd = 0.08;
          continue;
        }
        w.cd = Math.max(0.48, 0.86 - lv * 0.06) * haste;
        this.breatheFire(shape.reach, 5 + lv * 2, shape.dot, events);
        w.ammo -= 1;
        // Струя не обрывается между «вдохами»: огонь льётся, пока рядом есть цель.
        this.flameT = Math.max(this.flameT, w.cd + 0.14);
        p.shootT = 0.16;
        this.showGun("well", w.cd + 0.5);
      } else if (w.id === "arc") {
        if (!this.targetWithin(260)) {
          w.cd = 0.12;
          continue;
        }
        const arc = this.nearest();
        if (arc && !this.barrelReady(Math.atan2(arc.y - p.y, arc.x - p.x))) {
          w.cd = 0.08;
          continue;
        }
        w.cd = (1.05 - lv * 0.06) * haste;
        this.castArc(2 + lv, (12 + lv * 5) * p.damageMul, events);
        w.ammo -= 1;
        p.shootT = 0.14;
        this.showGun("arc", 0.5);
      } else if (w.id === "turret" || w.id === "orbit") {
        w.cd = 999;
      }
    }
    // Патроны кончились — оружие пропадает, снова стреляет пистолет.
    if (this.weapons.some((w) => isGun(w.id) && w.ammo <= 0)) {
      this.weapons = this.weapons.filter((w) => !isGun(w.id) || w.ammo > 0);
      // В руках пусто, а в запасе есть — берём самое свежее из запаса.
      const guns = this.weapons.filter((w) => isGun(w.id));
      const next = guns[guns.length - 1];
      if (next && !guns.some((w) => !w.stow)) {
        delete next.stow;
        this.float("ПАТРОНЫ ВСЁ — " + (WEAPON_NAME_RU[next.id] ?? "").toUpperCase(), this.player.x, this.player.y - 70, 255, 210, 120);
      } else {
        this.float("ПАТРОНЫ ВСЁ", this.player.x, this.player.y - 70, 255, 210, 120);
        // Снова бластер — вставляет свежую батарейку.
        this.startSwap(events, false);
      }
    }
    // Обе гранаты брошены — граната пропадает до следующей карточки.
    if (this.weapons.some((w) => w.id === "nova" && w.ammo <= 0)) this.weapons = this.weapons.filter((w) => w.id !== "nova" || w.ammo > 0);
  },


  /** Залп дроби с кнопки. Уровень дробовика добавляет дробины, урон и пробитие. */
  fireBuck(this: Sim, events: SimEvent[]): void {
    const p = this.player;
    const lv = this.weapons.find((w) => w.id === "lance")?.level ?? 0;
    const pellets = 6 + lv;
    const dmg = (9 + lv * 4) * p.damageMul;
    const pierce = lv >= 3 ? 1 : 0;
    const spread = Math.max(0.34, 0.62 - lv * 0.04);
    const aim = p.facing;
    const mx = p.x + Math.cos(aim) * 28;
    const my = p.y + Math.sin(aim) * 28 - 11;
    for (let i = 0; i < pellets; i++) {
      const t = pellets === 1 ? 0 : (i / (pellets - 1)) * 2 - 1;
      const a = aim + t * spread * 0.5;
      const wobble = (this.rng() - 0.5) * 0.05;
      this.spawnBullet(true, mx, my, Math.cos(a + wobble) * 620, Math.sin(a + wobble) * 620, dmg, 4.5, 0.38, pierce, 0, 0);
    }
    events.push({ type: "sfx", name: "shot", gun: "shotgun" });
    this.flashGun("lance");
    p.shootT = 0.32;
    this.kick(1.15, 2.4);
  },


  /** Оружие в руках героя на экране. Тяжёлое (базука, гранатомёт) не перебивается лёгким, пока держится. */
  showGun(this: Sim, id: string, hold: number): void {
    const prio = (g: string) => (g === "bazooka" || g === "gl" ? 3 : g === "lance" || g === "well" || g === "arc" ? 2 : g === "mg" ? 1 : 0);
    if (this.gunShowT > 0 && prio(id) < prio(this.gunShow)) return;
    this.gunShow = id;
    this.gunShowT = Math.max(this.gunShowT, hold);
  },


  /** Запускает действие героя на экране. Короткий удар ножом не перебивает бросок и перезарядку. */
  /** Замена батарейки бластера: анимация, звук; в бою — надпись. */
  startSwap(this: Sim, events: SimEvent[], fight: boolean): void {
    if (this.swapT > 0) return;
    this.swapT = SWAP_TIME;
    this.batt = BATT_SHOTS;
    events.push({ type: "sfx", name: "recharge" });
    if (fight) this.pop(this.player.x, this.player.y - 96, ["ЗАРЯДКА!", "БАТАРЕЙКА!", "МИНУТКУ!"], ["RECHARGE!", "BATTERY!", "ONE SEC!"]);
  },

  /** Батарейка: таймер замены; в затишье полупустую меняет сам, не дожидаясь боя. */
  stepBattery(this: Sim, dt: number, events: SimEvent[]): void {
    if (this.swapT > 0) {
      this.swapT = Math.max(0, this.swapT - dt);
      return;
    }
    if (this.batt >= BATT_SHOTS * 0.5 || this.attract || this.heroHidden) return;
    const p = this.player;
    if (!p.alive || p.dying) return;
    for (const e of this.enemies) if (e.alive && Math.abs(e.x - p.x) < 420 && Math.abs(e.y - p.y) < 520) return;
    this.startSwap(events, false);
  },

  heroDo(this: Sim, kind: string, dur: number): void {
    if (this.heroActT > 0 && kind === "melee" && this.heroAct !== "melee") return;
    this.heroAct = kind;
    this.heroActT = dur;
    this.heroActMax = dur;
  },


  flashGun(this: Sim, kind: "mg" | "lance"): void {
    const p = this.player;
    if (kind === "lance") {
      p.held = "lance";
      p.heldT = 0.52;
      return;
    }
    if (p.held === "lance" && p.heldT > 0.1) return;
    p.held = "mg";
    p.heldT = 0.18;
  },


  fireCannon(this: Sim, dmg: number, events: SimEvent[]): boolean {
    const p = this.player;
    const target = this.targetWithin(380);
    if (!target) return false;
    const base = Math.atan2(target.y - p.y, target.x - p.x);
    if (!this.barrelReady(base)) return false;
    const aim = p.facing;
    const mx = p.x + Math.cos(aim) * 28;
    const my = p.y + Math.sin(aim) * 28;
    this.spawnBullet(true, mx, my, Math.cos(aim) * 520, Math.sin(aim) * 520, dmg * p.damageMul, 6, 0.9, 1, 0, 3);
    events.push({ type: "sfx", name: "shot", gun: "shotgun" });
    p.shootT = 0.28;
    this.kick(0.85, 1.5);
    return true;
  },


  fireAimed(this: Sim, 
    spd: number,
    dmg: number,
    r: number,
    ttl: number,
    pierce: number,
    homing: number,
    count: number,
    events: SimEvent[],
    gun: "pistol" | "auto" | "shotgun" | "blaster" = "pistol",
    reach?: number,
  ): boolean {
    const p = this.player;
    const target = this.targetWithin(reach ?? spd * ttl * 0.9);
    if (!target) return false;
    const base = Math.atan2(target.y - p.y, target.x - p.x);
    if (!this.barrelReady(base)) return false;
    const aim = p.facing;
    const mx = p.x + Math.cos(aim) * 28;
    const my = p.y + Math.sin(aim) * 28 - 11;
    for (let i = 0; i < count; i++) {
      const a = aim + (i - (count - 1) / 2) * 0.08;
      this.spawnBullet(true, mx, my, Math.cos(a) * spd, Math.sin(a) * spd, dmg * p.damageMul, r, ttl, pierce, homing, 0);
    }
    events.push({ type: "sfx", name: "shot", gun });
    p.shootT = gun === "shotgun" ? 0.28 : 0.12;
    this.kick(0.55, 1.3);
    return true;
  },


  placeTurret(this: Sim, lv: number): void {
    const t = this.turrets.find((s) => s.alive) ?? this.turrets.find((s) => !s.alive);
    if (!t) return;
    for (const other of this.turrets) if (other !== t) other.alive = false;
    const stats = this.turretStats(lv);
    if (!t.alive) {
      // Турель всегда стоит на люке бункера и выезжает из шахты.
      t.x = BUNKER_X;
      t.y = BUNKER_Y + BUNKER_MOUNT_Y;
      t.ang = this.player.facing;
      t.cd = 0.8;
      t.rise = 0;
      this.ringBurst(t.x, t.y, 22);
    }
    this.turretRespawn = 0;
    t.alive = true;
    t.level = stats.level;
    t.dmg = stats.dmg;
    t.r = stats.r;
    t.maxHp = stats.hp;
    t.hp = stats.hp;
    t.ttl = 9999;
    t.hurt = 0;
    t.iframe = 0.4;
    t.park = 0;
    t.hop = 0;
    t.kick = 0;
    t.calm = 0;
  },


  /** На поле за турелью сидит механик (пока не ушла к вертолёту). */
  turretGunner(this: Sim): boolean {
    return !this.indoors && !this.street && !this.tunnel && !(this.heli && this.heli.gs > 0);
  },


  turretStats(this: Sim, lv: number): { level: number; hp: number; dmg: number; r: number; cd: number; range: number; shots: number; } {
    const level = Math.max(1, lv);
    return {
      level,
      hp: 36 + level * 28,
      dmg: (7 + level * 4) * this.player.damageMul,
      r: 8 + level * 2.6,
      cd: Math.max(0.16, 0.62 - level * 0.08),
      range: 220 + level * 40,
      shots: 1 + Math.floor(level / 2),
    };
  },


  biteTurret(this: Sim, e: Enemy): void {
    for (const t of this.turrets) {
      if (!t.alive || t.iframe > 0) continue;
      if (Math.hypot(e.x - t.x, e.y - t.y) > e.r + t.r) continue;
      t.hp -= e.dmg;
      t.hurt = 0.22;
      t.iframe = 0.32;
      t.calm = 0;
      const nx = t.x - e.x;
      const ny = t.y - e.y;
      const nd = Math.hypot(nx, ny) || 1;
      e.kx -= (nx / nd) * 90;
      e.ky -= (ny / nd) * 90;
      if (t.hp <= 0) {
        t.alive = false;
        t.hp = 0;
        this.burst(t.x, t.y, 8, 90, 80, 70, 0.3, 90);
        this.turretRespawn = TURRET_REBUILD;
      }
      break;
    }
  },


  stepTurrets(this: Sim, dt: number, events: SimEvent[]): void {
    // Бункер сам отстраивает разбитую турель.
    const owned = this.weapons.find((w) => w.id === "turret");
    // Турель стоит только в поле: в бункере, туннеле, городе и на палубе её нет.
    if (this.indoors || this.street || this.tunnel || this.ship) {
      for (const t of this.turrets) t.alive = false;
      if (owned) this.turretRespawn = Math.max(this.turretRespawn, 0.8);
      return;
    }
    if (owned && this.turretRespawn > 0 && !this.turrets.some((t) => t.alive)) {
      this.turretRespawn -= dt;
      if (this.turretRespawn <= 0) {
        this.turretRespawn = 0;
        this.placeTurret(owned.level);
        events.push({ type: "sfx", name: "shot", gun: "thud" });
      }
    }
    for (const t of this.turrets) {
      if (!t.alive) continue;
      const heldT = clampDisk(t.x, t.y, t.r + 4, this.arenaR());
      t.x = heldT.x;
      t.y = heldT.y;
      t.hurt = Math.max(0, t.hurt - dt);
      t.iframe = Math.max(0, t.iframe - dt);
      t.hop = Math.max(0, t.hop - dt);
      t.park = Math.max(0, t.park - dt);
      t.cd -= dt;
      t.rise = Math.min(1, t.rise + dt / 0.9);
      t.kick = Math.max(0, t.kick - dt * 7);
      t.calm += dt;
      if (t.calm > 3 && t.hp < t.maxHp) t.hp = Math.min(t.maxHp, t.hp + t.maxHp * 0.04 * dt);
      if (t.ttl < 80) {
        t.ttl -= dt;
        if (t.ttl <= 0) {
          t.alive = false;
          continue;
        }
      }
      const stats = this.turretStats(t.level);
      if (t.rise < 1) continue;
      // Перегрев или разбита Сгустком — молчит.
      if (this.gunJam > 0 || this.turretDown) continue;
      const best = this.closest(t.x, t.y, stats.range, true);
      if (!best) continue;
      t.ang = Math.atan2(best.y - t.y, best.x - t.x);
      if (t.cd > 0) continue;
      // Механик за пулемётом стреляет на 25% быстрее.
      t.cd = this.turretGunner() ? stats.cd * 0.8 : stats.cd;
      t.kick = 1;
      const fx = Math.cos(t.ang);
      const fy = Math.sin(t.ang);
      for (let i = 0; i < stats.shots; i++) {
        const spread = (i - (stats.shots - 1) / 2) * 0.12;
        const a = t.ang + spread;
        // С механиком ствол поднят на станке — пули вылетают с его высоты.
        this.spawnBullet(true, t.x + fx * (t.r + 6), t.y + fy * (t.r + 6) - (this.turretGunner() ? 24 : 0), Math.cos(a) * 520, Math.sin(a) * 520, stats.dmg, 3 + t.level * 0.35, 1.15, 0, 0, 0, false, 15);
      }
      events.push({ type: "sfx", name: "shot", gun: "blaster" });
    }
  },
};

export type WeaponsApi = typeof weaponsMethods;
