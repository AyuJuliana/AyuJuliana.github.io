"""Buat ikon dan gambar pratinjau situs dari memoji (images/memoji.jpg).

Tidak dijalankan otomatis. Jalankan lagi di Mac kalau memoji, nama, atau jabatan berubah:
    python3 -m venv .venv && .venv/bin/pip install pillow
    .venv/bin/python scripts/make_app_icons.py
Hasilnya di public/images/app/:
    tab.png                  ikon tab browser
    tab-moods.webp           4 ekspresi berjajar untuk js/tab-icon.js: biasa, kedip, mengedip satu mata, tidur
    icon-192/512, maskable   ikon saat situs dipasang di layar HP (site.webmanifest)
    apple-touch-icon.png     ikon layar utama iPhone
    preview.jpg              gambar saat link dibagikan (WhatsApp, LinkedIn, dan lainnya)
"""
from math import cos, radians, sin
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

IMAGES = Path(__file__).resolve().parent.parent / "public/images"
OUT = IMAGES / "app"
S = 3                                  # digambar 3x lebih besar, lalu dikecilkan supaya halus
FLOOR = 790                            # di bawah garis ini hanya latar
FONT = "/System/Library/Fonts/HelveticaNeue.ttc"
NAME = ("Ni Komang", "Ayu Juliana")
ROLE = ("Machine Learning Engineer", "& Data Scientist")
TAGLINE = ("Turning data into insight,", "and ideas into meaningful apps.")

# Bentuk mulut dan gigi saat tersenyum lebar, sama seperti MEMOJI_SVG di js/main.js
MOUTH = [(250, 360), (268, 380), (300, 394), (335, 395), (358, 396), (375, 391), (385, 384),
         (377, 398), (358, 409), (335, 409), (300, 409), (268, 388), (250, 360)]
TEETH = [(270, 377), (284, 389), (308, 395), (335, 396), (354, 397), (367, 394), (374, 390),
         (369, 400), (354, 406), (335, 406), (306, 406), (280, 393), (270, 377)]
# mata: pusat, jari-jari kelopak, kemiringan, titik contoh warna kulit
EYES = [((260, 268), (47, 26), 19, (257, 233)), ((406, 299), (44, 27), 5, (407, 268))]


def curve(points, n=24):
    """Rangkaian kurva Bezier kubik → titik-titik poligon."""
    out = []
    for i in range(0, len(points) - 1, 3):
        a, b, c, d = points[i:i + 4]
        for k in range(n + 1):
            t = k / n
            u = 1 - t
            out.append(tuple(S * (u**3 * a[j] + 3 * u * u * t * b[j] + 3 * u * t * t * c[j] + t**3 * d[j]) for j in (0, 1)))
    return out


def turn(points, center, deg):
    s, c = sin(radians(deg)), cos(radians(deg))
    return [(S * (center[0] + x * c - y * s), S * (center[1] + x * s + y * c)) for x, y in points]


def cutout(photo):
    """Memoji tanpa latar: isi latar polos dari tepi, lalu haluskan pinggirnya."""
    marked = photo.copy()
    for seed in [(0, 0), (photo.width - 1, 0), (0, 300), (photo.width - 1, 300), (300, photo.height - 1)]:
        ImageDraw.floodfill(marked, seed, (255, 0, 255), thresh=14)
    r, g, b = marked.split()
    bg = ImageChops.multiply(ImageChops.multiply(r.point(lambda v: 255 * (v == 255)), g.point(lambda v: 255 * (v == 0))), b.point(lambda v: 255 * (v == 255)))
    alpha = ImageChops.invert(bg).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8))
    out = photo.convert("RGBA")
    out.putalpha(alpha)
    return out.crop((0, 0, photo.width, FLOOR))


def mood(memoji, closed=(), smile=False, lash=10):
    """Tutup mata (0 = kiri, 1 = kanan) dan/atau tersenyum lebar."""
    big = memoji.resize((memoji.width * S, memoji.height * S), Image.LANCZOS)
    for i in closed:
        center, (rx, ry), deg, skin = EYES[i]
        lid = Image.new("L", big.size, 0)
        ImageDraw.Draw(lid).polygon(turn([(rx * cos(radians(a)), ry * sin(radians(a))) for a in range(360)], center, deg), fill=255)
        big.paste(memoji.getpixel(skin)[:3] + (255,), mask=lid.filter(ImageFilter.GaussianBlur(1.8 * S)))
        w = rx - 9
        arc = turn([(x, 2 + 11 * (1 - (x / w) ** 2)) for x in range(-w, w + 1)], center, deg)
        d = ImageDraw.Draw(big)
        for x, y in arc:
            q = lash * S / 2
            d.ellipse((x - q, y - q, x + q, y + q), fill=(48, 33, 28, 255))
    if smile:
        d = ImageDraw.Draw(big)
        d.polygon(curve(MOUTH), fill=(98, 46, 44, 255))
        d.polygon(curve(TEETH), fill=(255, 252, 247, 255))
    return big


def backdrop(w, h, center=(.5, .42), inner=(158, 124, 255), outer=(58, 32, 122)):
    """Gradasi ungu melingkar."""
    n = 256
    ramp = Image.new("RGB", (n, n))
    ramp.putdata([tuple(round(i + (o - i) * min(1, (((x / n - center[0]) ** 2 + (y / n - center[1]) ** 2) ** .5) / .75)) for i, o in zip(inner, outer))
                  for y in range(n) for x in range(n)])
    return ramp.resize((w, h), Image.BICUBIC).convert("RGBA")


def tile(art, box, size):
    """Potongan memoji (koordinat foto) di atas latar ungu, berbentuk persegi."""
    x0, y0, side = box
    canvas = backdrop(side * S, side * S)
    canvas.alpha_composite(art, (max(0, -x0 * S), max(0, -y0 * S)), (max(0, x0 * S), max(0, y0 * S), min(art.width, (x0 + side) * S), min(art.height, (y0 + side) * S)))
    return canvas.resize((size, size), Image.LANCZOS)


def rounded(im, radius):
    mask = Image.new("L", (im.width * 4, im.height * 4), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, mask.width - 1, mask.height - 1), radius * 4 * im.width, fill=255)
    im.putalpha(mask.resize(im.size, Image.LANCZOS))
    return im


def badge(im):
    """Ikon tab: lingkaran dengan cincin ungu, supaya jelas di tab terang maupun gelap."""
    rounded(im, .5)
    ring = Image.new("L", (im.width * 4, im.height * 4), 0)
    ImageDraw.Draw(ring).ellipse((2, 2, ring.width - 3, ring.height - 3), outline=255, width=ring.width // 21)
    im.paste((167, 139, 250, 255), mask=ring.resize(im.size, Image.LANCZOS))
    return im


def font(size, bold=True):
    return ImageFont.truetype(FONT, size, index=1 if bold else 0)


def preview(art):
    w, h = 1200, 630
    im = backdrop(w, h, center=(.76, .5), inner=(112, 78, 214), outer=(12, 8, 18))
    tall = 600
    memo = art.resize((round(art.width * tall / art.height), tall), Image.LANCZOS)
    im.alpha_composite(memo, (w - memo.width - 48, h - tall))
    d = ImageDraw.Draw(im)
    for i, line in enumerate(NAME):
        d.text((76, 84 + i * 92), line, font=font(88), fill="#f5f1fc")
    for i, line in enumerate(ROLE):
        d.text((80, 292 + i * 44), line, font=font(35), fill="#c3aeff")
    for i, line in enumerate(TAGLINE):
        d.text((80, 402 + i * 40), line, font=font(29, False), fill="#c9bfdb")
    d.text((80, 524), "ayujuliana.github.io", font=font(27), fill="#f5f1fc")
    return im.convert("RGB")


def main():
    OUT.mkdir(exist_ok=True)
    memoji = cutout(Image.open(IMAGES / "memoji.jpg").convert("RGB"))
    face, bust = (108, 60, 446), (-88, 0, 790)

    moods = [mood(memoji), mood(memoji, (0, 1)), mood(memoji, (1,), smile=True), mood(memoji, (0, 1))]
    tabs = [badge(tile(m, face, 64)) for m in moods]
    z = ImageDraw.Draw(tabs[3])        # "z z" kecil saat tidur
    z.text((44, -3), "z", font=font(27), fill="#fff", stroke_width=2, stroke_fill="#2a1760")
    strip = Image.new("RGBA", (64 * len(tabs), 64))
    for i, t in enumerate(tabs):
        strip.paste(t, (64 * i, 0))
    strip.save(OUT / "tab-moods.webp", quality=90, method=6)
    badge(tile(moods[0], face, 96)).save(OUT / "tab.png", optimize=True)

    happy = mood(memoji, smile=True)
    for size in (192, 512):
        rounded(tile(happy, bust, size), .22).save(OUT / f"icon-{size}.png", optimize=True)
    # Android boleh memotong ikon jadi lingkaran, jadi memojinya dibuat lebih kecil
    tile(happy, (-190, -200, 990), 512).convert("RGB").save(OUT / "maskable-512.png", optimize=True)
    tile(happy, bust, 180).convert("RGB").save(OUT / "apple-touch-icon.png", optimize=True)
    preview(happy).save(OUT / "preview.jpg", quality=88, optimize=True, progressive=True)
    for f in sorted(OUT.iterdir()):
        print(f"{f.name:22}{f.stat().st_size / 1024:6.1f} KB")


if __name__ == "__main__":
    main()
