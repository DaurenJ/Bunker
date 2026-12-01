# YouTube Playables

Сборка: `npm run build:playables` → `dist-playables/` + `playables.zip` (index.html в корне).

## Проверка у себя
1. `npm run build:playables`
2. `npm run preview:playables` — отдаёт сборку на http://localhost:8080 с той же политикой безопасности (CSP), что и YouTube.
3. Открыть Playables SDK Test Suite (кнопка «Go to the SDK Test Suite» на https://developers.google.com/youtube/gaming/playables/reference/test_suite_guide), вписать `http://localhost:8080`. Chrome спросит доступ к локальной сети — разрешить.
4. Тестировать только production-сборку (не `npm run dev`).

## Публикация
Playables Developer Portal: нужен канал YouTube, подключённый к Playables. «Add a new game» → загрузить playables.zip, миниатюры, метаданные → «Create release» → вкладка «Verify and test» (Dev Link — открыть на телефоне).

- Точка входа: `playables/index.html` + `main.tsx` (только `GameApp`).
- SDK подключён тегом в `index.html`; логика — `src/game/yt.ts`.
- Пути ассетов относительные (`src/game/asset.ts`).

## GitHub Pages (пока нет доступа к Playables)
Workflow `.github/workflows/pages.yml` сам собирает и выкладывает игру. Нужно: репозиторий на GitHub → залить проект в ветку `main` → Settings → Pages → Source: «GitHub Actions». Адрес: https://<логин>.github.io/<репозиторий>/
