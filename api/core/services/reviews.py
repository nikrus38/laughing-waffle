"""Приём анонимных отзывов: проверка текста и ограничение частоты.

Отзыв может оставить любой гость сайта — без регистрации. Мы не храним IP,
только его хэш, чтобы один человек не засыпал страницу сотней отзывов.
"""
from __future__ import annotations

import hashlib
import re
from datetime import timedelta

from django.conf import settings
from django.db.models import Avg, Count
from django.utils import timezone

from core.models import Review

MIN_TEXT = 20
MAX_TEXT = 1200
MAX_NAME = 60
MAX_ROLE = 80
MAX_PER_DAY = 5
MAX_LINKS = 2

LINK_RE = re.compile(r"https?://|www\.", re.IGNORECASE)


class ReviewError(ValueError):
    """Отзыв не прошёл проверку. Текст исключения показывается человеку."""


class RateLimited(ReviewError):
    """Слишком много отзывов с одного адреса за сутки."""


def hash_ip(request) -> str:
    """Хэш адреса вместо самого адреса: для лимита хватает, для слежки — нет."""
    forwarded = request.META.get("HTTP_X_FORWARDED_FOR", "")
    ip = forwarded.split(",")[0].strip() or request.META.get("REMOTE_ADDR", "") or "unknown"
    salt = settings.SECRET_KEY[:16]
    return hashlib.sha256(f"{salt}:{ip}".encode("utf-8")).hexdigest()


def _clean(value: str, limit: int) -> str:
    return " ".join(str(value or "").split())[:limit]


def clean_text(raw: str) -> str:
    text = _clean(raw, MAX_TEXT)
    if len(text) < MIN_TEXT:
        raise ReviewError(f"Напишите хотя бы {MIN_TEXT} символов — так отзыв будет полезнее.")
    if len(LINK_RE.findall(text)) > MAX_LINKS:
        raise ReviewError("Слишком много ссылок. Оставьте отзыв без ссылок или с одной-двумя.")
    return text


def submit_review(
    *,
    name: str,
    role: str,
    rating: int | str,
    text: str,
    ip_hash: str,
    honeypot: str = "",
) -> Review | None:
    """Сохраняет отзыв. Возвращает None, если сработала ловушка для ботов."""
    if honeypot:
        # Скрытое поле заполняют только боты: делаем вид, что всё сохранилось.
        return None

    try:
        stars = int(rating)
    except (TypeError, ValueError):
        stars = 5
    stars = min(5, max(1, stars))

    since = timezone.now() - timedelta(days=1)
    sent = Review.objects.filter(ip_hash=ip_hash, created_at__gte=since).count()
    if sent >= MAX_PER_DAY:
        raise RateLimited(
            "С этого устройства уже отправлено несколько отзывов за сутки. "
            "Попробуйте завтра — так страница не превратится в спам."
        )

    return Review.objects.create(
        name=_clean(name, MAX_NAME),
        role=_clean(role, MAX_ROLE),
        rating=stars,
        text=clean_text(text),
        ip_hash=ip_hash,
    )


def published_reviews():
    return Review.objects.filter(is_published=True)


def review_summary() -> dict:
    data = published_reviews().aggregate(total=Count("id"), average=Avg("rating"))
    total = data["total"] or 0
    average = round(data["average"], 1) if data["average"] else 0
    return {"total": total, "average": average}
