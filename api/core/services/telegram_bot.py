"""Связка сайта с Telegram-ботом: привязка аккаунта и сообщения.

Бот работает через Bot API без сторонних библиотек: только стандартный urllib.
Токен живёт в переменной окружения и в коде не хранится.
"""
from __future__ import annotations

import json
import secrets
import urllib.error
import urllib.request

from datetime import timedelta

from django.conf import settings
from django.utils import timezone

from accounts.models import User

API_URL = "https://api.telegram.org/bot{token}/{method}"

# Имя бота кэшируем в процессе: getMe дёргаем один раз, настройки не мутируем.
_USERNAME_CACHE = ""

WELCOME = (
    "Готово, {name}. Аккаунт привязан к ФинТвину.\n\n"
    "Теперь сюда будут приходить уведомления о задачах, начислениях FinCoin "
    "и напоминания о модулях. Отвязать аккаунт можно в консоли на странице «Интеграции»."
)

NEED_LINK = (
    "Чтобы привязать аккаунт, откройте консоль ФинТвина → «Интеграции» → "
    "«Подключить Telegram» и нажмите кнопку ещё раз."
)

EXPIRED = (
    "Ссылка устарела или уже использована. Откройте «Интеграции» в консоли "
    "и получите новую — это займёт пару секунд."
)

HELP = (
    "Я бот ФинТвина. Привяжите аккаунт через «Интеграции» в консоли — "
    "и пришлю уведомление о первой же задаче партнёра."
)


class TelegramError(RuntimeError):
    """Bot API вернул ошибку или токен не настроен."""


def configured() -> bool:
    return bool(settings.TELEGRAM_BOT_TOKEN)


def _call(method: str, payload: dict | None = None, timeout: int = 10):
    if not configured():
        raise TelegramError("Токен бота не задан в переменных окружения.")

    request = urllib.request.Request(
        API_URL.format(token=settings.TELEGRAM_BOT_TOKEN, method=method),
        data=json.dumps(payload or {}).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            body = json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="replace")[:200]
        raise TelegramError(f"Bot API {exc.code}: {detail}") from exc
    except urllib.error.URLError as exc:
        raise TelegramError(f"Нет связи с Telegram: {exc.reason}") from exc

    if not body.get("ok"):
        raise TelegramError(body.get("description") or "Bot API вернул ошибку.")
    return body.get("result")


def bot_username() -> str:
    """Имя бота для deep-link. Спрашиваем у Telegram один раз и кэшируем."""
    global _USERNAME_CACHE

    if settings.TELEGRAM_BOT_USERNAME:
        return settings.TELEGRAM_BOT_USERNAME.lstrip("@")
    if _USERNAME_CACHE:
        return _USERNAME_CACHE

    me = _call("getMe")
    username = (me or {}).get("username", "")
    if not username:
        raise TelegramError("У бота нет username — deep-link невозможен.")
    _USERNAME_CACHE = username
    return username


def send_message(chat_id: int, text: str) -> dict:
    return _call(
        "sendMessage",
        {
            "chat_id": chat_id,
            "text": text,
            "parse_mode": "HTML",
            "disable_web_page_preview": True,
        },
    )


def set_webhook(url: str) -> dict:
    payload = {
        "url": url,
        "allowed_updates": ["message"],
        "drop_pending_updates": True,
    }
    if settings.TELEGRAM_WEBHOOK_SECRET:
        payload["secret_token"] = settings.TELEGRAM_WEBHOOK_SECRET
    return _call("setWebhook", payload)


def webhook_info() -> dict:
    return _call("getWebhookInfo")


def create_link(user: User) -> str:
    """Одноразовый код и deep-link для привязки аккаунта."""
    code = secrets.token_urlsafe(16).replace("-", "").replace("_", "")[:20]
    user.telegram_link_code = code
    user.telegram_link_at = timezone.now()
    user.save(update_fields=["telegram_link_code", "telegram_link_at"])
    return code


def deep_link(code: str) -> str:
    return f"https://t.me/{bot_username()}?start={code}"


def unlink(user: User) -> None:
    user.telegram_id = None
    user.telegram_username = ""
    user.telegram_link_code = ""
    user.telegram_linked_at = None
    user.telegram_link_at = None
    user.save(
        update_fields=[
            "telegram_id",
            "telegram_username",
            "telegram_link_code",
            "telegram_linked_at",
            "telegram_link_at",
        ]
    )


def handle_update(update: dict) -> dict:
    """Обрабатывает апдейт вебхука. Всегда возвращает короткий отчёт для лога."""
    message = update.get("message") or {}
    chat_id = (message.get("chat") or {}).get("id")
    if not chat_id:
        return {"ok": True, "skipped": "no-chat"}

    text = (message.get("text") or "").strip()
    sender = message.get("from") or {}

    if not text.startswith("/start"):
        send_message(chat_id, HELP)
        return {"ok": True, "action": "help"}

    parts = text.split(maxsplit=1)
    code = parts[1].strip() if len(parts) > 1 else ""

    if not code:
        send_message(chat_id, NEED_LINK)
        return {"ok": True, "action": "need-link"}

    user = User.objects.filter(telegram_link_code=code).first()
    if user is None:
        send_message(chat_id, EXPIRED)
        return {"ok": True, "action": "expired"}

    # ?????? ????? ???????????? ?????: ?????? ??? ?? ?????? ??????????? ???????.
    issued_at = user.telegram_link_at or user.date_joined
    ttl = timedelta(hours=settings.TELEGRAM_LINK_TTL_HOURS)
    if timezone.now() - issued_at > ttl:
        user.telegram_link_code = ""
        user.telegram_link_at = None
        user.save(update_fields=["telegram_link_code", "telegram_link_at"])
        send_message(chat_id, EXPIRED)
        return {"ok": True, "action": "expired"}

    # Один чат — один аккаунт: снимаем привязку с прежнего владельца.
    User.objects.filter(telegram_id=chat_id).exclude(pk=user.pk).update(
        telegram_id=None, telegram_username="", telegram_linked_at=None
    )

    user.telegram_id = chat_id
    user.telegram_username = (sender.get("username") or "")[:64]
    user.telegram_linked_at = timezone.now()
    user.telegram_link_code = ""
    user.telegram_link_at = None
    user.save(
        update_fields=[
            "telegram_id",
            "telegram_username",
            "telegram_linked_at",
            "telegram_link_code",
            "telegram_link_at",
        ]
    )

    send_message(chat_id, WELCOME.format(name=user.display_name or user.username))
    return {"ok": True, "action": "linked", "user": user.username}
