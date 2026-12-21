"""Проверка карточки ведущего: разделы, цифры, ИИ-паттерны."""
import sys

import pymupdf

doc = pymupdf.open("docs/fintwin-host-card.pdf")
full = " ".join(" ".join(pg.get_text("text") for pg in doc).split())

checks = [
    "Карточка ведущего",
    "34,7",
    "124 теста",
    "Карта сайта",
    "Сбросить демо",
    "/developers/",
    "finunitwini.duckdns.org",
    "Передаю Студенту",
]
missing = [c for c in checks if c not in full]

tells = ["\u2014", "не просто", "не только, а", "ключевой"]
found_tells = [c for c in tells if c in full]

out = [
    f"pages: {doc.page_count}",
    "missing: " + (", ".join(missing) if missing else "none"),
    "ai-tells: " + (", ".join(found_tells) if found_tells else "none"),
]
sys.stdout.buffer.write(("\n".join(out) + "\n").encode("utf-8"))
