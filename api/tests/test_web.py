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


@pytest.mark.django_db
def test_developers_site_has_own_frame_and_terminal_hero(client):
    response = client.get("/developers/")
    assert response.status_code == 200

    html = response.content.decode()
    assert 'class="dev-header"' in html
    assert "dev-terminal" in html
    assert "Один контракт вместо десяти запросов" in html
    assert "Никита Карамуллин" in html


@pytest.mark.django_db
def test_developers_docs_and_status_live_in_their_own_section(client):
    for path in ("/developers/docs/", "/developers/status/"):
        response = client.get(path)
        assert response.status_code == 200
        html = response.content.decode()
        assert 'body class="dev"' in html or 'class="dev' in html
        assert 'href="/developers/"' in html


@pytest.mark.django_db
def test_legacy_docs_and_status_urls_redirect(client):
    assert client.get("/docs/").status_code == 301
    assert client.get("/docs/").headers["Location"] == "/developers/docs/"
    assert client.get("/status/").status_code == 301
    assert client.get("/status/").headers["Location"] == "/developers/status/"


@pytest.mark.django_db
def test_site_header_has_terminal_api_badge(client):
    html = client.get("/").content.decode()
    assert 'class="nav-api' in html
    assert 'href="/developers/"' in html
    assert "nav-api-caret" in html
