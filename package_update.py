#!/usr/bin/env python3
"""Build the versioned online-update package + manifest for Block Dungeon.

Zip contents are the whole playable game (HTML/JS/maps/Three.js), so future
content — including partner map/enemy/boss packs — ships through this zip
and the APK shell never needs reinstalling for content updates.
The shell verifies size + sha256 from game-update.json before swapping.
"""
import hashlib, json, os, sys, zipfile

VERSION = 1
VERSION_NAME = "1.0"
NOTES = ("Bản v1: 3 màn Hầm Mộ Cổ / Lò Rèn Dung Nham / Ngai Băng, boss Vua Băng Cổ, "
         "loot + enchant, trại chọn nhiệm vụ, cập nhật online trong game.")
BASE_URL = "https://namh38873-code.github.io/block-dungeon-web"
HERE = os.path.dirname(os.path.abspath(__file__))
FILES = ["index.html", "game.js", "maps.js", "three.module.js", "MAP_FORMAT.md", "README.md"]


def build():
    zip_name = f"game-v{VERSION}.zip"
    zip_path = os.path.join(HERE, zip_name)
    with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for name in FILES:
            path = os.path.join(HERE, name)
            if not os.path.exists(path):
                raise SystemExit(f"missing {name}")
            info = zipfile.ZipInfo(name, date_time=(2026, 12, 26, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            with open(path, "rb") as f:
                z.writestr(info, f.read())
    data = open(zip_path, "rb").read()
    manifest = {
        "version": VERSION,
        "versionName": VERSION_NAME,
        "zipUrl": f"{BASE_URL}/{zip_name}",
        "size": len(data),
        "sha256": hashlib.sha256(data).hexdigest(),
        "notes": NOTES,
    }
    with open(os.path.join(HERE, "game-update.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)
    # bundled copy inside the APK shell (offline first launch)
    assets = os.path.join(HERE, "..", "block-dungeon-apk", "assets")
    if os.path.isdir(assets):
        with open(os.path.join(assets, "game.zip"), "wb") as f:
            f.write(data)
    print(f"{zip_name}: {len(data)} bytes sha256={manifest['sha256']}")
    print("game-update.json written")
    return manifest


if __name__ == "__main__":
    build()
