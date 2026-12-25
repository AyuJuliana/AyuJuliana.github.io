"""Buat versi ringan (WebP) dari semua foto proyek, organisasi, dan pengalaman.

Dijalankan otomatis oleh .github/workflows/pages.yml pada salinan situs (_site),
jadi foto asli di repo tidak berubah dan tidak ada langkah tambahan saat upload.
  <folder>/thumb/<file>.webp  → kartu dan foto kecil
  <folder>/full/<file>.webp   → galeri dan layar penuh
Setelah selesai, halaman diberi tanda data-img="opt" supaya JS memakai versi ini.
"""
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image, ImageOps

SIZES = {"thumb": ((800, 700), 78), "full": ((1800, 1800), 84)}
FOLDERS = ("projects", "organizations", "experiences")
TYPES = {".jpg", ".jpeg", ".png", ".webp"}


def convert(src):
    with Image.open(src) as im:
        im = ImageOps.exif_transpose(im)
        im = im.convert("RGBA" if im.has_transparency_data else "RGB")
        for name, (box, quality) in SIZES.items():
            out = src.parent / name / f"{src.name}.webp"
            out.parent.mkdir(exist_ok=True)
            small = im.copy()
            small.thumbnail(box, Image.LANCZOS)
            small.save(out, "WEBP", quality=quality, method=4)


def main(site):
    photos = [
        f for folder in FOLDERS for f in sorted((site / "images" / folder).rglob("*"))
        if f.suffix.lower() in TYPES and f.stem != "logo" and f.parent.name not in SIZES
    ]
    with ThreadPoolExecutor() as pool:
        list(pool.map(convert, photos))
    for page in ("index.html", "project.html"):
        html = (site / page).read_text(encoding="utf-8")
        (site / page).write_text(html.replace("<html ", '<html data-img="opt" ', 1), encoding="utf-8")
    print(f"{len(photos)} foto dioptimalkan")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
