import type { Sim } from "./core";
import { DOZER_X, TUNNEL_JAM, coversNear, type Cover, type SimEvent } from "./shared";

const shieldBuf: Cover[] = [];

// Пробка в туннеле: бульдозер бьёт отвалом в нижние машины, те сшибают соседей, и все разлетаются к стенам.
// Каждая машина — своя: толчок, скрежет с искрами, разворот, удар о стену; некоторые кувыркаются в воздухе.

const HIT = ["БДЫЩ!", "ХРЯСЬ!", "БА-БАХ!"];
const HIT_EN = ["WHAM!", "CRUNCH!", "KA-BAM!"];
const CHAIN = ["БАМ!", "ДЗЫНЬ!", "ТЫДЫЩ!", "БАЦ!"];
const CHAIN_EN = ["BAM!", "CLANG!", "KAPOW!", "BONK!"];
const AIR = ["УИ-И-И!", "ОП-ПА!", "ПОЛЕТЕЛА!"];
const AIR_EN = ["WHEEE!", "HOPLA!", "AIRBORNE!"];
const LAND = ["БУМ!", "ШМЯК!", "ГРОХ!"];
const LAND_EN = ["BOOM!", "SMASH!", "THUD!"];

/** Где кувыркающаяся машина касается земли (доля пути). */
const FLIP_LAND = 0.82;
/** Где машина бьётся о стену (доля пути). */
const WALL_AT = 0.72;

const ease = (k: number) => 1 - (1 - k) ** 3;

function turn(a0: number, a1: number, spin: number): number {
  let d = (a1 - a0) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d + spin * Math.PI * 2;
}

/** Бульдозер — сплошное препятствие: корпус, гусеницы и отвал (номер укрытия -4). */
const DOZER_PARTS: [number, number, number][] = [
  [-28, 32, 22], [0, 32, 22], [28, 32, 22], [-26, 2, 22], [26, 2, 22],
  [-44, -32, 17], [-15, -32, 17], [15, -32, 17], [44, -32, 17],
];

export const jamMethods = {
  /** Ставит круги бульдозера там, где он сейчас стоит. Старые гасит: сетка укрытий пересоберётся сама. */
  placeDozerCovers(this: Sim): void {
    for (const c of this.covers) if (c.prop === -4) c.alive = false;
    const y = this.dozer.y;
    for (const [dx, dy, r] of DOZER_PARTS) {
      this.covers.push({ alive: true, x: DOZER_X + dx, y: y + dy, r, hp: 9999, max: 9999, hit: 0, burn: 0, tree: false, wall: true, solid: true, prop: -4 });
    }
    this.dozer.coverY = y;
  },

  /** Закрывает ли бульдозер (весь, как нарисован) или брошенная машина точку (x, y) от плевка. */
  tunnelShield(this: Sim, x: number, y: number, r: number): boolean {
    const dx = x - DOZER_X;
    const dy = y - this.dozer.y;
    if (Math.abs(dx) < 46 + r && dy > -84 - r && dy < 44 + r) return true;
    for (const c of coversNear(this.covers, x, y, r, shieldBuf)) {
      if (!c.alive || c.prop === undefined || c.prop > -10) continue;
      if (Math.hypot(x - c.x, y - c.y) < c.r + r) return true;
    }
    return false;
  },

  stepJam(this: Sim, dt: number, events: SimEvent[]): void {
    const d = this.dozer;
    const blade = d.y - 48;
    for (let i = 0; i < this.jam.length; i++) {
      const c = this.jam[i]!;
      const j = TUNNEL_JAM[i]!;
      if (c.t < 0) {
        if (j.by === "dozer") {
          const gap = blade - (j.y + 14);
          // Отвал подъезжает — машина дрожит и поскрипывает.
          c.jig = gap < 40 ? (1 - Math.max(0, gap) / 40) * 1.6 : 0;
          if (gap <= 0) this.jamHit(i, true, events);
        } else {
          const src = this.jam[j.by]!;
          // Соседа уже тряхнуло от удара рядом.
          c.jig = src.t >= 0 ? 1.2 : 0;
          if (src.t >= j.after) this.jamHit(i, false, events);
        }
        continue;
      }
      if (c.t >= j.dur) continue;
      const prev = Math.min(1, c.t / j.dur);
      c.t = Math.min(j.dur, c.t + dt);
      const k = c.t / j.dur;
      const side = Math.sign(j.x1) || 1;
      let e = ease(k);
      if (j.flip) {
        // Подлетает дугой, делает сальто вбок и с грохотом падает, чуть проехав юзом.
        const a = Math.min(1, k / FLIP_LAND);
        e = ease(a) * 0.94 + (k > FLIP_LAND ? ((k - FLIP_LAND) / (1 - FLIP_LAND)) * 0.06 : 0);
        c.z = Math.sin(Math.PI * a) * 82;
        c.roll = k < FLIP_LAND ? side * Math.PI * 2 * ease(a) : 0;
        c.squash = k > FLIP_LAND ? Math.sin((Math.PI * (k - FLIP_LAND)) / (1 - FLIP_LAND)) * 0.24 : 0;
        if (prev < 0.12 && k >= 0.12) this.pop(c.x, c.y - 60, AIR, AIR_EN);
        if (prev < FLIP_LAND && k >= FLIP_LAND) {
          this.burst(j.x1, j.y1, 14, 150, 138, 118, 0.8, 150);
          this.burst(j.x1, j.y1, 8, 200, 230, 255, 0.5, 190);
          this.kick(2.2, 3);
          this.pop(j.x1, j.y1 - 50, LAND, LAND_EN, true);
          events.push({ type: "sfx", name: "slam" });
        }
      } else {
        // Едет юзом: подпрыгивает на обломках, кренится, у стены отскакивает.
        c.z = Math.abs(Math.sin(k * Math.PI * 2.5)) * 9 * (1 - k);
        c.roll = Math.sin(k * Math.PI * 3) * 0.14 * (1 - k);
        c.squash = k > WALL_AT ? Math.sin((Math.PI * (k - WALL_AT)) / (1 - WALL_AT)) * 0.1 : 0;
        if (prev < WALL_AT && k >= WALL_AT) {
          const wx = c.x + side * 34;
          this.burst(wx, c.y - 10, 10, 255, 190, 80, 0.4, 220);
          this.burst(wx, c.y - 10, 5, 150, 138, 118, 0.7, 90);
          this.kick(1, 2);
          events.push({ type: "sfx", name: "hit" });
        }
      }
      const bounce = !j.flip && k > WALL_AT ? -side * 9 * Math.sin((Math.PI * (k - WALL_AT)) / (1 - WALL_AT)) : 0;
      c.x = j.x + (j.x1 - j.x) * e + bounce;
      c.y = j.y + (j.y1 - j.y) * e;
      c.ang = j.ang + turn(j.ang, j.a1, j.spin) * e;
      // Скрежет по асфальту: искры из-под днища, пока едет по земле.
      if (c.z < 6 && k > 0.05 && k < 0.9 && this.rng() < dt * 22) this.burst(c.x - side * 20, c.y + 8, 2, 255, 200, 90, 0.3, 120);
      if (c.t >= j.dur) {
        c.z = 0;
        c.roll = 0;
        c.squash = 0;
        c.jig = 0;
        this.burst(c.x, c.y, 6, 140, 130, 112, 0.9, 60);
      }
    }
  },

  /** Удар: от отвала (dozer) или от соседней машины. */
  jamHit(this: Sim, i: number, dozer: boolean, events: SimEvent[]): void {
    const c = this.jam[i]!;
    const j = TUNNEL_JAM[i]!;
    c.t = 0;
    c.jig = 0;
    const big = j.type === "truck";
    // Искры от металла, осколки стёкол, пыль.
    this.burst(c.x, c.y + 6, dozer ? 16 : 10, 255, 196, 90, 0.45, 240);
    this.burst(c.x, c.y - 14, dozer ? 10 : 7, 205, 232, 255, 0.55, 200);
    this.burst(c.x, c.y, 8, 150, 140, 120, 0.8, 110);
    if (dozer) {
      this.dozer.strain = 0.6;
      this.kick(2.4, 3.2);
      this.pop(DOZER_X + 10, c.y - 40, HIT, HIT_EN, true);
      events.push({ type: "sfx", name: "slam" });
    } else {
      this.kick(big ? 2 : 1.2, 2.6);
      if (this.rng() < 0.6 || big) this.pop(c.x, c.y - 44, CHAIN, CHAIN_EN, big);
      events.push({ type: "sfx", name: big ? "explode" : "hit" });
    }
  },
};

export type JamApi = typeof jamMethods;
