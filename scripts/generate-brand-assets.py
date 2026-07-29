#!/usr/bin/env python3
"""Generate the neutral placeholder brand assets in app/public/.

index.html and the PWA manifest reference these files by name, so they must
exist for the app to build and install cleanly — but their content is
per-customer branding, not source. This script produces obviously-unassigned
grey placeholders (dashed frame + diagonal cross) so an unbranded build looks
like a wireframe rather than broken.

Replace any file with the real artwork, keeping the filename — or keep your own
filenames and point brand.config.ts `assets` at them instead.

    python3 scripts/generate-brand-assets.py [--force]

Pure standard library (zlib + struct): no Pillow, no ImageMagick.
"""

from __future__ import annotations

import argparse
import struct
import sys
import zlib
from pathlib import Path

PUBLIC_DIR = Path(__file__).resolve().parent.parent / "app" / "public"

# Neutral greys — never a real brand colour.
BG = (238, 238, 238)
FRAME = (158, 158, 158)
MARK = (189, 189, 189)


def png(width: int, height: int, pixels: list[list[tuple[int, int, int]]]) -> bytes:
    """Encode RGB pixel rows as a PNG."""
    raw = b"".join(
        b"\x00" + b"".join(struct.pack("3B", *px) for px in row) for row in pixels
    )

    def chunk(tag: bytes, data: bytes) -> bytes:
        return (
            struct.pack(">I", len(data))
            + tag
            + data
            + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
        )

    header = struct.pack(">2I5B", width, height, 8, 2, 0, 0, 0)  # 8-bit truecolour
    return (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", header)
        + chunk(b"IDAT", zlib.compress(raw, 9))
        + chunk(b"IEND", b"")
    )


def placeholder_pixels(size: int, safe: float = 1.0) -> list[list[tuple[int, int, int]]]:
    """Grey square with a frame and a diagonal cross.

    `safe` shrinks the artwork toward the centre — maskable icons get cropped to
    a circle by the launcher, so their content must sit inside the safe zone.
    """
    inset = int(size * (1 - safe) / 2)
    box_start, box_end = inset, size - inset - 1
    span = max(box_end - box_start, 1)
    stroke = max(1, size // 32)

    rows: list[list[tuple[int, int, int]]] = []
    for y in range(size):
        row: list[tuple[int, int, int]] = []
        for x in range(size):
            colour = BG
            inside = box_start <= x <= box_end and box_start <= y <= box_end
            if inside:
                on_frame = (
                    x - box_start < stroke
                    or box_end - x < stroke
                    or y - box_start < stroke
                    or box_end - y < stroke
                )
                # Dashes: break the frame on a regular period.
                dashed = ((x + y) // max(1, size // 16)) % 2 == 0
                rel_x, rel_y = x - box_start, y - box_start
                on_cross = (
                    abs(rel_x - rel_y) < stroke or abs(rel_x + rel_y - span) < stroke
                )
                if on_frame and dashed:
                    colour = FRAME
                elif on_cross:
                    colour = MARK
            row.append(colour)
        rows.append(row)
    return rows


def ico(png_bytes: bytes, size: int) -> bytes:
    """Single-image ICO wrapping a PNG (supported by every current browser)."""
    header = struct.pack("<HHH", 0, 1, 1)
    entry = struct.pack(
        "<BBBBHHII", size % 256, size % 256, 0, 0, 1, 32, len(png_bytes), 22
    )
    return header + entry + png_bytes


BANNER_SVG = """<svg xmlns="http://www.w3.org/2000/svg" width="320" height="80" viewBox="0 0 320 80" role="img" aria-label="Logo placeholder">
  <rect x="1" y="1" width="318" height="78" rx="8" fill="none" stroke="#9e9e9e" stroke-width="2" stroke-dasharray="8 6"/>
  <text x="160" y="38" text-anchor="middle" font-family="ui-monospace, Menlo, monospace" font-size="20" letter-spacing="6" fill="#9e9e9e">LOGO</text>
  <text x="160" y="58" text-anchor="middle" font-family="ui-monospace, Menlo, monospace" font-size="10" fill="#bdbdbd">brand.config.ts &#183; assets.banner</text>
</svg>
"""

LOGO_SVG = """<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128" role="img" aria-label="Icon placeholder">
  <rect x="2" y="2" width="124" height="124" rx="14" fill="#eeeeee" stroke="#9e9e9e" stroke-width="2" stroke-dasharray="8 6"/>
  <path d="M24 24 L104 104 M104 24 L24 104" stroke="#bdbdbd" stroke-width="4"/>
</svg>
"""

FAVICON_SVG = """<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32" role="img" aria-label="Favicon placeholder">
  <rect x="1" y="1" width="30" height="30" rx="5" fill="#eeeeee" stroke="#9e9e9e" stroke-width="2"/>
  <path d="M8 8 L24 24 M24 8 L8 24" stroke="#bdbdbd" stroke-width="3"/>
</svg>
"""

BRAND_JSON_EXAMPLE = """{
  "_comment": "Copy to brand.json to rebrand a deployment WITHOUT rebuilding. Same shape as brand.config.ts; omit anything you don't override. Cannot change the PWA manifest or the pre-rendered <title>.",
  "identity": {
    "name": "Example Portal",
    "shortName": "Example",
    "description": "Everyday operations for Example Ltd teams",
    "tagline": "Powered by Example Ltd",
    "legalLine": "\\u00a9 2026 Example Ltd"
  },
  "assets": {
    "banner": "/tenant/example-banner.svg",
    "logo": "/tenant/example-logo.svg"
  },
  "theme": {
    "themeColor": "#1f6feb",
    "defaultMode": "light",
    "light": { "primary": "#1f6feb", "accent": "#e8f0fe" },
    "dark": { "primary": "#79a9ff", "accent": "#1a2333" }
  },
  "support": {
    "label": "Contact support",
    "email": "support@example.com",
    "url": null
  }
}
"""


def write(path: Path, data: bytes, force: bool) -> None:
    if path.exists() and not force:
        print(f"  skip (exists)   {path.name}")
        return
    path.write_bytes(data)
    print(f"  wrote           {path.name}")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--force", action="store_true", help="overwrite existing files (loses real artwork)"
    )
    args = parser.parse_args()

    PUBLIC_DIR.mkdir(parents=True, exist_ok=True)
    print(f"Placeholder brand assets -> {PUBLIC_DIR}")

    raster = {
        "pwa-64x64.png": (64, 1.0),
        "pwa-192x192.png": (192, 1.0),
        "pwa-512x512.png": (512, 1.0),
        # Maskable icons are cropped to the launcher's shape: keep the artwork
        # inside the middle 80% or corners get shaved off.
        "maskable-icon-512x512.png": (512, 0.8),
        "apple-touch-icon-180x180.png": (180, 1.0),
    }
    for name, (size, safe) in raster.items():
        write(PUBLIC_DIR / name, png(size, size, placeholder_pixels(size, safe)), args.force)

    write(PUBLIC_DIR / "favicon.ico", ico(png(48, 48, placeholder_pixels(48)), 48), args.force)
    write(PUBLIC_DIR / "favicon.svg", FAVICON_SVG.encode(), args.force)
    write(PUBLIC_DIR / "placeholder-banner.svg", BANNER_SVG.encode(), args.force)
    write(PUBLIC_DIR / "placeholder-logo.svg", LOGO_SVG.encode(), args.force)
    write(PUBLIC_DIR / "brand.json.example", BRAND_JSON_EXAMPLE.encode(), args.force)

    print("Done. Replace any file with real artwork, or repoint brand.config.ts assets.*")
    return 0


if __name__ == "__main__":
    sys.exit(main())
