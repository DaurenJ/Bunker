import type { Cover } from "./shared";

/**
 * Карта путей к герою по городу.
 *
 * Город делим на клетки. Клетки, где стоят дома, машины, завалы и забор, закрыты
 * (с запасом на толщину зомби). От клетки героя расходится «волна»: в каждой
 * клетке записано, сколько шагов до героя. Зомби идёт туда, где шагов меньше, —
 * так он обходит машины, завалы и дома и не застревает в тупиках.
 */
const CELL = 20;
/** Запас вокруг препятствий: толщина зомби (меньше 26 они не бывают), чуть меньше — круги машин и так с нахлёстом. */
const PAD = 24;
/** Как часто пересчитывать (сек): герой двигается, машины горят и исчезают. */
const EVERY = 0.35;
const FAR = 0x7fffffff;

export class FlowField {
  readonly x0: number;
  readonly y0: number;
  readonly w: number;
  readonly h: number;
  private readonly shut: Uint8Array;
  private readonly dist: Int32Array;
  private readonly queue: Int32Array;
  private at = -1;
  private covers: Cover[] | null = null;
  private alive = -1;
  private painted = -1;

  constructor(hw: number, hh: number) {
    this.x0 = -hw - CELL * 2;
    this.y0 = -hh - CELL * 2;
    this.w = Math.ceil((hw * 2) / CELL) + 4;
    this.h = Math.ceil((hh * 2) / CELL) + 4;
    const n = this.w * this.h;
    this.shut = new Uint8Array(n);
    this.dist = new Int32Array(n);
    this.queue = new Int32Array(n);
  }

  /** Обновляет карту, если пора (или если поменялся набор препятствий). */
  update(covers: Cover[], hx: number, hy: number, time: number): void {
    // Зовут для каждого зомби — считаем не чаще раза в EVERY секунд.
    if (this.at >= 0 && time - this.at < EVERY && time >= this.at && covers === this.covers) return;
    this.at = time;
    let alive = 0;
    for (const c of covers) if (c.alive) alive++;
    // Препятствия перерисовываем, когда машину сожгли или раз в 2 с (их могло сдвинуть взрывом).
    if (covers !== this.covers || alive !== this.alive || time - this.painted > 2 || time < this.painted) {
      this.covers = covers;
      this.alive = alive;
      this.painted = time;
      this.paint(covers);
    }
    this.spread(hx, hy);
  }

  private paint(covers: Cover[]): void {
    const { shut, w, h, x0, y0 } = this;
    shut.fill(0);
    for (const c of covers) {
      if (!c.alive) continue;
      const r = c.r + PAD;
      const r2 = r * r;
      const cx0 = Math.max(0, Math.floor((c.x - r - x0) / CELL));
      const cx1 = Math.min(w - 1, Math.floor((c.x + r - x0) / CELL));
      const cy0 = Math.max(0, Math.floor((c.y - r - y0) / CELL));
      const cy1 = Math.min(h - 1, Math.floor((c.y + r - y0) / CELL));
      for (let cy = cy0; cy <= cy1; cy++) {
        const py = y0 + (cy + 0.5) * CELL - c.y;
        for (let cx = cx0; cx <= cx1; cx++) {
          const px = x0 + (cx + 0.5) * CELL - c.x;
          if (px * px + py * py <= r2) shut[cy * w + cx] = 1;
        }
      }
    }
  }

  private cellOf(x: number, y: number): number {
    const cx = Math.floor((x - this.x0) / CELL);
    const cy = Math.floor((y - this.y0) / CELL);
    if (cx < 0 || cy < 0 || cx >= this.w || cy >= this.h) return -1;
    return cy * this.w + cx;
  }

  /** Ближайшая открытая клетка (герой или зомби может стоять вплотную к препятствию). */
  private openNear(x: number, y: number): number {
    const c = this.cellOf(x, y);
    if (c < 0) return -1;
    if (!this.shut[c]) return c;
    const { w, h } = this;
    const cx = c % w;
    const cy = (c - cx) / w;
    let best = -1;
    let bd = 1e9;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const i = ny * w + nx;
        if (this.shut[i]) continue;
        const d = dx * dx + dy * dy;
        if (d < bd) {
          bd = d;
          best = i;
        }
      }
    }
    return best;
  }

  /** Волна от героя: прямой шаг 10, по диагонали 14 (углы домов не срезаем). */
  private spread(hx: number, hy: number): void {
    const { dist, shut, queue, w, h } = this;
    dist.fill(FAR);
    const start = this.openNear(hx, hy);
    if (start < 0) return;
    // Простая очередь с повторной проверкой: клеток мало, этого хватает.
    let head = 0;
    let tail = 0;
    dist[start] = 0;
    queue[tail++] = start;
    const n = queue.length;
    while (head !== tail) {
      const i = queue[head]!;
      head = (head + 1) % n;
      const d = dist[i]!;
      const cx = i % w;
      const cy = (i - cx) / w;
      for (let k = 0; k < 8; k++) {
        const dx = DX[k]!;
        const dy = DY[k]!;
        const nx = cx + dx;
        const ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const j = ny * w + nx;
        if (shut[j]) continue;
        if (dx !== 0 && dy !== 0 && (shut[cy * w + nx] || shut[ny * w + cx])) continue;
        const nd = d + (dx !== 0 && dy !== 0 ? 14 : 10);
        if (nd >= dist[j]!) continue;
        dist[j] = nd;
        const next = (tail + 1) % n;
        if (next === head) continue;
        queue[tail] = j;
        tail = next;
      }
    }
  }

  /**
   * Куда идти из точки (x, y): единичный вектор к точке на пути несколько клеток вперёд.
   * null — пути нет или точка вне карты (тогда зомби идёт как раньше).
   */
  dir(x: number, y: number): [number, number] | null {
    const { dist, shut, w, h } = this;
    let c = this.openNear(x, y);
    if (c < 0 || dist[c] === FAR) return null;
    // Идём по убыванию шагов 4 клетки вперёд — путь получается плавным, без лесенки.
    for (let step = 0; step < 4; step++) {
      const cx = c % w;
      const cy = (c - cx) / w;
      let best = c;
      let bd = dist[c]!;
      for (let k = 0; k < 8; k++) {
        const nx = cx + DX[k]!;
        const ny = cy + DY[k]!;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const j = ny * w + nx;
        if (shut[j] || dist[j]! >= bd) continue;
        bd = dist[j]!;
        best = j;
      }
      if (best === c) break;
      c = best;
    }
    const cx = c % w;
    const cy = (c - cx) / w;
    const tx = this.x0 + (cx + 0.5) * CELL - x;
    const ty = this.y0 + (cy + 0.5) * CELL - y;
    const l = Math.hypot(tx, ty);
    if (l < 1) return null;
    return [tx / l, ty / l];
  }
}

const DX = [1, -1, 0, 0, 1, 1, -1, -1];
const DY = [0, 0, 1, -1, 1, -1, 1, -1];
