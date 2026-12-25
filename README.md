# Portofolio Ayu Juliana

Situs portofolio pribadi + CV, dipublikasikan dengan **GitHub Pages**.

- Situs: https://ayujuliana.github.io/
- CV: https://ayujuliana.github.io/cv.html

Alamat pendek itu butuh dua pengaturan di GitHub (cukup sekali):

1. **Settings → General → Repository name**: `AyuJuliana.github.io`
2. **Settings → Pages → Build and deployment → Source**: **GitHub Actions**

Link lama (`…/ayujuliana.site/public/…`) otomatis diteruskan ke alamat baru oleh `public/404.html`.

Situs ini **statis**: tidak ada server, database, atau panel admin. Semua isi diambil dari dua file data (JSON) dan folder foto. Untuk mengubah isi, edit file-nya lalu push ke GitHub. Situs terbarui sendiri dalam 1–2 menit.

---

## Struktur file

```
portfolio/
├── public/                    ← SEMUA yang tampil di situs ada di sini
│   ├── index.html             Halaman utama (beranda)
│   ├── project.html           Halaman detail proyek (?id=p-kilau, dst.)
│   ├── cv.html                Halaman CV (bisa dicetak / disimpan PDF)
│   ├── 404.html               Halaman tidak ditemukan + penerus link lama
│   │
│   ├── data/
│   │   ├── portfolio.json     ★ Isi website: profil, proyek, pengalaman,
│   │   │                        sertifikat, keahlian, teks tombol (ID & EN)
│   │   └── cv.json            ★ Isi CV
│   │
│   ├── images/
│   │   ├── ayu.png            ★ Foto profil asli
│   │   ├── ayu-cutout.png     ★ Foto profil tanpa latar (dipakai di bagian About)
│   │   ├── organizations/     ★ Foto organisasi (hmif/, webinar/, nomads/)
│   │   └── projects/          ★ Foto/screenshot proyek, satu folder per proyek
│   │       ├── kilau/         1.jpg, 2.jpg
│   │       ├── sahabat/       1.jpg
│   │       ├── althead/       1.jpg
│   │       ├── timedoor-qa/   1.jpg, 2.jpg
│   │       ├── terraloka/     1.jpg, 2.jpg, 3.jpg
│   │       └── ...            gestify, medisight, academic, dll.
│   │
│   ├── css/style.css          Semua tampilan (warna, ukuran, animasi)
│   └── js/
│       ├── main.js            Logika beranda (membaca portfolio.json)
│       ├── project.js         Logika halaman detail proyek
│       ├── mockup.js          Membuat preview proyek (bingkai iPhone/iPad/
│       │                        browser) dari foto proyek
│       └── cv.js              Logika halaman CV (membaca cv.json)
│
├── index.html                 Cadangan: mengarahkan ke folder public/ kalau
│                              Pages memakai mode "Deploy from a branch"
├── .github/workflows/pages.yml  Otomatis publikasi ke GitHub Pages saat push
├── scripts/                   Dijalankan otomatis saat publikasi supaya situs cepat:
│   ├── optimize_images.py     membuat versi ringan semua foto
│   └── speed_pages.py         menanam data beranda dan memberi versi css/js
├── scripts/make_app_icons.py  Ikon tab dan ikon layar HP dari memoji, gambar pratinjau link dari foto.
│                              Jalankan sendiri kalau memoji, foto, nama, atau jabatan berubah
├── .nojekyll                  Supaya GitHub tidak mengubah README jadi halaman
└── README.md                  File ini
```

File bertanda ★ adalah yang biasanya kamu ubah. Kamu **tidak perlu** menyentuh file `.css` atau `.js` untuk mengubah isi.

**File lama (tidak dipakai lagi):** `server.js`, `lib/`, `public/admin/`, `public/uploads/`, `data/`, `vercel.json`, `.vercelignore`, `.env.example`, `package.json`. Ini sisa versi Vercel + panel admin. Boleh dibiarkan atau dihapus; situs tetap jalan.

---

## Mengganti foto profil

> Foto bulat di paling atas memakai `"icon2"`, lalu berbalik ke memoji dari `"aboutPhoto"`. Keduanya nama file di `public/images/`, diatur di bagian `"profile"` pada `portfolio.json`.

1. Siapkan foto baru. Hasil paling bagus: latar polos, badan terlihat sampai pinggang, ukuran minimal 1000 px.
2. Simpan dengan nama **`ayu.png`** di `public/images/` (timpa yang lama).
3. Foto di bagian About memakai versi **tanpa latar**: `ayu-cutout.png`. Buat versinya dengan salah satu cara:
   - Mac: buka foto di **Preview** → klik ikon pensil (Markup) → **Remove Background** (atau di Finder: klik kanan foto → *Quick Actions* → **Remove Background**). Simpan sebagai PNG.
   - Atau pakai situs seperti remove.bg.
   - Simpan hasilnya sebagai **`ayu-cutout.png`** di `public/images/`, potong supaya tidak banyak ruang kosong di sekitar badan.
4. Commit & push (lihat bagian paling bawah).

Kalau kamu tidak punya versi tanpa latar, hapus baris `"cutout": "ayu-cutout.png",` di `public/data/portfolio.json`. Situs akan memakai `ayu.png` biasa dalam bingkai kotak.

---

## Menambah / mengganti foto proyek

1. Taruh screenshot di folder proyeknya: `public/images/projects/<folder>/`
   Contoh: `public/images/projects/terraloka/1.png`
   - Nama folder = id proyek tanpa `p-` (proyek `p-terraloka` → folder `terraloka`).
   - Nama file **tanpa spasi**: `1.png`, `home.jpg`, `detail-screen.png`.
   - Format `.jpg`, `.png`, atau `.webp`. Ukuran besar tidak masalah: saat publikasi, GitHub otomatis membuat versi ringannya (`scripts/optimize_images.py`), foto asli tidak diubah.
2. Buka `public/data/portfolio.json`, cari proyeknya (misalnya `"id": "p-terraloka"`), lalu isi `"images"`:

   ```json
   "images": ["1.png", "2.png"],
   ```

   - Cukup tulis **nama file saja**, folder ditambahkan otomatis.
   - **Foto pertama** tampil paling depan di kartu proyek. **Foto kedua dan seterusnya** tampil di samping atau di belakangnya.
   - Semua foto juga muncul di galeri halaman detail proyek.
3. Commit & push.

**Bingkai yang dipakai otomatis:**

| Kategori proyek (`"category"`) | Bingkai |
| --- | --- |
| `iOS App` | iPad (screenshot landscape) |
| lainnya (Web App, Data, ML, …) | jendela browser |

Proyek **tanpa foto** tetap tampil rapi: situs membuat preview tampilan sesuai kategorinya (dua iPhone, dashboard grafik, kotak deteksi objek, chat, atau halaman web).

Tips screenshot yang bagus: ambil layar penuh aplikasi/website tanpa notifikasi; untuk iOS, ambil dari Simulator atau iPad dalam posisi landscape.

---

## Menambah foto organisasi

1. Taruh foto di `public/images/organizations/<folder>/`:
   - `hmif/` → Himpunan Mahasiswa Informatika
   - `webinar/` → National Informatics Webinar
   - `nomads/` → Nomads Giving Back & Nomads Skillshare
2. Di `public/data/portfolio.json`, bagian `"organizations"`, isi `"images"` organisasinya:

   ```json
   "images": ["1.jpg", "2.jpg"],
   ```

   Foto tampil sebagai deretan foto kecil di bawah nama organisasi, dan besar di detail saat diklik.
   Mau ada keterangan di bawah foto? Tulis seperti ini:

   ```json
   "images": [
     { "file": "1.jpg", "caption": { "id": "Ulang tahun Nomads", "en": "Nomads anniversary" } },
     "2.jpg"
   ],
   ```
3. Penjelasan pekerjaan:
   - `"description"`: poin-poin yang kamu kerjakan, satu poin per baris dengan `\n` di antaranya. Tampil di baris organisasi dan di detailnya.
   - `"details"`: cerita yang lebih lengkap (latar belakang, acara yang kamu pegang, hasilnya). Hanya tampil di detail. Paragraf baru pakai `\n`.
   - `"logo"`: nama file logo organisasi di folder yang sama (misalnya `"logo.png"`). Tampil bulat di bawah tanggal. Kalau kosong, yang tampil singkatan dari `"short"` (misalnya `"HMIF"`).
   - Saat baris organisasi diklik, detail lengkapnya muncul mengambang di halaman yang sama (foto besar yang bisa digeser + cerita + poin pekerjaan).
4. Organisasi baru: salin satu blok di `"organizations"`, beri `"id"` baru (misalnya `"o-bem"`), lalu buat folder `public/images/organizations/bem/`.

---

## Experience: logo, foto, detail, dan banyak proyek

Baris Experience sekarang sama seperti Organisasi: ada logo bulat di bawah tanggal, foto kecil, dan klik baris untuk membuka detail.

- Foto/logo taruh di `public/images/experiences/<id tanpa e->/` (contoh: `experiences/apple/1.jpg`, `logo.png`).
- Di `"experiences"` isi `"logo"`, `"short"`, `"images"` dan `"details"` persis seperti organisasi.
- **Banyak proyek dalam satu pengalaman:** `"projects": ["p-kilau", "p-gestify"]` (field lama `"project"` tetap bisa dipakai). Semuanya tampil sebagai preview di baris dan sebagai daftar "Proyek terkait" di detail.


## Menambah proyek baru

Di `public/data/portfolio.json`, salin satu blok proyek di bagian `"projects"` lalu ubah isinya:

```json
{
  "id": "p-namaproyek",
  "title": "Nama Proyek",
  "category": { "id": "iOS App", "en": "iOS App" },
  "year": "2026",
  "org": "Apple Developer Academy",
  "description": { "id": "Ringkasan singkat…", "en": "Short summary…" },
  "team": { "id": "Peran saya", "en": "My role" },
  "url": "https://link-demo-atau-app-store",
  "links": ["https://link-tambahan-misalnya-testflight"],
  "repo": "https://github.com/…",
  "tags": ["Swift", "SwiftUI"],
  "featured": true,
  "collaboration": true,
  "background": { "id": "Latar belakang…", "en": "Background…" },
  "contribution": { "id": "Poin 1\nPoin 2", "en": "Point 1\nPoint 2" },
  "impact": { "id": "Dampak utama\nDampak lain\n*Angka atau penghargaan*", "en": "Main impact\nMore impact\n*Number or award*" },
  "images": [],
  "roles": [],
  "image": ""
}
```

- Urutan di file = urutan di situs. Beranda menampilkan 6 proyek pertama, sisanya lewat tombol "tampilkan lainnya".
- `\n` = baris baru (jadi poin terpisah). `*kata*` = ditebalkan (di bagian About: berwarna ungu).
- Baris pertama `"impact"` adalah dampak utama: siapa yang terbantu dan apa yang jadi lebih mudah. Tampil di kartu proyek dan ditulis besar di halaman proyek. Baris pertama yang memuat `*bintang*` (angka atau penghargaan) tampil kecil di bawahnya.
- `"url"` jadi tombol utama di halaman proyek, `"links"` (opsional) jadi link di sampingnya. Alamat App Store, TestFlight dan Google Play dikenali otomatis.
- Buat folder fotonya: `public/images/projects/namaproyek/`.

**Preview di bagian Pengalaman:** setiap pengalaman bisa menampilkan preview satu proyek. Di `"experiences"`, isi `"project": "p-kilau"` (id proyeknya).

---

## Mengubah CV

Edit `public/data/cv.json`.

- Link ditulis `[Teks](https://alamat)`, misalnya `[GitHub](https://github.com/…)`.
- Link yang alamatnya kosong, seperti `[Journal]()`, tidak ditampilkan.
- `**teks**` = tebal.

---

## Mengubah teks lain

Semua di `public/data/portfolio.json`:

- `"profile"`: nama, jabatan (`role`), jabatan yang bergantian di hero (`roles`), tagline, tentang saya (`about`), angka di About (`stats`), email, sosial media (`socials`; LinkedIn & GitHub juga tampil sebagai tombol ikon di samping tombol CV).
- `"experiences"`, `"organizations"`, `"education"`, `"certifications"`, `"skills"`.
- `"motivation"`: bagian "Motivasi saya": kalimat besar (`statement`, kata di antara `*bintang*` berwarna ungu), tiga alasan (`points`), dan kartu proyek yang terkait (`projects`: `id` proyek, `label`, dan `text` tentang kaitannya).
- `"certifications"`: `"kind": "cert"` tampil di kelompok Sertifikat, `"kind": "award"` di kelompok Penghargaan (di bawahnya).
- `"publications"`: jurnal/paper (`title`, `journal`, `volume`, `date`, `url`). `project` boleh diisi id proyek terkait, misalnya `"p-althead"`, supaya muncul tombol "Lihat proyek".
- `"ui"`: teks tombol dan judul bagian, dalam bahasa Indonesia (`id`) dan Inggris (`en`).

Setelah mengedit JSON, pastikan tanda koma dan kutip tetap benar. Kalau situs tiba-tiba kosong, biasanya ada koma yang kurang atau berlebih. Cek di https://jsonlint.com.

---

## Melihat situs di laptop sebelum push

```bash
cd public
python3 -m http.server 8000
```

Lalu buka http://localhost:8000 (tekan Ctrl+C di terminal untuk berhenti).

---

## Publikasi (commit & push)

```bash
git add .
git commit -m "update foto proyek"
git push origin main
```

Tunggu 1–2 menit, lalu buka situsnya dan tekan **Cmd+Shift+R** supaya browser tidak memakai versi lama. Progres publikasi bisa dilihat di tab **Actions** di GitHub.
