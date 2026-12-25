"""Percepat pemuatan halaman pada salinan situs (_site) sebelum dipublikasikan.

Dijalankan otomatis oleh .github/workflows/pages.yml, setelah optimize_images.py.
  1. Data beranda ditanam langsung di index.html, jadi isi tampil tanpa menunggu
     unduhan data/portfolio.json. Cerita panjang tiap proyek tidak ikut, karena
     hanya dipakai di halaman proyek.
  2. Foto pertama dan data halaman proyek dimuat lebih awal (preload).
  3. Alamat css/js/data diberi versi sesuai commit, jadi pengunjung selalu
     mendapat file terbaru tanpa mengubah "?v=" secara manual.
Tanpa langkah ini (misalnya di laptop) situs tetap jalan dan memuat datanya sendiri.
"""
import json
import re
import sys
from pathlib import Path

ONLY_ON_PROJECT_PAGE = {"description", "background", "contribution", "product", "process", "model", "learned", "repo", "team", "links"}


def light(site, name):
    """Versi ringan foto di images/, kalau sudah dibuat oleh optimize_images.py."""
    webp = f"images/full/{name}.webp"
    return webp if (site / webp).exists() else f"images/{name}"


def main(site, version):
    data = json.loads((site / "data/portfolio.json").read_text(encoding="utf-8"))
    profile = data.get("profile", {})
    face = profile.get("icon2") or profile.get("avatar")
    data["projects"] = [{k: v for k, v in p.items() if k not in ONLY_ON_PROJECT_PAGE} for p in data["projects"]]
    inline = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    full = f"data/portfolio.json?v={version}"

    head = {"index.html": "", "project.html": f'<link rel="preload" as="fetch" href="{full}" crossorigin>\n'}
    if face and "/" not in face:
        head["index.html"] = f'<link rel="preload" as="image" href="{light(site, face)}" fetchpriority="high">\n'

    for page, extra in head.items():
        html = (site / page).read_text(encoding="utf-8")
        html = re.sub(r'((?:href|src)="(?:css|js)/[^"?]+)\?v=[^"]*"', rf'\1?v={version}"', html)
        html = html.replace("<html ", f'<html data-json="{full}" ', 1).replace("</head>", extra + "</head>", 1)
        if page == "index.html":
            html = html.replace("</body>", f'<script type="application/json" id="portfolioData">{inline}</script>\n</body>', 1)
        (site / page).write_text(html, encoding="utf-8")
        print(page, len(html.encode()), "byte")


if __name__ == "__main__":
    main(Path(sys.argv[1]), sys.argv[2][:7])
