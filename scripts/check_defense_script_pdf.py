"""Проверка PDF-версии текста выступления: разделы, реплики, ИИ-паттерны."""
import sys

import pymupdf

doc = pymupdf.open("docs/fintwin-defense-script.pdf")
full_raw = "\n".join(page.get_text("text") for page in doc)
full = " ".join(full_raw.split())  # перенос строки внутри фразы не должен ломать поиск

sections = [
    "Слова для заучивания",
    "Роль 1. Ведущий",
    "Роль 2. Студент",
    "Роль 3. Партнёр и этика",
    "Роль 4. Хронометрист",
    "Титул",
    "Диагностика",
    "Траектория",
    "ИИ-сват",
    "Кошелёк",
    "Кабинет партнёра",
    "Интеграции",
    "Ответы на технические вопросы",
    "finunitwini.duckdns.org",
    "34,7",
    "124 теста",
    "MATCH-001",
    "Сбросить демо",
    "текст уточняется",
]
missing = [c for c in sections if c not in full]

tells = ["\u2014", "не просто", "не только, а", "ключевой", "важно отметить", "ознаменовал"]
found_tells = [c for c in tells if c in full]

quote_lines = full.count("\u00ab")  # счётчик открывающих кавычек реплик
out = [
    f"pages: {doc.page_count}",
    f"chars: {len(full)}",
    f"quote-marks: {quote_lines}",
    "missing: " + (", ".join(missing) if missing else "none"),
    "ai-tells: " + (", ".join(found_tells) if found_tells else "none"),
]
sys.stdout.buffer.write(("\n".join(out) + "\n").encode("utf-8"))
