"""Интеграции: привязка Telegram, тест почты и статус каналов."""
from __future__ import annotations

import hmac
import json
import logging

from django.conf import settings
from django.core.mail import send_mail
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from core.services import telegram_bot

logger = logging.getLogger(__name__)


def _telegram_payload(user) -> dict:
    return {
        "configured": telegram_bot.configured(),
        "linked": bool(user.telegram_id),
        "username": user.telegram_username,
        "linkedAt": user.telegram_linked_at.isoformat() if user.telegram_linked_at else None,
    }


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def integrations_status(request):
    backend = settings.EMAIL_BACKEND.rsplit(".", 1)[-1]
    return Response(
        {
            "telegram": _telegram_payload(request.user),
            "email": {
                "configured": bool(settings.EMAIL_HOST),
                "backend": backend,
                "from": settings.DEFAULT_FROM_EMAIL,
                "host": settings.EMAIL_HOST or "",
                "port": settings.EMAIL_PORT,
            },
        }
    )


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def telegram_link(request):
    """Выдаёт одноразовую ссылку на бота. Ссылка живёт, пока код не использован."""
    try:
        code = telegram_bot.create_link(request.user)
        url = telegram_bot.deep_link(code)
    except telegram_bot.TelegramError as exc:
        return Response({"detail": str(exc)}, status=status.HTTP_503_SERVICE_UNAVAILABLE)

    return Response({"url": url, "expiresInHours": settings.TELEGRAM_LINK_TTL_HOURS})


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def telegram_unlink(request):
    telegram_bot.unlink(request.user)
    return Response(_telegram_payload(request.user))


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def email_test(request):
    """Проверка SMTP: отправляет короткое письмо и возвращает честный результат."""
    requested = str(request.data.get("to") or "").strip()
    if requested and not request.user.is_staff:
        return Response(
            {"detail": "???? ????? ????? ??????? ?????? ?????????????."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    recipient = requested
    own_email = (request.user.email or "").strip()
    if not recipient and "@" in own_email and not own_email.endswith(".invalid"):
        recipient = own_email
    if not recipient:
        recipient = settings.EMAIL_NOTIFICATIONS_TO
    try:
        sent = send_mail(
            subject="ФинТвин: проверка почты",
            message=(
                "Это тестовое письмо из консоли ФинТвина.\n\n"
                f"Отправлено для {request.user.username}. "
                "Если вы его видите, SMTP настроен и письма уходят."
            ),
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[recipient],
            fail_silently=False,
        )
    except Exception as exc:  # noqa: BLE001 — показываем причину как есть
        logger.warning("Email test failed: %s", exc)
        return Response(
            {"detail": f"Почта не отправилась: {exc}"},
            status=status.HTTP_502_BAD_GATEWAY,
        )

    return Response({"ok": True, "sent": sent, "to": recipient})


@csrf_exempt
@require_http_methods(["POST"])
def telegram_webhook(request, secret: str):
    """Вебхук бота. Telegram присылает сюда сообщения /start <code>."""
    expected = settings.TELEGRAM_WEBHOOK_SECRET
    header = request.headers.get("X-Telegram-Bot-Api-Secret-Token", "")

    if (
        not expected
        or not hmac.compare_digest(secret, expected)
        or not hmac.compare_digest(header, expected)
    ):
        return JsonResponse({"ok": False, "detail": "forbidden"}, status=403)

    try:
        payload = json.loads(request.body or b"{}")
    except json.JSONDecodeError:
        return JsonResponse({"ok": False, "detail": "bad-json"}, status=400)

    try:
        result = telegram_bot.handle_update(payload)
    except telegram_bot.TelegramError as exc:
        # Отвечаем 200, чтобы Telegram не повторял апдейт бесконечно.
        logger.warning("Telegram update failed: %s", exc)
        return JsonResponse({"ok": True, "detail": str(exc)})

    return JsonResponse(result)
