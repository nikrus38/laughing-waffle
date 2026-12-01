"""Согласие на обработку персональных данных: явное подтверждение и версия."""
import pytest
from django.contrib.auth import get_user_model
from django.core.management import call_command

from core.consent import CONSENT_VERSION
from core.models import PersonalDataConsent

User = get_user_model()


@pytest.fixture
def student(db):
    call_command("seed_demo")
    return User.objects.get(username="demo")


@pytest.mark.django_db
def test_new_user_has_no_consent(client, student):
    client.force_login(student)
    data = client.get("/api/consent/").json()

    assert data["accepted"] is False
    assert data["version"] == CONSENT_VERSION
    assert data["documentUrl"] == "/consent/"


@pytest.mark.django_db
def test_consent_requires_explicit_true(client, student):
    client.force_login(student)

    assert client.post("/api/consent/", data={}, content_type="application/json").status_code == 400
    assert (
        client.post(
            "/api/consent/", data={"accepted": False}, content_type="application/json"
        ).status_code
        == 400
    )
    assert PersonalDataConsent.objects.count() == 0


@pytest.mark.django_db
def test_consent_is_stored_with_version(client, student):
    client.force_login(student)
    response = client.post(
        "/api/consent/", data={"accepted": True}, content_type="application/json"
    )
    assert response.status_code == 200
    assert response.json()["accepted"] is True
    assert response.json()["acceptedAt"]

    consent = PersonalDataConsent.objects.get(user=student)
    assert consent.version == CONSENT_VERSION

    again = client.get("/api/consent/").json()
    assert again["accepted"] is True
    assert again["acceptedVersion"] == CONSENT_VERSION


@pytest.mark.django_db
def test_consent_is_per_user(client, student):
    other = User.objects.create_user(username="student2", password="student2026")
    client.force_login(student)
    client.post("/api/consent/", data={"accepted": True}, content_type="application/json")

    client.force_login(other)
    assert client.get("/api/consent/").json()["accepted"] is False


@pytest.mark.django_db
def test_consent_page_is_public(client):
    response = client.get("/consent/")
    assert response.status_code == 200
    html = response.content.decode()
    assert "Согласие на обработку персональных данных" in html
    assert CONSENT_VERSION in html