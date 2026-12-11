import { stageDef, type StageRule } from "../stages";
import type { EnemyKind } from "../types";
import type { Enemy, SimEvent } from "./shared";
import type { Sim } from "./core";

// Задание на волну: необязательная цель с наградой (волна идёт как обычно).
const KILL_TARGET: Partial<Record<StageRule, { kind: EnemyKind; name: string }>> = {
  fat: { kind: "brute", name: "Толстяки" },
  spit: { kind: "spitter", name: "Плевальщики" },
  bomb: { kind: "bomber", name: "Подрывники" },
  split: { kind: "splitter", name: "Делящиеся" },
  fast: { kind: "dart", name: "Бегуны" },
  back: { kind: "crawler", name: "Ползуны" },
};

export const objectiveMethods = {

  startObjective(this: Sim): void {
    this.objKind = "";
    this.objProg = 0;
    this.objDone = false;
    this.objT = 0;
    // Только открытые уровни; сюжетные сцены (улица, туннель, бункер) не трогаем.
    if (this.stageN < 7 || this.attract) return;
    const rule = stageDef(this.stageN).rule;
    if (this.stageN === 7) {
      this.objKind = "remains";
      this.objName = "Останки";
      this.objGoal = 8;
      return;
    }
    if (rule === "mix") {
      this.objKind = "any";
      this.objName = "Любые";
      this.objGoal = 16;
      return;
    }
    const target = KILL_TARGET[rule];
    if (target) {
      this.objKind = "kills";
      this.objEnemy = target.kind;
      this.objName = target.name;
      this.objGoal = 6 + Math.floor(this.stageN / 2);
    } else {
      this.objKind = "any";
      this.objName = "Любые";
      this.objGoal = 12;
    }
  },


  objectiveKill(this: Sim, e: Enemy, events: SimEvent[]): void {
    if (this.objDone || this.phase !== "wave" || e.boss || e.prize || e.kind === "block") return;
    if (this.objKind === "any") {
      this.objProg += 1;
      if (this.objProg >= this.objGoal) this.finishObjective(events);
      return;
    }
    if (this.objKind !== "kills" || e.kind !== this.objEnemy) return;
    this.objProg += 1;
    if (this.objProg >= this.objGoal) this.finishObjective(events);
  },


  objectiveRemain(this: Sim, events: SimEvent[]): void {
    if (this.objKind !== "remains" || this.objDone || this.phase === "clear") return;
    this.objProg += 1;
    if (this.objProg >= this.objGoal) this.finishObjective(events);
  },


  objectiveHurt(this: Sim): void {
    if (this.objKind === "nohit" && !this.objDone) this.objProg = 0;
  },


  stepObjective(this: Sim, dt: number, events: SimEvent[]): void {
    if (this.objKind !== "nohit" || this.objDone || this.phase !== "wave") return;
    this.objProg += dt;
    if (this.objProg >= this.objGoal) this.finishObjective(events);
  },


  finishObjective(this: Sim, events: SimEvent[]): void {
    this.objDone = true;
    const p = this.player;
    for (let i = 0; i < 3; i++) this.dropGems(p.x + (i - 1) * 24, p.y - 20, 16);
    if (p.alive && !p.dying) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.2);
    this.ringBurst(p.x, p.y, 70);
    this.banner = "ЗАДАНИЕ ВЫПОЛНЕНО";
    this.bannerT = 2.4;
    events.push({ type: "sfx", name: "levelup" });
  },


  objectiveText(this: Sim): string {
    if (this.convoy) return this.convoyText();
    if (this.bridgePhase === 1) return this.bridgeFix > 0 ? `Закладываешь заряд: ${Math.round(this.bridgeFix * 100)}%` : "Заложи заряд у моста";
    if (this.bridgePhase === 2) return `Взрыв через ${Math.max(0, this.bridgeFuse).toFixed(1)} с — отойди!`;
    if (this.bunkerWait && this.indoors && !this.tunnel && !this.street) return `Механик чинит дверь: ${Math.min(100, Math.round((this.fixT / 4.4) * 100))}%`;
    if (this.tunnel && this.tunnelHold > 0) {
      const pct = Math.round(this.tunnelFix * 100);
      if (this.tunnelFuel === 1) return this.tunnelFix > 0 ? `Сливаешь бензин: ${pct}%` : "Слей бензин из машины внизу";
      return this.tunnelFix > 0 ? `Заливаешь бензин: ${pct}%` : "Неси бензин к своей машине";
    }
    if (this.street && this.parkFix >= 0 && this.parkFix < 1) return this.parkFix > 0 ? `Меняешь колесо: ${Math.round(this.parkFix * 100)}%` : "Машина на парковке — поменяй колесо";
    if (!this.objKind || this.phase !== "wave") return "";
    if (this.objDone) return "Задание выполнено";
    if (this.objKind === "kills" || this.objKind === "any" || this.objKind === "remains") return `Задание: ${this.objName} ${this.objProg}/${this.objGoal}`;
    return `Задание: ${this.objName} ${Math.floor(this.objProg)}/${this.objGoal} с`;
  },
};

export type ObjectiveApi = typeof objectiveMethods;
