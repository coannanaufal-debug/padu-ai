# UDream AI — Prototype Frontend

**Demo live:** https://coannanaufal-debug.github.io/padu-ai/

[![Deploy ke GitHub Pages](https://github.com/coannanaufal-debug/padu-ai/actions/workflows/deploy.yml/badge.svg)](https://github.com/coannanaufal-debug/padu-ai/actions/workflows/deploy.yml)

Prototipe frontend untuk platform kesiapan aplikasi beasiswa. Dibuat untuk demo alur produk, bukan produksi.

## Menjalankan lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`.

## Build statis

Proyek memakai `output: "export"`, sehingga build menghasilkan situs statis di folder `out/`.

```bash
npm run build
npx serve out
```

Untuk mensimulasikan GitHub Pages project site, set base path saat build:

```powershell
$env:NEXT_PUBLIC_BASE_PATH="/padu-ai"; npm run build
```

```bash
# macOS/Linux
NEXT_PUBLIC_BASE_PATH=/padu-ai npm run build
```

## Deploy ke GitHub Pages

Workflow `.github/workflows/deploy.yml` membangun dan menerbitkan situs setiap ada push ke branch `main`.

Sekali saja setelah repo dibuat:

1. Buka **Settings → Pages**.
2. Pada **Build and deployment → Source**, pilih **GitHub Actions**.
3. Jalankan workflow **Deploy ke GitHub Pages** dari tab Actions, atau push commit baru ke `main`.

Alamat situs: `https://<username>.github.io/<nama-repo>/`. Workflow menghitung base path otomatis dari nama repo.

## Halaman

| Rute | Isi |
| :--- | :--- |
| `/` | Landing page, contoh output, cara kerja, perbandingan, FAQ |
| `/assessment` | Profil kelayakan 4 langkah, tersimpan di localStorage |
| `/dashboard` | Ringkasan kelayakan, peluang sesuai target jenjang, tenggat terdekat, dan rencana belajar 12 minggu |
| `/opportunities` | Direktori 4 kategori (nasional, internasional, exchange, magang) dengan pencarian, filter, dan status kelayakan |
| `/opportunities/[id]` | Detail, syarat per komponen, rencana belajar, checklist dokumen, tautan sumber, dan unduh PDF |
| `/reviewer` | Alur review dokumen concierge dan simulasi pembayaran |
| `/pricing` | Perbandingan paket gratis, review tunggal, dan paket 3 review |
| `/profile` | Profil tersimpan, ekspor data, hapus data |

## Arah visual

Antarmuka memakai kanvas abu-abu muda, "stage" putih melayang, tipografi charcoal, aksen teal untuk aksi dan oranye untuk tenggat. Komponen dan motion dirancang agar tetap ringan di layar 360 px, dengan fokus keyboard dan kontras yang memenuhi WCAG AA.

## Rencana belajar dan PDF

Setiap peluang yang cocok menghasilkan rencana belajar tiga fase (fondasi, persiapan, final) yang disusun deterministik dari profil dan syarat program. Rencana bisa diunduh sebagai PDF dari dashboard dan halaman detail; PDF dibuat di browser memakai jsPDF, tanpa mengirim data ke server.

Menu mobile memakai drawer dari kanan dengan fokus keyboard, Esc, dan scroll lock. Hormati `prefers-reduced-motion`; animasi dimatikan otomatis oleh aturan global.

## Batasan prototipe

- Tidak ada backend, autentikasi, atau pembayaran nyata.
- Data 26 program adalah contoh. Tanggal dan syarat bukan pengumuman resmi.
- File yang dipilih di halaman review tidak diunggah ke server.
- PDF dibuat di browser dan tidak disimpan di server.
- Semua state disimpan di localStorage browser.

## Keputusan produk yang terlihat di UI

- Kelayakan adalah filter keras. Peluang yang tidak memenuhi syarat tetap terlihat di direktori, tetapi ditandai dan dijelaskan alasannya.
- Skor kecocokan tidak ditampilkan sebagai persentase. Yang tampil adalah label Kuat/Cukup/Lemah dan alasan per komponen.
- Setiap peluang menampilkan tautan sumber dan tanggal verifikasi.
- Tidak ada testimoni atau logo mitra fiktif.
- Landing page menyatakan status prototipe secara terbuka.
