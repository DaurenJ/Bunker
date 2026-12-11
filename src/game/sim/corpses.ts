import type { Corpse, Enemy } from "./shared";
import type { Sim } from "./core";

// Тела убитых зомби. Живут около секунды: падают, лежат, тают. Всё считается на рендере по возрасту,
// здесь только выдача слотов и счётчик времени.

export const CORPSE_MAX = 64;

export const corpsesMethods = {

  mkCorpse(this: Sim): Corpse {
    return { alive: false, x: 0, y: 0, r: 20, skin: 0, kind: "wisp", seed: 0, age: 0, life: 1.4, dir: 0, boss: false, prize: false, burn: false, melt: false, head: false };
  },


  clearCorpses(this: Sim): void {
    for (const c of this.corpses) c.alive = false;
  },


  /** Убитый зомби оставляет тело. Вызывается из hurtEnemy. */
  leaveCorpse(this: Sim, e: Enemy): void {
    if (e.kind === "blob") return;
    // бомбер, который успел зажечься, взрывается: от него остаётся только воронка
    if (e.kind === "bomber" && e.mark > 0 && e.cd < 50) return;
    let slot = this.corpses.find((c) => !c.alive);
    if (!slot) {
      slot = this.corpses[0]!;
      for (const c of this.corpses) if (c.age > slot.age) slot = c;
    }
    const p = this.player;
    slot.alive = true;
    slot.x = e.x;
    slot.y = e.y;
    slot.r = e.r;
    slot.skin = e.skin;
    slot.kind = e.look ?? (e.army ? "army" : e.kind);
    slot.seed = e.gid;
    slot.age = 0;
    slot.boss = e.boss;
    slot.prize = !!e.prize;
    slot.burn = e.burn > 0;
    slot.melt = this.blobFight();
    slot.life = e.boss ? 3 : slot.melt ? 1.1 : 1.5;
    slot.dir = Math.atan2(e.y - p.y, e.x - p.x) + (this.rng() - 0.5) * 0.6;
    // голова отлетает у каждого четвёртого, но не у тяжёлых и не у боссов
    const heavy = e.kind === "brute" || e.kind === "elite" || e.kind === "crawler";
    slot.head = !e.boss && !heavy && !slot.melt && this.rng() < 0.28;
    // Каждый седьмой улетает звёздочкой — кувыркаясь по дуге за край экрана.
    slot.fly = !e.boss && !slot.melt && !slot.head && e.kind !== "block" && this.rng() < 0.15;
    if (slot.fly) slot.life = 1.25;
  },


  stepCorpses(this: Sim, dt: number): void {
    for (const c of this.corpses) {
      if (!c.alive) continue;
      c.age += dt;
      if (c.age >= c.life) c.alive = false;
    }
  },
};

export type CorpsesApi = typeof corpsesMethods;
