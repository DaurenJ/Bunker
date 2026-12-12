import { STAGE_LOOP } from "./stages";

export type Lang = "ru" | "en";

export const STR = {
  title: { ru: "Прорыв к бункеру", en: "Break for the Bunker" },
  tagline: {
    ru: "С ружьём через город, туннель и поле — до бункера.",
    en: "Shotgun in hand, through the city, tunnel and field, to the bunker.",
  },
  loading: { ru: "Загрузка", en: "Loading" },
  play: { ru: "Играть", en: "Play" },
  settings: { ru: "Настройки", en: "Settings" },
  fullscreen: { ru: "⛶ На весь экран", en: "⛶ Full screen" },
  exitFull: { ru: "Обычный экран", en: "Exit full screen" },
  back: { ru: "Назад", en: "Back" },
  resume: { ru: "Продолжить", en: "Resume" },
  retry: { ru: "Заново", en: "Retry" },
  menu: { ru: "В меню", en: "Menu" },
  pause: { ru: "Пауза", en: "Paused" },
  lost: { ru: "Связь потеряна", en: "Signal lost" },
  cleared: { ru: "Зачистка завершена", en: "Clearance complete" },
  pick: { ru: "Выберите усиление", en: "Choose an upgrade" },
  record: { ru: "Рекорд", en: "Best" },
  score: { ru: "Счёт", en: "Score" },
  time: { ru: "Время", en: "Time" },
  kills: { ru: "Убийства", en: "Kills" },
  level: { ru: "Уровень", en: "Level" },
  combo: { ru: "Комбо", en: "Combo" },
  starter: { ru: "Стартовое оружие", en: "Starting weapon" },
  master: { ru: "Общая громкость", en: "Master" },
  music: { ru: "Музыка", en: "Music" },
  sfx: { ru: "Эффекты", en: "Effects" },
  shake: { ru: "Тряска камеры", en: "Screen shake" },
  motion: { ru: "Меньше движения", en: "Reduce motion" },
  fps: { ru: "Счётчик кадров", en: "FPS counter" },
  lang: { ru: "Язык", en: "Language" },
  hint: {
    ru: "WASD — ход · E — залп ракет · стреляет сам",
    en: "WASD to move · E rocket salvo · auto fire",
  },
  hintTouch: {
    ru: "Стик — ход · кнопка справа — залп ракет · стреляет сам",
    en: "Stick to move · right button for rocket salvo · auto fire",
  },
  nudge: { ru: "Веди пальцем", en: "Drag to move" },
  dmg: { ru: "Урон", en: "Damage" },
  taken: { ru: "Получено", en: "Taken" },
  weapons: { ru: "Оружие", en: "Weapons" },
  newBest: { ru: "Новый рекорд", en: "New best" },
  unlocked: { ru: "Открыто", en: "Unlocked" },
  locked: { ru: "Закрыто", en: "Locked" },
  surviveToUnlock: { ru: "Выживите", en: "Survive" },
  killsToUnlock: { ru: "убийств", en: "kills" },
  wave: { ru: "Уровень", en: "Stage" },
  boss: { ru: "Босс", en: "Boss" },
  hp: { ru: "Жизнь", en: "Life" },
  common: { ru: "Обычное", en: "Common" },
  rare: { ru: "Редкое", en: "Rare" },
  epic: { ru: "Эпическое", en: "Epic" },
  style: { ru: "Стиль", en: "Style" },
  achievements: { ru: "Достижения", en: "Achievements" },
} as const;

export function t(key: keyof typeof STR, lang: Lang): string {
  return STR[key][lang];
}

export const WEAPON_COPY: Record<
  string,
  { name: { ru: string; en: string }; desc: { ru: string; en: string } }
> = {
  pulse: {
    name: { ru: "Пистолет", en: "Pistol" },
    desc: { ru: "Своё оружие, патроны бесконечные. Стреляет, когда в руках нет подобранного.", en: "Your own gun with endless ammo. Fires when you hold nothing else." },
  },
  mg: {
    name: { ru: "Пулемёт", en: "MG" },
    desc: { ru: "Лежит на земле. 180 патронов, очень быстрая очередь.", en: "Found on the ground. 180 rounds, very fast fire." },
  },
  bazooka: {
    name: { ru: "Базука", en: "Bazooka" },
    desc: { ru: "Лежит на земле. 7 ракет, взрыв бьёт всех рядом.", en: "Found on the ground. 7 rockets that blast everyone nearby." },
  },
  orbit: {
    name: { ru: "Штыки", en: "Bayonets" },
    desc: { ru: "Колют ближайшего. Уровень — ещё штык. С огнемётом жгут.", en: "Stab the nearest foe. +1 blade per level. Burn with the flamethrower." },
  },
  nova: {
    name: { ru: "Граната", en: "Grenade" },
    desc: { ru: "2 гранаты в запас. Бросает сам, кончились — пропадает.", en: "2 grenades in stock. Thrown automatically; gone when used." },
  },
  lance: {
    name: { ru: "Дробовик", en: "Slug" },
    desc: { ru: "Лежит на земле. 16 залпов дроби веером.", en: "Found on the ground. 16 buckshot blasts." },
  },
  well: {
    name: { ru: "Огнемёт", en: "Flamethrower" },
    desc: { ru: "Лежит на земле. Струя огня, зомби горят.", en: "Found on the ground. A jet of fire that burns zombies." },
  },
  arc: {
    name: { ru: "Шокер", en: "Shocker" },
    desc: { ru: "Лежит на земле. Молния прыгает с зомби на зомби.", en: "Found on the ground. Lightning jumps from zombie to zombie." },
  },
  gl: {
    name: { ru: "Гранатомёт", en: "Launcher" },
    desc: { ru: "Лежит на земле. 9 залпов, взрывы по площади.", en: "Found on the ground. 9 explosive blasts." },
  },
  turret: {
    name: { ru: "Турель", en: "Turret" },
    desc: { ru: "Стреляет с бункера в центре. Сломают — отстроится. На поле с механиком стреляет на 25% быстрее.", en: "Fires from the center bunker. Rebuilds if broken. On the field the mechanic fires it 25% faster." },
  },
};

export const PASSIVE_COPY: Record<
  string,
  { name: { ru: string; en: string }; desc: { ru: string; en: string } }
> = {
  damage: {
    name: { ru: "Калибр", en: "Caliber" },
    desc: { ru: "+18% урона всему оружию.", en: "+18% damage for every weapon." },
  },
  haste: {
    name: { ru: "Скорость", en: "Cadence" },
    desc: { ru: "Оружие стреляет на 12% чаще.", en: "Weapons fire 12% faster." },
  },
  hull: {
    name: { ru: "Живучесть", en: "Grit" },
    desc: { ru: "+25 к здоровью.", en: "+25 max life." },
  },
  swift: {
    name: { ru: "Шаг", en: "Stride" },
    desc: { ru: "+12% к скорости бега.", en: "+12% move speed." },
  },
  magnet: {
    name: { ru: "Хватка", en: "Reach" },
    desc: { ru: "Опыт летит к тебе. Уровень — с ещё большей дали.", en: "XP flies to you. Levels pull from farther." },
  },
  regen: {
    name: { ru: "Аптечка", en: "Trauma kit" },
    desc: { ru: "Стоя лечит до полного. Уровень — быстрее.", en: "Heals to full while you stand. Levels are faster." },
  },
  multi: {
    name: { ru: "Очередь", en: "Burst" },
    desc: { ru: "+1 снаряд стреляющему оружию.", en: "+1 shot for firing weapons." },
  },
  back: {
    name: { ru: "Спина", en: "Rear" },
    desc: { ru: "Бьёт тех, кто заходит сзади. Уровень — дальше.", en: "Hits enemies behind you. Levels reach farther." },
  },
  boots: {
    name: { ru: "Отскок", en: "Kick" },
    desc: { ru: "Отскок чаще и сильнее отталкивает.", en: "Dodge returns faster and shoves harder." },
  },
  focus: {
    name: { ru: "Метка", en: "Mark" },
    desc: { ru: "Больше урона по зомби перед их ударом.", en: "More damage to zombies about to strike." },
  },
};

// ───────── Перевод надписей, которые симуляция выдаёт по-русски (баннеры, задание, имя босса) ─────────

const LIVE_EN: Record<string, string> = {
  "БОСС НЕ ВЫШЕЛ": "THE BOSS NEVER SHOWED",
  "В РЫВКЕ!": "DASH KILL!",
  "НА ГРАНИ!": "CLOSE CALL!",
  "ВПЛОТНУЮ!": "POINT BLANK!",
  "ДВОЙНОЕ!": "DOUBLE!",
  "ТРОЙНОЕ!": "TRIPLE!",
  "РЕЗНЯ!": "MASSACRE!",
  "БОСС ПОВЕРЖЕН": "BOSS DOWN",
  "ОСТАНКИ СЛИВАЮТСЯ": "THE REMAINS ARE MERGING",
  "ЗАДАНИЕ ВЫПОЛНЕНО": "OBJECTIVE COMPLETE",
  "МОТОР ЗАГЛОХ — ПРИКРОЙ МАШИНУ!": "ENGINE STALLED — GUARD THE CAR!",
  "БЕНЗИН КОНЧИЛСЯ! НАЙДИ КАНИСТРУ": "OUT OF FUEL! FIND A JERRYCAN",
  "МАШИНА НА ПАРКОВКЕ — ПОМЕНЯЙ КОЛЕСО": "THE CAR IS IN THE PARKING LOT — CHANGE THE TIRE",
  "РАСЧИСТИ ДОРОГУ МАШИНЕ!": "CLEAR THE ROAD FOR THE CAR!",
  "ЗОМБИ ИДУТ ПО МОСТУ — ВЗОРВИ ЕГО!": "ZOMBIES ON THE BRIDGE — BLOW IT UP!",
  "ЗАРЯД ЗАЛОЖЕН — ОТХОДИ!": "CHARGE SET — GET BACK!",
  "МОСТ ОБРУШЕН!": "THE BRIDGE IS DOWN!",
  "Заложи заряд у моста": "Plant the charge at the bridge",
  "Зомби на дороге — расчисти путь!": "Zombies on the road — clear the way!",
  "Механик чинит дверь": "The mechanic is fixing the door",
  "Машина на парковке — поменяй колесо": "The car is in the parking lot — change the tire",
  "БЕНЗИН НА НУЛЕ! СЛЕЙ У МАШИНЫ ВНИЗУ": "NO FUEL! SIPHON IT FROM THE CAR BELOW",
  "БЕНЗИН НА НУЛЕ!": "NO FUEL!",
  "НЕСИ БЕНЗИН К СВОЕЙ МАШИНЕ": "BRING THE FUEL TO YOUR CAR",
  "Слей бензин из машины внизу": "Siphon fuel from the car below",
  "Неси бензин к своей машине": "Bring the fuel to your car",
  "НЕСИ КАНИСТРУ К МАШИНЕ": "BRING THE JERRYCAN TO THE CAR",
  "ЗАПРАВИЛИ — ПОЕХАЛИ!": "REFUELED — LET'S GO!",
  "ЗАПРАВИЛИ! ТЕПЕРЬ ЗАВЕДИ БУЛЬДОЗЕР": "REFUELED! NOW START THE BULLDOZER",
  "БУЛЬДОЗЕР РАСЧИЩАЕТ ЗАВАЛ!": "THE BULLDOZER IS CLEARING THE PILE!",
  "ПРОЕЗД СВОБОДЕН — ПОЕХАЛИ!": "THE ROAD IS CLEAR — LET'S GO!",
  "Заведи бульдозер у стены": "Start the bulldozer by the wall",
  "Бульдозер сдвигает завал…": "The bulldozer is pushing the pile…",
  "ПРОБИТО КОЛЕСО! МЕНЯЙ ЕГО У МАШИНЫ": "FLAT TIRE! CHANGE IT AT THE CAR",
  "КОЛЕСО НА МЕСТЕ — ПОЕХАЛИ!": "TIRE FIXED — LET'S GO!",
  "Бензин кончился — найди канистру": "Out of fuel — find a jerrycan",
  "Неси канистру к машине": "Bring the jerrycan to the car",
  "Пробито колесо — встань у машины": "Flat tire — stand by the car",
  "БЛОКПОСТ ПУСТ. ОБЫЩИ ЯЩИК": "THE CHECKPOINT IS EMPTY. SEARCH THE CRATE",
  "ЯЩИК — ДАЛЬШЕ ПО ДОРОГЕ": "THE CRATE IS UP THE ROAD",
  "ИМ УЖЕ НЕ НУЖНО. МНЕ — ПРИГОДИТСЯ": "THEY WON'T NEED IT. I WILL",
  "РАЦИЯ: «ЭВАКУАЦИЯ ИЗ БУНКЕРА!»": "RADIO: “EVACUATION FROM THE BUNKER!”",
  "ОНИ ИДУТ!": "HERE THEY COME!",
  "ПРОРЫВ С ВЫЕЗДА!": "THEY'RE COMING FROM BEHIND!",
  "МАШИНА ЗАВЕЛАСЬ!": "THE CAR IS RUNNING!",
  "Вернись к машине!": "Get back to the car!",
  "ОПАСНОСТЬ! ЗОНА СЖИМАЕТСЯ!": "DANGER! THE ZONE IS SHRINKING!",
  "УСИЛЕНИЕ": "POWER-UP",
  "ПАТРОНЫ": "AMMO",
  "ПУЛЕМЁТ": "MACHINE GUN",
  "Задание выполнено": "Objective complete",
  "Останки": "Remains",
  "Любые": "Any",
  "Толстяки": "Brutes",
  "Плевальщики": "Spitters",
  "Подрывники": "Bombers",
  "Делящиеся": "Splitters",
  "Бегуны": "Runners",
  "Ползуны": "Crawlers",
};

for (const st of STAGE_LOOP) {
  LIVE_EN[st.bossTitle.ru] = st.bossTitle.en;
  LIVE_EN[st.name.ru] = st.name.en;
}

/** Русская надпись из симуляции → текст на нужном языке. Неизвестный текст возвращается как есть. */
export function liveText(text: string | null, lang: Lang): string | null {
  if (!text || lang === "ru") return text;
  const hit = LIVE_EN[text];
  if (hit) return hit;
  const fuel = /^Заливаешь бензин: (\d+)%$/.exec(text);
  if (fuel) return `Refueling: ${fuel[1]}%`;
  const plant = /^Закладываешь заряд: (\d+)%$/.exec(text);
  if (plant) return `Planting the charge: ${plant[1]}%`;
  const fuse = /^Взрыв через ([\d.]+) с — отойди!$/.exec(text);
  if (fuse) return `Blast in ${fuse[1]} s — get back!`;
  const door = /^Механик чинит дверь: (\d+)%$/.exec(text);
  if (door) return `The mechanic is fixing the door: ${door[1]}%`;
  const dozer = /^Заводишь бульдозер: (\d+)%$/.exec(text);
  if (dozer) return `Starting the bulldozer: ${dozer[1]}%`;
  const siphon = /^Сливаешь бензин: (\d+)%$/.exec(text);
  if (siphon) return `Siphoning fuel: ${siphon[1]}%`;
  const tire = /^Меняешь колесо: (\d+)%$/.exec(text);
  if (tire) return `Changing the tire: ${tire[1]}%`;
  const eng = /^Мотор заводится: (\d+) с$/.exec(text);
  if (eng) return `Engine starting: ${eng[1]} s`;
  const m = /^Задание: (.+?) (\d+)\/(\d+)( с)?$/.exec(text);
  if (m) return `Objective: ${LIVE_EN[m[1]!] ?? m[1]} ${m[2]}/${m[3]}${m[4] ? " s" : ""}`;
  return text;
}

const VOWELS = "аеёиоуыэюяaeiouy";
const SONOR = "лмнрй";

/**
 * Мягкие переносы в длинных словах: браузер переносит «Скоро-стрель-ность», а не обрезает слово.
 * Упрощённые правила русских переносов: гласная | согласная+гласная, «ь»/«й» | согласная,
 * сонорная после гласной | согласная. По обе стороны переноса остаётся хотя бы по 3 буквы с гласной.
 */
export function soft(text: string): string {
  const vowel = (c: string | undefined) => !!c && VOWELS.includes(c);
  const cons = (c: string | undefined) => !!c && !vowel(c) && c !== "ь" && c !== "ъ";
  return text.replace(/[A-Za-zА-Яа-яЁё]{8,}/g, (word) => {
    const low = word.toLowerCase();
    let out = "";
    let last = 0;
    for (let i = 1; i < word.length - 3; i++) {
      const c = low[i]!;
      const n = low[i + 1];
      const ok =
        (vowel(c) && cons(n) && n !== "й" && vowel(low[i + 2])) ||
        ((c === "ь" || c === "й") && cons(n)) ||
        (SONOR.includes(c) && vowel(low[i - 1]) && cons(n) && n !== "й");
      if (!ok) continue;
      const left = low.slice(last, i + 1);
      const right = low.slice(i + 1);
      if (left.length < 3 || right.length < 3) continue;
      if (![...left].some(vowel) || ![...right].some(vowel)) continue;
      out += word.slice(last, i + 1) + "\u00AD";
      last = i + 1;
    }
    return out + word.slice(last);
  });
}
