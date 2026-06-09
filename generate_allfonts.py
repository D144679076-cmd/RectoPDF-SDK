#!/usr/bin/env python3
"""Generate sdkjs/common/AllFonts.js from core-fonts/ using fonttools."""

import json, sys
from pathlib import Path
from fontTools.ttLib import TTFont

ROOT      = Path(__file__).parent
FONTS_DIR = ROOT / "core-fonts"
OUT       = ROOT / "sdkjs" / "common" / "AllFonts.js"

BOLD_BIT   = 0x20
ITALIC_BIT = 0x01

files     = []   # list of relative paths used as font IDs
files_map = {}   # path -> index in files[]
infos_map = {}   # family_name -> [(file_idx, face_idx)] * 4  (R, I, B, BI)


def process_font(path, face_index=0):
    try:
        font = TTFont(path, fontNumber=face_index, lazy=True)
    except Exception as e:
        print(f"  skip {path}#{face_index}: {e}", file=sys.stderr)
        return

    name_table = font["name"]
    family = name_table.getDebugName(1) or name_table.getDebugName(16)
    if not family:
        return

    try:
        fs        = font["OS/2"].fsSelection
        is_bold   = bool(fs & BOLD_BIT)
        is_italic = bool(fs & ITALIC_BIT)
    except Exception:
        sub = (name_table.getDebugName(2) or "Regular").lower()
        is_bold   = "bold" in sub
        is_italic = "italic" in sub or "oblique" in sub

    rel = str(path.relative_to(FONTS_DIR))

    if rel not in files_map:
        files_map[rel] = len(files)
        files.append(rel)
    file_idx = files_map[rel]

    if family not in infos_map:
        infos_map[family] = [(-1, -1)] * 4  # R, I, B, BI

    slot = 3 if (is_bold and is_italic) else 2 if is_bold else 1 if is_italic else 0
    if infos_map[family][slot] == (-1, -1):
        infos_map[family][slot] = (file_idx, face_index)


all_fonts = sorted(FONTS_DIR.rglob("*.ttf")) + sorted(FONTS_DIR.rglob("*.otf"))
for path in all_fonts:
    try:
        col   = TTFont(path, lazy=True)
        count = col.reader.numFonts if hasattr(col.reader, "numFonts") else 1
    except Exception:
        count = 1
    for face in range(count):
        process_font(path, face)

infos = []
for family, variants in sorted(infos_map.items()):
    (ri, rf), (ii, iface), (bi, bf), (bii, bif) = variants
    infos.append([family, ri, rf, ii, iface, bi, bf, bii, bif])

OUT.parent.mkdir(parents=True, exist_ok=True)
with OUT.open("w", encoding="utf-8") as f:
    f.write(f'window["__fonts_files"] = {json.dumps(files, ensure_ascii=False)};\n')
    f.write(f'window["__fonts_infos"] = {json.dumps(infos, ensure_ascii=False, separators=(",", ":"))};')

print(f"Written {OUT} — {len(files)} font files, {len(infos)} font families")
