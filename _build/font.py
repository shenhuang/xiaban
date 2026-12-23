"""Check or regenerate the Night Run UI subset. See font.md for setup."""
import argparse
import html
import re
import sys
import unicodedata
from io import BytesIO
from pathlib import Path

try:
    import brotli  # WOFF2 compression for fontTools
    from fontTools import subset
    from fontTools.pens.recordingPen import DecomposingRecordingPen
    from fontTools.ttLib import TTFont
except ImportError:
    sys.exit("Install fonttools and brotli as described in _build/font.md")

ROOT = Path(__file__).resolve().parents[1]
ORIGINAL = ROOT / "assets/pixel.woff2"
TARGET = ROOT / "assets/game-ui.woff2"
STYLES = ("style.css", "rooms/lobby.css")
NAMES = {1: "Night Run UI", 3: "NightRunUI-Regular;2026.11.10",
         4: "Night Run UI Regular", 6: "NightRunUI-Regular"}
FORMATTING = "周一二三四五六日天正月初十冬腊闰零〇星期分秒年月日千米公里小时上午下午：％＋－×÷＝０１２３４５６７８９…   ​−"
ESCAPES = re.compile(r"\\(?:u\{([a-fA-F0-9]{1,6})\}|u([0-9a-fA-F]{4})|x([0-9a-fA-F]{2})|([0-9a-fA-F]{1,6})(?=\s))")


def require(ok, message):
    if not ok:
        raise ValueError(message)


def requested():
    # Scan direct source files only. Include new UI modules before staging,
    # never local worker configs, caches, dependencies or stale bundles.
    chars = set(FORMATTING)
    for directory in ("", "rooms", "assets", "_rooms", "_worker"):
        for path in (ROOT / directory).iterdir():
            if path.suffix not in (".js", ".html", ".css", ".svg", ".ts"):
                continue
            if path.name.startswith(".") or path.name.endswith(".min.js") or path == ROOT / "rooms/engine.js":
                continue
            text = path.read_text(encoding="utf-8")
            chars.update(text)
            chars.update(html.unescape(text))
            for match in ESCAPES.findall(text):
                point = int("".join(match), 16)
                if point <= 0x10FFFF:
                    chars.add(chr(point))
    for char in list(chars):
        chars.update(char.upper() + char.lower() + unicodedata.normalize("NFKC", char))
    return set(map(ord, chars)) | set(range(32, 127))


def build(wanted):
    font = TTFont(ORIGINAL, recalcTimestamp=False)
    options = subset.Options(name_IDs=["*"], name_languages=["*"], name_legacy=True,
                             recalc_timestamp=False, notdef_outline=True,
                             layout_features=["*"], hinting=True)
    subsetter = subset.Subsetter(options=options)
    subsetter.populate(unicodes=wanted)
    subsetter.subset(font)
    for record in font["name"].names:
        if record.nameID in NAMES:
            record.string = NAMES[record.nameID].encode(record.getEncoding())
    cff = font["CFF "].cff
    cff.fontNames[0] = NAMES[6]
    top = cff.topDictIndex[0]
    top.FamilyName, top.FullName = NAMES[1], NAMES[4]
    data = BytesIO()
    font.save(data)
    return data.getvalue()


def shape(glyphs, name):
    glyph = glyphs[name]
    pen = DecomposingRecordingPen(glyphs)
    glyph.draw(pen)
    return glyph.width, glyph.lsb, glyph.height, glyph.tsb, pen.value


def validate_font(original, ui):
    def credits(font):
        return sorted((r.nameID, r.toUnicode()) for r in font["name"].names if r.nameID in (0, 13, 14))

    license_text = (ROOT / "assets/OFL.txt").read_text(encoding="utf-8")
    require("Copyright (c) 2021, TakWolf" in license_text and "SIL OPEN FONT LICENSE Version 1.1" in license_text,
            "Keep assets/OFL.txt with the fonts")
    require(credits(original) == credits(ui), "Copyright or license records changed")
    require(all(ui["name"].getDebugName(k) == name for k, name in NAMES.items()), "Wrong subset name")
    cff = ui["CFF "].cff
    top = cff.topDictIndex[0]
    require(cff.fontNames == [NAMES[6]] and top.FamilyName == NAMES[1] and top.FullName == NAMES[4],
            "Wrong CFF subset name")
    require(all(getattr(original["hhea"], key) == getattr(ui["hhea"], key)
                for key in ("ascent", "descent", "lineGap")), "Line metrics changed")
    source, subset_map = original.getBestCmap(), ui.getBestCmap()
    full, small = original.getGlyphSet(), ui.getGlyphSet()
    for point, name in subset_map.items():
        require(point in source and shape(full, source[point]) == shape(small, name),
                f"Outline or metrics changed for U+{point:04X}")


def ranges(other, unsupported):
    # Merge gaps only when doing so cannot trigger the full download for
    # a static character that the original font does not contain.
    spans, start = [], None
    for point in sorted(other | unsupported):
        if point in unsupported:
            start = None
        elif start is None:
            start = point
            spans.append([point, point])
        else:
            spans[-1][1] = point
    return ",".join(f"U+{a:X}" + (f"-{b:X}" if a != b else "") for a, b in spans)


def printable(points):
    return "".join(chr(p) if chr(p).isprintable() else f" U+{p:04X} " for p in sorted(points))


def style_range(file, css):
    faces = [m for m in re.finditer(r"@font-face\s*\{[^}]+\}", css)
             if re.search(r"font-family:\s*Arcade\b", m[0])]
    require(len(faces) == 2 and "pixel.woff2" in faces[0][0] and "game-ui.woff2" in faces[1][0]
            and "unicode-range" not in faces[1][0], f"{file}: put the full Arcade fallback before its subset")
    match = re.compile(r"unicode-range:\s*([^;}]+)").search(css, *faces[0].span())
    require(match, f"{file}: missing unicode-range")
    return match


def check_style(file, css, other, unsupported):
    match = style_range(file, css)
    selected = set()
    for item in match[1].split(","):
        code = re.fullmatch(r"U\+([0-9A-F]{1,6})(?:-([0-9A-F]{1,6}))?", item.strip(), re.I)
        require(code, f"{file}: invalid unicode-range {item}")
        low, high = int(code[1], 16), int(code[2] or code[1], 16)
        require(low <= high <= 0x10FFFF, f"{file}: invalid unicode-range {item}")
        selected.update(range(low, high + 1))
    require(other <= selected, f"{file}: missing {len(other - selected)} fallback code points")
    require(not selected & unsupported, f"{file}: unnecessary full download for {printable(selected & unsupported)}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    action = parser.add_mutually_exclusive_group(required=True)
    action.add_argument("--check", action="store_true", help="verify coverage without writing")
    action.add_argument("--update", action="store_true", help="rebuild the subset and CSS fallback ranges")
    args = parser.parse_args()
    original = TTFont(ORIGINAL)
    source = set(original.getBestCmap())
    points = requested()
    reserved = {i for i in source if 0x20 <= i < 0x100 or 0x3000 <= i < 0x302A or 0xFF01 <= i < 0xFF60}
    wanted, unsupported = (points & source) | reserved, points - source
    data = build(wanted) if args.update else TARGET.read_bytes()
    ui = TTFont(BytesIO(data))
    covered = set(ui.getBestCmap())
    missing = wanted - covered
    require(not missing, f"game-ui.woff2 missing {len(missing)}: {printable(missing)}. Run with --update")
    validate_font(original, ui)
    other = source - covered
    changes = {}
    fallback = ranges(other, unsupported) if args.update else None
    for file in STYLES:
        path = ROOT / file
        css = path.read_text(encoding="utf-8")
        if args.update:
            start, end = style_range(file, css).span(1)
            updated = css[:start] + fallback + css[end:]
            if updated != css:
                changes[path] = updated.encode("utf-8")
            css = updated
        check_style(file, css, other, unsupported)
    if args.update and (not TARGET.exists() or TARGET.read_bytes() != data):
        changes[TARGET] = data
    for path, content in changes.items():
        path.write_bytes(content)
        print("Updated", path.relative_to(ROOT))
    print(f"Night Run UI: {len(wanted)} required, {len(covered)} covered, {len(data)} bytes")
    print("System fallback:", printable({p for p in unsupported if chr(p).isprintable()}))


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError) as error:
        sys.exit(str(error))
