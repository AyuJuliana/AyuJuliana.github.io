"""Buat versi ringan (WebP) dari foto profil, proyek, organisasi, pengalaman, dan logo.

Dijalankan otomatis oleh .github/workflows/pages.yml pada salinan situs (_site),
jadi foto asli di repo tidak berubah dan tidak ada langkah tambahan saat upload.
  <folder>/thumb/<file>.webp  → kartu, logo, dan foto kecil
  <folder>/full/<file>.webp   → galeri, layar penuh, dan foto profil
Setelah selesai, halaman diberi tanda data-img="opt" supaya JS memakai versi ini.
"""
import json
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image, ImageOps

FOLDERS = ("projects", "organizations", "experiences", "education")
TYPES = {".jpg", ".jpeg", ".png", ".webp"}
FULL = ((1800, 1800), 84)


def thumb_size(src):
    if src.stem == "logo":
        return (180, 180), 86
    return ((800, 700) if "projects" in src.parts else (400, 400)), 78


def convert(src):
    with Image.open(src) as im:
        im = ImageOps.exif_transpose(im)
        im = im.convert("RGBA" if im.has_transparency_data else "RGB")
        for name, (box, quality) in {"thumb": thumb_size(src), "full": FULL}.items():
            out = src.parent / name / f"{src.name}.webp"
            out.parent.mkdir(exist_ok=True)
            small = im.copy()
            small.thumbnail(box, Image.LANCZOS)
            small.save(out, "WEBP", quality=quality, method=4)


def main(site):
    images = site / "images"
    profile = json.loads((site / "data/portfolio.json").read_text(encoding="utf-8")).get("profile", {})
    names = {profile.get(k) for k in ("icon2", "avatar", "aboutPhoto", "cutout")} - {None, ""}
    photos = [images / n for n in sorted(names) if "/" not in n]
    photos += [f for folder in FOLDERS for f in sorted((images / folder).rglob("*")) if f.parent.name not in ("thumb", "full")]
    photos = [f for f in photos if f.is_file() and f.suffix.lower() in TYPES]
    with ThreadPoolExecutor() as pool:
        list(pool.map(convert, photos))

    for page in ("index.html", "project.html"):
        html = (site / page).read_text(encoding="utf-8")
        (site / page).write_text(html.replace("<html ", '<html data-img="opt" ', 1), encoding="utf-8")
    print(f"{len(photos)} foto dioptimalkan")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
