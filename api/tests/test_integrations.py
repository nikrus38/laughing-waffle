"""Интеграции: привязка Telegram, вебхук бота и проверка почты."""
import json

import pytest
from django.contrib.auth import get_user_model
from django.core import mail
from django.core.management import call_command
from django.test import override_settings

from core.services import telegram_bot

User = get_user_model()


@pytest.fixture
def student(db):
    call_command("seed_demo")
    return User.objects.get(username="demo")


@pytest.mark.django_db
def test_status_requires_login(client):
    assert client.get("/api/integrations/").status_code == 403


@pytest.mark.django_db
def test_status_reports_channels(client, student):
    client.force_login(student)
    data = client.get("/api/integrations/").json()

    assert data["telegram"]["configured"] is False
    assert data["telegram"]["linked"] is False
    assert "backend" in data["email"]


@pytest.mark.django_db
def test_link_refuses_without_token(client, student):
    client.force_login(student)
    response = client.post("/api/integrations/telegram/")
    assert response.status_code == 503


@override_settings(TELEGRAM_BOT_TOKEN="123:test", TELEGRAM_BOT_USERNAME="fintwin_bot")
@pytest.mark.django_db
def test_link_returns_deep_link(client, student):
    client.force_login(student)
    response = client.post("/api/integrations/telegram/")

    assert response.status_code == 200
    url = response.json()["url"]
    assert url.startswith("https://t.me/fintwin_bot?start=")

    student.refresh_from_db()
    assert student.telegram_link_code in url


@override_settings(TELEGRAM_WEBHOOK_SECRET="topsecret")
@pytest.mark.django_db
def test_webhook_rejects_wrong_secret(client, student):
    response = client.post(
        "/api/telegram/webhook/wrong/",
        data=json.dumps({"message": {"chat": {"id": 1}}}),
        content_type="application/json",
    )
    assert response.status_code == 403


@override_settings(TELEGRAM_WEBHOOK_SECRET="topsecret", TELEGRAM_BOT_TOKEN="123:test")
@pytest.mark.django_db
def test_webhook_links_account(client, student, monkeypatch):
    student.telegram_link_code = "code123"
    student.save(update_fields=["telegram_link_code"])

    sent = []
    monkeypatch.setattr(telegram_bot, "send_message", lambda chat_id, text: sent.append((chat_id, text)))

    response = client.post(
        "/api/telegram/webhook/topsecret/",
        data=json.dumps(
            {
                "message": {
                    "chat": {"id": 555},
                    "from": {"username": "nikita"},
                    "text": "/start code123",
                }
            }
        ),
        content_type="application/json",
        HTTP_X_TELEGRAM_BOT_API_SECRET_TOKEN="topsecret",
    )

    assert response.status_code == 200
    assert response.json()["action"] == "linked"

    student.refresh_from_db()
    assert student.telegram_id == 555
    assert student.telegram_username == "nikita"
    assert student.telegram_link_code == ""
    assert sent and sent[0][0] == 555


@override_settings(TELEGRAM_WEBHOOK_SECRET="topsecret")
@pytest.mark.django_db
def test_webhook_without_code_asks_to_link(client, student, monkeypatch):
    monkeypatch.setattr(telegram_bot, "send_message", lambda chat_id, text: None)

    response = client.post(
        "/api/telegram/webhook/topsecret/",
        data=json.dumps({"message": {"chat": {"id": 7}, "text": "/start"}}),
        content_type="application/json",
        HTTP_X_TELEGRAM_BOT_API_SECRET_TOKEN="topsecret",
    )

    assert response.status_code == 200
    assert response.json()["action"] == "need-link"


@override_settings(TELEGRAM_WEBHOOK_SECRET="topsecret")
@pytest.mark.django_db
def test_webhook_with_stale_code(client, student, monkeypatch):
    monkeypatch.setattr(telegram_bot, "send_message", lambda chat_id, text: None)

    response = client.post(
        "/api/telegram/webhook/topsecret/",
        data=json.dumps({"message": {"chat": {"id": 7}, "text": "/start oldcode"}}),
        content_type="application/json",
        HTTP_X_TELEGRAM_BOT_API_SECRET_TOKEN="topsecret",
    )

    assert response.json()["action"] == "expired"
    student.refresh_from_db()
    assert student.telegram_id is None


@pytest.mark.django_db
def test_unlink_clears_account(client, student):
    student.telegram_id = 42
    student.telegram_username = "demo_user"
    student.save(update_fields=["telegram_id", "telegram_username"])

    client.force_login(student)
    response = client.post("/api/integrations/telegram/unlink/")

    assert response.status_code == 200
    assert response.json()["linked"] is False

    student.refresh_from_db()
    assert student.telegram_id is None


@override_settings(
    EMAIL_BACKEND="django.core.mail.backends.locmem.EmailBackend",
    EMAIL_NOTIFICATIONS_TO="notifications@finunitwini.duckdns.org",
)
@pytest.mark.django_db
def test_email_test_endpoint_sends_message(client, student):
    client.force_login(student)
    response = client.post(
        "/api/integrations/email/test/", data="{}", content_type="application/json"
    )

    assert response.status_code == 200
    assert response.json()["sent"] == 1
    assert len(mail.outbox) == 1
    assert mail.outbox[0].to == ["notifications@finunitwini.duckdns.org"]
