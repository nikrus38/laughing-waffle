# Аудит безопасности «ФинТвин»

Проверены исходники Django/React, конфигурация Docker/Caddy и живой домен
`finunitwini.duckdns.org`. Проверки пассивные и неразрушающие: чтение кода, заголовки,
коды ответов, куки. Никаких атак на чужие системы не выполнялось.

## Что исправлено

| Уровень | Находка | Что сделано |
| --- | --- | --- |
| MEDIUM | Production мог стартовать с `dev-only` ключом, если `DJANGO_SECRET_KEY` не задан: подделка сессий и CSRF-токенов | при `DEBUG=0` и дефолтном ключе приложение не стартует (`ImproperlyConfigured`) |
| MEDIUM | `GET /logout/` выполнял выход: CSRF-выход по сторонней ссылке | выход только через `POST`, GET отвечает `405` |
| MEDIUM | Не было HSTS и CSP на edge: downgrade и сторонние скрипты не ограничены | заголовки добавлены в Caddy: HSTS, CSP, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, скрыт `Server` |
| LOW | Ассистент принимал неограниченное число сообщений | лимит 60 сообщений в день на пользователя, ответ `429` |

## Проверено и в порядке

- **Куки:** `sessionid` — `HttpOnly` + `Secure`; `csrftoken` — `Secure`, `SameSite=Lax`.
  Флаг `HttpOnly` у CSRF снят осознанно: токен читает фронтенд.
- **Доступ:** `/api/bootstrap/`, `/api/assistant/` без сессии — `403`;
  `/admin/` — редирект на вход. Партнёрские эндпоинты фильтруют по владельцу
  (`task__owner=request.user`), IDOR не воспроизводится.
- **Секреты:** `.env` не отдаётся (`404`), в репозитории только `.env.example`;
  `db.sqlite3` в production не используется и не отдаётся.
- **Инъекции:** ORM без `raw()`/`extra()`; `eval`, `exec`, `dangerouslySetInnerHTML`
  не используются; шаблоны и React экранируют вывод.
- **Пути:** отдача ассетов консоли проверяет `resolve()` и родителя каталога;
  обход `../` не проходит.
- **Зависимости:** `npm audit --omit=dev` — 0 уязвимостей.
- **Ошибки:** при `DEBUG=0` трассировки не показываются.

## Что осталось как hardening (не уязвимости)

1. **Нет rate limit на вход** в `/login/` и `/admin/`. Для демо-стенда с публичным
   паролем это осознанно; перед пилотом — fail2ban или Cloudflare WAF.
2. **`GET /demo-login/` входит в демо-аккаунт** — это функция демо, не дыра;
   после пилота эндпоинт стоит выключить флагом.
3. **CSP с `unsafe-inline`** для скриптов и стилей: на сайте есть инлайн-скрипт
   меню и инлайн-стили React. Это ослабляет защиту от XSS, но блокирует внешние
   скрипты; следующий шаг — вынести инлайн-скрипт в файл и убрать `unsafe-inline`.
4. **Демо-пароли опубликованы** (`demo`, `partner`, `admin`) — так задумано;
   на реальном стенде меняются через `seed_admin`.

## Как перепроверить

```bash
curl -sI https://finunitwini.duckdns.org/ | grep -Ei 'strict-transport|content-security|permissions'
curl -s -o /dev/null -w '%{http_code}\n' https://finunitwini.duckdns.org/logout/   # 405
curl -s -o /dev/null -w '%{http_code}\n' https://finunitwini.duckdns.org/api/assistant/  # 403
```
