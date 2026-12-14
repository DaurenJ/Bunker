import { type Cover, type Enemy, type SimEvent } from "./shared";
import type { EnemyKind } from "../types";
import type { Sim } from "./core";

// Конвой через поле: машина сама едет к бункеру, герой её прикрывает.
// Машина едет, только когда герой рядом, дорога свободна и её не облепили зомби.
// Часть зомби идёт не за героем, а грызть машину. Сломали машину — забег окончен.

/** Где машина высаживает героя и откуда едет, и где встаёт у бункера. */
export const CONVOY_Y0 = 1180;
export const CONVOY_Y1 = 250;
/** Последний отрезок до бункера: машина едет без остановок, новых зомби нет. */
const HOME_STRETCH = 260;
/** Полуширина и полудлина кузова для столкновений (машина стоит носом вверх). */
const CAR_HW = 21;
const CAR_HL = 40;
const CAR_SPEED = 32;
/** Дальше этого от машины — она ждёт героя. */
/** Столько зомби на кузове — и машина встаёт. */
const SWARM_N = 3;
/** Остановки в пути (вместо завалов, которые легко объехать): кончился бензин, потом пробито колесо. */
// На поле машина просто едет до бункера: бензин — в туннеле, колесо — в городе.
const STOPS: { y: number; kind: "fuel" | "tire" }[] = [];
/** Сколько секунд заливать бензин и менять колесо. */
const FUEL_TIME = 1.6;
const TIRE_TIME = 4;
const CAR_HP = 700;
/** Метка блоков завала: отрисовка укрытий их пропускает, завал рисуется картинкой. */
export const BLOCK_PROP = -10;
/** Ремонт машины в секунду, пока герой стоит рядом и её никто не грызёт. */
const REPAIR = 14;

export type ConvoyWait = "far" | "fuel" | "tire" | "swarm" | "path" | null;

export type Convoy = {
  hp: number;
  max: number;
  v: number;
  wait: ConvoyWait;
  /** Сколько зомби грызут кузов прямо сейчас. */
  cling: number;
  hitT: number;
  rushT: number;
  /** Какие подсказки уже показаны баннером. */
  told: Set<string>;
  blocks: Cover[];
  /** Заправка или замена колеса: 0..1, пока герой у машины. */
  fix: number;
  fixY: number;
  /** Сколько остановок уже пройдено. */
  stop: number;
  /** Текущая остановка (бензин или колесо), null — едем. */
  need: "fuel" | "tire" | null;
  /** Канистра в поле (пока её не подобрали). */
  can: { x: number; y: number } | null;
  /** Герой несёт канистру. */
  carry: boolean;
  /** Герой чинит машину (для подсказки и искр). */
  repair: boolean;
  done: boolean;
  dead: number;
};

export const convoyMethods = {

  /** Высадка на краю поля: машина приехала, герой выходит, дальше — сопровождение. */
  startConvoy(this: Sim): void {
    const car = this.tunnelCar;
    if (!car) return;
    // Дорога для машины: убираем с полосы кусты, камни и деревья.
    for (const bit of this.scenery) {
      if (!bit.alive || bit.k === 7) continue;
      if (Math.abs(bit.x - car.x) < 62 && bit.y > CONVOY_Y1 - 60 && bit.y < CONVOY_Y0 + 160) bit.alive = false;
    }
    for (const c of this.covers) {
      if (!c.alive || c.wall) continue;
      if (Math.abs(c.x - car.x) < 50 + c.r && c.y > CONVOY_Y1 + 30 && c.y < CONVOY_Y0 + 160) c.alive = false;
    }
    // Завалов больше нет: машина останавливается сама (бензин, колесо).
    const blocks: Cover[] = [];
    this.convoy = { hp: CAR_HP, max: CAR_HP, v: 0, wait: null, cling: 0, hitT: 0, rushT: 10, told: new Set(), blocks, fix: 0, fixY: 0, stop: 0, need: null, can: null, carry: false, repair: false, done: false, dead: 0 };
    this.spawnAcc = 0;
    this.banner = "ДОВЕДИ МАШИНУ ДО БУНКЕРА";
    this.bannerT = 2.8;
  },


  stepConvoy(this: Sim, dt: number, events: SimEvent[]): void {
    const cv = this.convoy;
    const car = this.tunnelCar;
    if (!cv || !car) return;
    const p = this.player;
    cv.hitT = Math.max(0, cv.hitT - dt);

    if (cv.hp <= 0) {
      if (cv.dead > 0) {
        cv.dead -= dt;
        if (cv.dead <= 0 && p.alive && !p.dying) {
          // Без машины дальше не пройти: забег окончен.
          this.revUsed = true;
          p.hp = 0;
        }
      }
      return;
    }

    // Зомби у кузова: расталкиваем, грызущие наносят урон.
    let cling = 0;
    for (const e of this.enemies) {
      if (!e.alive || e.bits === 1) continue;
      if (!this.shoveFromCar(e, e.r)) continue;
      if (!e.car || e.boss || e.prize) continue;
      cling++;
      if (e.bite > 0) continue;
      e.bite = 0.8;
      cv.hp -= e.dmg * 0.45;
      cv.hitT = 0.25;
      this.burst(e.x + (car.x - e.x) * 0.5, e.y + (car.y - e.y) * 0.5, 3, 255, 210, 120, 0.25, 80);
      if (this.rng() < 0.35) this.zsfx("zbite", e, events);
    }
    cv.cling = cling;

    if (cv.hp <= 0) {
      this.wreckCar(events);
      return;
    }

    // Остановки в пути: машина сама встаёт — кончился бензин или пробило колесо.
    const next = STOPS[cv.stop];
    if (!cv.need && next && car.y <= next.y) {
      cv.need = next.kind;
      cv.fix = 0;
      cv.v = 0;
      if (next.kind === "fuel") {
        // Канистра лежит в поле в стороне от дороги — за ней надо сбегать.
        const side = this.rng() < 0.5 ? -1 : 1;
        let at = this.clampBox(car.x + side * (250 + this.rng() * 70), car.y - 60 - this.rng() * 120, 60);
        for (let i = 0; i < 6; i++) {
          const hit = this.covers.find((c) => c.alive && Math.hypot(c.x - at.x, c.y - at.y) < c.r + 24);
          if (!hit) break;
          at = this.clampBox(at.x + side * 40, at.y - 30, 60);
        }
        cv.can = at;
        cv.carry = false;
        this.banner = "БЕНЗИН КОНЧИЛСЯ! НАЙДИ КАНИСТРУ";
        // У канистры поджидают несколько бегунов.
        for (let i = 0; i < 3; i++) {
          const a2 = this.rng() * Math.PI * 2;
          const e = this.spawnEnemy("dart", false, this.clampBox(at.x + Math.cos(a2) * 170, at.y + Math.sin(a2) * 170, 40), false, true);
          if (e) e.car = false;
        }
      } else {
        this.banner = "ПРОБИТО КОЛЕСО! МЕНЯЙ ЕГО У МАШИНЫ";
        this.burst(car.x + CAR_HW, car.y + CAR_HL - 10, 8, 60, 56, 52, 0.5, 90);
      }
      this.bannerT = 2.6;
      events.push({ type: "sfx", name: next.kind === "fuel" ? "stagger" : "nade" });
    }
    const atCar = Math.abs(p.x - car.x) < CAR_HW + 46 && Math.abs(p.y - car.y) < CAR_HL + 40;
    if (cv.need === "fuel" && cv.can && !cv.carry && p.alive && !p.dying && Math.hypot(p.x - cv.can.x, p.y - cv.can.y) < 34) {
      cv.carry = true;
      cv.can = null;
      this.banner = "НЕСИ КАНИСТРУ К МАШИНЕ";
      this.bannerT = 2;
      events.push({ type: "sfx", name: "pickup" });
    }
    const working = p.alive && !p.dying && atCar && (cv.need === "tire" || (cv.need === "fuel" && cv.carry));
    if (working) {
      cv.fix += dt / (cv.need === "fuel" ? FUEL_TIME : TIRE_TIME);
      if (this.rng() < dt * 8) this.burst(p.x + Math.cos(p.facing) * 16, p.y + Math.sin(p.facing) * 16, 2, cv.need === "fuel" ? 120 : 200, cv.need === "fuel" ? 110 : 180, cv.need === "fuel" ? 90 : 140, 0.22, 60);
      if (cv.fix >= 1) {
        this.banner = cv.need === "fuel" ? "ЗАПРАВИЛИ — ПОЕХАЛИ!" : "КОЛЕСО НА МЕСТЕ — ПОЕХАЛИ!";
        this.bannerT = 1.8;
        cv.need = null;
        cv.carry = false;
        cv.fix = 0;
        cv.stop++;
        events.push({ type: "sfx", name: "levelup" });
      }
    } else if (cv.need === "tire") cv.fix = Math.max(0, cv.fix - dt * 0.15);

    // Ремонт: герой стоит у машины, а зомби её не грызут.
    const still = Math.hypot(p.vx, p.vy) < 30;
    cv.repair = still && !working && cling === 0 && cv.hp < cv.max && atCar;
    if (cv.repair) {
      cv.hp = Math.min(cv.max, cv.hp + REPAIR * dt);
      if (this.rng() < dt * 6) this.burst(car.x + (this.rng() - 0.5) * 30, car.y + (this.rng() - 0.5) * 50, 2, 255, 230, 120, 0.25, 50);
    }

    // Машина сама едет к бункеру и не ждёт героя. Встаёт, только если зомби на пути или её облепили:
    // герой расчищает дорогу.
    const front = car.y - CAR_HL;
    let blocked = false;
    for (const e of this.enemies) {
      if (!e.alive || e.hide >= 2) continue;
      if (Math.abs(e.x - car.x) < CAR_HW + e.r + 6 && e.y < front + 4 && e.y > front - 70 - e.r) {
        blocked = true;
        break;
      }
    }
    // Финишная прямая: бункер уже рядом — машина не встаёт из-за зомби, а проезжает сквозь них
    // (сбивает с дороги), и новых больше не бежит. Защищать машину у самого бункера незачем.
    const home = car.y <= CONVOY_Y1 + HOME_STRETCH;
    if (home) {
      for (const e of this.enemies) {
        if (!e.alive || e.boss || e.prize) continue;
        if (Math.abs(e.x - car.x) < CAR_HW + e.r + 10 && e.y < front + 10 && e.y > front - 60 - e.r) {
          const side = e.x >= car.x ? 1 : -1;
          e.kx += side * 520;
          e.ky -= 120;
          e.fall = 1.2;
          e.fallDir = side;
          this.hurtEnemy(e, e.maxHp * 0.5, car.x, car.y, events, false);
        }
      }
    }
    cv.wait = cv.need ? cv.need : home ? null : cling >= SWARM_N ? "swarm" : blocked ? "path" : null;
    if (cv.wait && cv.wait !== "fuel" && cv.wait !== "tire" && !cv.told.has(cv.wait)) {
      cv.told.add(cv.wait);
      this.banner = cv.wait === "swarm" ? "МАШИНУ ОБЛЕПИЛИ!" : "РАСЧИСТИ ДОРОГУ МАШИНЕ!";
      this.bannerT = 2;
    }
    const want = cv.wait ? 0 : CAR_SPEED;
    cv.v += Math.sign(want - cv.v) * Math.min(Math.abs(want - cv.v), (want > cv.v ? 30 : 90) * dt);
    if (cv.v > 0) {
      car.y = Math.max(CONVOY_Y1, car.y - cv.v * dt);
      // Мелкие кусты по краю дороги ломаются под колёсами.
      this.hitScenery(car.x, front, 18, 999);
    }

    if (car.y <= CONVOY_Y1 + 0.5) {
      this.finishConvoy(events);
      return;
    }

    // Зомби идут со всех сторон, а время от времени — засада впереди машины.
    const k = 1 - (car.y - CONVOY_Y1) / (CONVOY_Y0 - CONVOY_Y1);
    // Баланс (прогоны бота): поток был таким, что стоило машине встать — толпа росла лавиной.
    // Пока машина стоит и ждёт героя (канистра, колесо), зомби идут реже: герою надо отойти от неё.
    const rate = (0.8 - k * 0.2) * (cv.need ? 1.5 : 1);
    if (car.y <= CONVOY_Y1 + HOME_STRETCH) return;
    this.spawnAcc += dt;
    let alive = this.aliveEnemies();
    const cap = Math.min(this.enemyCap, 26);
    while (this.spawnAcc >= rate) {
      this.spawnAcc -= rate;
      if (alive >= cap) break;
      const e = this.spawnEnemy(this.pickKind(this.stageT), false, undefined, false, true);
      if (e) {
        alive++;
        e.car = this.carHunter(e) && this.rng() < 0.4;
      }
    }
    cv.rushT -= dt;
    if (cv.rushT <= 0) {
      cv.rushT = 16 + this.rng() * 4;
      this.banner = "ЗАСАДА ВПЕРЕДИ!";
      this.bannerT = 1.6;
      events.push({ type: "sfx", name: "zgroan", vol: 0.8, big: true });
      const side = this.rng() < 0.5 ? -1 : 1;
      const n = 4 + Math.floor(k * 3);
      for (let i = 0; i < n; i++) {
        const kind: EnemyKind = i === 0 && k > 0.4 ? "brute" : "dart";
        const at = { x: car.x + side * (170 + this.rng() * 80), y: car.y - 330 - this.rng() * 120 };
        const e = this.spawnEnemy(kind, false, at, false, true);
        if (e) e.car = true;
      }
    }
  },


  /** Кто умеет грызть машину: обычные ходячие, без стрелков, бомб и особых. */
  carHunter(this: Sim, e: Enemy): boolean {
    return !e.boss && !e.prize && (e.kind === "wisp" || e.kind === "dart" || e.kind === "brute" || e.kind === "splitter");
  },


  /** Выталкивает тело из кузова. Возвращает true, если тело касалось машины. */
  shoveFromCar(this: Sim, body: { x: number; y: number }, r: number): boolean {
    const car = this.tunnelCar;
    if (!car) return false;
    const dx = body.x - car.x;
    const dy = body.y - car.y;
    const hx = CAR_HW + r;
    const hy = CAR_HL + r;
    if (Math.abs(dx) >= hx + 3 || Math.abs(dy) >= hy + 3) return false;
    // Выталкиваем к ближайшему борту.
    const ox = hx - Math.abs(dx);
    const oy = hy - Math.abs(dy);
    if (ox > 0 && oy > 0) {
      if (ox < oy) body.x = car.x + (dx < 0 ? -hx : hx);
      else body.y = car.y + (dy < 0 ? -hy : hy);
    }
    return true;
  },


  /** Машина у бункера: оставшиеся зомби разбегаются, герой идёт к двери. */
  finishConvoy(this: Sim, events: SimEvent[]): void {
    const cv = this.convoy;
    if (!cv || cv.done) return;
    cv.done = true;
    for (const e of this.enemies) {
      if (!e.alive || e.boss) continue;
      e.alive = false;
      this.burst(e.x, e.y, 5, 150, 40, 40, 0.3, 90);
    }
    for (const c of cv.blocks) c.alive = false;
    this.convoy = null;
    this.banner = "МАШИНА У БУНКЕРА!";
    this.bannerT = 2;
    events.push({ type: "sfx", name: "levelup" });
    const p = this.player;
    p.iframes = 99;
    this.arrival = { stage: "door", t: 0, v: 0, where: "field" };
  },


  wreckCar(this: Sim, events: SimEvent[]): void {
    const cv = this.convoy;
    const car = this.tunnelCar;
    if (!cv || !car) return;
    cv.hp = 0;
    cv.v = 0;
    cv.dead = 1.6;
    this.banner = "МАШИНА УНИЧТОЖЕНА";
    this.bannerT = 2.4;
    this.burst(car.x, car.y, 30, 255, 150, 60, 0.8, 260);
    this.burst(car.x, car.y, 18, 60, 56, 52, 1, 140);
    this.addGlow(car.x, car.y, 220, 1);
    this.missileBooms.push({ x: car.x, y: car.y + 10, t: 0 });
    this.scorch(car.x, car.y, 70);
    this.kick(4, 5);
    events.push({ type: "sfx", name: "explode" });
  },


  convoyText(this: Sim): string {
    const cv = this.convoy;
    if (!cv) return "";
    if (cv.hp <= 0) return "Машина уничтожена";
    if (cv.wait === "fuel") return cv.fix > 0 ? `Заливаешь бензин: ${Math.round(cv.fix * 100)}%` : cv.carry ? "Неси канистру к машине" : "Бензин кончился — найди канистру";
    if (cv.wait === "tire") return cv.fix > 0 ? `Меняешь колесо: ${Math.round(cv.fix * 100)}%` : "Пробито колесо — встань у машины";
    if (cv.wait === "swarm") return "Отбей зомби от машины!";
    if (cv.wait === "far") return "Машина ждёт — вернись к ней!";
    if (cv.wait === "path") return "Зомби на дороге — расчисти путь!";
    if (cv.repair) return "Чинишь машину";
    return "Машина едет к бункеру";
  },
};

export type ConvoyApi = typeof convoyMethods;
