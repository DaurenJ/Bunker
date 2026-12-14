import { CAR_IN, carDoorSpot } from "./shared";
import { SHIP_READY } from "../stages";
import type { EnemyKind } from "../types";
import { citySolids, generateCity, roadAt } from "../city";
import { SPEC } from "../city/model";
import { SHIP_HALF_Y, SHIP_RAILS, BUNKER_L, BUNKER_R, BUNKER_T, BUNKER_B, BUNKER_WALL_LINES, WALL_STEP, WALL_R, TUNNEL_L, TUNNEL_R, TUNNEL_T, TUNNEL_B, TUNNEL_FLOOR, TUNNEL_DEEP, TUNNEL_PILE, TUNNEL_JAM, TUNNEL_PARKED, PLAYER_R, BUNKER_X, BUNKER_Y, type SimEvent, BRIDGE_X, BRIDGE_Y0, DOZER_Y } from "./shared";
import type { Sim } from "./core";
import { CONVOY_Y0 } from "./convoy";

// Локации: бункер, улица, город, побег на машине, тоннель
/** Сколько секунд механик чинит дверь бункера (идёт, варит, радуется). */
const DOOR_FIX_TIME = 4.4;

/** Полоса машины героя в городе (доля ширины дороги; минус — сторона парковки). */
const GETAWAY_LANE = -0.375;
/** Сколько длится финал после взлёта вертолёта (рассвет + терминал). */
export const FINALE_TIME = 10;

export const locationsMethods = {

  /** deep — зомби: в туннеле им можно стоять ниже въезда, они оттуда приходят. */
  clampBox(this: Sim, x: number, y: number, pad: number, deep = false): { x: number; y: number; } {
    if (this.ship) {
      return {
        x: Math.max(-276, Math.min(276, x)),
        y: Math.max(-SHIP_HALF_Y - 14, Math.min(SHIP_HALF_Y + 14, y)),
      };
    }
    if (this.street) {
      const hw = (this.city?.hw ?? 800) - pad;
      const hh = (this.city?.hh ?? 1000) - pad;
      return {
        x: Math.max(-hw, Math.min(hw, x)),
        y: Math.max(-hh, Math.min(hh, y)),
      };
    }
    if (this.tunnel) {
      return {
        x: Math.max(TUNNEL_L + pad, Math.min(TUNNEL_R - pad, x)),
        y: Math.max(TUNNEL_PILE + pad, Math.min(deep ? TUNNEL_DEEP : TUNNEL_FLOOR - pad, y)),
      };
    }
    const l = BUNKER_L;
    const r = BUNKER_R;
    const t = BUNKER_T;
    const b = BUNKER_B;
    return {
      x: Math.max(l + pad, Math.min(r - pad, x)),
      y: Math.max(t + pad, Math.min(b - pad, y)),
    };
  },


  streetSpot(this: Sim): { x: number; y: number; } {
    const p = this.player;
    const min = 1150;
    const hw = (this.city?.hw ?? 800) - 80;
    const hh = (this.city?.hh ?? 1000) - 80;
    const place = (ang: number, dist: number) => {
      let x = p.x + Math.cos(ang) * dist;
      let y = p.y + Math.sin(ang) * dist;
      x = Math.max(-hw, Math.min(hw, x));
      y = Math.max(-hh, Math.min(hh, y));
      return { x, y };
    };
    for (let i = 0; i < 10; i++) {
      const spot = place(this.rng() * Math.PI * 2, min + this.rng() * 280);
      if (Math.hypot(spot.x - p.x, spot.y - p.y) >= min * 0.9) return spot;
    }
    let best = { x: 0, y: -hh };
    let bestD = -1;
    for (const x of [-hw, hw]) {
      for (const y of [-hh, hh]) {
        const d = Math.hypot(x - p.x, y - p.y);
        if (d > bestD) {
          bestD = d;
          best = { x, y };
        }
      }
    }
    return best;
  },


  /** После туннеля — дойти до светлого выезда и завалить его. */
  holdSeal(this: Sim, dt: number): void {
    if (!this.bunkerWait) {
      this.bunkerWait = true;
      this.fixT = 0;
      // Знакомство с Верой: она выходит чинить дверь.
      this.storyEvent("door");
    }
    const near = this.player.y > TUNNEL_B - 110 && Math.abs(this.player.x) < 72;
    if (!near) return;
    this.fixT += dt;
    if (this.fixT < 1.5) return;
    this.bunkerWait = false;
    this.fixT = 0;
    this.startWave(4);
  },


  /** Туннель зачищен: сесть в ту же машину и уехать. */
  beginTunnelLeave(this: Sim): void {
    // Тень не догнала — уходит в темноту.
    if (this.sideBoss && this.sideBoss.kind === "howler") this.dropSideBoss();
    if (this.arrival) return;
    if (!this.tunnelCar) this.tunnelCar = { x: 0, y: 188, ang: -Math.PI / 2 };
    this.bunkerWait = false;
    this.fixT = 0;
    for (const e of this.enemies) e.alive = false;
    this.player.iframes = 99;
    this.arrival = { stage: "approach", t: 0, v: 0, where: "tunnel" };
  },


  /** Вертолёт забирает героя. Пока корабля нет (SHIP_READY), на этом игра и заканчивается. */
  beginHeli(this: Sim): void {
    if (this.heli) return;
    this.storyEvent("finale");
    for (const e of this.enemies) e.alive = false;
    const p = this.player;
    this.heroHidden = false;
    p.iframes = 99;
    p.vx = 0;
    p.vy = 0;
    this.heli = {
      stage: "in",
      t: 0,
      // Подлетает сверху-справа по дуге, носом к нам (вид спереди), садится боком.
      x: p.x + 46 + 520,
      y: p.y + 6 - 1000,
      alt: 1,
      lx: p.x + 46,
      ly: p.y + 6,
      rotor: 0,
      gs: 0,
      gx: 0,
      gy: 0,
      gvx: 0,
      vx: 0,
      vy: 0,
      pitch: 0,
      face: 1,
      sx: p.x + 46 + 520,
      sy: p.y + 6 - 1000,
    };
    // Механик бежит к вертолёту от турели (или от двери бункера). Если далеко — появляется у края экрана.
    if (!this.indoors && !this.street && !this.tunnel && !this.ship) {
      const tu = this.turrets.find((t) => t.alive);
      let gx = tu ? tu.x + 24 : BUNKER_X;
      let gy = tu ? tu.y + 12 : BUNKER_Y + 70;
      const dx = gx - (p.x + 46);
      const dy = gy - (p.y + 6);
      const d = Math.hypot(dx, dy) || 1;
      if (d > 420) {
        gx = p.x + 46 + (dx / d) * 420;
        gy = p.y + 6 + (dy / d) * 420;
      }
      this.heli.gs = 1;
      this.heli.gx = gx;
      this.heli.gy = gy;
    }
  },


  /** Скорость, наклон носа и разворот вертолёта — по тому, как он сдвинулся за кадр. */
  heliPose(this: Sim, ox: number, oy: number, dt: number): void {
    const h = this.heli;
    if (!h || dt <= 0) return;
    const vx = (h.x - ox) / dt;
    const vy = (h.y - oy) / dt;
    const ax = (vx - h.vx) / dt;
    h.vx = vx;
    h.vy = vy;
    // Нос туда, куда летит по горизонтали; разворот плавный (через «вид в торец»).
    if (Math.abs(vx) > 25) h.face += (Math.sign(vx) - h.face) * Math.min(1, dt * 5);
    const dir = h.face >= 0 ? 1 : -1;
    // Летит вперёд — нос вниз; тормозит — нос вверх; висит — ровно.
    const sp = Math.hypot(vx, vy);
    const want = Math.max(-0.22, Math.min(0.2, (Math.abs(vx) > Math.abs(vy) ? vx * dir : sp) / 2600 + (ax * dir) / 9000));
    h.pitch += (want - h.pitch) * Math.min(1, dt * 4);
  },

  stepHeli(this: Sim, dt: number, events: SimEvent[]): boolean {
    const h = this.heli;
    if (!h) return false;
    h.t += dt;
    const spinning = h.stage !== "walk" && h.stage !== "board" && h.stage !== "off";
    h.rotor += dt * (spinning ? 34 : 10);
    const p = this.player;
    // Механик ждёт посадки и бежит к двери вертолёта.
    if (h.gs === 1 && (h.stage === "walk" || h.stage === "board")) {
      const [tx, ty] = heliPath(h.x, h.y, h.gx, h.gy);
      const dx = tx - h.gx;
      const dy = ty - h.gy;
      const d = Math.hypot(dx, dy) || 1;
      const step = Math.min(d, 230 * dt);
      h.gx += (dx / d) * step;
      h.gy += (dy / d) * step;
      h.gvx = dx / d;
      if (Math.hypot(h.x - h.gx, h.y - h.gy) < 14) h.gs = 2;
    }
    const ox = h.x;
    const oy = h.y;
    if (h.stage === "in") {
      // Дуга: сбоку и сверху к месту посадки, к концу тормозит (задирает нос).
      const u = Math.min(1, h.t / 2.6);
      const e = 1 - (1 - u) ** 3;
      const cx = h.lx + 380;
      const cy = h.ly - 420;
      const a = (1 - e) * (1 - e);
      const b = 2 * (1 - e) * e;
      const c = e * e;
      h.x = a * h.sx + b * cx + c * h.lx;
      h.y = a * h.sy + b * cy + c * h.ly;
      h.alt = Math.max(0.35, 1 - e * 0.65);
      const d = Math.hypot(h.lx - h.x, h.ly - h.y);
      if (u >= 1 || d < 4) {
        h.x = h.lx;
        h.y = h.ly;
        h.stage = "land";
        h.t = 0;
      }
      this.heliPose(ox, oy, dt);
    } else if (h.stage === "land") {
      this.heliPose(ox, oy, dt);
      h.alt = Math.max(0, h.alt - dt * 1.4);
      if (h.t < 0.5) this.toss(h.x, h.y, 2, 150, 140, 110);
      if (h.alt <= 0.02) {
        h.alt = 0;
        h.stage = "walk";
        h.t = 0;
      }
    } else if (h.stage === "walk") {
      const d = Math.hypot(h.x - p.x, h.y - p.y) || 1;
      if (d > 12) {
        const [tx, ty] = heliPath(h.x, h.y, p.x, p.y);
        const td = Math.hypot(tx - p.x, ty - p.y) || 1;
        const step = Math.min(td, 240 * dt);
        const ox0 = p.x;
        const oy0 = p.y;
        p.x += ((tx - p.x) / td) * step;
        p.y += ((ty - p.y) / td) * step;
        // Скорость для рисования: иначе герой скользит стоя, без шагов.
        p.vx = (p.x - ox0) / Math.max(dt, 1e-4);
        p.vy = (p.y - oy0) / Math.max(dt, 1e-4);
        p.facing = Math.atan2(p.vy, p.vx);
        p.animT += dt * 16;
      }
      if (d < 16 || h.t > 8) {
        h.stage = "board";
        h.t = 0;
        p.vx = 0;
        p.vy = 0;
      }
    } else if (h.stage === "board") {
      p.x = h.x;
      p.y = h.y;
      if (h.t > 0.12) this.heroHidden = true;
      // Взлетаем, когда механик тоже внутри (не ждём дольше 6 с).
      if (h.t > 0.55 && (h.gs !== 1 || h.t > 6)) {
        h.gs = h.gs === 1 ? 2 : h.gs;
        h.stage = "up";
        h.t = 0;
      }
    } else if (h.stage === "up") {
      this.heliPose(ox, oy, dt);
      this.heroHidden = true;
      p.x = h.x;
      p.y = h.y;
      h.alt = Math.min(1, h.t / 0.85);
      if (h.alt >= 1) {
        h.stage = "away";
        h.t = 0;
      }
    } else if (h.stage === "away") {
      this.heroHidden = true;
      h.alt = 1;
      // Разгон вверх по экрану и чуть вправо — хвостом к нам (вид сзади), носом вниз.
      const sp = Math.min(620, 120 + h.t * 380);
      h.x += sp * 0.5 * dt;
      h.y -= sp * dt;
      p.x = h.x;
      p.y = h.y;
      p.facing = -Math.PI / 2;
      this.heliPose(ox, oy, dt);
      // Пока корабль не готов, игра заканчивается победой: герой улетел.
      // Финал: рассвет, затем экран терминала (HUD, hud.finale) — и только потом итоги.
      if (h.t > 1.7 && !SHIP_READY) {
        if (this.finaleT < 0) this.finaleT = 0;
        this.finaleT += dt;
        if ((this.finaleT >= FINALE_TIME || this.attract) && !this.cleared) {
          this.cleared = true;
          this.finishGrade();
          this.frozen = true;
          events.push({ type: "gameover", stats: this.stats() });
        }
        return true;
      }
      if (h.t > 1.7) {
        this.enterShip();
        h.stage = "drop";
        h.t = 0;
        h.x = 0;
        h.y = -420;
        h.lx = 0;
        h.ly = -24;
        h.alt = 1;
        p.x = 0;
        p.y = -24;
      }
    } else if (h.stage === "drop") {
      this.heroHidden = true;
      const dx = h.lx - h.x;
      const dy = h.ly - h.y;
      const d = Math.hypot(dx, dy) || 1;
      const step = Math.min(d, 280 * dt);
      h.x += (dx / d) * step;
      h.y += (dy / d) * step;
      p.x = h.x;
      p.y = h.y;
      h.alt = Math.max(0, Math.min(1, d / 220));
      if (d < 18) {
        h.x = h.lx;
        h.y = h.ly;
        h.alt = 0;
        h.stage = "off";
        h.t = 0;
      }
    } else {
      p.x = h.x;
      p.y = h.y;
      if (h.t > 0.15) this.heroHidden = false;
      const tx = 0;
      const ty = 62;
      const d = Math.hypot(tx - p.x, ty - p.y) || 1;
      if (d > 8) {
        const step = Math.min(d, 160 * dt);
        const ox0 = p.x;
        const oy0 = p.y;
        p.x += ((tx - p.x) / d) * step;
        p.y += ((ty - p.y) / d) * step;
        // Скорость для рисования: иначе герой скользит стоя, без шагов.
        p.vx = (p.x - ox0) / Math.max(dt, 1e-4);
        p.vy = (p.y - oy0) / Math.max(dt, 1e-4);
        p.facing = Math.atan2(ty - p.y, tx - p.x);
        p.animT += dt * 14;
      }
      h.alt = Math.min(1, Math.max(0, (h.t - 0.7) / 0.8));
      if (h.t > 0.9) {
        h.y -= 260 * dt;
        h.x += 20 * dt;
      }
      if (d < 12 || h.t > 2.4) {
        this.heli = null;
        this.heroHidden = false;
        p.iframes = 1.2;
        p.vx = 0;
        p.vy = 0;
        this.startWave(12);
      }
    }
    return false;
  },


  /** Палуба. Бой здесь ещё не конец. */
  enterShip(this: Sim): void {
    const placed = this.ship;
    this.ship = true;
    this.indoors = false;
    this.street = false;
    this.tunnel = false;
    this.ending = null;
    this.zoneR = 1;
    this.zonePhase = "idle";
    for (const bit of this.scenery) bit.alive = false;
    this.ponds.length = 0;
    this.covers = [];
    const rail = (x: number, y: number) => {
      this.covers.push({ alive: true, x, y, r: 14, hp: 9999, max: 9999, hit: 0, burn: 0, tree: false, wall: true, prop: -3 });
    };
    // Ограждение по краю нарисованной палубы: прямые борта и скошенный нос справа.
    for (const [x0, y0, x1, y1] of SHIP_RAILS) {
      const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 40));
      for (let i = 0; i <= n; i++) rail(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n);
    }
    for (const e of this.enemies) e.alive = false;
    if (!placed) {
      this.player.x = 0;
      this.player.y = -24;
      this.player.vx = 0;
      this.player.vy = 0;
    }
  },


  /** Приезд из туннеля: машина едет по полю и встаёт у бункера. */
  enterFieldDrive(this: Sim): void {
    this.showOutdoor();
    // Машина въезжает на край поля и высаживает героя: дальше она едет к бункеру под его прикрытием.
    this.arrival = { stage: "drive", t: 0, v: 120, where: "convoy" };
    this.groundWait = 1;
    this.convoy = null;
    // Машина въезжает на остров по мосту с юга.
    this.bridgeDown = false;
    this.bridgePhase = 0;
    this.bridgeT = 0;
    this.tunnelCar = { x: BRIDGE_X, y: BRIDGE_Y0 + 620, ang: -Math.PI / 2 };
    this.heroHidden = true;
    this.player.x = BRIDGE_X;
    this.player.y = BRIDGE_Y0 + 620;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.facing = -Math.PI / 2;
    this.player.iframes = 99;
  },


  holdDoor(this: Sim, dt: number, events: SimEvent[]): void {
    if (this.fieldCard) return;
    if (!this.bunkerWait) {
      this.bunkerWait = true;
      this.fixT = 0;
    }
    // Дверь свободна — механик сама идёт к ней и чинит, героя не ждёт.
    this.fixT += dt;
    if (this.fixT < DOOR_FIX_TIME) return;
    this.bunkerWait = false;
    this.fixT = 0;
    this.fieldCard = true;
    this.offerPicks(events);
    if (!this.offers.has(0)) this.leaveBunker();
  },


  /**
   * Ремонт двери для картинки: 0…0.5 — механик идёт к двери, до 1.5 — варит, до 1.8 — радуется.
   * Время в игре дольше (DOOR_FIX_TIME), чтобы сварку было видно.
   */
  doorFix(this: Sim): number {
    const t = this.fixT;
    if (t <= 0) return 0;
    if (t < 0.7) return (t / 0.7) * 0.5;
    if (t < 3.7) return 0.5 + (t - 0.7) / 3;
    return Math.min(1.8, 1.5 + ((t - 3.7) / (DOOR_FIX_TIME - 3.7)) * 0.3);
  },


  leaveBunker(this: Sim): void {
    this.fieldCard = false;
    this.stepOut();
    this.startWave(7);
  },


  /** Единственный вход в бункер: пролом в южной стене. */
  doorSpot(this: Sim): { x: number; y: number; } {
    const side = this.rng() < 0.5 ? -1 : 1;
    return { x: side * (16 + this.rng() * 30), y: BUNKER_B - 72 - this.rng() * 40 };
  },


  wallAt(this: Sim, x: number, y: number, solid = false): void {
    this.covers.push({ alive: true, x, y, r: WALL_R, hp: 9999, max: 9999, hit: 0, burn: 0, tree: false, wall: true, solid });
  },


  wallLine(this: Sim, x0: number, y0: number, x1: number, y1: number, gapX = 0, gapY = 0, gap = 0, solid = false): void {
    const d = Math.hypot(x1 - x0, y1 - y0);
    const n = Math.max(1, Math.round(d / WALL_STEP));
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n;
      const y = y0 + ((y1 - y0) * i) / n;
      if (gap > 0 && Math.hypot(x - gapX, y - gapY) < gap) continue;
      this.wallAt(x, y, solid);
    }
  },


  buildBunkerWalls(this: Sim): void {
    this.covers = [];
    for (const [x0, y0, x1, y1, gx, gy, gap] of BUNKER_WALL_LINES) this.wallLine(x0, y0, x1, y1, gx, gy, gap, true);
  },


  /** Прячем поле. Улица: дом сзади, бункер впереди. */
  enterStreet(this: Sim, seed: boolean): void {
    this.indoors = true;
    this.street = true;
    this.tunnel = false;
    this.ending = null;
    this.heroHidden = false;
    this.zoneR = 1;
    this.zonePhase = "idle";
    for (const bit of this.scenery) bit.alive = false;
    this.ponds.length = 0;
    this.ensureCity();
    if (seed && this.city && this.city.getaway >= 0) {
      const car = this.city.props[this.city.getaway];
      const main = this.city.roads[this.city.main];
      if (car && main) {
        // Машина героя стоит на парковке в центре города (у дороги), с пробитым колесом.
        const lot = this.city.lot;
        let sPark = 0;
        let bd = 1e9;
        for (let s = 0; s < main.len; s += 8) {
          const c = roadAt(main, s);
          const d = Math.hypot(c.x - lot.x, c.y - lot.y);
          if (d < bd) {
            bd = d;
            sPark = s;
          }
        }
        const c = roadAt(main, sPark);
        const lane = main.w * GETAWAY_LANE;
        car.x = c.x - c.ty * lane;
        car.y = c.y + c.tx * lane;
        car.ang = Math.atan2(c.ty, c.tx);
        car.drive = 0;
      }
      this.parkFix = -1;
      for (const g of this.city.gates) g.open = 0;
    }
    this.buildStreetWalls();
    this.bunkerWait = false;
    this.fixT = 0;
    if (!seed) {
      for (const e of this.enemies) e.alive = false;
      return;
    }
    for (const e of this.enemies) e.alive = false;
    this.waveSpawned = 0;
    this.player.vx = 0;
    this.player.vy = 0;
    const road = this.city?.roads[0];
    if (road) {
      const spot = roadAt(road, road.len * 0.08);
      this.player.x = spot.x;
      this.player.y = spot.y;
      this.player.facing = Math.atan2(-spot.y, -spot.x);
    }
    const inside = this.clampBox(this.player.x, this.player.y, PLAYER_R + 8);
    this.player.x = inside.x;
    this.player.y = inside.y;
    this.clearOfHouses(this.player);
    if (road) {
      const startS = road.len * 0.08;
      const kinds: EnemyKind[] = ["wisp", "wisp", "dart", "dart"];
      for (let i = 0; i < kinds.length; i++) {
        const s = Math.min(road.len - 80, startS + 1400 + i * 150);
        const c = roadAt(road, s);
        const side = i % 2 === 0 ? 1 : -1;
        const lane = 40 + (i % 2) * 46;
        const e = this.spawnEnemy(kinds[i]!, false, { x: c.x - c.ty * side * lane, y: c.y + c.tx * side * lane });
        if (!e) continue;
        this.clearOfHouses(e);
        const dx = e.x - this.player.x;
        const dy = e.y - this.player.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < 1080) {
          const box = this.clampBox(this.player.x + (dx / d) * 1200, this.player.y + (dy / d) * 1200, 36);
          e.x = box.x;
          e.y = box.y;
        }
      }
    }
  },


  buildStreetWalls(this: Sim): void {
    this.ensureCity();
    this.placeCityCovers();
  },


  ensureCity(this: Sim): void {
    if (this.city && this.city.gen === 4) return;
    this.city = generateCity(7, 800, 1000, 4);
  },


  /** Машины и баррикады становятся укрытиями. */
  placeCityCovers(this: Sim): void {
    const city = this.city;
    if (!city) return;
    this.covers = [];
    for (const p of city.props) p.covers = [];
    for (const sp of citySolids(city)) {
      const idx =
        this.covers.push({
          alive: true,
          x: sp.x,
          y: sp.y,
          r: sp.r,
          hp: sp.hp,
          max: sp.hp,
          hit: 0,
          burn: 0,
          tree: false,
          prop: sp.prop,
          ghost: sp.ghost,
        }) - 1;
      city.props[sp.prop]!.covers.push(idx);
    }
    this.blockFence();
  },


  /** Забор по краю. В воротах проход уже вырезан. */
  blockFence(this: Sim): void {
    const city = this.city;
    if (!city) return;
    for (const w of city.walls) {
      const len = Math.hypot(w.x1 - w.x0, w.y1 - w.y0);
      const n = Math.max(1, Math.round(len / 28));
      for (let i = 0; i <= n; i++) {
        const x = w.x0 + ((w.x1 - w.x0) * i) / n;
        const y = w.y0 + ((w.y1 - w.y0) * i) / n;
        this.covers.push({
          alive: true,
          x,
          y,
          r: 14,
          hp: 9999,
          max: 9999,
          hit: 0,
          burn: 0,
          tree: false,
          wall: true,
          prop: -1,
        });
      }
    }
  },


  clearOfHouses(this: Sim, body: { x: number; y: number }): void {
    for (let n = 0; n < 8; n++) {
      let hit = false;
      for (const c of this.covers) {
        if (!c.alive || !c.wall) continue;
        const dx = body.x - c.x;
        const dy = body.y - c.y;
        const need = c.r + 22;
        const d = Math.hypot(dx, dy) || 0.001;
        if (d >= need) continue;
        body.x += (dx / d) * (need - d + 4);
        body.y += (dy / d) * (need - d + 4);
        body.x *= 0.97;
        body.y *= 0.97;
        hit = true;
      }
      if (!hit) break;
    }
  },


  /** После города машина подъезжает, герой садится и уезжает в туннель. */
  startGetaway(this: Sim): void {
    const city = this.city;
    if (!city || city.getaway < 0) return;
    const car = city.props[city.getaway];
    const road = city.roads[city.main];
    if (!car || !road) return;
    const p = this.player;
    let s0 = 0;
    let bd = 1e9;
    for (let s = 0; s < road.len; s += 8) {
      const c = roadAt(road, s);
      const d = Math.hypot(c.x - car.x, c.y - car.y);
      if (d < bd) {
        bd = d;
        s0 = s;
      }
    }
    let sT = s0;
    bd = 1e9;
    for (let s = s0; s < road.len - 300; s += 8) {
      const c = roadAt(road, s);
      const d = Math.hypot(c.x - p.x, c.y - p.y);
      if (d < bd) {
        bd = d;
        sT = s;
      }
    }
    void sT;
    for (const e of this.enemies) e.alive = false;
    for (const ci of car.covers) if (this.covers[ci]) this.covers[ci]!.alive = false;
    p.iframes = 99;
    // Машина ждёт на месте: герой сам идёт к ней, садится — и только тогда она трогается.
    this.ending = { stage: "walk", t: 0, s: s0, v: 0, sT: s0, out: 0 };
  },


  stepGetaway(this: Sim, dt: number, events: SimEvent[]): void {
    const e = this.ending;
    const city = this.city;
    if (!e || !city || city.getaway < 0) return;
    const car = city.props[city.getaway];
    const road = city.roads[city.main];
    if (!car || !road) return;
    const p = this.player;
    const lane = road.w * GETAWAY_LANE;
    const place = (s: number) => {
      const c = roadAt(road, Math.max(0, Math.min(road.len, s)));
      // За концом дороги машина едет дальше по прямой — за край экрана.
      const over = Math.max(0, s - road.len);
      car.x = c.x - c.ty * lane + c.tx * over;
      car.y = c.y + c.tx * lane + c.ty * over;
      car.ang = Math.atan2(c.ty, c.tx);
    };
    e.t += dt;
    const exitGate = city.gates.find((g) => g.exit);
    if (e.stage === "arrive") {
      const rem = e.sT - e.s;
      const want = Math.min(680, Math.sqrt(2 * 520 * Math.max(0, rem)) + 26);
      e.v = Math.min(want, e.v + 560 * dt);
      e.s = Math.min(e.sT, e.s + e.v * dt);
      place(e.s);
      car.drive = e.v / 680;
      if (e.sT - e.s < 3) {
        e.stage = "walk";
        e.t = 0;
        e.v = 0;
        car.drive = 0;
      }
    } else if (e.stage === "walk") {
      // Идёт к водительской двери (там нарисована открытая дверь).
      const spot = carDoorSpot(car.x, car.y, car.ang);
<<<<<<< Updated upstream
      const tx = spot.x;
      const ty = spot.y;
=======
      // Машина в городе нарисована носом к нам: дверь на картинке ниже её точки на земле — встаём к ней.
      const tx = spot.x;
      const ty = spot.y + 22;
>>>>>>> Stashed changes
      const d = Math.hypot(tx - p.x, ty - p.y);
      const ux = d > 1 ? (tx - p.x) / d : 0;
      const uy = d > 1 ? (ty - p.y) / d : 0;
      let ax = 0;
      let ay = 0;
      for (const s of citySolids(city)) {
        if (!s.ghost || s.prop === city.getaway) continue;
        const ox = s.x - (p.x + ux * 24);
        const oy = s.y - (p.y + uy * 24);
        const od = Math.hypot(ox, oy) || 1;
        const reach = s.r + 48;
        if (od >= reach) continue;
        const k = (reach - od) / reach;
        ax -= (ox / od) * k;
        ay -= (oy / od) * k;
      }
      const mx = ux + ax * 2.1;
      const my = uy + ay * 2.1;
      const md = Math.hypot(mx, my) || 1;
      const step = Math.min(d, 200 * dt);
      if (d > 1) {
        const ox0 = p.x;
        const oy0 = p.y;
        p.x += (mx / md) * step;
        p.y += (my / md) * step;
        // Скорость для рисования: иначе герой скользит стоя, без шагов.
        p.vx = (p.x - ox0) / Math.max(dt, 1e-4);
        p.vy = (p.y - oy0) / Math.max(dt, 1e-4);
        p.facing = Math.atan2(my, mx);
        p.animT += dt * 16;
      }
      for (const s of citySolids(city)) {
        if (!s.ghost || s.prop === city.getaway) continue;
        const ox = p.x - s.x;
        const oy = p.y - s.y;
        const od = Math.hypot(ox, oy) || 1;
        const need = s.r + 18;
        if (od < need) {
          p.x = s.x + (ox / od) * need;
          p.y = s.y + (oy / od) * need;
        }
      }
      // Герой подходит — водительская дверь открыта.
      car.heroDoor = d < 46;
      if (d < 10 || e.t > 12) {
        events.push({ type: "sfx", name: "door" });
        e.stage = "board";
        e.t = 0;
        p.vx = 0;
        p.vy = 0;
      }
    } else if (e.stage === "board") {
      // Садится по кадрам (herocarin): тянется к двери, открывает, заносит ногу, ныряет внутрь, машет.
      p.vx = 0;
      p.vy = 0;
      car.heroDoor = e.t > 0.12 && e.t < CAR_IN * 0.85;
      if (e.t > CAR_IN) {
        this.heroHidden = true;
        p.x = car.x;
        p.y = car.y;
      }
      if (exitGate) exitGate.open = Math.min(1, exitGate.open + dt * 1.2);
      if (e.t > CAR_IN + 0.15) {
        e.stage = "leave";
        e.t = 0;
        e.bx = car.x;
        e.by = car.y;
        e.ba = car.ang;
        events.push({ type: "sfx", name: "levelup" });
      }
    } else {
      if (exitGate) exitGate.open = Math.min(1, exitGate.open + dt * 1.2);
      e.v = Math.min(780, e.v + 360 * dt);
      e.s += e.v * dt;
      place(e.s);
      // Первую секунду выруливает со своего места на полосу, без рывка.
      if (e.bx !== undefined && e.by !== undefined && e.ba !== undefined && e.t < 1) {
        const k = e.t * e.t * (3 - 2 * e.t);
        car.x = e.bx + (car.x - e.bx) * k;
        car.y = e.by + (car.y - e.by) * k;
        let da = car.ang - e.ba;
        da = Math.atan2(Math.sin(da), Math.cos(da));
        car.ang = e.ba + da * k;
      }
      car.drive = Math.min(1, e.v / 520);
      car.heroDoor = false;
      p.x = car.x;
      p.y = car.y;
      p.facing = car.ang;
      // У выезда камера останавливается: машина проезжает ворота и уходит вниз за экран,
      // потом экран плавно темнеет, как в кино, — и уже туннель.
      if (!this.camHold && e.s > road.len - 420) this.camHold = { x: car.x, y: car.y };
      if (this.camHold) e.out += dt;
      if (e.out > 0.55) this.fade = Math.min(1, this.fade + dt / 0.9);
      if (this.fade >= 1) {
        this.ending = null;
        this.heroHidden = false;
        this.camHold = null;
        car.drive = 0;
        car.heroDoor = false;
        this.startWave(3);
      }
    }
  },


  /** Затор: машина поперёк, зомби только из тёмного конца. */
  enterTunnel(this: Sim): void {
    // Бульдозер стоит у стены носом к завалу; завал на месте.
    this.dozer = { y: DOZER_Y, open: 0, moving: false, shake: 0, strain: 0, done: 0, coverY: DOZER_Y };
    this.jam = TUNNEL_JAM.map((j) => ({ x: j.x, y: j.y, ang: j.ang, z: 0, roll: 0, squash: 0, t: -1, jig: 0 }));
    this.indoors = true;
    this.street = false;
    this.tunnel = true;
    this.ending = null;
    this.zoneR = 1;
    this.zonePhase = "idle";
    for (const bit of this.scenery) bit.alive = false;
    this.ponds.length = 0;
    this.covers = [];
    this.wallLine(TUNNEL_L, TUNNEL_T, TUNNEL_L, TUNNEL_DEEP);
    this.wallLine(TUNNEL_R, TUNNEL_T, TUNNEL_R, TUNNEL_DEEP);
    for (const c of this.covers) c.prop = -3;
    // Пробка: по два круга на каждую машину — чтобы стрелять и прятаться за ней.
    for (const j of TUNNEL_JAM) {
      const sp = SPEC[j.type]!;
      const span = sp.len * 0.28;
      for (const k of [-1, 1]) {
        this.covers.push({ alive: true, x: j.x + Math.cos(j.ang) * span * k, y: j.y + Math.sin(j.ang) * span * k * 0.55, r: 18, hp: 9999, max: 9999, hit: 0, burn: 0, tree: false, wall: true, prop: -2 });
      }
    }
    // Сплошной ряд у подножия завала: дорога перекрыта целиком, сверху никто не приходит.
    for (let x = TUNNEL_L + 22; x <= TUNNEL_R - 22; x += 26) {
      this.covers.push({ alive: true, x, y: TUNNEL_PILE - 22, r: 17, hp: 9999, max: 9999, hit: 0, burn: 0, tree: false, wall: true, prop: -2 });
    }
    // Брошенные машины у стен: круги вдоль корпуса, сжатые по y, как у машин города в 3/4.
    // У каждой машины свой номер (prop): зомби обходят машину целиком, а не все машины туннеля разом.
    for (const [ci, car] of TUNNEL_PARKED.entries()) {
      const sp = SPEC[car.type]!;
      const n = sp.len > 140 ? 3 : 2;
      const r = sp.wid * 0.4;
      const span = sp.len * 0.5 - r - 2;
      for (let i = 0; i < n; i++) {
        const k = (i / (n - 1)) * 2 - 1;
        this.covers.push({ alive: true, x: car.x + Math.cos(car.ang) * span * k, y: car.y + Math.sin(car.ang) * span * k * 0.55, r, hp: 9999, max: 9999, hit: 0, burn: 0, tree: false, wall: true, prop: -10 - ci });
      }
    }
    // Бульдозер — не призрак: сквозь него не пройти ни герою, ни зомби.
    this.placeDozerCovers();
    this.bunkerWait = false;
    this.fixT = 0;
    for (const e of this.enemies) e.alive = false;
    this.waveSpawned = 0;
    this.arrival = { stage: "drive", t: 0, v: 90, where: "tunnel" };
    this.tunnelCar = { x: 0, y: TUNNEL_B + 36, ang: -Math.PI / 2 };
    this.heroHidden = true;
    this.player.x = 0;
    this.player.y = TUNNEL_B + 36;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.facing = -Math.PI / 2;
    this.player.iframes = 99;
  },


  stepArrival(this: Sim, dt: number, events: SimEvent[]): void {
    const ride = this.arrival;
    const car = this.tunnelCar;
    if (!ride || !car) return;
    const p = this.player;
    ride.t += dt;
    if (ride.where === "tunnel" && ride.stage === "approach") {
      const nx = -Math.sin(car.ang);
      const ny = Math.cos(car.ang);
      const side = (p.x - car.x) * nx + (p.y - car.y) * ny >= 0 ? 1 : -1;
      const tx = car.x + nx * side * 36;
      const ty = car.y + ny * side * 36;
      const d = Math.hypot(tx - p.x, ty - p.y) || 1;
      if (d > 8) {
        const step = Math.min(d, 280 * dt);
        const ox0 = p.x;
        const oy0 = p.y;
        p.x += ((tx - p.x) / d) * step;
        p.y += ((ty - p.y) / d) * step;
        // Скорость для рисования: иначе герой скользит стоя, без шагов.
        p.vx = (p.x - ox0) / Math.max(dt, 1e-4);
        p.vy = (p.y - oy0) / Math.max(dt, 1e-4);
        p.facing = Math.atan2(ty - p.y, tx - p.x);
        p.animT += dt * 16;
      }
      car.door = d < 50;
      if (d < 12 || ride.t > 6) {
        ride.stage = "sit";
        ride.t = 0;
        p.vx = 0;
        p.vy = 0;
      }
      return;
    }
    if (ride.where === "tunnel" && ride.stage === "sit") {
      if (ride.t > 0.15) this.heroHidden = true;
      car.door = ride.t < 0.2;
      p.x = car.x;
      p.y = car.y;
      // Завал сдвинут — едем вперёд, к острову, без разворота.
      const forward = this.dozer.open >= 1;
      const turn = forward ? 0 : Math.min(1, ride.t / 0.55);
      car.ang = -Math.PI / 2 + Math.PI * turn;
      p.facing = car.ang;
      if (ride.t > 0.7) {
        ride.stage = "depart";
        ride.t = 0;
        ride.v = 70;
        car.ang = forward ? -Math.PI / 2 : Math.PI / 2;
        events.push({ type: "sfx", name: "levelup" });
      }
      return;
    }
    if (ride.where === "tunnel" && ride.stage === "depart") {
      this.heroHidden = true;
      car.door = false;
      ride.v = Math.min(340, ride.v + 260 * dt);
      if (this.dozer.open >= 1) {
        // Вперёд сквозь расчищенный проезд, в темноту — и затемнение, как при выезде из города.
        car.y -= ride.v * dt;
        car.ang = -Math.PI / 2;
        p.x = car.x;
        p.y = car.y;
        p.facing = car.ang;
        if (car.y < TUNNEL_PILE - 40) {
          this.camHold ??= { x: car.x, y: TUNNEL_PILE + 40 };
          this.fade = Math.min(1, this.fade + dt / 0.8);
        }
        if (this.fade >= 1) {
          this.camHold = null;
          this.startWave(4);
        }
        return;
      }
      car.y += ride.v * dt;
      car.ang = Math.PI / 2;
      p.x = car.x;
      p.y = car.y;
      p.facing = car.ang;
      if (car.y > TUNNEL_B + 70) this.startWave(4);
      return;
    }
    // В туннеле машина подъезжает к самому завалу: дальше дороги нет.
    const stopY = ride.where === "field" ? 230 : ride.where === "convoy" ? CONVOY_Y0 : TUNNEL_PILE + 82;
    if (ride.stage === "drive") {
      // Земля поля ещё рисуется — стоим под затемнением (не дольше 2 с), чтобы потом ехать без рывков.
      if (ride.where !== "tunnel" && ride.v < 121 && this.groundWait > 0 && ride.t < 2) {
        p.x = car.x;
        p.y = car.y;
        return;
      }
      ride.v = Math.min(340, ride.v + 260 * dt);
      car.y = Math.max(stopY, car.y - ride.v * dt);
      p.x = car.x;
      p.y = car.y;
      p.facing = -Math.PI / 2;
      if (car.y <= stopY + 0.5) {
        ride.stage = "stop";
        ride.t = 0;
        events.push({ type: "sfx", name: "levelup" });
      }
    } else if (ride.stage === "stop") {
      p.x = car.x;
      p.y = car.y;
      car.door = ride.t > 0.2;
      if (ride.t > 0.4) {
        ride.stage = "out";
        ride.t = 0;
        this.heroHidden = false;
      }
    } else if (ride.stage === "out") {
      // Выходит по кадрам посадки задом наперёд: машет, вылезает, ставит ногу — и только потом идёт.
      if (ride.t < CAR_IN) {
        car.door = ride.t < CAR_IN * 0.85;
        const spot = carDoorSpot(car.x, car.y, car.ang);
        p.x = spot.x;
        p.y = spot.y;
        p.vx = 0;
        p.vy = 0;
        return;
      }
      // Дверь открыта, пока герой выходит, потом захлопывается.
      car.door = false;
      const tx = car.x - 48;
      const ty = car.y + 6;
      const d = Math.hypot(tx - p.x, ty - p.y) || 1;
      if (d > 4) {
        const step = Math.min(d, 150 * dt);
        const ox0 = p.x;
        const oy0 = p.y;
        p.x += ((tx - p.x) / d) * step;
        p.y += ((ty - p.y) / d) * step;
        // Скорость для рисования: иначе герой скользит стоя, без шагов.
        p.vx = (p.x - ox0) / Math.max(dt, 1e-4);
        p.vy = (p.y - oy0) / Math.max(dt, 1e-4);
        p.facing = Math.atan2(ty - p.y, tx - p.x);
        p.animT += dt * 14;
      }
      if (d < 8 || ride.t > CAR_IN + 1.3) {
        car.door = false;
        if (ride.where === "field") {
          ride.stage = "door";
          ride.t = 0;
          p.iframes = 99;
        } else if (ride.where === "convoy") {
          this.arrival = null;
          this.heroHidden = false;
          car.door = false;
          p.iframes = 0.8;
          p.vx = 0;
          p.vy = 0;
          p.facing = -Math.PI / 2;
          // Сначала — мост: по нему за машиной идут зомби, его надо взорвать.
          if (!this.bridgeDown) this.startBridge(events);
          else this.startConvoy();
        } else {
          this.arrival = null;
          this.heroHidden = false;
          car.door = false;
          p.iframes = 0.6;
          p.vx = 0;
          p.vy = 0;
          p.facing = -Math.PI / 2;
          this.spawnMg(0, 120);
          // Первые зомби уже идут следом из-за нижнего края экрана.
          const kinds: EnemyKind[] = ["wisp", "dart", "wisp", "dart"];
          for (const kind of kinds) this.spawnEnemy(kind, false, this.tunnelSpot());
        }
      }
    } else if (ride.stage === "door") {
      // Дверь открылась: её стена больше не мешает зайти.
      for (const c of this.covers) if (c.prop === -21) c.alive = false;
      const tx = BUNKER_X - 48;
      const ty = BUNKER_Y + 22;
      const d = Math.hypot(tx - p.x, ty - p.y) || 1;
      if (d > 6) {
        const step = Math.min(d, 210 * dt);
        const ox0 = p.x;
        const oy0 = p.y;
        p.x += ((tx - p.x) / d) * step;
        p.y += ((ty - p.y) / d) * step;
        // Скорость для рисования: иначе герой скользит стоя, без шагов.
        p.vx = (p.x - ox0) / Math.max(dt, 1e-4);
        p.vy = (p.y - oy0) / Math.max(dt, 1e-4);
        p.facing = Math.atan2(ty - p.y, tx - p.x);
        p.animT += dt * 14;
      }
      if (d < 12 || ride.t > 4.5) {
        this.enterBunker(false);
        p.x = 0;
        p.y = BUNKER_B - 78;
        p.vx = 0;
        p.vy = 0;
        p.facing = -Math.PI / 2;
        p.moveAng = -Math.PI / 2;
        ride.stage = "inside";
        ride.t = 0;
      }
    } else {
      const ty = 80;
      const d = p.y - ty;
      if (d > 8) {
        const step = Math.min(d, 170 * dt);
        p.y -= step;
        p.vx = 0;
        p.vy = -step / Math.max(dt, 1e-4);
        p.facing = -Math.PI / 2;
        p.animT += dt * 14;
      }
      if (d <= 8 || ride.t > 3.4) {
        this.arrival = null;
        this.heroHidden = false;
        // Без неуязвимости после входа: иначе герой мигает, хотя его никто не бил.
        p.iframes = 0;
        p.vx = 0;
        p.vy = 0;
        p.facing = -Math.PI / 2;
      }
    }
  },


  tunnelSpot(this: Sim): { x: number; y: number; } {
    // Сверху завал — зомби идут только снизу, со стороны въезда.
    // Появляются за нижним краем экрана и сами входят в кадр, а не возникают на виду.
    const p = this.player;
    const edge = this.viewBottom > p.y ? this.viewBottom : p.y + 480;
    return { x: (this.rng() - 0.5) * 150, y: Math.max(edge, p.y + 150) + 60 + this.rng() * 70 };
  },


  enterBunker(this: Sim, seed: boolean): void {
    this.indoors = true;
    this.street = false;
    this.tunnel = false;
    this.zoneR = 1;
    this.zonePhase = "idle";
    for (const bit of this.scenery) bit.alive = false;
    this.ponds.length = 0;
    this.buildBunkerWalls();
    this.bunkerWait = false;
    this.fixT = 0;
    this.fieldCard = false;
    if (seed) {
      this.ration = true;
      this.crate = true;
      this.gunL = true;
      this.gunR = true;
    }
    if (!seed) {
      for (const e of this.enemies) e.alive = false;
      return;
    }
    for (const e of this.enemies) e.alive = false;
    this.waveSpawned = 0;
    this.player.x = 0;
    this.player.y = 40;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.facing = Math.PI / 2;
    const spots: Array<[number, number, EnemyKind]> = [
      [-34, BUNKER_B - 140, "wisp"],
      [38, BUNKER_B - 160, "dart"],
      [-160, BUNKER_B - 270, "wisp"],
      [168, BUNKER_B - 290, "dart"],
    ];
    for (const [x, y, kind] of spots) this.spawnEnemy(kind, false, { x, y });
  },


  showOutdoor(this: Sim): void {
    this.indoors = false;
    this.street = false;
    this.tunnel = false;
    this.ship = false;
    if (!this.scenery.length) this.plantScenery();
    for (const bit of this.scenery) {
      bit.alive = bit.k === 7 || bit.max > 0;
      if (bit.max > 0) bit.hp = bit.max;
    }
    this.plantPonds();
    this.placeCovers();
  },


  stepOut(this: Sim): void {
    for (const e of this.enemies) e.alive = false;
    this.showOutdoor();
    // У двери, перед зданием (само здание — стена).
    this.player.x = BUNKER_X - 48;
    this.player.y = BUNKER_Y + 70;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.facing = Math.PI / 2;
    this.player.moveAng = Math.PI / 2;
    this.exitWalk = 1.15;
    this.toss(this.player.x, this.player.y, 8, 170, 160, 140);
  },
};

export type LocationsApi = typeof locationsMethods;

/** Куда идти к двери вертолёта: обходим корпус и хвост, подходим спереди (снизу экрана). */
function heliPath(hx: number, hy: number, x: number, y: number): [number, number] {
  const dx = x - hx;
  const s = dx < 0 ? -1 : 1;
  // Уже стоим перед дверью — заходим.
  if (Math.abs(dx) <= 16 && y >= hy - 4) return [hx, hy];
  if (y < hy + 30) {
    // За вертолётом или на линии полозьев: сперва в сторону, потом вперёд.
    if (Math.abs(dx) < 185) return [hx + s * 195, y];
    return [hx + s * 195, hy + 55];
  }
  // Спереди: выходим к точке перед дверью, затем прямо к двери.
  if (Math.abs(dx) > 14) return [hx, hy + 42];
  return [hx, hy];
}
