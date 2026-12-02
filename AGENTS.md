# ФинТвин — карта проекта для ИИ-агентов

Короткая точка входа: что это, где что лежит, как запустить и проверить.
Подробные правила команды — в `CLAUDE.md`, журнал решений — в `docs/decisions.md`.

## Что это

Демонстрационная модель «Университета 4.0» для Финуниверситета: цифровой двойник
студента, подбор задач партнёров, кошелёк FinCoin с проверяемым реестром и этический
фильтр алгоритмов. Публичный сайт на Django-шаблонах, консоль — React SPA,
API — Django REST Framework. Все данные вымышленные и помечены `isMock`;
реальны только две цифры диагностики (34,7 % и 55 %) и суммы FinCoin.

## Стек

| Слой | Технологии |
| --- | --- |
| Бэкенд | Django 6.1, DRF, PostgreSQL (SQLite в тестах), pytest |
| Фронтенд | Vite, React 19, TypeScript strict, Tailwind v4, Zustand, React Router |
| Сайт | Django-шаблоны, собственный CSS (`api/web/static/web/`) |
| Деплой | Docker Compose (web + PostgreSQL + Caddy), HTTPS, Postfix на хосте |

## Структура

```
api/                  Django-проект
├─ accounts/          пользователь: роль, профиль, привязка Telegram
├─ core/              домен и данные
│  ├─ models.py       Value, Twin, PartnerTask, LedgerEntry, Review, ...
│  ├─ services/       чистая логика: matching, ledger, ethics, twin,
│  │                  decompose, telegram_bot, reviews
│  ├─ seed_data.py    демо-данные, команды seed_demo / seed_admin
│  └─ monitoring.py   проверки доступности для /developers/status/
├─ api/               JSON-контракт (views.py, partner_views.py,
│                     integration_views.py, assistant_views.py)
├─ web/               публичный сайт: views.py, urls.py, api_docs.py
│  ├─ templates/web/  base.html → base_site.html (сайт) / base_dev.html (API)
│  └─ static/web/     landing.css (сайт), api.css, dev.css (сайт API), sw.js
└─ config/            settings.py, db.py, urls.py

src/                  React-консоль (/app/)
├─ app/               роутер, layout, Sidebar
├─ features/          home, twin, matcher, wallet, ethics, diagnostics,
│                     trajectory, decomposer, patents, demo, profile,
│                     integrations, assistant
├─ domain/            чистая логика без React (matching, ledger, ethics, twin)
├─ data/              моки
└─ shared/            ui, api-клиент, store, lib

deploy/               Dockerfile, docker-compose.yml, Caddyfile, entrypoint.sh
docs/                 решения, аудит безопасности, сценарий защиты, экраны
tests/e2e/            Playwright
```

## Точки входа

| Что нужно | Куда смотреть |
| --- | --- |
| Публичные страницы | `api/web/urls.py` → `api/web/views.py` |
| Сайт API | `/developers/`, шаблон `web/developers.html`, стили `dev.css` |
| JSON API | `api/api/urls.py`, контракт описан в `api/web/api_docs.py` |
| Консоль | `src/App.tsx`, страницы в `src/features/*` |
| Демо-сценарии | `/app/demo`, `src/features/demo/` |
| Интеграции | `api/api/integration_views.py`, `core/services/telegram_bot.py`, `src/features/integrations/` |
| Отзывы гостей | `/reviews/`, `core/services/reviews.py`, `web/reviews.html` |
| Привязка Telegram | вебхук `/api/telegram/webhook/<secret>/` → `telegram_bot.handle_update` |

## Правила слоёв

- `src/domain` не импортирует React и ничего не знает про Telegram.
- `src/features` использует `domain` и `data`; `shared` не знает про `features`.
- Сервер считает правила сам: матчинг, лимиты FinCoin, цепочку SHA-256 и этический
  фильтр нельзя пересчитывать на клиенте.
- Всё вымышленное помечается `isMock` и подписью «демо-данные» в интерфейсе.

## Команды

```powershell
# бэкенд
.\.venv\Scripts\python.exe api\manage.py migrate
.\.venv\Scripts\python.exe api\manage.py runserver 127.0.0.1:8000 --noreload
.\.venv\Scripts\python.exe -m pytest api -q

# фронтенд
npm run build          # dist/ собирается перед запуском Django
npx tsc --noEmit
npm run test:run       # vitest
npm run test:e2e       # Playwright, 390×844 и 360×640
```

`--noreload` кэширует шаблоны: после правки HTML сервер нужно перезапустить.
CSS сайта подключён с версией (`landing.css?v=17`): при изменениях поднимайте номер
в `api/web/templates/web/base.html` и `base_dev.html`.

## Демо-доступ

`demo / fintwin2026` — студент, `partner / fintwin2026` — партнёр,
`admin / FinTwinAdmin2026` — админка. Демо-начисления FinCoin доступны только
студенту `demo` и staff, остальным API отвечает 403.

## Переменные окружения

`DJANGO_SECRET_KEY`, `DJANGO_ALLOWED_HOSTS`, `DATABASE_URL`, `DOMAIN`,
`TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`, `EMAIL_HOST`, `EMAIL_PORT`,
`DEFAULT_FROM_EMAIL`. Секреты живут только в `deploy/.env` (в git не попадают).

## Граф знаний

`graphify-out/GRAPH_REPORT.md` — отчёт по коду (боги, сообщества, связи),
`graphify-out/graph.json` — сам граф. Пересобрать: `graphify` по инструкции скилла.
Этот файл — краткая карта, граф — подробная.
