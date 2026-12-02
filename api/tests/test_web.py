"""Авторство на сайте: метаданные, подпись в футере и humans.txt."""
import pytest


@pytest.mark.django_db
def test_home_has_author_meta_and_footer(client):
    response = client.get("/")
    assert response.status_code == 200

    html = response.content.decode()
    assert '<meta name="author" content="Никита Карамуллин" />' in html
    assert "Автор проекта — Никита Карамуллин" in html


@pytest.mark.django_db
def test_humans_txt_lists_author(client):
    response = client.get("/humans.txt")
    assert response.status_code == 200
    assert response["Content-Type"].startswith("text/plain")

    body = response.content.decode()
    assert "Никита Карамуллин" in body
    assert "finunitwini.duckdns.org" in body


@pytest.mark.django_db
def test_consent_page_keeps_author_meta(client):
    response = client.get("/consent/")
    assert response.status_code == 200
    assert "Никита Карамуллин" in response.content.decode()
