import type { Enemy, SimEvent } from "./shared";
import type { Sim } from "./core";

// Мультяшный юмор: надписи «БАМ!» над убитыми, зомби улетают звёздочкой (corpses.ts, fly).

export type Pop = { x: number; y: number; t: number; text: string; hue: number; rot: number; big: boolean };

const WORDS = ["БАМ!", "БДЫЩ!", "ХРЯСЬ!", "ПЛЮХ!", "ЧПОК!", "БУМ!", "ШМЯК!", "ТЫДЫЩ!", "ХЛОП!", "БАЦ!", "ДЗЫНЬ!", "ОЙ!"];
const WORDS_EN = ["BAM!", "POW!", "CRUNCH!", "SPLAT!", "POP!", "BOOM!", "SMACK!", "KAPOW!", "WHAM!", "BONK!", "DING!", "OOF!"];
/** Улетающий звёздочкой кричит своё. */
const FLY = ["ПИУ-У-У!", "АДЬЁС!", "Я ВЕРНУСЬ!", "МА-А-АМА!", "ПОКА!"];
const FLY_EN = ["WHEEE!", "ADIOS!", "I'LL BE BACK!", "MOMMY!", "BYE!"];
/** Голова отлетела. */
const HEAD = ["ЧПОК!", "ГОЛОВА!", "ЭЙ, ВЕРНИ!"];
const HEAD_EN = ["POP!", "HEADS UP!", "HEY, GIVE IT BACK!"];
const BOSS = ["ХРЯСЬ!!!", "КАБУМ!!!", "ТЫДЫЩ!!!"];
const BOSS_EN = ["CRUNCH!!!", "KABOOM!!!", "KAPOW!!!"];

const MAX_POPS = 10;
/** Сколько живёт надпись, с. */
export const POP_LIFE = 0.95;

export const comicMethods = {
  pop(this: Sim, x: number, y: number, ru: string[], en: string[], big = false): void {
    if (this.pops.length >= MAX_POPS) this.pops.shift();
    const i = Math.floor(this.rng() * ru.length);
    this.pops.push({ x, y, t: 0, text: this.lang === "en" ? en[i]! : ru[i]!, hue: Math.floor(this.rng() * 5), rot: (this.rng() - 0.5) * 0.5, big });
  },

  /** Убитый зомби: иногда надпись, улетевшему — крик и «пиу». */
  comicKill(this: Sim, e: Enemy, events: SimEvent[]): void {
    if (this.attract) return;
    const c = this.corpses.find((q) => q.alive && q.seed === e.gid && q.age === 0);
    const y = e.y - e.r * 1.6;
    if (e.boss) this.pop(e.x, y - 20, BOSS, BOSS_EN, true);
    else if (c?.fly) {
      this.pop(e.x, y, FLY, FLY_EN);
      events.push({ type: "sfx", name: "boing" });
    } else if (c?.head && this.rng() < 0.5) this.pop(e.x, y, HEAD, HEAD_EN);
    else if (this.rng() < 0.16) this.pop(e.x, y, WORDS, WORDS_EN);
  },

  stepPops(this: Sim, dt: number): void {
    if (this.hurtFrom) {
      this.hurtFrom.t -= dt;
      if (this.hurtFrom.t <= 0) this.hurtFrom = null;
    }
    for (const p of this.pops) p.t += dt;
    if (this.pops.length && this.pops[0]!.t > POP_LIFE) this.pops = this.pops.filter((p) => p.t <= POP_LIFE);
  },
};

export type ComicApi = typeof comicMethods;
