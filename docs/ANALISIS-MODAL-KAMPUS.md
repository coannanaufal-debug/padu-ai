# Analisis Kecukupan Modal Kampus untuk UDream AI

| Atribut | Nilai |
| :--- | :--- |
| Tanggal analisis | 28 Desember 2026 |
| Acuan kurs | Rp 18.442/USD (kurs tengah BI, dibulatkan) |
| Cakupan | Biaya menjalankan platform dan pilot 1 kampus, tanpa gaji tim tetap |
| Dokumen terkait | `docs/SOP-VERIFIKASI-PELUANG.md`, `docs/template-anggaran-pilot.csv` |

> **Catatan angka:** harga vendor di bawah adalah acuan publik per 28 Desember
> 2026 dan bisa berubah. Honor reviewer, biaya konten, domain, dan legal adalah
> asumsi perencanaan yang harus dikonfirmasi ke pihak terkait. Analisis ini
> tidak memakai nominal modal kampus karena nominalnya belum diketahui.

## 1. Jawaban singkat

**Cukup untuk membangun dan memvalidasi platform, belum tentu cukup untuk
mengoperasikannya dalam jangka panjang.**

- Untuk **prototype yang sudah berjalan** (aplikasi Next.js di Vercel, Supabase,
  autentikasi, dan katalog), tambahan biaya marginal untuk lanjut development
  relatif kecil.
- Untuk **pilot publik 1 kampus selama 3 bulan**, siapkan sekitar
  **Rp 3,6–4,7 juta** untuk biaya tetap operasional, di luar honor reviewer,
  biaya legal, dan biaya satu kali lain.
- Untuk **operasi lean 12 bulan tanpa gaji tim**, siapkan sekitar
  **Rp 14–18,2 juta**.
- Modal kampus **tidak cukup** untuk skala nasional, iklan besar, tim bergaji
  penuh, atau pengembangan AI penuh sebelum ada pendapatan.
- Grant kampus sebaiknya diperlakukan sebagai **runway**, bukan pendapatan.
  Pendapatan harus membuktikan model bisnisnya sendiri.

## 2. Komponen biaya

### 2.1 Infrastruktur inti

| Komponen | Acuan biaya | Perhitungan | Catatan |
| :--- | :--- | :--- | :--- |
| Vercel Pro | $25/bulan | $25 × Rp 18.442 = **Rp 461.050/bulan** | Halaman dokumentasi Vercel sempat mencantumkan $20/bulan; halaman harga Desember 2026 mencantumkan $25/bulan. Anggarkan $25 dan cek ulang saat membayar |
| Supabase Pro | $25/bulan | $25 × Rp 18.442 = **Rp 461.050/bulan** | Pro mencakup 1 proyek, 8 GB disk, 100.000 MAU, dan tidak di-pause karena tidak aktif |
| Domain | ±Rp 200.000/tahun | **±Rp 17.000/bulan** | Estimasi; harga tergantung ekstensi domain |
| Email/tooling konten | Rp 0–300.000/bulan | **±Rp 150.000/bulan** | Bisa ditekan dengan alat gratis; ini cadangan |
| Cadangan kurs/pajak | 10–15% dari infrastruktur | **±Rp 150.000/bulan** | Harga vendor umumnya belum termasuk pajak; kurs bisa bergerak |

**Total biaya tetap infrastruktur: sekitar Rp 1,0–1,3 juta per bulan** sebelum
pajak dan biaya transaksi.

Catatan:
- Paket gratis Vercel **bukan untuk penggunaan komersial**; publikasi platform
  berbayar harus memakai paket Pro.
- Paket gratis Supabase dapat di-pause setelah 1 minggu tidak aktif. Untuk
  pilot publik yang harus selalu tersedia, Pro lebih aman.
- Semua langganan dibayar bulanan dulu. Jangan membeli langganan tahunan sebelum
  ada bukti penggunaan.

### 2.2 Biaya variabel per transaksi review

Harga review saat ini adalah hipotesis pilot: **Rp 39.000** per dokumen dan
**Rp 99.000** untuk paket 3 dokumen. Fitur review AI di prototipe masih
simulasi, jadi biaya reviewer manusia belum masuk ke aplikasi dan harus
dihitung sekarang.

| Komponen | Asumsi | Catatan |
| :--- | :--- | :--- |
| Honor reviewer | Rp 15.000–25.000/dokumen | Asumsi perencanaan; harus disepakati dengan reviewer |
| Payment gateway | QRIS 0,7%; VA ±Rp 4.000–4.440/transaksi; e-wallet 1,5–2%; kartu 2,9% + Rp 2.000 | Mengacu halaman harga Midtrans Desember 2026; angka dapat berubah |
| AI API | Rp 0 untuk sekarang | Review masih simulasi; biaya riil baru muncul setelah AI diimplementasikan |

Ilustrasi margin per transaksi:

| Produk | Pendapatan | Honor reviewer | Biaya payment | Margin kontribusi |
| :--- | :--- | :--- | :--- | :--- |
| Review tunggal (QRIS, reviewer Rp15.000) | Rp 39.000 | Rp 15.000 | ±Rp 300 | **±Rp 23.700** |
| Review tunggal (VA, reviewer Rp25.000) | Rp 39.000 | Rp 25.000 | ±Rp 4.400 | **±Rp 9.600** |
| Paket 3 dokumen (QRIS, reviewer Rp45.000) | Rp 99.000 | Rp 45.000 | ±Rp 700 | **±Rp 53.300** |
| Paket 3 dokumen (VA, reviewer Rp75.000) | Rp 99.000 | Rp 75.000 | ±Rp 4.400 | **±Rp 19.600** |

Artinya, margin per review tunggal berada di kisaran **Rp 9.600–23.700**.
Nominal itu harus menutup biaya tetap bulanan sebelum menghasilkan laba.

## 3. Kapan modal kampus dianggap cukup?

Gunakan `modal kampus = M` dan target runway minimal 12 bulan:

> **Batas belanja bulanan aman = M ÷ 14**  
> (12 bulan operasi + 2 bulan cadangan)

### 3.1 Ambang minimum

| Tahap | Kebutuhan dana | Cakupan |
| :--- | :--- | :--- |
| Development internal | Mendekati Rp 0–Rp 500.000/bulan | Pakai lingkungan lokal dan paket gratis untuk pengembangan; belum untuk toko publik berbayar |
| Pilot publik 3 bulan | **±Rp 3,6–4,7 juta** | 3 bulan biaya tetap Rp 1,0–1,3 juta + cadangan 20%; belum termasuk honor reviewer, legal, dan biaya sekali bayar |
| Operasi lean 12 bulan | **±Rp 14–18,2 juta** | 14 bulan × biaya tetap Rp 1,0–1,3 juta; tanpa gaji tim dan tanpa iklan berbayar |

Angka di atas **belum termasuk**:
- honor reviewer (bayar dari pendapatan per review agar tidak membakar grant),
- gaji atau honor tim,
- iklan berbayar,
- biaya legal/administrasi dan pendaftaran,
- biaya AI API setelah AI nyata diimplementasikan.

Jika kampus memberikan reviewer, ruang kelas, atau layanan lain sebagai
dukungan non-tunai, kebutuhan kas bisa turun. Sebaliknya, jika honor tim harus
diambil dari grant yang sama, tambahkan komponen itu ke anggaran.

### 3.2 Titik impas biaya tetap

Dengan biaya tetap **Rp 1,0–1,3 juta/bulan** dan margin review tunggal
**Rp 9.600–23.700**:

| Skenario | Biaya tetap/bulan | Margin/review | Review/bulan untuk impas |
| :--- | :--- | :--- | :--- |
| Optimis | Rp 1.000.000 | Rp 23.700 | ±43 |
| Menengah | Rp 1.150.000 | Rp 16.000 | ±72 |
| Konservatif | Rp 1.300.000 | Rp 9.600 | ±136 |

Untuk paket 3 dokumen, impas dicapai sekitar **19–67 paket/bulan**
(berdasarkan margin Rp 19.600–53.300 per paket), tetapi margin per dokumennya
lebih rendah. Uji apakah paket benar-benar menaikkan konversi sebelum
mengandalkannya sebagai sumber utama.

**Kesimpulan titik impas:** menjual review saja membutuhkan puluhan hingga
lebih dari seratus transaksi per bulan. Itu mungkin setelah konten dan
kepercayaan terbangun, tetapi tidak realistis di minggu pertama. Karena itu
grant kampus diperlukan sebagai penyangga waktu untuk validasi, dan pendapatan
B2B kampus/lembaga perlu diuji sebagai sumber yang lebih besar.

## 4. Pembagian penggunaan dana yang disarankan

| Pos | Porsi indikatif | Fungsi |
| :--- | :--- | :--- |
| Infrastruktur inti | 60–70% | Vercel, Supabase, domain, cadangan pajak/kurs |
| Konten & alat produksi | 10–20% | Desain, video pendek, alat jadwal; utamakan gratis dulu |
| Legal/administrasi & cadangan | 10–20% | Dokumen, pendaftaran, dana tak terduga |
| Honor reviewer | Dari pendapatan | Jangan dibayar di muka sebelum ada pesanan |
| Iklan | 0% di fase awal | Baru setelah konten organik menunjukkan konversi |
| Gaji tim | Ditunda | Baru setelah ada pendapatan berulang atau gate pilot tercapai |

Dana kampus **jangan** dipakai untuk diskon review yang agresif. Diskon
menutupi ketidakmampuan menetapkan harga dan tidak membuktikan kesediaan
pengguna membayar.

## 5. Gate sebelum menambah belanja

| Gate | Target awal (usulan) | Keputusan bila tercapai | Bila belum tercapai |
| :--- | :--- | :--- | :--- |
| Gate 1 — setelah 4–6 minggu | 30–50 profil kelayakan selesai; minimal 3 wawancara pengguna; konten Instagram berjalan konsisten | Lanjut ke penawaran review berbayar | Perbaiki pesan, CTA, dan alur onboarding; jangan tambah iklan |
| Gate 2 — setelah 8–12 minggu | Minimal 10 review berbayar pertama dan 3 unit/komunitas kampus menunjukkan minat serius | Tambah kapasitas reviewer dan mulai negosiasi pilot B2B | Tetap lean; jangan sewa alat/tim baru |
| Gate 3 — setelah 3 bulan | Ada kontrak/pilot B2B atau pendapatan bulanan yang menutup sebagian biaya tetap | Ajukan perpanjangan grant atau jual pilot B2B | Kurangi biaya ke minimum dan evaluasi model |

Target di atas adalah target pembelajaran, bukan janji kinerja. Sesuaikan
dengan mentor kampus.

## 6. Pertanyaan yang perlu dijawab sebelum keputusan final

1. Berapa nominal grant kampus dan kapan dicairkan?
2. Boleh dipakai untuk apa saja: langganan server, honor tim, honor reviewer,
   konten, atau perjalanan/aktivasi kampus?
3. Apakah kampus menyediakan dukungan non-tunai: reviewer, ruang, akses
   mahasiswa, domain, atau bantuan legal?
4. Berapa lama jangka waktu penggunaan dana dan apakah harus habis dalam satu
   tahun anggaran?
5. Apakah kampus bersedia menjadi **pilot client berbayar** setelah pilot awal,
   atau hanya pemberi hibah?
6. Apakah ada kewajiban laporan yang membutuhkan pencatatan keuangan khusus?

Setelah jawaban di atas diketahui, masukkan angka ke
`docs/template-anggaran-pilot.csv`, lalu hitung ulang runway dengan rumus
`runway = saldo kas ÷ rata-rata belanja bulanan`.

## 7. Batasan analisis

- Nominal modal kampus belum diketahui, jadi ini adalah kerangka keputusan,
  bukan laporan laba-rugi final.
- Harga vendor dapat berubah dan bergantung pada kurs, pajak, serta fitur.
- Honor reviewer dan kesediaan membayar pengguna belum divalidasi eksperimen.
- Analisis tidak memasukkan gaji tim tetap, biaya kantor, dan pengembangan AI
  penuh; ketiganya berada di luar jangkauan lean pilot.

## 8. Referensi harga dan kurs

- [Vercel Pricing](https://vercel.com/pricing) dan [Vercel Pro Plan](https://vercel.com/docs/plans/pro-plan)
- [Supabase Pricing](https://supabase.com/pricing)
- [Midtrans Biaya Transaksi](https://midtrans.com/id/biaya)
- [Bank Indonesia — JISDOR](https://www.bi.go.id/id/statistik/informasi-kurs/jisdor/default.aspx)

Harga dan kurs dapat berubah; perbarui angka di dokumen ini dan template
anggaran sebelum mengambil keputusan pembelian.
