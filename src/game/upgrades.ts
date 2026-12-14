type L = { ru: string; en: string };

export const HERO = { hp: 110, speed: 1.05, cd: 0.9 };
export const SKILL_CD = 12;

export const CARD: Record<string, { name: L; desc: L }> = {
  "c-sd": { name: { ru: "Урон", en: "Damage" }, desc: { ru: "+12% урона снарядов", en: "+12% shot damage" } },
  "c-sr": { name: { ru: "Скорострельность", en: "Fire rate" }, desc: { ru: "Стреляет чаще", en: "Fires more often" } },
  "c-ss": { name: { ru: "Скорость снарядов", en: "Velocity" }, desc: { ru: "Снаряды летят быстрее и дальше", en: "Shots fly faster and farther" } },
  "c-sp": { name: { ru: "Пробивание", en: "Pierce" }, desc: { ru: "Снаряд проходит ещё через 1 врага", en: "Each shot passes through 1 more enemy" } },
  "c-sx": { name: { ru: "Доп. снаряд", en: "Extra shot" }, desc: { ru: "+1 снаряд в каждом залпе", en: "+1 shot in every volley" } },
  "c-hp": { name: { ru: "Закалка", en: "Toughness" }, desc: { ru: "+15% здоровья и немного лечения", en: "+15% life and a small heal" } },
  "c-sw": { name: { ru: "Проворство", en: "Agility" }, desc: { ru: "+8% к скорости бега", en: "+8% run speed" } },
};

/** Сколько раз можно взять каждое пассивное улучшение за забег. */
// Улучшения героя (урон, скорострельность, закалка, проворство и др.) больше не выпадают —
// в картах только гранаты и турель. Описания остались в CARD — для старых сохранений.
export const CARD_CAP: Record<string, number> = {};

// Баланс по прогонам бота (4 прохода): поле с машиной (4) было тяжелее поздних уровней — легче; 9 и 10 почти без урона — плотнее.
export const WAVE_BUDGET = [26, 28, 24, 22, 32, 46, 36, 44, 43, 42, 48, 44];

export function waveBudget(stage: number) {
  return WAVE_BUDGET[Math.min(WAVE_BUDGET.length, Math.max(1, stage)) - 1] ?? 36;
}

export function cardLabel(id: string, lang: "ru" | "en") {
  return CARD[id]?.name[lang] ?? id;
}
