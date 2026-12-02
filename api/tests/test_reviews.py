"""Анонимные отзывы: форма без регистрации, проверки и лимиты."""
import pytest

from core.models import Review

VALID = {
    "name": "Анна",
    "role": "Преподаватель",
    "rating": "4",
    "text": "Прошла сценарии за десять минут, всё понятно без инструкции.",
}


@pytest.mark.django_db
def test_reviews_page_opens_for_guest(client):
    response = client.get("/reviews/")
    assert response.status_code == 200

    html = response.content.decode()
    assert "Оставить отзыв" in html
    assert 'name="rating"' in html
    assert "Отзывов пока нет" in html


@pytest.mark.django_db
def test_guest_can_leave_review(client):
    response = client.post("/reviews/", VALID)
    assert response.status_code == 302
    assert response.headers["Location"].startswith("/reviews/")

    review = Review.objects.get()
    assert review.name == "Анна"
    assert review.rating == 4
    assert review.is_published is True
    assert review.ip_hash  # хэш есть, сам адрес не хранится


@pytest.mark.django_db
def test_review_appears_on_page(client):
    client.post("/reviews/", VALID)
    html = client.get("/reviews/").content.decode()

    assert "Прошла сценарии за десять минут" in html
    assert "Анна" in html


@pytest.mark.django_db
def test_short_review_is_rejected(client):
    response = client.post("/reviews/", {**VALID, "text": "ок"})
    assert response.status_code == 400
    assert Review.objects.count() == 0
    assert "хотя бы" in response.content.decode()


@pytest.mark.django_db
def test_honeypot_swallows_bot_review(client):
    response = client.post("/reviews/", {**VALID, "website": "http://spam.example"})
    assert response.status_code == 302
    assert Review.objects.count() == 0


@pytest.mark.django_db
def test_review_with_many_links_is_rejected(client):
    text = "Смотрите https://a.example https://b.example https://c.example — очень полезно и красиво"
    response = client.post("/reviews/", {**VALID, "text": text})
    assert response.status_code == 400
    assert Review.objects.count() == 0


@pytest.mark.django_db
def test_daily_limit_per_address(client):
    for index in range(5):
        client.post("/reviews/", {**VALID, "text": f"Отзыв номер {index}, достаточно длинный для проверки."})

    response = client.post("/reviews/", VALID)
    assert response.status_code == 429
    assert Review.objects.count() == 5


@pytest.mark.django_db
def test_hidden_review_is_not_shown(client):
    review = Review.objects.create(text="Этот отзыв скрыт модератором.", is_published=False)
    html = client.get("/reviews/").content.decode()

    assert review.text not in html
    assert "Отзывов пока нет" in html


@pytest.mark.django_db
def test_review_text_is_escaped(client):
    client.post("/reviews/", {**VALID, "text": '<script>alert("x")</script> и ещё немного текста'})
    html = client.get("/reviews/").content.decode()

    assert "<script>alert" not in html
    assert "&lt;script&gt;" in html


@pytest.mark.django_db
def test_rating_is_clamped(client):
    client.post("/reviews/", {**VALID, "rating": "99"})
    assert Review.objects.get().rating == 5

    client.post("/reviews/", {**VALID, "rating": "0", "name": "Борис"})
    assert Review.objects.get(name="Борис").rating == 1
