"""Невидимая метка в текстовом документе.

Кодирует идентификатор нулевой шириной (U+200B / U+200C) между маркерами U+2060
и вставляет его после нескольких заголовков. Человек метку не видит, скрипт —
находит и читает.

    python scripts/watermark.py embed docs/PROJECT.md --id team-2026-12-01
    python scripts/watermark.py extract docs/PROJECT.md
    python scripts/watermark.py selftest

Метка помогает понять, откуда утёк файл. Она не запрещает копирование: текст можно
переписать, а при конвертации в PDF или очистке форматирования метка пропадёт.
"""
from __future__ import annotations

import argparse
import hashlib
import re
from pathlib import Path

BIT_ZERO = "\u200b"
BIT_ONE = "\u200c"
FRAME = "\u2060"
MARKER_RE = re.compile(f"{FRAME}([{BIT_ZERO}{BIT_ONE}]+){FRAME}")
ANCHOR = "## "


def encode(payload: str) -> str:
    bits = "".join(f"{byte:08b}" for byte in payload.encode("utf-8"))
    body = "".join(BIT_ONE if bit == "1" else BIT_ZERO for bit in bits)
    return f"{FRAME}{body}{FRAME}"


def decode(marker: str) -> str:
    body = marker.strip(FRAME)
    bits = "".join("1" if char == BIT_ONE else "0" for char in body)
    raw = bytes(int(bits[index : index + 8], 2) for index in range(0, len(bits), 8))
    return raw.decode("utf-8", errors="replace")


def strip(text: str) -> str:
    return MARKER_RE.sub("", text)


def anchors(lines: list[str]) -> list[int]:
    """Три заголовка: начало, середина, конец — чтобы фрагменты тоже несли метку."""
    positions = [index for index, line in enumerate(lines) if line.startswith(ANCHOR)]
    if not positions:
        return [0]
    picks = {positions[0], positions[len(positions) // 2], positions[-1]}
    return sorted(picks)


def embed(text: str, identifier: str) -> str:
    clean = strip(text)
    lines = clean.splitlines()
    payload = f"FT1|{identifier}"
    marker = encode(payload)

    for index in anchors(lines):
        lines[index] = lines[index].rstrip() + marker
    return "\n".join(lines) + ("\n" if text.endswith("\n") else "")


def extract(text: str) -> list[str]:
    found = []
    for match in MARKER_RE.finditer(text):
        value = decode(match.group(0))
        if value and value not in found:
            found.append(value)
    return found


def digest(text: str) -> str:
    return hashlib.sha256(strip(text).encode("utf-8")).hexdigest()[:12]


def selftest() -> None:
    sample = "# Документ\n\n## Раздел один\nТекст.\n\n## Раздел два\nЕщё текст.\n"
    marked = embed(sample, "team-2026-12-01")

    assert extract(marked) == ["FT1|team-2026-12-01"], extract(marked)
    assert strip(marked) == sample, "метка изменила текст"
    assert len(marked) > len(sample), "метка не вставлена"
    assert "team-2026-12-01" not in marked, "идентификатор виден человеку"
    print("selftest ok")


def main() -> None:
    parser = argparse.ArgumentParser(description="Невидимая метка в markdown-файле")
    parser.add_argument("command", choices=["embed", "extract", "selftest"])
    parser.add_argument("path", nargs="?")
    parser.add_argument("--id", dest="identifier", help="Идентификатор получателя")
    args = parser.parse_args()

    if args.command == "selftest":
        selftest()
        return

    if not args.path:
        parser.error("Укажите путь к файлу")

    path = Path(args.path)
    text = path.read_text(encoding="utf-8")

    if args.command == "extract":
        markers = extract(text)
        print("\n".join(markers) if markers else "метка не найдена")
        return

    if not args.identifier:
        parser.error("Для embed нужен --id")

    marked = embed(text, args.identifier)
    path.write_text(marked, encoding="utf-8")
    print(f"вставлено меток: {len(anchors(text.splitlines()))}, отпечаток: {digest(marked)}")


if __name__ == "__main__":
    main()
