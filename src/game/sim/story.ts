import { clampDisk, type SimEvent } from "./shared";
import type { Sim } from "./core";

// Сюжет: короткие реплики внизу экрана (рация, Вера, герой, терминал) и находки на земле.
// Игра не останавливается: реплика висит пару секунд, следующая ждёт в очереди.
// Каждая реплика звучит один раз за забег (по id).

/** Кто говорит: портрет в подписи. item — находка, вместо портрета её картинка (номер в атласе story-items). */
export type StoryWho = "radio" | "vera" | "veraSmile" | "hero" | "term" | "item";

export type StoryLine = { id: string; who: StoryWho; ru: string; en: string; dur: number; icon?: number };

/** Номера картинок в атласе находок. */
export const ITEM = { tag: 0, phone: 1, backpack: 2, badge: 3, photo: 4, paper: 5, map: 6, medkit: 7 } as const;

type Cue = { id: string; who: StoryWho; ru: string; en: string; icon?: number };
const L = (id: string, who: StoryWho, ru: string, en: string, icon?: number): Cue => ({ id, who, ru, en, icon });

/** Реплики в начале этапа (по порядку). */
const STAGE_START: Record<number, Cue[]> = {
  7: [L("s7a", "vera", "Маяк на сорока процентах. Сигнал есть, но рваный.", "Beacon at forty percent. There's a signal, but it's patchy.")],
  8: [L("s8a", "radio", "«Борт-12 — Кречету. Вылет на рассвете, если будет устойчивый сигнал»", "\"Bird-12 to Krechet. We fly at dawn if the signal holds steady\"")],
  9: [L("s9a", "vera", "Это не просто дождь. Из комплекса что-то утекло в воду.", "This isn't just rain. Something leaked from the complex into the water.")],
  10: [
    L("s10a", "radio", "«Кречет, сигнал принят! Но у вас слишком много целей. Сесть не можем. Расчистите остров»", "\"Krechet, signal received! Too many hostiles down there. We can't land. Clear the island\""),
    L("s10b", "veraSmile", "Слышал? Мы почти дома.", "Hear that? We're almost home."),
    L("s10c", "hero", "У меня нет дома.", "I don't have a home."),
    L("s10d", "veraSmile", "Значит, будет.", "Then you'll get one."),
  ],
  11: [L("s11a", "vera", "Ну что, гражданский. Последний раз.", "Well, civilian. One last time.")],
};

/** Реплики через N секунд боя на этапе. */
const STAGE_TIMED: Record<number, { at: number; cue: Cue }[]> = {
  4: [{ at: 10, cue: L("s4a", "hero", "Эти другие. Кожа серая, будто они такие уже давно…", "These ones are different. Grey skin, like they've been like this for a while…") }],
  6: [{ at: 14, cue: L("s6a", "hero", "Здесь была эвакуация. Не все дошли до шлюза.", "There was an evacuation here. Not everyone made it to the airlock.") }, { at: 24, cue: L("s6b", "hero", "Капсула пустая. На табличке — «01».", "The capsule's empty. The plate says \"01\".") }],
  7: [{ at: 22, cue: L("s7b", "radio", "«…слышу маяк Кречета. Это рыбаки с Сухой косы, нас шестеро. Ответьте…»", "\"…we hear the Krechet beacon. Fishermen from Dry Spit, six of us. Please respond…\"") }],
  9: [{ at: 26, cue: L("s9b", "radio", "«…Сухая коса… они вышли из воды…»", "\"…Dry Spit… they came out of the water…\"") }],
};

/** Когда появляется босс. */
const BOSS_IN: Record<number, Cue[]> = {
  2: [L("b2", "hero", "Их трое… Они срослись?", "Three of them… Are they fused together?")],
  3: [L("b3", "hero", "Заслон. Их тут бросили держать дорогу.", "A roadblock. They were left here to hold the road.")],
  4: [L("b4", "hero", "Этот тут давно. Раньше, чем в городе…", "This one's been here a long time. Longer than the city…")],
  5: [L("b5", "hero", "На нём костюм реакторного отсека. Он из бункера.", "He's in a reactor-section suit. He's from the bunker.")],
  6: [L("b6", "hero", "У него бейдж сектора Б. Как на пропуске из туннеля.", "He's wearing a Sector B badge. Like the pass from the tunnel.")],
  9: [L("b9", "vera", "Она их рожает? Нет… собирает.", "Is she birthing them? No… gathering them.")],
  11: [L("b11a", "vera", "Господи… они все здесь.", "God… they're all here."), L("b11b", "radio", "«Кречет, мы в пяти минутах»", "\"Krechet, we're five minutes out\"")],
};

/** Когда босс повержен. */
const BOSS_DOWN: Record<number, Cue[]> = {
  1: [L("d1", "item", "Планшет командира. Маршрут: через город, туннель и мост — к бункеру 7.", "The commander's tablet. The route: through the city, the tunnel and the bridge — to Bunker 7.", ITEM.map), L("d1b", "hero", "Значит, через город.", "Through the city, then.")],
  2: [L("d2", "hero", "До шести утра. Успею.", "Until six. I'll make it.")],
  5: [L("d5", "hero", "Ворота заперты изнутри. Значит, там кто-то есть.", "The gate's locked from inside. Someone's in there.")],
  6: [
    L("d6a", "term", "РАДИОМАЯК: ОТКЛЮЧЁН. ЭВАКУАЦИЯ: ОЖИДАНИЕ СИГНАЛА", "RADIO BEACON: OFFLINE. EVACUATION: AWAITING SIGNAL"),
    L("d6b", "hero", "Маяк отключён. Без него вертолёт сюда не прилетит.", "The beacon's offline. Without it no chopper is coming."),
  ],
  7: [L("d7a", "vera", "Они на звук идут. На маяк.", "They follow the sound. The beacon."), L("d7b", "veraSmile", "Ты неплохо держишься. Для гражданского.", "You're holding up well. For a civilian.")],
  8: [L("d8", "hero", "Дотянуть до рассвета.", "Just hold on till dawn.")],
  9: [L("d9", "vera", "Маяк на восьмидесяти. Ночь будет длинной.", "Beacon at eighty. It's going to be a long night.")],
  10: [L("d10", "vera", "Это ещё не всё. Они сползаются со всего острова.", "That's not all. They're crawling in from all over the island.")],
};

/** Отдельные события (вызываются из мест, где они происходят). */
export const STORY: Record<string, Cue[]> = {
  radio1: [L("r1", "radio", "«…всем гражданским: эвакуация с острова Кречет, бункер 7. Повторяю, бункер 7…»", "\"…to all civilians: evacuation from Krechet Island, Bunker 7. Repeat, Bunker 7…\"")],
  soldier: [L("e1", "hero", "Он в той же форме. С этого же поста.", "Same uniform. From this very post.")],
  park: [
    L("e2a", "radio", "«Колонна-2, ответьте… Мост держим до 06:00, потом взрываем»", "\"Convoy-2, respond… We hold the bridge until 06:00, then we blow it\""),
    L("e2b", "radio", "«…колонна не прошла. Транспорт уничтожен на проспекте. Гражданских не ждать»", "\"…the convoy didn't make it. Transport destroyed on the avenue. Don't wait for civilians\""),
  ],
  siphon: [
    L("e3a", "item", "Пропуск: «НИИ „Кречет“, сектор Б». На обороте от руки: «не пей воду из крана».", "A pass: \"Krechet Institute, Sector B\". Handwritten on the back: \"don't drink the tap water\".", ITEM.badge),
    L("e3b", "radio", "«Периметр Кречет. Объект 01 не покидает комплекс. Ни при каких условиях. Подтвердите»", "\"Krechet perimeter. Object 01 does not leave the complex. Under no circumstances. Confirm\""),
    L("e3c", "radio", "«…комплекс не отвечает»", "\"…the complex isn't responding\""),
  ],
  dozer: [L("e3d", "hero", "Завал не объехать. Зато у стены бульдозер — если заведётся, расчистит.", "Can't drive around that pile. But there's a bulldozer by the wall — if it starts, it'll clear it.")],
  bridge: [
    L("e4a", "hero", "Всё. Назад дороги нет.", "That's it. No way back."),
    L("e4b", "radio", "«…кто-то взорвал мост Кречета. Наземный маршрут отменён. Только воздух»", "\"…someone blew the Krechet bridge. Ground route cancelled. Air only\""),
  ],
  door: [
    L("e5a", "vera", "Стой где стоишь. Укушен?", "Stay where you are. Bitten?"),
    L("e5b", "hero", "Нет.", "No."),
    L("e5c", "vera", "Все так говорят. Держи их подальше от двери, я чиню.", "That's what they all say. Keep them away from the door, I'm fixing it."),
    L("e5e", "vera", "Маяк на крыше — я его починю. Мне нужно время и кто-то, кто не даст меня сожрать.", "The beacon's on the roof — I'll fix it. I need time, and someone to keep me from getting eaten."),
    L("e5f", "hero", "Я здесь.", "I'm here."),
    L("e5g", "veraSmile", "Вера. Пошли на крышу.", "Vera. Let's go to the roof."),
  ],
  overheat: [L("e8a", "vera", "Ствол перегрелся! Прикрой меня!", "The barrel's overheated! Cover me!")],
  cooled: [L("e8b", "veraSmile", "Спасибо. Серьёзно.", "Thanks. I mean it.")],
  rain: [L("e9", "vera", "Мешки на юге размыло. Держись ближе к бункеру.", "The sandbags on the south side washed out. Stay close to the bunker.")],
  turretDown: [L("e11a", "vera", "Пулемёт всё! Дальше сам! Я рядом!", "The gun's done! You're on your own! I'm right here!")],
  silence: [L("e11b", "hero", "Тихо…", "Quiet…")],
  finale: [
    L("fin1", "vera", "Ты мог уйти один. Ещё у ворот.", "You could have left alone. Back at the gate."),
    L("fin2", "hero", "Мог.", "I could have."),
    L("fin3", "vera", "Почему не ушёл?", "Why didn't you?"),
    L("fin4", "hero", "Ты бы не дотянула. И я тоже.", "You wouldn't have made it. Neither would I."),
  ],
};

/** Находки на земле: что, на каком этапе, через сколько секунд боя появляется и что о ней сказано. */
export const FINDS: { stage: number; at: number; icon: number; id: string; ru: string; en: string }[] = [
  { stage: 1, at: 6, icon: ITEM.tag, id: "f1", ru: "Жетон: «Ряд. Соколов». На обороте: «Если я зомби — не обижайся, я кусаюсь не со зла».", en: "A dog tag: \"Pvt. Sokolov\". On the back: \"If I'm a zombie, no hard feelings, I bite with love\"." },
  { stage: 1, at: 40, icon: ITEM.paper, id: "j1", ru: "Список дел: 1) Купить хлеб. 2) Пережить апокалипсис. 3) Хлеб!!!", en: "To-do: 1) Buy bread. 2) Survive the apocalypse. 3) BREAD!!!" },
  { stage: 2, at: 8, icon: ITEM.phone, id: "f2", ru: "Телефон. Последнее сообщение: «Мам, зомби — это флешмоб, не переживай». Прочитано.", en: "A phone. Last message: \"Mom, the zombies are a flash mob, don't worry\". Seen." },
  { stage: 2, at: 30, icon: ITEM.backpack, id: "f2b", ru: "Рюкзак. Внутри бутерброд и записка: «Не есть! Это для зомби, чтобы отстали».", en: "A backpack. Inside: a sandwich and a note: \"Don't eat! It's for the zombies, so they leave me alone\"." },
  { stage: 2, at: 52, icon: ITEM.paper, id: "j2", ru: "Объявление: «Сдаётся квартира. Соседи тихие, иногда стучат в дверь. Ночью. Головой».", en: "Ad: \"Flat for rent. Quiet neighbours, sometimes knock on the door. At night. With their heads\"." },
  { stage: 4, at: 18, icon: ITEM.paper, id: "f4", ru: "Табличка: «Опытное поле НИИ. Зомби не кормить — они на диете из учёных».", en: "A sign: \"Institute test field. Do not feed the zombies — they're on a scientist diet\"." },
  { stage: 4, at: 44, icon: ITEM.backpack, id: "j4", ru: "Рюкзак туриста: шесть банок тушёнки и путеводитель «Остров Кречет: отдых без забот».", en: "A tourist's backpack: six cans of stew and a guidebook \"Krechet Island: a carefree getaway\"." },
  { stage: 5, at: 14, icon: ITEM.paper, id: "f5", ru: "Список эвакуации: 40 фамилий, 31 вычеркнута. Напротив одной: «опоздал — кормил кота». Последняя, «В. Лаптева», не вычеркнута.", en: "Evacuation list: 40 names, 31 crossed out. Next to one: \"late — was feeding the cat\". The last, \"V. Lapteva\", isn't crossed out." },
  { stage: 5, at: 40, icon: ITEM.medkit, id: "j5", ru: "Аптечка. Внутри один пластырь с динозавриками. От укуса не поможет. Зато красиво.", en: "A first-aid kit. Inside: one dinosaur band-aid. Won't help with a bite. Looks great though." },
  { stage: 6, at: 12, icon: ITEM.paper, id: "f6", ru: "Журнал охраны: «День 2. Объект 01 проявил активность. День 3. Сектор Б не отвечает. День 4. Кто-то съел мой обед. Подозреваю объект 01».", en: "Security log: \"Day 2. Object 01 showed activity. Day 3. Sector B not responding. Day 4. Someone ate my lunch. I suspect Object 01\"." },
  { stage: 7, at: 34, icon: ITEM.photo, id: "f7", ru: "Фото семьи на пляже. Папа в кадре уже зеленоватый. Подпись: «Сухая коса. Папа просто обгорел».", en: "A family beach photo. Dad already looks a bit green. Caption: \"Dry Spit. Dad just got sunburnt\"." },
  { stage: 8, at: 25, icon: ITEM.tag, id: "j8", ru: "Бейдж: «Лучший сотрудник месяца». Владелец бейджа теперь лучший зомби месяца.", en: "A badge: \"Employee of the Month\". Its owner is now Zombie of the Month." },
  { stage: 9, at: 16, icon: ITEM.paper, id: "f9", ru: "Размытый лист из лаборатории: «…образец 01 реагирует на совокупную массу носителей… P.S. Кто взял мой степлер?»", en: "A rain-smeared lab sheet: \"…sample 01 responds to the combined mass of carriers… P.S. Who took my stapler?\"" },
  { stage: 10, at: 20, icon: ITEM.photo, id: "f10", ru: "Фото персонала НИИ у капсулы «01». Одно лицо зачёркнуто, подпись: «не мыл за собой кружку».", en: "A photo of the institute staff by capsule \"01\". One face is scratched out: \"never washed his mug\"." },
  { stage: 11, at: 15, icon: ITEM.phone, id: "j11", ru: "Телефон зомби. 300 непрочитанных в чате «Мозги на ужин». Последнее: «Кто идёт к бункеру? Там вкусно».", en: "A zombie's phone. 300 unread in the chat \"Brains for dinner\". Latest: \"Who's going to the bunker? Smells tasty\"." },
];

/**
 * Реплики и находки выключены: история должна читаться без текста — по картинке и событиям.
 * Включить обратно — true (тексты и места вызова остались).
 */
const STORY_TEXT = false;

const DUR_MIN = 2.6;
/** Сколько висит реплика: по длине текста. */
function durFor(text: string): number {
  return Math.min(6, Math.max(DUR_MIN, 1.2 + text.length * 0.055));
}

export const storyMethods = {
  /** Поставить реплики в очередь (каждая звучит один раз за забег). */
  say(this: Sim, cues: Cue[] | undefined): void {
    if (!STORY_TEXT || !cues || this.attract) return;
    for (const c of cues) {
      if (this.said.has(c.id)) continue;
      // Реплики героев и рации не показываем: игра должна быть понятна без слов. Остались только находки.
      if (c.who !== "item") continue;
      this.said.add(c.id);
      this.lineQ.push({ id: c.id, who: c.who, ru: c.ru, en: c.en, icon: c.icon, dur: durFor(c.ru) });
    }
  },

  storyEvent(this: Sim, key: string): void {
    this.say(STORY[key]);
  },

  /** Начало этапа: реплики, сброс часов этапа, находки этапа. */
  storyStage(this: Sim): void {
    this.storyClock = 0;
    this.storyDone = 0;
    this.gunJam = 0;
    this.turretDown = false;
    this.turretBreakT = -1;
    this.finds = [];
    this.say(STAGE_START[this.stageN]);
  },

  storyBossIn(this: Sim): void {
    this.say(BOSS_IN[this.stageN]);
    // Сгусток через несколько секунд разбивает турель — дальше герой сам.
    if (this.stageN === 11) this.turretBreakT = 7;
  },

  storyBossDown(this: Sim): void {
    this.say(BOSS_DOWN[this.stageN]);
    if (this.stageN === 11) this.storyEvent("silence");
  },

  /** Находка на земле: в стороне от героя, но в пределах карты. */
  placeFind(this: Sim, f: (typeof FINDS)[number]): void {
    const p = this.player;
    for (let k = 0; k < 8; k++) {
      const a = this.rng() * Math.PI * 2;
      const d = 200 + this.rng() * 120;
      let x = p.x + Math.cos(a) * d;
      let y = p.y + Math.sin(a) * d;
      if (this.tunnel || this.ship) return;
      if (this.street || this.indoors) ({ x, y } = this.clampBox(x, y, 60));
      else ({ x, y } = clampDisk(x, y, 70, this.arenaR()));
      if (Math.hypot(x - p.x, y - p.y) < 120) continue;
      this.finds.push({ x, y, icon: f.icon, id: f.id, ru: f.ru, en: f.en, t: 0 });
      return;
    }
  },

  /** Перегрев пулемёта (8), размытые укрепления (9), турель разбита Сгустком (11), Вера с ключом. */
  stepFortEvents(this: Sim, dt: number, was: number, events: SimEvent[]): void {
    const now = this.storyClock;
    const gun = this.turrets.find((t) => t.alive && t.rise >= 1);
    if (this.stageN === 8 && was < 45 && now >= 45 && gun) {
      this.gunJam = 7;
      this.storyEvent("overheat");
      events.push({ type: "sfx", name: "stagger" });
    }
    if (this.stageN === 9 && was < 5 && now >= 5) this.storyEvent("rain");
    if (this.gunJam > 0) {
      this.gunJam -= dt;
      // Пар из ствола.
      if (gun && Math.floor(now * 8) !== Math.floor((now - dt) * 8)) this.burst(gun.x + (this.rng() - 0.5) * 16, gun.y - 30, 2, 220, 225, 230, 0.9, 40);
      if (this.gunJam <= 0) {
        this.gunJam = 0;
        this.storyEvent("cooled");
      }
    }
    if (this.turretBreakT > 0) {
      this.turretBreakT -= dt;
      if (this.turretBreakT <= 0) {
        this.turretDown = true;
        const t = gun ?? this.turrets.find((q) => q.alive);
        const tx = t ? t.x : 0;
        const ty = t ? t.y : -64;
        // Спрыгнула с крыши: стоит на земле справа перед бункером.
        this.vera.x = tx + 100;
        this.vera.y = ty + 150;
        this.burst(tx, ty - 10, 26, 255, 160, 60, 0.9, 200);
        this.kick(1.6, 2.4);
        events.push({ type: "sfx", name: "explode" });
        this.storyEvent("turretDown");
      }
    }
    // Вера без турели отбивается ключом от тех, кто подошёл к ней.
    if (this.turretDown) {
      const v = this.vera;
      v.swing = Math.max(0, v.swing - dt);
      v.cd -= dt;
      const near = this.closest(v.x, v.y, 70, false);
      if (near) v.face = near.x < v.x ? -1 : 1;
      if (near && v.cd <= 0) {
        v.cd = 0.75;
        v.swing = 0.45;
        this.hurtEnemy(near, near.boss ? 20 : 45, v.x, v.y, events, true);
        events.push({ type: "sfx", name: "hit" });
      }
    }
  },

  stepStory(this: Sim, dt: number, events: SimEvent[]): void {
    // Текущая реплика.
    if (this.line) {
      this.line.dur -= dt;
      if (this.line.dur <= 0) this.line = null;
    }
    if (!this.line && this.lineQ.length) {
      this.line = this.lineQ.shift()!;
      events.push({ type: "sfx", name: this.line.who === "radio" || this.line.who === "term" ? "stagger" : "toss" });
    }
    if (this.attract) return;
    // Часы этапа идут только в бою.
    const fighting = (this.phase === "wave" || this.phase === "boss") && !this.arrival && !this.intro && !this.heli;
    if (!fighting) return;
    const was = this.storyClock;
    this.storyClock += dt;
    for (const c of STAGE_TIMED[this.stageN] ?? []) if (was < c.at && this.storyClock >= c.at) this.say([c.cue]);
    if (STORY_TEXT) for (const f of FINDS) if (f.stage === this.stageN && was < f.at && this.storyClock >= f.at && !this.said.has(f.id)) this.placeFind(f);
    this.stepFortEvents(dt, was, events);
    // Подбор находки.
    const p = this.player;
    for (const f of this.finds) {
      f.t += dt;
      if (Math.hypot(f.x - p.x, f.y - p.y) > 40) continue;
      f.t = -1;
      this.say([L(f.id, "item", f.ru, f.en, f.icon)]);
      events.push({ type: "find", id: f.id });
      this.burst(f.x, f.y, 10, 255, 220, 140, 0.5, 120);
      events.push({ type: "sfx", name: "pickup" });
    }
    this.finds = this.finds.filter((f) => f.t >= 0);
  },
};

export type StoryApi = typeof storyMethods;
