# Структура src/game

Большие файлы разбиты на папки; внешние импорты (`./world`, `./render`, `./city`) не менялись.

- `world.ts` → реэкспорт. Состояние класса `Sim`: `sim/core.ts`; общие типы и константы: `sim/shared.ts`.
  Методы лежат по темам (`sim/loop.ts` главный шаг, `enemies.ts`, `weapons.ts`, `projectiles.ts`, `combat.ts`,
  `loot.ts`, `progress.ts`, `waves.ts`, `locations.ts`, `scenery.ts`, `spawning.ts`, `hero.ts`, `coop.ts`,
  `movement.ts`, `director.ts`, `persistence.ts`, `fx.ts`, `lifecycle.ts`) и подключаются к `Sim.prototype` в `core.ts`.
  Новый метод: добавить в подходящий файл внутри объекта `...Methods` с первым параметром `this: Sim`
  и явным типом результата (без него TypeScript может ругаться на циклические типы).
- `render.ts` → только `renderWorld`; слои отрисовки в `render/*.ts` (ground, zombie, hero, effects и т. д.).
- `city.ts` → реэкспорт; генерация города `city/model.ts`, земля `city/ground.ts`, машины `city/vehicles.ts`,
  мелочь `city/small.ts`, кэш спрайтов `city/props.ts`, дома и заборы `city/rim.ts`.
- `sim/corpses.ts` + `render/zombie.ts` (`drawCorpses`): тела убитых зомби (падение, лужа, отлетающая голова, таяние на уровне с боссом-сгустком). Только для вида: слоты в `sim.corpses`, всё остальное считается на рендере по возрасту.
- `sim/remains.ts`: останки и босс «Сгусток» (7-й уровень, `boss: "blob"` в `stages.ts`).
- Боссы рисуются через `render/zombie.ts` (облик по `skin % 5` и `kind`: у гидры три головы, у ядра реактор в груди).

## Не терять при обновлениях
- `engine.ts`: автоподстройка разрешения (`tuneQuality`, `dprScale`) — снижает резкость при FPS ниже ~48 и возвращает при запасе.
- `render/field.ts`: `nowS` считается один раз за кадр; тригонометрия прудов (`pondTrig`) считается один раз на кадр.
При замене файлов целиком сначала сверяй эти места.
- `sim/objective.ts`: необязательное задание на волну (с 7-го уровня): убить N зомби типа из правила уровня или N секунд без урона. Награда: кристаллы и +20% здоровья. Строка задания идёт в HUD (`hud.goal`).
- `sim/style.ts`: очки за стиль (двойное/тройное/резня, вплотную, в рывке, на грани) и оценка этапа S–D (урон, комбо, стиль) с бонусом к счёту. Карточка оценки — `GradeCard` в `components/game/hud.tsx`, оценки забега — на экране итогов.
