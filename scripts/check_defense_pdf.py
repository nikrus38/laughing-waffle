"""Проверка PDF-версии плана защиты: разделы, факты, ИИ-паттерны."""
import sys

import pymupdf

doc = pymupdf.open("docs/fintwin-defense-plan.pdf")
full = "\n".join(page.get_text("text") for page in doc)

checks = [
    "План защиты сайта",
    "1. Роли",
    "2. За 30 минут",
    "3. Сценарий по минутам",
    "4. Вероятные вопросы",
    "5. План Б",
    "6. Ссылки и файлы",
    "finunitwini.duckdns.org",
    "demo / fintwin2026",
    "34,7",
    "124 теста",
    "Говорим:",
    "Делаем:",
    "MATCH-001",
    "Сбросить демо",
]
missing = [c for c in checks if c not in full]

tells = ["\u2014", "не просто", "не только, а", "ключевой момент", "важно отметить"]
found_tells = [c for c in tells if c in full]

out = [
    f"pages: {doc.page_count}",
    f"chars: {len(full)}",
    "missing: " + (", ".join(missing) if missing else "none"),
    "ai-tells: " + (", ".join(found_tells) if found_tells else "none"),
]
sys.stdout.buffer.write(("\n".join(out) + "\n").encode("utf-8"))
