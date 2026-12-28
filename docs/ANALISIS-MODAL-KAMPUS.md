# Analisis Kecukupan Modal Kampus untuk UDream AI

| Atribut | Nilai |
| :--- | :--- |
| Tanggal analisis | 28 Desember 2026 (revisi) |
| Acuan kurs | Rp 18.442/USD (kurs tengah BI, dibulatkan) |
| Modal kampus | **Rp 7.500.000 total untuk ±6 bulan**; belum cair, perkiraan Januari 2027 |
| Pembinaan | Pendampingan oleh dosen FEB UMY; bentuk, frekuensi, dan output belum diketahui |
| Cakupan | Biaya menjalankan platform dan pilot 1 kampus, tanpa gaji tim tetap |
| Dokumen terkait | `docs/SOP-VERIFIKASI-PELUANG.md`, `docs/template-anggaran-pilot.csv` |

> **Catatan angka:** nominal modal, status pencairan, dan bentuk pembinaan
> berasal dari informasi tim UDream AI per 28 Desember 2026, bukan dokumen
> perjanjian resmi kampus. Harga vendor di bawah adalah acuan publik per 28
> Desember 2026 dan bisa berubah. Honor reviewer, biaya konten, domain, dan
> legal adalah asumsi perencanaan yang harus dikonfirmasi ke pihak terkait.
> Aturan penggunaan dana, kewajiban laporan, dan perlakuan sisa dana belum
> diketahui dan dicatat di Bagian 6.

## 1. Jawaban singkat

**Cukup untuk ±6 bulan operasi lean bila belanja dijaga di bawah Rp 1,25 juta
per bulan; belum cukup untuk cadangan tebal, biaya di luar operasi inti, atau
keberlanjutan setelah bulan ke-6.**

- Modal kampus **Rp 7.500.000 untuk ±6 bulan**, belum cair (perkiraan Januari
  2027), disertai pendampingan dosen FEB UMY. Grant diperlakukan sebagai
  **runway**, bukan pendapatan.
- Batas belanja aman dari grant ini:
  - **Rp 1,25 juta/bulan** bila seluruh dana dipakai untuk 6 bulan (tanpa cadangan),
  - **±Rp 1,07 juta/bulan** bila menyisakan cadangan 1 bulan (total 7 bulan),
  - **Rp 937.500/bulan** bila menyisakan cadangan 2 bulan (total 8 bulan).
- Biaya tetap infrastruktur **Rp 1,0–1,3 juta/bulan** (batas atas rincian
  ±Rp 1,38 juta/bulan) → kebutuhan 6 bulan **Rp 6,0–7,8 juta**, hingga
  **±Rp 8,3 juta** pada batas atas rincian. Grant Rp 7,5 juta menutup skenario
  sampai Rp 1,25 juta/bulan; defisit **Rp 300–780 ribu** muncul bila belanja
  berada di batas atas tanpa penghematan atau tambahan pendapatan.
- **Pembinaan dosen FEB UMY** adalah dukungan non-tunai: tidak menambah kas dan
  tidak boleh diandalkan untuk menutup biaya. Bila ada biaya yang harus
  ditanggung UDream (transport, aktivasi, atau lainnya), biaya itu mengurangi
  runway dan harus dianggarkan lebih dulu.
- **Sebelum dana cair**, jaga belanja development internal di kisaran
  **Rp 0–500 ribu/bulan**. Jangan mulai langganan Pro baru sebelum dana pasti;
  bila terpaksa mulai lebih awal, catat sebagai pengurang runway.
- **Setelah bulan ke-6**, keberlanjutan harus datang dari pendapatan berulang,
  kontrak pilot B2B, atau perpanjangan grant. Jangan membuat komitmen tahunan,
  iklan berbayar, atau gaji tim tetap sebelum itu.

## 2. Komponen biaya

### 2.1 Infrastruktur inti

| Komponen | Acuan biaya | Perhitungan | Catatan |
| :--- | :--- | :--- | :--- |
| Vercel Pro | $25/bulan | $25 × Rp 18.442 = **Rp 461.050/bulan** | Halaman dokumentasi Vercel sempat mencantumkan $20/bulan; halaman harga Desember 2026 mencantumkan $25/bulan. Anggarkan $25 dan cek ulang saat membayar |
| Supabase Pro | $25/bulan | $25 × Rp 18.442 = **Rp 461.050/bulan** | Pro mencakup 1 proyek, 8 GB disk, 100.000 MAU, dan tidak di-pause karena tidak aktif |
| Domain | ±Rp 200.000/tahun | **±Rp 17.000/bulan** | Estimasi; harga tergantung ekstensi domain |
| Email/tooling konten | Rp 0–300.000/bulan | **±Rp 0–300.000/bulan** | Bisa ditekan ke Rp 0 dengan alat gratis; ini cadangan |
| Cadangan kurs/pajak | 10–15% dari infrastruktur inti | **±Rp 94.000–141.000/bulan** | Harga vendor umumnya belum termasuk pajak; kurs bisa bergerak |

**Total biaya tetap infrastruktur: sekitar Rp 1,0–1,3 juta per bulan** sebelum
pajak transaksi (rentang perencanaan yang dipakai di dokumen ini dan Dokumen
03). Bila seluruh komponen dihitung pada batas atas — email/tooling Rp 300.000
dan cadangan 15% — biaya mencapai **±Rp 1,38 juta/bulan**.

Catatan:
- Paket gratis Vercel **bukan untuk penggunaan komersial**; publikasi platform
  berbayar harus memakai paket Pro.
- Paket gratis Supabase dapat di-pause setelah 1 minggu tidak aktif. Untuk
  pilot publik yang harus selalu tersedia, Pro lebih aman.
- Semua langganan dibayar bulanan dulu. Jangan membeli langganan tahunan sebelum
  ada bukti penggunaan.
- Selama dana belum cair, pakai lingkungan lokal dan paket gratis untuk
  pengembangan; jangan memulai kewajiban langganan baru.

### 2.2 Biaya variabel per transaksi review

Harga review saat ini adalah hipotesis pilot: **Rp 39.000** per dokumen dan
**Rp 99.000** untuk paket 3 dokumen. Fitur review AI di prototipe masih
simulasi, jadi biaya reviewer manusia belum masuk ke aplikasi dan harus
dihitung sekarang.

| Komponen | Asumsi | Catatan |
| :--- | :--- | :--- |
| Honor reviewer | Rp 15.000–25.000/dokumen | Asumsi perencanaan; harus disepakati dengan reviewer. Dibayar dari pendapatan, bukan dari grant |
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

Gunakan `modal kampus = M = Rp 7.500.000` dan durasi program **6 bulan sejak
dana cair**:

> **Batas belanja bulanan aman = M ÷ (6 + cadangan)**  
> **Runway (bulan) = M ÷ rata-rata belanja bulanan**

Rumus lama `M ÷ 14` untuk target 12 bulan tidak dipakai untuk grant ini. Angka
itu tetap berguna sebagai pembanding bila kelak mengejar runway 12 bulan, yang
membutuhkan sekitar Rp 14–18,2 juta.

### 3.1 Batas belanja dari grant Rp 7,5 juta

| Skenario | Rumus | Batas belanja/bulan | Terpakai 6 bulan | Sisa |
| :--- | :--- | ---: | ---: | ---: |
| Tanpa cadangan | M ÷ 6 | **Rp 1.250.000** | Rp 7.500.000 | Rp 0 |
| Cadangan 1 bulan | M ÷ 7 | **±Rp 1.071.429** | ±Rp 6.428.574 | ±Rp 1.071.426 (≈1 bulan) |
| Cadangan 2 bulan | M ÷ 8 | **Rp 937.500** | Rp 5.625.000 | Rp 1.875.000 (≈2 bulan) |

Batas minimum biaya tetap infrastruktur adalah sekitar Rp 1,0 juta/bulan.
Artinya, **cadangan 2 bulan tidak dapat dicapai dari grant saja** tanpa menekan
biaya di bawah komponen inti atau menambah pendapatan. Target realistis grant
ini adalah **6 bulan operasi + cadangan sekitar 1 bulan** bila belanja dijaga
di kisaran Rp 1,03–1,07 juta/bulan.

### 3.2 Kebutuhan 6 bulan vs grant

| Skenario biaya tetap/bulan | Kebutuhan 6 bulan | Selisih terhadap grant Rp 7,5 juta | Status |
| :--- | ---: | ---: | :--- |
| Rp 1,00 juta (hemat) | Rp 6,00 juta | +Rp 1,50 juta | Cukup — sisa ≈1,5 bulan |
| Rp 1,03 juta (batas bawah rincian) | Rp 6,20 juta | +Rp 1,30 juta | Cukup — sisa ≈1,3 bulan |
| Rp 1,15 juta (menengah) | Rp 6,90 juta | +Rp 0,60 juta | Cukup tipis — sisa ≈0,5 bulan |
| Rp 1,25 juta (batas aman) | Rp 7,50 juta | Rp 0 | Pas — tanpa cadangan |
| Rp 1,30 juta (konservatif) | Rp 7,80 juta | −Rp 0,30 juta | Defisit — perlu penghematan atau pendapatan |
| Rp 1,38 juta (batas atas rincian) | Rp 8,28 juta | −Rp 0,78 juta | Defisit — perlu penghematan atau pendapatan |

Batas bawah dan batas atas mengikuti rincian komponen: Rp 1,03 juta = Vercel
Pro + Supabase Pro + domain + cadangan 10% tanpa email/tooling; Rp 1,38 juta =
komponen yang sama ditambah email/tooling Rp 300.000 dan cadangan 15%.

Cara menutup defisit (pilih sebelum belanja dimulai):
1. Tekan email/tooling ke Rp 0–100 ribu/bulan dan cadangkan 10–15% saja.
2. Pakai pendapatan review untuk menutup sebagian biaya tetap; setiap
   Rp 300–780 ribu setara ±13–33 review tunggal pada margin Rp 23.700 atau
   ±31–81 review pada margin Rp 9.600.
3. Minta dukungan kampus untuk kredit/lisensi atau penangguhan biaya bila
   memungkinkan.
4. Jangan menambah gaji tim, iklan berbayar, atau langganan tahunan.

Angka di atas **belum termasuk**:
- honor reviewer (bayar dari pendapatan per review agar tidak membakar grant),
- gaji atau honor tim,
- iklan berbayar,
- biaya legal/administrasi dan pendaftaran,
- biaya AI API setelah AI nyata diimplementasikan,
- biaya yang timbul dari pembinaan (bila ada yang harus ditanggung UDream).

Jika kampus memberikan reviewer, ruang kelas, atau layanan lain sebagai
dukungan non-tunai, kebutuhan kas bisa turun. Sebaliknya, jika honor tim harus
diambil dari grant yang sama, tambahkan komponen itu ke anggaran.

### 3.3 Ambang minimum

| Tahap | Kebutuhan dana | Cakupan |
| :--- | :--- | :--- |
| Development internal (sebelum dana cair) | Mendekati Rp 0–500.000/bulan | Pakai lingkungan lokal dan paket gratis untuk pengembangan; belum untuk toko publik berbayar |
| Pilot publik 6 bulan (sesuai grant) | **±Rp 6,0–7,8 juta** (hingga ±Rp 8,3 juta pada batas atas rincian) | 6 bulan biaya tetap Rp 1,0–1,3 juta; belum termasuk cadangan 20%, honor reviewer, legal, dan biaya sekali bayar |
| Pilot 6 bulan + cadangan 20% | **±Rp 7,2–9,36 juta** | 6 bulan biaya tetap + cadangan; grant Rp 7,5 juta hanya cukup untuk batas bawah dengan cadangan tipis |
| Operasi lean 12 bulan (pembanding) | **±Rp 14–18,2 juta** | 14 bulan × biaya tetap Rp 1,0–1,3 juta; tanpa gaji tim dan tanpa iklan berbayar |

### 3.4 Titik impas biaya tetap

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
kepercayaan terbangun, tetapi tidak realistis di minggu pertama. Pendapatan di
bawah titik impas tetap membantu memperlambat habisnya grant; pendapatan di atas
titik impas memperpanjang runway melampaui 6 bulan. Karena itu grant kampus
adalah penyangga waktu untuk validasi, dan pendapatan B2B kampus/lembaga perlu
diuji sebagai sumber yang lebih besar.

## 4. Pembagian penggunaan dana yang disarankan

Aturan resmi penggunaan dana belum diketahui. Sampai ada izin tertulis,
alokasi default hanya untuk **biaya operasional inti**. Angka rupiah di bawah
mengacu pada grant Rp 7,5 juta untuk 6 bulan.

| Pos | Porsi indikatif | Nilai untuk grant Rp 7,5 juta | Fungsi |
| :--- | :--- | :--- | :--- |
| Infrastruktur inti | 83–86% | **Rp 6,2–6,5 juta** | Vercel Pro, Supabase Pro, domain, cadangan kurs/pajak 10–15% |
| Cadangan kas | 14–17% | **Rp 1,0–1,3 juta** | Menyerap selisih kurs, kenaikan harga, atau memperpanjang ±1 bulan |
| Konten & alat produksi | 0% (ditunda) | Rp 0 | Hanya bila diizinkan kampus; maksimum Rp 300.000 total dari cadangan, utamakan alat gratis |
| Legal/administrasi | 0% (ditunda) | Rp 0 | Hanya bila diizinkan kampus; maksimum Rp 300.000 total dari cadangan |
| Honor reviewer | Dari pendapatan | Rp 0 dari grant | Jangan dibayar di muka sebelum ada pesanan |
| Pembinaan kampus | Non-tunai | Rp 0 | Pendampingan dosen FEB UMY; bila ada biaya yang harus ditanggung UDream, catat sebagai pengurang runway dan minta persetujuan |
| Iklan | 0% di fase awal | Rp 0 | Baru setelah konten organik menunjukkan konversi |
| Gaji tim | Ditunda | Rp 0 | Baru setelah ada pendapatan berulang atau gate pilot tercapai |

Dana kampus **jangan** dipakai untuk diskon review yang agresif. Diskon
menutupi ketidakmampuan menetapkan harga dan tidak membuktikan kesediaan
pengguna membayar.

## 5. Gate sebelum menambah belanja

Waktu dihitung sejak dana cair (target Januari 2027). Selaraskan jadwal gate
dengan pendampingan dosen FEB UMY setelah rinciannya jelas.

| Gate | Waktu | Target awal (usulan) | Keputusan bila tercapai | Bila belum tercapai |
| :--- | :--- | :--- | :--- | :--- |
| Gate 0 — pra-pencairan | Sekarang–sebelum cair | Operasi siap tanpa biaya baru: katalog, SOP, kalibrasi reviewer, konten organik; belum ada langganan Pro baru | Mulai langganan Pro setelah dana cair | Tetap di biaya development internal Rp 0–500 ribu/bulan; jangan berutang |
| Gate 1 | Minggu 4–6 sejak cair | 30–50 profil kelayakan selesai; minimal 3 wawancara pengguna; konten Instagram berjalan konsisten; 1 sesi pendampingan | Lanjut ke penawaran review berbayar | Perbaiki pesan, CTA, dan alur onboarding; jangan tambah iklan |
| Gate 2 | Minggu 8–12 sejak cair | Minimal 10 review berbayar pertama dan 3 unit/komunitas kampus menunjukkan minat serius | Tambah kapasitas reviewer dan mulai negosiasi pilot B2B | Tetap lean; jangan sewa alat/tim baru |
| Gate 3 | Bulan 3 sejak cair | Pendapatan bulanan menutup sebagian biaya tetap atau ada kontrak/pilot B2B; belanja aktual ≤ Rp 1,25 juta/bulan | Ajukan perpanjangan grant atau jual pilot B2B | Kurangi biaya ke minimum dan evaluasi model |
| Gate 4 | Bulan 5–6 sejak cair | Runway tersisa ≥ 0; rekap pendapatan dan belanja lengkap; ada keputusan tertulis untuk periode berikutnya | Lanjut dengan pendapatan, kontrak, atau perpanjangan grant | Hentikan biaya berulang sebelum dana habis; masuk mode lean |

Target di atas adalah target pembelajaran, bukan janji kinerja. Catat masukan
mentor ke dalam keputusan gate.

## 6. Status informasi dan pertanyaan

Sudah diketahui (informasi tim UDream AI, 28 Desember 2026):

| Item | Nilai | Sumber |
| :--- | :--- | :--- |
| Nominal | Rp 7.500.000 total | Informasi tim UDream AI |
| Peruntukan waktu | ±6 bulan sejak dana cair | Informasi tim UDream AI |
| Status pencairan | Belum cair; perkiraan Januari 2027 | Informasi tim UDream AI |
| Pembinaan | Pendampingan oleh dosen FEB UMY | Informasi tim UDream AI |

Belum diketahui dan perlu dikonfirmasi sebelum belanja besar:
1. Mekanisme dan jadwal pencairan: sekaligus atau bertahap, serta syarat
   pencairan.
2. Aturan penggunaan dana: apakah boleh untuk honor reviewer, konten, legal,
   transport, atau aktivasi kampus — atau hanya infrastruktur.
3. Rincian pembinaan: bentuk, frekuensi, output, dan apakah ada biaya yang harus
   ditanggung UDream.
4. Pelaporan: format, frekuensi, dan penanggung jawab.
5. Sisa dana: boleh disimpan setelah 6 bulan, harus habis, atau dikembalikan.
6. Pajak dan administrasi grant.
7. Kelanjutan setelah 6 bulan: apakah kampus berkomitmen perpanjangan atau bisa
   menjadi pilot client berbayar.

Setelah jawaban di atas diketahui, masukkan angka ke
`docs/template-anggaran-pilot.csv`, lalu hitung ulang runway dengan rumus
`runway = saldo kas ÷ rata-rata belanja bulanan`.

## 7. Batasan analisis

- Nominal Rp 7.500.000, durasi ±6 bulan, status belum cair, dan pembinaan
  sebagai pendampingan dosen FEB UMY adalah informasi tim UDream AI per 28
  Desember 2026, bukan dokumen perjanjian resmi kampus. Syarat pencairan,
  penggunaan, pelaporan, dan sisa dana belum terverifikasi.
- Pembinaan belum dihitung sebagai nilai rupiah karena bentuk dan biayanya
  belum diketahui.
- Harga vendor dapat berubah dan bergantung pada kurs, pajak, serta fitur.
- Honor reviewer dan kesediaan membayar pengguna belum divalidasi eksperimen.
- Analisis tidak memasukkan gaji tim tetap, biaya kantor, iklan berbayar,
  biaya sekali bayar, dan pengembangan AI penuh; semuanya berada di luar
  jangkauan lean pilot.

## 8. Referensi harga dan kurs

- [Vercel Pricing](https://vercel.com/pricing) dan [Vercel Pro Plan](https://vercel.com/docs/plans/pro-plan)
- [Supabase Pricing](https://supabase.com/pricing)
- [Midtrans Biaya Transaksi](https://midtrans.com/id/biaya)
- [Bank Indonesia — JISDOR](https://www.bi.go.id/id/statistik/informasi-kurs/jisdor/default.aspx)

Harga dan kurs dapat berubah; perbarui angka di dokumen ini dan template
anggaran sebelum mengambil keputusan pembelian.
