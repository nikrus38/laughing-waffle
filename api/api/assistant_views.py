"""Диалог с Котом Фиником: история хранится в БД, контекст привязан к пользователю."""
from __future__ import annotations

from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from core.models import AssistantMessage
from core.services.assistant import answer

MAX_TEXT = 1000
HISTORY = 40


def _payload(message: AssistantMessage) -> dict:
    return {
        "id": message.id,
        "role": message.role,
        "mode": message.mode,
        "text": message.text,
        "ts": int(message.created_at.timestamp() * 1000),
    }


@api_view(["GET", "POST"])
def chat(request):
    if request.method == "GET":
        messages = list(request.user.assistant_messages.all())[-HISTORY:]
        return Response({"messages": [_payload(item) for item in messages]})

    text = str(request.data.get("text") or "").strip()[:MAX_TEXT]
    if not text:
        return Response({"detail": "Напишите сообщение."}, status=status.HTTP_400_BAD_REQUEST)

    mode = request.data.get("mode")
    if mode not in dict(AssistantMessage.Mode.choices):
        mode = AssistantMessage.Mode.RULES

    user_message = AssistantMessage.objects.create(
        user=request.user, role=AssistantMessage.Role.USER, mode=mode, text=text
    )
    reply_text = answer(request.user, text, mode)
    reply = AssistantMessage.objects.create(
        user=request.user, role=AssistantMessage.Role.ASSISTANT, mode=mode, text=reply_text
    )

    return Response({"messages": [_payload(user_message), _payload(reply)]})
