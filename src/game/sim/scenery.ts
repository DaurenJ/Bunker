import { coversNear, arenaShape, CINEMA_X, CINEMA_Y, SCREEN_HALF, SCREEN_TOP, SCREEN_BOTTOM, inCinemaZone, type Enemy, type Cover, type SceneryBit } from "./shared";
import type { Sim } from "./core";
import { FlowField } from "./flow";

// Декорации, укрытия, деревья, пруды, кинотеатр

/** Рабочий список для обхода машин (без новых массивов каждый кадр). */
const clump: Cover[] = [];
const nearShove: Cover[] = [];
const nearSteer: Cover[] = [];
const nearHit: Cover[] = [];
export const sceneryMethods = {

  /** Если зомби застрял в машине или стене, сдвигает его вбок. К герою он не прыгает. */
  loose(this: Sim, e: Enemy, p: { x: number; y: number }, dt: number): void {
    if (e.boss || e.prize || e.kind === "ape" || e.kind === "block" || e.atk !== 0) {
      e.prevX = e.x;
      e.prevY = e.y;
      e.lag = 0;
      return;
    }
    const moved = Math.hypot(e.x - e.prevX, e.y - e.prevY);
    const dx = p.x - e.x;
    const dy = p.y - e.y;
    const far = Math.hypot(dx, dy);
    if (far > 130 && moved < 20 * dt) e.lag += dt;
    else e.lag = Math.max(0, e.lag - dt);
    if (e.lag > 0.85 && far > 1) {
      const side = (e.gid & 1) === 0 ? -1 : 1;
      const step = 42;
      e.x += (-dy / far) * side * step;
      e.y += (dx / far) * side * step;
      if (this.indoors) {
        const c = this.clampBox(e.x, e.y, e.r + 8, true);
        e.x = c.x;
        e.y = c.y;
      }
      this.shoveCover(e, e.r);
      e.heading = Math.atan2(p.y - e.y, p.x - e.x);
      e.lag = 0;
    }
    e.prevX = e.x;
    e.prevY = e.y;
  },


  /**
   * Зомби обходят машины целиком, а не тычутся в них.
   * Машина — цепочка кругов; смотрим на всю машину поперёк пути и идём к её ближнему краю.
   * Сторону обхода запоминаем, пока обходим ту же машину, — иначе зомби дёргается туда-сюда.
   */
  steerAround(this: Sim, e: Enemy, tx: number, ty: number): [number, number] {
    if (!this.street && !this.tunnel) return [tx, ty];
    const sp = Math.hypot(tx, ty);
    if (sp < 4) return [tx, ty];
    const hx = tx / sp;
    const hy = ty / sp;
    // В городе — по карте путей: она знает про дома и тупики, обходит всё сразу.
    const city = this.city;
    if (this.street && city) {
      const p = this.player;
      const ax = p.x - e.x;
      const ay = p.y - e.y;
      const far = Math.hypot(ax, ay);
      if (far > 60 && (ax * hx + ay * hy) / far > 0.3) {
        let flow = this.flow;
        if (!flow || flow.w !== Math.ceil((city.hw * 2) / 20) + 4 || flow.h !== Math.ceil((city.hh * 2) / 20) + 4) flow = this.flow = new FlowField(city.hw, city.hh);
        flow.update(this.covers, p.x, p.y, p.time);
        const d = flow.dir(e.x, e.y);
        if (d) return [d[0] * sp, d[1] * sp];
      }
    }
    const px = -hy;
    const py = hx;
    const look = e.r + 90;
    let block: Cover | null = null;
    let near = 1e9;
    for (const c of coversNear(this.covers, e.x, e.y, look, nearSteer)) {
      if (c.prop === undefined) continue;
      const dx = c.x - e.x;
      const dy = c.y - e.y;
      const reach = look + c.r;
      if (dx * dx + dy * dy > reach * reach) continue;
      const ahead = dx * hx + dy * hy;
      if (ahead < -c.r * 0.3) continue;
      const side = dx * px + dy * py;
      if (Math.abs(side) > c.r + e.r + 6) continue;
      if (ahead < near) {
        near = ahead;
        block = c;
      }
    }
    if (!block) {
      e.detour = 0;
      e.detourProp = -1;
      return [tx, ty];
    }
    // Препятствие целиком: машина и всё, что стоит к ней вплотную (другие машины, завалы),
    // если между ними зомби не протиснуться. Иначе он лезет в «карман» между ними и застревает.
    const near2 = 320 * 320;
    const pool = clump;
    pool.length = 0;
    for (const c of coversNear(this.covers, e.x, e.y, 320, nearSteer)) {
      if (c.prop === undefined) continue;
      const dx = c.x - e.x;
      const dy = c.y - e.y;
      if (dx * dx + dy * dy < near2) pool.push(c);
    }
    let lo = 1e9;
    let hi = -1e9;
    let prop = block.prop ?? -1;
    let n = 0;
    const grab = (c: Cover) => {
      const s = (c.x - e.x) * px + (c.y - e.y) * py;
      if (s - c.r < lo) lo = s - c.r;
      if (s + c.r > hi) hi = s + c.r;
      if ((c.prop ?? -1) < prop) prop = c.prop ?? -1;
    };
    // Сначала вся машина, потом всё, что к ней прилегает (обход в ширину).
    for (let i = 0; i < pool.length; i++) {
      const c = pool[i]!;
      if (c.prop !== block.prop) continue;
      pool[i] = pool[n]!;
      pool[n++] = c;
    }
    for (let i = 0; i < n; i++) grab(pool[i]!);
    const squeeze = e.r * 2 + 4;
    for (let head = 0; head < n; head++) {
      const a = pool[head]!;
      for (let i = n; i < pool.length; i++) {
        const c = pool[i]!;
        const need = a.r + c.r + squeeze;
        const dx = c.x - a.x;
        const dy = c.y - a.y;
        if (dx * dx + dy * dy > need * need) continue;
        pool[i] = pool[n]!;
        pool[n++] = c;
        grab(c);
      }
    }
    const gap = e.r + 10;
    const left = hi + gap;
    const right = lo - gap;
    if (e.detourProp !== prop || e.detour === 0) {
      const d = left + right;
      e.detour = Math.abs(d) < 6 ? ((e.gid & 1) === 0 ? -1 : 1) : d < 0 ? 1 : -1;
      e.detourProp = prop;
    }
    const off = e.detour > 0 ? left : right;
    const ahead = Math.max(e.r * 0.6, near);
    const wx = hx * ahead + px * off;
    const wy = hy * ahead + py * off;
    const wl = Math.hypot(wx, wy) || 1;
    return [(wx / wl) * sp, (wy / wl) * sp];
  },


  shoveCover(this: Sim, body: { x: number; y: number; vx: number; vy: number }, rad: number): void {
    for (const c of coversNear(this.covers, body.x, body.y, rad, nearShove)) {
      const dx = body.x - c.x;
      const dy = body.y - c.y;
      const d = Math.hypot(dx, dy) || 0.001;
      const need = c.r + rad;
      if (d >= need) continue;
      const nx = dx / d;
      const ny = dy / d;
      body.x = c.x + nx * need;
      body.y = c.y + ny * need;
      const vn = body.vx * nx + body.vy * ny;
      if (vn < 0) {
        body.vx -= vn * nx;
        body.vy -= vn * ny;
      }
      body.vx += -ny * 40;
      body.vy += nx * 40;
    }
    for (const bit of this.scenery) {
      if (!bit.alive) continue;
      if (bit.k === 7) {
        this.shoveScreen(body, bit, rad);
        continue;
      }
      const dx = body.x - bit.x;
      const dy = body.y - bit.y;
      const need = this.sceneryR(bit) + rad;
      if (Math.abs(dx) > need || Math.abs(dy) > need) continue;
      const d = Math.hypot(dx, dy) || 0.001;
      if (d >= need) continue;
      const nx = dx / d;
      const ny = dy / d;
      body.x = bit.x + nx * need;
      body.y = bit.y + ny * need;
      const vn = body.vx * nx + body.vy * ny;
      if (vn < 0) {
        body.vx -= vn * nx;
        body.vy -= vn * ny;
      }
    }
    this.shovePond(body, rad);
  },


  plantPonds(this: Sim): void {
    const have = this.ponds[0];
    if (this.ponds.length === 1 && have && have.rx > 140) return;
    this.ponds.length = 0;
    // Без поворота: нарисованное озеро ровное, края столкновения совпадают с картинкой.
    this.ponds.push({ x: 540, y: -280, rx: 176, ry: 118, rot: 0 });
    this.clearPondShore();
  },


  /** Убираем кусты, камни, заборы и деревья с берега и из воды: отодвигаем от пруда наружу. */
  clearPondShore(this: Sim): void {
    const push = (o: { x: number; y: number }, pad: number) => {
      for (const p of this.ponds) {
        const dx = o.x - p.x;
        const dy = o.y - p.y;
        const q = Math.hypot(dx / (p.rx + pad), dy / (p.ry + pad));
        if (q >= 1) continue;
        // в самом центре — просто вниз
        const k = q < 0.01 ? 0 : 1 / q;
        o.x = p.x + (q < 0.01 ? 0 : dx * k);
        o.y = p.y + (q < 0.01 ? p.ry + pad : dy * k);
      }
    };
    for (const bit of this.scenery) if (bit.k !== 7 && bit.k !== 8) push(bit, 46 + 30 * bit.s);
    for (const c of this.covers) push(c, c.r + 48);
  },


  /** Пруд виден только на открытой местности: на улице, в туннеле, бункере и на палубе его нет — и сталкиваться не с чем. */
  pondsLive(this: Sim): boolean {
    return !this.street && !this.tunnel && !this.ship && !this.indoors;
  },


  shovePond(this: Sim, body: { x: number; y: number; vx: number; vy: number }, rad: number): void {
    if (!this.pondsLive()) return;
    for (const p of this.ponds) {
      const dx = body.x - p.x;
      const dy = body.y - p.y;
      const cs = Math.cos(-p.rot);
      const sn = Math.sin(-p.rot);
      const lx = dx * cs - dy * sn;
      const ly = dx * sn + dy * cs;
      const rx = p.rx + rad;
      const ry = p.ry + rad;
      const q = Math.hypot(lx / rx, ly / ry);
      if (q >= 1 || q < 0.001) continue;
      const ox = lx / q;
      const oy = ly / q;
      const wx = ox * cs + oy * sn;
      const wy = -ox * sn + oy * cs;
      body.x = p.x + wx;
      body.y = p.y + wy;
      const d = Math.hypot(wx, wy) || 1;
      const unx = wx / d;
      const uny = wy / d;
      const vn = body.vx * unx + body.vy * uny;
      if (vn < 0) {
        body.vx -= vn * unx;
        body.vy -= vn * uny;
      }
    }
  },


  plantScenery(this: Sim): void {
    if (!this.scenery.length) {
      const rnd = (i: number) => {
        const n = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
        return n - Math.floor(n);
      };
      for (let i = 0; i < 64; i++) {
        const a = rnd(i) * Math.PI * 2;
        const rad = (460 + rnd(i + 80) * 1000) * arenaShape(a);
        this.scenery.push({
          x: Math.cos(a) * rad,
          y: Math.sin(a) * rad * 0.92,
          k: i % 7,
          s: 0.75 + rnd(i + 20) * 0.7,
          hit: 0,
          burn: 0,
          hp: 1,
          max: 1,
          alive: true,
        });
      }
      for (const bit of this.scenery) {
        bit.max = this.sceneryHp(bit.k);
        bit.hp = bit.max;
        bit.alive = true;
      }
      this.placeCinema();
      this.clearCinemaLot();
      return;
    }
    this.placeCinema();
    for (const bit of this.scenery) {
      bit.hit = 0;
      bit.burn = 0;
      bit.hp = bit.max || this.sceneryHp(bit.k);
      bit.max = bit.hp;
      bit.alive = true;
    }
    this.clearCinemaLot();
  },


  placeCinema(this: Sim): void {
    const x = CINEMA_X;
    const y = CINEMA_Y;
    let bit = this.scenery.find((item) => item.k === 7);
    if (!bit) {
      const hp = this.sceneryHp(7);
      bit = { x, y, k: 7, s: 1, hit: 0, burn: 0, hp, max: hp, alive: true };
      this.scenery.push(bit);
    } else {
      bit.x = x;
      bit.y = y;
      bit.alive = true;
    }
    this.placeSeats(x, y);
  },


  placeSeats(this: Sim, cx: number, cy: number): void {
    const spots: { x: number; y: number }[] = [];
    for (let row = 0; row < 4; row++) {
      const by = cy + 28 + row * 30;
      spots.push({ x: cx - 72, y: by });
      spots.push({ x: cx + 72, y: by });
    }
    const seats = this.scenery.filter((bit) => bit.k === 8);
    if (seats.length === spots.length) {
      seats.forEach((bit, i) => {
        const spot = spots[i]!;
        bit.x = spot.x;
        bit.y = spot.y;
      });
      return;
    }
    for (let i = this.scenery.length - 1; i >= 0; i--) if (this.scenery[i]!.k === 8) this.scenery.splice(i, 1);
    const hp = this.sceneryHp(8);
    for (const spot of spots) {
      this.scenery.push({ x: spot.x, y: spot.y, k: 8, s: 1, hit: 0, burn: 0, hp, max: hp, alive: true });
    }
  },


  touchScreen(this: Sim, bit: SceneryBit, x: number, y: number, rad: number): boolean {
    return x > bit.x - SCREEN_HALF - rad && x < bit.x + SCREEN_HALF + rad && y > bit.y - SCREEN_TOP - rad && y < bit.y - SCREEN_BOTTOM + rad;
  },


  /** Стоит ли экран кинотеатра (он есть только в поле). */
  cinemaUp(this: Sim): boolean {
    for (const bit of this.scenery) if (bit.k === 7 && bit.alive) return true;
    return false;
  },

  shoveScreen(this: Sim, body: { x: number; y: number; vx: number; vy: number }, bit: SceneryBit, rad: number): void {
    const left = bit.x - SCREEN_HALF - rad;
    const right = bit.x + SCREEN_HALF + rad;
    const top = bit.y - SCREEN_TOP - rad;
    const bottom = bit.y - SCREEN_BOTTOM + rad;
    if (body.x <= left || body.x >= right || body.y <= top || body.y >= bottom) return;
    const dl = body.x - left;
    const dr = right - body.x;
    const dt = body.y - top;
    const db = bottom - body.y;
    const m = Math.min(dl, dr, dt, db);
    if (m === dl) {
      body.x = left;
      if (body.vx > 0) body.vx = 0;
    } else if (m === dr) {
      body.x = right;
      if (body.vx < 0) body.vx = 0;
    } else if (m === dt) {
      body.y = top;
      if (body.vy > 0) body.vy = 0;
    } else {
      body.y = bottom;
      if (body.vy < 0) body.vy = 0;
    }
  },


  clearCinemaLot(this: Sim): void {
    const lot = this.scenery.find((item) => item.k === 7);
    if (!lot) return;
    for (const other of this.scenery) {
      if (other === lot || other.k === 7 || other.k === 8) continue;
      if (Math.hypot(other.x - lot.x, other.y - lot.y) < 280 || inCinemaZone(other.x, other.y, 20)) other.alive = false;
    }
    // Деревья и укрытия перед экраном тоже убираем — ничего не должно его закрывать.
    for (const c of this.covers) if (inCinemaZone(c.x, c.y, 40)) c.alive = false;
  },


  sceneryHp(this: Sim, k: number): 90 | 36 | 110 | 18 | 54 | 42 {
    if (k === 8) return 36;
    if (k === 7) return 110;
    if (k === 2 || k === 3) return 90;
    if (k === 4) return 18;
    if (k === 5) return 36;
    if (k === 6) return 54;
    return 42;
  },


  sceneryR(this: Sim, bit: SceneryBit): number {
    if (bit.k === 8) return 20;
    if (bit.k === 7) return 0;
    if (bit.k === 6) return 20 * bit.s;
    if (bit.k === 4) return 8 * bit.s;
    if (bit.k === 5) return 9;
    if (bit.k === 2 || bit.k === 3) return 13 * bit.s;
    return 15 * bit.s;
  },


  wood(this: Sim, k: number): boolean {
    return k === 0 || k === 1 || k === 4 || k === 6 || k === 8;
  },


  stirScenery(this: Sim, dt: number, eat = false): void {
    const lit = this.flameT > 0;
    const cosA = Math.cos(this.flameAng);
    const sinA = Math.sin(this.flameAng);
    for (const bit of this.scenery) {
      if (!bit.alive) continue;
      bit.hit = Math.max(0, bit.hit - dt);
      if (bit.burn > 0 && bit.k !== 7) {
        bit.burn -= dt;
        bit.hp -= (this.wood(bit.k) ? 22 : 8) * dt;
        if (bit.hp <= 0) {
          this.breakScenery(bit);
          continue;
        }
        if (this.rng() < dt * 7) this.burst(bit.x, bit.y - 16 * bit.s, 1, 255, 120 + this.rng() * 80, 30, 0.32, 36);
      }
      if (!lit) continue;
      const dx = bit.x - this.flameX;
      const dy = bit.y - this.flameY;
      const dist = Math.hypot(dx, dy);
      const reach = this.flameReach + 16 * bit.s;
      if (dist > reach || dist < 18 || bit.k === 7) continue;
      if ((dx / dist) * cosA + (dy / dist) * sinA < this.flameDot) continue;
      bit.burn = Math.max(bit.burn, this.wood(bit.k) ? 2.6 : 1.5);
      bit.hit = Math.max(bit.hit, 0.16);
    }
    if (lit) {
      for (const c of this.covers) {
        if (!c.alive) continue;
        const dx = c.x - this.flameX;
        const dy = c.y - this.flameY;
        const dist = Math.hypot(dx, dy);
        if (dist > this.flameReach + c.r || dist < 18) continue;
        if ((dx / dist) * cosA + (dy / dist) * sinA < this.flameDot) continue;
        c.burn = Math.max(c.burn, 2.2);
        c.hit = Math.max(c.hit, 0.16);
        // В городе загорается сам предмет: машина, скамейка, киоск — горят ещё несколько секунд.
        const cp = this.city && c.prop !== undefined && c.prop >= 0 ? this.city.props[c.prop] : undefined;
        if (cp && cp.role !== "getaway") cp.burnT = Math.max(cp.burnT ?? 0, 6);
      }
    }
    if (this.city) for (const cp of this.city.props) if (cp.burnT && cp.burnT > 0) cp.burnT = Math.max(0, cp.burnT - dt);
    for (const c of this.covers) {
      if (!c.alive) continue;
      c.hit = Math.max(0, c.hit - dt);
      if (c.burn > 0) {
        c.burn -= dt;
        if (c.tree && eat) {
          c.hp -= 26 * dt;
          if (c.hp <= 0) this.fellTree(c);
        }
        if (c.alive && this.rng() < dt * 6) this.burst(c.x, c.y - c.r, 1, 255, 110, 30, 0.3, 30);
      }
    }
  },


  hitPond(this: Sim, x: number, y: number, rad: number): boolean {
    if (!this.pondsLive()) return false;
    for (const p of this.ponds) {
      const dx = x - p.x;
      const dy = y - p.y;
      const cs = Math.cos(-p.rot);
      const sn = Math.sin(-p.rot);
      const lx = dx * cs - dy * sn;
      const ly = dx * sn + dy * cs;
      if ((lx / (p.rx + rad)) ** 2 + (ly / (p.ry + rad)) ** 2 < 1) return true;
    }
    return false;
  },


  hitScenery(this: Sim, x: number, y: number, rad: number, dmg: number): boolean {
    for (const bit of this.scenery) {
      if (!bit.alive) continue;
      if (bit.k === 7) {
        if (this.touchScreen(bit, x, y, rad)) return true;
        continue;
      }
      const need = this.sceneryR(bit) + rad;
      const dx = x - bit.x;
      const dy = y - bit.y;
      if (dx * dx + dy * dy > need * need) continue;
      bit.hit = 0.26;
      bit.hp -= dmg;
      if (this.wood(bit.k)) this.burst(bit.x, bit.y - 8, 3, 70, 140, 40, 0.28, 70);
      else this.burst(bit.x, bit.y - 4, 2, 170, 164, 150, 0.2, 90);
      if (bit.hp <= 0) this.breakScenery(bit);
      return true;
    }
    return false;
  },


  breakScenery(this: Sim, bit: SceneryBit): void {
    if (!bit.alive) return;
    bit.alive = false;
    bit.hp = 0;
    bit.burn = 0;
    this.burst(bit.x, bit.y, 6, this.wood(bit.k) ? 90 : 160, this.wood(bit.k) ? 120 : 150, 50, 0.32, 80);
  },


  scorch(this: Sim, x: number, y: number, rad: number): void {
    const r2 = (rad + 8) * (rad + 8);
    for (const bit of this.scenery) {
      if (!bit.alive || bit.k === 7) continue;
      const dx = bit.x - x;
      const dy = bit.y - y;
      if (dx * dx + dy * dy > r2) continue;
      bit.burn = Math.max(bit.burn, 2.2);
      bit.hit = Math.max(bit.hit, 0.3);
      bit.hp -= 18;
      if (bit.hp <= 0) this.breakScenery(bit);
    }
    for (const c of this.covers) {
      if (!c.alive || c.wall) continue;
      const dx = c.x - x;
      const dy = c.y - y;
      if (dx * dx + dy * dy > (rad + c.r) * (rad + c.r)) continue;
      c.burn = Math.max(c.burn, 1.8);
      c.hit = Math.max(c.hit, 0.3);
    }
  },


  fellTree(this: Sim, c: Cover): void {
    if (!c.alive && c.hp <= 0) return;
    c.alive = false;
    c.hp = 0;
    c.burn = 0;
    this.burst(c.x, c.y - c.r * 0.4, 8, 90, 140, 48, 0.4, 80);
    this.burst(c.x, c.y, 4, 110, 72, 36, 0.35, 60);
  },


  hitCover(this: Sim, x: number, y: number, rad: number, dmg: number): boolean {
    for (const c of coversNear(this.covers, x, y, rad, nearHit)) {
      if (c.wall && !(c.solid && !c.grate)) continue;
      if (Math.hypot(x - c.x, y - c.y) > c.r + rad) continue;
      if (c.wall) {
        this.burst(x, y, 3, 255, 220, 150, 0.18, 70);
        return true;
      }
      if (this.street && c.prop !== undefined && c.prop >= 0) this.carAlarm(c.prop);
      if (c.ghost) return true;
      c.hp -= dmg;
      c.hit = 0.28;
      if (c.hp <= 0) {
        if (c.tree) this.fellTree(c);
        else {
          c.alive = false;
          this.burst(c.x, c.y, 8, 120, 86, 48, 0.35, 90);
        }
      }
      return true;
    }
    return false;
  },
};

export type SceneryApi = typeof sceneryMethods;
