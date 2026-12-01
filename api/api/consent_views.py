"""API согласия на обработку персональных данных.

Пользователь подтверждает согласие явно; храним версию и дату, больше ничего.
"""
from __future__ import annotations

from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from core.consent import CONSENT_DATE, CONSENT_VERSION, DOCUMENT_URL
from core.models import PersonalDataConsent


def _payload(user) -> dict:
    latest = user.consents.order_by("-accepted_at").first()
    accepted = bool(latest and latest.version == CONSENT_VERSION)
    return {
        "accepted": accepted,
        "version": CONSENT_VERSION,
        "acceptedVersion": latest.version if latest else None,
        "acceptedAt": (
            timezone.localtime(latest.accepted_at).strftime("%d.%m.%Y") if accepted else None
        ),
        "documentUrl": DOCUMENT_URL,
        "documentDate": CONSENT_DATE,
    }


@api_view(["GET", "POST"])
def consent(request):
    if request.method == "GET":
        return Response(_payload(request.user))

    if request.data.get("accepted") is not True:
        return Response(
            {"detail": "Согласие нужно подтвердить явно."}, status=status.HTTP_400_BAD_REQUEST
        )

    PersonalDataConsent.objects.get_or_create(
        user=request.user, version=CONSENT_VERSION
    )
    return Response(_payload(request.user))