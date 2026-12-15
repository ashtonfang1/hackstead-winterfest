#!/usr/bin/env python3
"""Rebuild submission/frostline-gallery.zip from submission/gallery/*.png.

Run from the repo root:  python3 scripts/make-gallery-zip.py
The zip holds the 12 gallery images in one top-level folder, sorted 01-12,
stored without compression (PNGs are already compressed).
"""
import os
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'submission', 'gallery')
OUT = os.path.join(ROOT, 'submission', 'frostline-gallery.zip')


def main():
    files = sorted(f for f in os.listdir(SRC) if f.lower().endswith('.png'))
    if len(files) != 12:
        raise SystemExit('expected 12 PNG files in %s, found %d' % (SRC, len(files)))
    with zipfile.ZipFile(OUT, 'w', zipfile.ZIP_STORED) as z:
        for name in files:
            z.write(os.path.join(SRC, name), 'frostline-gallery/' + name)
    print('wrote %s with %d images (%.2f MB)' % (
        os.path.relpath(OUT, ROOT), len(files), os.path.getsize(OUT) / 1e6))


if __name__ == '__main__':
    main()
