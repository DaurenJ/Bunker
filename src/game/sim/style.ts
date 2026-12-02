import type { Sim } from "./core";
import type { Enemy, StageGrade } from "./shared";

// Очки за стиль (как убил) и оценка за этап: урон, комбо, стиль → S/A/B/C/D и бонус к счёту.
const STYLE_PTS = 120;
const BONUS: Record<StageGrade["letter"], number> = { S: 3000, A: 1500, B: 700, C: 300, D: 0 };

export const styleMethods = {
  /** Начало учёта нового этапа. */
  beginGrade(this: Sim, n: number): void {
    this.gStage = n;
    this.gTaken0 = this.player.dmgTaken;
    this.gCombo = 0;
    this.gStyle = 0;
  },

  /** Этап пройден: считаем оценку, даём бонус и показываем карточку. */
  finishGrade(this: Sim): void {
    if (this.attract || this.gStage <= 0) return;
    const p = this.player;
    const n = this.gStage;
    const taken = Math.max(0, p.dmgTaken - this.gTaken0);
    const hurtPts = Math.round(40 * Math.max(0, 1 - taken / Math.max(1, p.maxHp * 0.8)));
    const comboPts = Math.round(30 * Math.min(1, this.gCombo / (20 + n * 3)));
    const stylePts = Math.round(30 * Math.min(1, this.gStyle / (6 + n)));
    const total = hurtPts + comboPts + stylePts;
    const letter: StageGrade["letter"] = total >= 90 ? "S" : total >= 75 ? "A" : total >= 55 ? "B" : total >= 35 ? "C" : "D";
    const bonus = Math.round(BONUS[letter] * (1 + n * 0.15) * this.runMul().score);
    p.score += bonus;
    this.grades.push(letter);
    this.gradeShow = {
      stage: n,
      letter,
      bonus,
      lines: [
        { key: "hurt", val: Math.round(taken), pts: hurtPts, max: 40 },
        { key: "combo", val: this.gCombo, pts: comboPts, max: 30 },
        { key: "style", val: this.gStyle, pts: stylePts, max: 30 },
      ],
    };
    // 2.3 с показывается название нового этапа, потом 4.5 с — карточка оценки
    this.gradeT = 6.8;
    this.gStage = 0;
  },

  /** Убийство: проверяем, было ли оно стильным. */
  styleKill(this: Sim, e: Enemy): void {
    if (this.attract) return;
    const p = this.player;
    this.styleBurst = this.styleBurstT > 0 ? this.styleBurst + 1 : 1;
    this.styleBurstT = 0.32;
    this.styleX = e.x;
    this.styleY = e.y - e.r;
    if (p.dodgeT > 0) this.styleAward("В РЫВКЕ!", 2, e.x, e.y - e.r);
    else if (p.hp < p.maxHp * 0.25 && this.styleEdgeCd <= 0) {
      this.styleEdgeCd = 3;
      this.styleAward("НА ГРАНИ!", 2, e.x, e.y - e.r);
    } else if (!e.boss && Math.hypot(e.x - p.x, e.y - p.y) < e.r + 40) this.styleAward("ВПЛОТНУЮ!", 1, e.x, e.y - e.r);
  },

  styleAward(this: Sim, text: string, pts: number, x: number, y: number): void {
    this.gStyle += pts;
    if (pts >= 2) this.styleStop = Math.max(this.styleStop, pts >= 4 ? 0.07 : 0.045);
    this.player.score += pts * STYLE_PTS * this.runMul().score;
    if (this.styleCd > 0) return;
    this.styleCd = 0.45;
    this.floatStyle(text, x, y - 28);
  },

  stepStyle(this: Sim, dt: number): void {
    this.styleCd -= dt;
    this.styleEdgeCd -= dt;
    this.gradeT = Math.max(0, this.gradeT - dt);
    // учёт этапа начинается сам, если забег стартовал в обход startWave (новая игра, продолжение)
    if (this.gStage === 0 && !this.attract && !this.cleared) this.beginGrade(this.stageN);
    if (this.player.combo > this.gCombo) this.gCombo = this.player.combo;
    if (this.styleBurstT <= 0) return;
    this.styleBurstT -= dt;
    if (this.styleBurstT > 0) return;
    const n = this.styleBurst;
    this.styleBurst = 0;
    if (n >= 5) this.styleAward("РЕЗНЯ!", 4, this.styleX, this.styleY);
    else if (n >= 3) this.styleAward("ТРОЙНОЕ!", 2, this.styleX, this.styleY);
    else if (n === 2) this.styleAward("ДВОЙНОЕ!", 1, this.styleX, this.styleY);
  },
};

export type StyleApi = typeof styleMethods;
