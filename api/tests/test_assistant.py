"""Кот Финик: простой режим, ИИ-режим и граница «не решаю учебные задачи»."""
import pytest
from django.contrib.auth import get_user_model
from django.core.management import call_command

from core.models import AssistantMessage

User = get_user_model()


@pytest.fixture
def student(db):
    call_command("seed_demo")
    return User.objects.get(username="demo")


@pytest.fixture
def partner(db):
    call_command("seed_demo")
    return User.objects.get(username="partner")


def send(client, text, mode="rules"):
    return client.post(
        "/api/assistant/", data={"text": text, "mode": mode}, content_type="application/json"
    )


@pytest.mark.django_db
def test_greeting_remembers_name(client, student):
    client.force_login(student)
    response = send(client, "Привет")

    assert response.status_code == 200
    reply = response.json()["messages"][1]["text"]
    assert "Александр" in reply


@pytest.mark.django_db
def test_fincoin_answer_uses_real_balance(client, student):
    client.force_login(student)
    response = send(client, "Сколько у меня FinCoin?")

    reply = response.json()["messages"][1]["text"]
    assert "280" in reply
    assert "+100" in reply


@pytest.mark.django_db
def test_partner_gets_partner_answers(client, partner):
    client.force_login(partner)
    response = send(client, "Как получить FinCoin?")

    reply = response.json()["messages"][1]["text"]
    assert "не начисляется" in reply


@pytest.mark.django_db
def test_declines_study_tasks(client, student):
    client.force_login(student)
    response = send(client, "Реши задачу по математике, контрольная завтра")

    reply = response.json()["messages"][1]["text"]
    assert "вне моей роли" in reply
    assert "не решаю" in reply


@pytest.mark.django_db
def test_unknown_phrase_asks_to_rephrase(client, student):
    client.force_login(student)
    response = send(client, "абракадабра")

    reply = response.json()["messages"][1]["text"]
    assert "Сформулируйте иначе" in reply


@pytest.mark.django_db
def test_ai_mode_keeps_context_and_is_honest(client, student):
    client.force_login(student)
    response = send(client, "Помоги разобраться с платформой", mode="ai")

    assert response.status_code == 200
    reply = response.json()["messages"][1]["text"]
    assert "без модели" in reply
    assert "Александр" in reply


@pytest.mark.django_db
def test_history_is_stored_per_user(client, student):
    client.force_login(student)
    send(client, "Привет")
    send(client, "Что такое двойник?")

    response = client.get("/api/assistant/")
    messages = response.json()["messages"]

    assert len(messages) == 4
    assert messages[0]["role"] == "user"
    assert AssistantMessage.objects.filter(user=student).count() == 4


@pytest.mark.django_db
def test_empty_message_rejected(client, student):
    client.force_login(student)
    assert send(client, "   ").status_code == 400
