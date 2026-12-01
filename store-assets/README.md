# Публикация «Прорыв к бункеру» в YouTube Playables

## Файлы

| Что | Где |
|---|---|
| Архив игры для загрузки | `playables.zip` в корне проекта (собирается командой `npm run build:playables`) |
| Иконка | `icon/icon-512.png`, `icon/icon-1024.png` |
| Обложки с названием (RU/EN) | `covers/cover-16x9-*.jpg` (1920×1080), `cover-9x16-*.jpg` (1080×1920), `cover-1x1-*.jpg` (1200×1200) |
| Обложки без текста | `covers/cover-*-notext.jpg` — если портал не разрешит надписи на миниатюре |
| Скриншоты | `screenshots/ru/`, `screenshots/en/`: игровые сцены (`game-*`) и интерфейс (`ui-*`), горизонтальные 1920×1080 и вертикальные 1080×1920 |

Рекомендуемый набор скриншотов: `game-boss`, `game-dusk`, `game-night`, `game-bunker`, `ui-levelup`, `ui-perks`.

## Тексты карточки

**Название**
- RU: Прорыв к бункеру
- EN: Break for the Bunker

**Жанр:** Action / Shooter (выживание, «рогалик»)

**Короткое описание**
- RU: Пробейся сквозь орды зомби к бункеру: 12 уровней, боссы и прокачка.
- EN: Fight through zombie hordes to the bunker: 12 stages, bosses and upgrades.

**Полное описание (RU)**

Город пал. Единственный шанс — добраться до бункера. Проведите героя через улицы, тёмный туннель, поле и сам бункер, отбиваясь от всё более опасных орд.

• Стрельба автоматическая — думайте о движении и позиции
• 12 уровней: от городских окраин до ночи гигантов и последнего рубежа
• Боссы со своим характером: Громила, Трёхглавый, Реактор, Сгусток и другие
• Пулемёт, базука, огнемёт, гранаты, штыки, турель — собирайте свой арсенал
• Серии убийств, призовые зомби и режим «ража»
• Постоянные улучшения между забегами и 18 достижений
• Прогресс сохраняется в начале каждого уровня

Управление: перетаскивание по экрану или WASD, двойное касание или пробел — рывок, кнопка или F — залп дроби.

**Full description (EN)**

The city has fallen. Your only hope is the bunker. Lead your survivor through the streets, a dark tunnel, the open field and the bunker itself, holding off ever more dangerous hordes.

• Automatic shooting — focus on movement and positioning
• 12 stages: from the city outskirts to the Night of Giants and the Last Stand
• Bosses with character: the Hulk, Three-Head, the Reactor, the Mass and more
• Machine gun, bazooka, flamethrower, grenades, bayonets, turret — build your arsenal
• Kill streaks, golden prize zombies and frenzy mode
• Permanent upgrades between runs and 18 achievements
• Progress is saved at the start of every stage

Controls: drag anywhere or WASD to move, double-tap or Space to dash, button or F for a buckshot blast.

**Языки:** русский, английский (выбирается автоматически по языку YouTube).

## Порядок публикации

1. Получить доступ к Playables Developer Portal. Портал работает по приглашениям, нужен канал YouTube.
2. Проверить сборку в Playables SDK Test Suite: `npm run build:playables`, затем `npm run preview:playables`. В Test Suite указать `http://localhost:8080`.
3. В портале нажать «Add a new game», заполнить название, жанр и описания (тексты выше), загрузить иконку, обложки и скриншоты.
4. Загрузить `playables.zip` и нажать «Create release».
5. На вкладке «Verify and test» открыть Dev Link на телефоне и компьютере и пройти пару уровней.
6. Отправить игру на сертификацию.
