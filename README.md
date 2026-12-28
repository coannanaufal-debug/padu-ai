# UDream AI

Platform kesiapan aplikasi beasiswa: profil kelayakan tiga menit, direktori program terverifikasi, dan review dokumen berbasis AI dengan rubric program (simulasi di prototipe).

**Situs utama:** https://udream-ai-swart.vercel.app

Aplikasi berjalan penuh di Vercel (Next.js App Router) dengan Supabase sebagai database dan autentikasi. GitHub Pages hanya dipakai sebagai pengalih: isinya satu halaman yang mengarahkan pengunjung ke domain Vercel.

## Menjalankan lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`.

## Variabel lingkungan

Isi `.env.local` (lihat `.env.example`):

| Variabel | Keterangan |
| :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL project Supabase, boleh dipakai di browser |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Kunci anon, tetap dibatasi RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server-only**, melewati RLS; hanya untuk script/CI |
| `NEXT_PUBLIC_SITE_URL` | Opsional; basis URL metadata dan sitemap |

Perintah otomasi cloud membaca `.env.cloud.local` (lihat `.env.cloud.example`): `SUPABASE_ACCESS_TOKEN`, `SUPABASE_PROJECT_REF`, `VERCEL_TOKEN`, `ADMIN_EMAIL`, dan opsional `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` untuk login Google.

## Perintah

| Perintah | Kegunaan |
| :--- | :--- |
| `npm run data:check` | Memeriksa integritas katalog di Supabase (duplikat, data resmi tanpa sumber, tenggat lampau, dll.). Keluar dengan kode 1 bila ada masalah. |
| `npm run test:status` | Uji logika status lamaran tanpa database. |
| `npm run cloud:deploy` | Deploy ke Vercel memakai token di `.env.cloud.local`. |
| `npm run cloud:auth` | Mengatur provider autentikasi Supabase (termasuk sesi anonim dan Google). |
| `npm run cloud:admin` | Menjadikan satu email sebagai admin di tabel `public.users`. |

`npm run cloud:migrate` menjalankan migrasi SQL di `supabase/migrations/`.

## Integrasi berkelanjutan

`.github/workflows/check.yml` berjalan pada push ke `main` dan setiap pull request. Langkahnya: `npx tsc --noEmit`, `npm run test:status`, lalu `npm run data:check`. Pemeriksaan integritas katalog hanya dijalankan bila `NEXT_PUBLIC_SUPABASE_URL` dan `SUPABASE_SERVICE_ROLE_KEY` tersedia sebagai secrets; bila tidak, langkah itu dilewati dan alasannya dicetak di log.

## Autentikasi

Sesi dimulai sebagai tamu anonim, jadi alur tidak pernah terhalang login. Saat pengguna menghubungkan Google, identitas ditautkan ke sesi tamu yang sama lewat `linkIdentity()`, sehingga profil dan data lokal tetap berada pada pengguna yang sama. Tombol masuk memakai `prompt: select_account` agar Google selalu menampilkan pemilih akun, bukan diam-diam memakai akun tersimpan di browser. Bila penautan gagal, sesi tamu tidak di-sign-out; pesan kesalahan ditampilkan dan pengguna bisa mencoba lagi. Login hanya dibutuhkan untuk sinkronisasi lintas perangkat dan fitur akun.

## Katalog

Katalog berisi 55 program terbit. Setiap baris diberi label:

- **Resmi** — sudah dicek ke pengumuman penyelenggara, punya `source_url` dan `verified_at` (44 program).
- **Data contoh** — ilustratif untuk prototipe, tanpa tanggal dan tanpa verifikasi (11 program).

Program resmi yang siklusnya sudah tutup tetap tampil dengan label **Ditutup**, disertai siklus berikutnya bila diketahui. Status siklus diturunkan dari tenggat, sehingga tidak ada klaim "dibuka" yang bertentangan dengan tanggal.

Penulisan data lewat panel admin `/admin/opportunities`. Setiap perubahan kolom dicatat di `verification_logs` (audit per-field), termasuk kolom `data_kind`, `source_url`, dan `verified_at`.

Prosedur verifikasi penawaran beasiswa dan magang ada di [`docs/SOP-VERIFIKASI-PELUANG.md`](docs/SOP-VERIFIKASI-PELUANG.md), dengan template log bukti di [`docs/template-log-verifikasi.csv`](docs/template-log-verifikasi.csv). Analisis kecukupan modal dan template anggaran pilot ada di [`docs/ANALISIS-MODAL-KAMPUS.md`](docs/ANALISIS-MODAL-KAMPUS.md) serta [`docs/template-anggaran-pilot.csv`](docs/template-anggaran-pilot.csv). Strategi monetisasi dan pelacak eksperimennya ada di [`docs/STRATEGI-MONETISASI.md`](docs/STRATEGI-MONETISASI.md) serta [`docs/template-eksperimen-monetisasi.csv`](docs/template-eksperimen-monetisasi.csv). Profil segmen target dan data D-G-P-B ada di [`docs/PROFIL-SEGMEN-TARGET.md`](docs/PROFIL-SEGMEN-TARGET.md).

## Dokumen PDF interaktif

Keempat dokumen dan template tersedia sebagai PDF interaktif bergaya perusahaan:

- [`docs/pdf/00-UDream-AI-Company-Pack-2026.pdf`](docs/pdf/00-UDream-AI-Company-Pack-2026.pdf) — Company Pack 2026, gabungan Dokumen 01–04 dengan ringkasan visual masing-masing
- [`docs/pdf/01-SOP-Verifikasi-Peluang.pdf`](docs/pdf/01-SOP-Verifikasi-Peluang.pdf)
- [`docs/pdf/02-Analisis-Modal-Kampus.pdf`](docs/pdf/02-Analisis-Modal-Kampus.pdf)
- [`docs/pdf/03-Strategi-Monetisasi.pdf`](docs/pdf/03-Strategi-Monetisasi.pdf)
- [`docs/pdf/04-Profil-Segmen-Target.pdf`](docs/pdf/04-Profil-Segmen-Target.pdf)

Formulir isi (AcroForm) pendamping:

- [`docs/pdf/form/Form-Log-Bukti-Verifikasi.pdf`](docs/pdf/form/Form-Log-Bukti-Verifikasi.pdf)
- [`docs/pdf/form/Form-Anggaran-Pilot.pdf`](docs/pdf/form/Form-Anggaran-Pilot.pdf)
- [`docs/pdf/form/Form-Eksperimen-Monetisasi.pdf`](docs/pdf/form/Form-Eksperimen-Monetisasi.pdf)

Setiap PDF berisi halaman sampul, daftar isi klikabel dengan nomor halaman yang ditautkan ke bagiannya, ringkasan visual, tautan sumber eksternal, footer bernomor dengan tautan kembali ke daftar isi, bookmark/outline PDF, metadata, serta halaman penutup. Formulir dapat diisi langsung di pembaca PDF. Bangun ulang semuanya dengan `python scripts/build-pdfs.py` (`--docs` atau `--forms` untuk sebagian; butuh Python 3.10+, Chrome/Edge, dan PyMuPDF).

## Halaman

| Rute | Isi |
| :--- | :--- |
| `/` | Landing page, contoh output, cara kerja, perbandingan, FAQ |
| `/assessment` | Profil kelayakan 4 langkah, tersimpan di localStorage dan disinkronkan ke akun |
| `/dashboard` | Ringkasan kelayakan, peluang sesuai target jenjang, tenggat terdekat, dan rencana belajar 12 minggu |
| `/opportunities` | Direktori 5 kategori (Beasiswa Nasional, Beasiswa Internasional, Beasiswa Swasta, Exchange, Magang) dengan pencarian, filter, status kelayakan, dan label asal data |
| `/opportunities/[id]` | Detail, syarat per komponen, rencana belajar, checklist dokumen, tautan sumber, dan unduh PDF |
| `/admin/opportunities` | Panel admin: kelola program, label Resmi/Data contoh, status siklus, dan riwayat verifikasi |
| `/admin/users` | Panel admin: daftar user, status pengisian assessment, dan ringkasan profil |
| `/auth/callback` | Penanganan kembalian OAuth Google |
| `/reviewer` | Alur review dokumen berbasis AI (simulasi) dan simulasi pembayaran |
| `/pricing` | Perbandingan paket gratis, review tunggal, dan paket 3 review |
| `/profile` | Profil tersimpan, ekspor data, hapus data |

Panel `/admin/users` memakai policy RLS `profiles_select_admin` dari `supabase/migrations/0005_admin_profiles_read.sql`, sehingga admin bisa membaca profil tanpa service role key. Migrasi ini harus dijalankan lebih dulu; tanpa policy tersebut daftar profil tampil kosong. User tamu (anonim) tidak punya baris profil di database, sehingga tampil sebagai "Belum".

## Arah visual

Antarmuka memakai gradien kuning pucat → putih → biru pucat. Logo dan favicon memakai simbol topi akademik. Gerakan dibuat lembut dan terkesan premium, tetap ringan di layar 360 px, dengan fokus keyboard dan kontras yang memenuhi WCAG AA. Pengunjung yang mengatur `prefers-reduced-motion` mendapat animasi yang dimatikan otomatis oleh aturan global.

## Rencana belajar dan PDF

Setiap peluang yang cocok menghasilkan rencana belajar tiga fase (fondasi, persiapan, final) yang disusun deterministik dari profil dan syarat program. Isi roadmap dan tombol unduhnya tersedia di dashboard; halaman detail peluang tetap menampilkan roadmap tanpa batasan.

Di dashboard, pengguna memilih satu program lalu menekan **Kunci sebagai roadmap gratis**. Pilihan itu permanen dan disimpan lokal. Program lain menampilkan panel terkunci tanpa langkah dan tanpa tombol PDF; semuanya terbuka otomatis setelah pembayaran review disimulasikan, tanpa produk atau pembayaran terpisah. Karena pembayaran masih simulasi, status terbuka ini lokal per browser, sama seperti `reviewOrder`.

Hasil review juga bisa diunduh sebagai PDF dari panel hasil dan dari tiap baris riwayat yang sudah selesai. PDF memuat program, jenis dokumen, nama file, kesimpulan, skor dan catatan per komponen rubric, kekuatan, serta perbaikan. Kedua jenis PDF dibuat di browser memakai jsPDF, tanpa mengirim data ke server atau menyimpannya di server.

Menu mobile memakai drawer dari kanan dengan fokus keyboard, Esc, dan scroll lock.

## GitHub Pages hanya pengalih

Workflow `.github/workflows/deploy.yml` tidak lagi membangun aplikasi. Ia menjalankan `scripts/pages-redirect.mjs` untuk mengganti seluruh halaman hasil static export dengan satu halaman pengalih ke `https://udream-ai-swart.vercel.app`, lalu menerbitkannya ke Pages. Path, query, dan hash ikut diteruskan. Aplikasi sesungguhnya selalu dilayani Vercel.

## Metadata dan SEO

Situs menyajikan `/robots.txt` dan `/sitemap.xml` dari App Router. `app/layout.tsx` menetapkan `metadataBase` dari `NEXT_PUBLIC_SITE_URL` (dengan fallback ke URL Vercel), Open Graph, dan kartu Twitter `summary_large_image`.

## Keamanan

Di produksi, `next.config.mjs` menambahkan Content-Security-Policy bersama `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, dan `X-DNS-Prefetch-Control`. CSP produksi tidak mengizinkan skrip dari CDN; CSP tidak dipasang di dev agar HMR tetap berfungsi.

## QA antarmuka

`scripts/qa-ui.ts` menjalankan Chrome headless lewat CDP dan menyapu sejumlah halaman pada lebar 360 px. Karena CSP produksi memblokir skrip CDN, sumber axe-core diunduh di Node lalu disuntikkan sebagai teks lewat CDP, bukan lewat `<script src>` di halaman. Hasil sweep terakhir: 0 overflow horizontal, 0 pelanggaran axe (tag WCAG 2 A/AA), dan 0 galat JavaScript. Skrip ini dijalankan manual, bukan sebagai perintah npm.

## Batasan

- Review dokumen berbasis AI dengan rubric program masih simulasi; belum ada model atau backend nyata. Pembayaran juga masih simulasi; tidak ada transaksi nyata.
- File yang dipilih di halaman review tidak diunggah ke server.
- Data contoh tidak punya pengumuman resmi, tanggal verifikasi, maupun tenggat. Label Resmi tetap bisa berubah sewaktu-waktu; periksa tautan sumber.
- Pemeriksaan integritas katalog bergantung pada Supabase; tanpa secrets, langkah itu dilewati di CI dan ditandai di log.
- PDF dibuat di browser dan tidak disimpan di server.
- Profil, simpanan, dan checklist tersimpan di localStorage serta disinkronkan ke Supabase untuk pengguna yang punya sesi.

## Keputusan produk yang terlihat di UI

- Kelayakan adalah filter keras. Peluang yang tidak memenuhi syarat tetap terlihat di direktori, tetapi ditandai dan dijelaskan alasannya.
- Skor kecocokan tidak ditampilkan sebagai persentase. Yang tampil adalah label Kuat/Cukup/Lemah dan alasan per komponen.
- Setiap peluang resmi menampilkan tautan sumber dan tanggal verifikasi; data contoh diberi label yang jelas.
- Tidak ada testimoni atau logo mitra fiktif.
- Landing page menyatakan status prototipe secara terbuka.
