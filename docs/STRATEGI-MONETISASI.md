# Strategi Monetisasi UDream AI

| Atribut | Nilai |
| :--- | :--- |
| Tanggal | 28 Desember 2026 |
| Status | Rencana eksplorasi; harga dan target belum final |
| Acuan | `app/pricing/page.tsx`, `docs/ANALISIS-MODAL-KAMPUS.md`, `docs/SOP-VERIFIKASI-PELUANG.md` |
| Pelacak eksperimen | `docs/template-eksperimen-monetisasi.csv` |

## 1. Ringkasan eksekutif

Fokus monetisasi 90 hari pertama:

1. **Review dokumen berbayar** dengan reviewer manusia dan rubrik — produk yang
   sudah punya harga hipotesis di halaman harga (Rp 39.000 per dokumen,
   Rp 99.000 untuk 3 dokumen).
2. **Pilot kampus berbayar** — paket kesiapan beasiswa untuk satu kohor/unit
   kemahasiswaan dengan cakupan dan harga yang disepakati.
3. **Workshop berbayar** sebagai sumber kas cepat dan jalur membangun daftar
   pengguna.

Ditunda sampai ada bukti: langganan premium, iklan, afiliasi, dan laporan data
agregat. Jangan membuka terlalu banyak aliran pendapatan sebelum satu aliran
terbukti berbayar.

Aturan utama: **fitur inti tetap gratis**, dan **jangan menjual fitur AI atau
pembayaran yang masih simulasi seolah-olah sudah berjalan nyata**.

## 2. Kondisi produk saat ini

- Fitur gratis: profil kelayakan, direktori peluang, checklist, simpan
  peluang, dan satu roadmap gratis.
- Halaman `/pricing` mencantumkan review Rp 39.000 dan paket 3 dokumen
  Rp 99.000. Keduanya **masih hipotesis pilot**.
- Halaman review menyatakan hasil AI masih simulasi dan pembayaran masih
  disimulasikan. Ini harus diubah atau dilabeli jelas sebelum menerima uang
  nyata.
- Aset kepercayaan yang sudah ada: katalog terverifikasi, tautan sumber,
  tanggal verifikasi, dan SOP verifikasi. Ini menjadi pembeda dari akun
  informasi beasiswa biasa.
- Belum ada transaksi nyata, harga final, atau bukti kesediaan membayar.

Implikasi: mulai dari penawaran jasa yang bisa dikirim minggu ini, yaitu
**review dokumen oleh manusia**. AI boleh menjadi alat bantu internal atau
tahap berikutnya, tetapi jangan menjadi janji pemasaran sebelum benar-benar
diimplementasikan.

## 3. Prinsip monetisasi

1. **Pengguna membayar untuk hasil atau penghematan waktu yang jelas**, bukan
   untuk “dukungan” atau “semangat”.
2. **Gratis untuk akuisisi dan kepercayaan; berbayar untuk keahlian langka**
   (review dokumen, pendampingan, laporan kohor).
3. **Harga diuji dengan pembayaran nyata**, bukan survei minat. Tanda minat
   bukan bukti permintaan.
4. **Tidak ada jaminan diterima beasiswa.** Penawaran menyatakan secara eksplisit
   apa yang pengguna dapat dan tidak dapat.
5. **Transparansi komersial**: konten bersponsor diberi label, peringkat
   katalog tidak bisa dibeli, dan data pribadi tidak diperjualbelikan.
6. **Fokus**: setiap aliran harus punya pemilik, target pembeli, harga uji,
   dan ukuran keberhasilan. Tutup aliran yang tidak menghasilkan dalam 60–90
   hari.

## 4. Peta aliran pendapatan

| Prioritas | Aliran | Pembeli | Nilai yang dijual | Harga / eksperimen | Waktu ke kas | Beban operasi | Risiko utama |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | Review dokumen | Mahasiswa | Review 1 dokumen (maks. 5 halaman) dengan rubrik program, 5 catatan prioritas, 2 contoh perbaikan | Rp 39.000 sebagai harga uji pilot | Cepat (1–2 minggu) | Sedang | Kualitas reviewer tidak konsisten; kapasitas |
| 1 | Paket 3 dokumen | Mahasiswa | Tiga review dalam 60 hari | Rp 99.000; tawarkan setelah review pertama selesai | Cepat | Sedang | Margin per dokumen lebih rendah |
| 1 | Pilot kampus | Unit kemahasiswaan, fakultas, program studi | Baseline kelayakan kohor, workshop, kuota review, laporan agregat | Harga per cakupan; jangan di bawah biaya langsung | 3–8 minggu | Sedang–tinggi | Siklus penjualan kampus dan birokrasi |
| 2 | Workshop berbayar | Mahasiswa, komunitas | Sesi 90–120 menit (CV/esai/strategi beasiswa) + template | Rp 19.000–29.000 per tiket sebagai uji | Cepat (2–4 minggu) | Rendah–sedang | Waktu persiapan dan kehadiran |
| 2 | Sponsor / CSR / employer branding | Perusahaan, penyelenggara beasiswa | Konten atau seri edukasi bersponsor | Harga khusus per paket | 4–8 minggu | Sedang | Kredibilitas; wajib label sponsor |
| 3 | Langganan premium | Mahasiswa | Pengingat tenggat, pelacak aplikasi, roadmap tambahan | Rp 19.000–29.000/bulan; uji setelah fitur pengingat nyata | Lambat | Sedang | Retensi rendah; butuh fitur yang benar-benar berjalan |
| 3 | Afiliasi | Mitra kursus bahasa, alat belajar | Rekomendasi mitra yang relevan | Komisi; transparan | Lambat | Rendah | Dianggap jualan; hanya mitra terpercaya |
| 3 | Laporan agregat | Kampus, penyedia program | Insight agregat dan anonim tentang kebutuhan kesiapan | Harga per laporan | Lambat | Sedang | Privasi data; volume belum cukup |

## 5. Penawaran yang disarankan

### 5.1 Review Dokumen Beasiswa (B2C)

**Apa yang diterima pengguna:**
- Review satu dokumen (CV, esai motivasi, atau rencana studi; maksimal 5 halaman).
- Rubrik program sebagai acuan penilaian.
- Skor 4 komponen sesuai rubrik + alasan yang bisa diperiksa.
- 5 catatan perbaikan prioritas.
- 2 contoh perbaikan kalimat.
- Hasil dalam 3–5 hari kerja; perlu SLA yang jelas.

**Harga uji:** Rp 39.000 per dokumen. Setelah pengguna puas, tawarkan paket
Rp 99.000 untuk 3 dokumen. Jangan memberi diskon agresif sebelum harga ini
diuji dengan transaksi nyata.

**Cara menjual di fase awal:** terima pembayaran nyata (QRIS atau virtual
account), lalu reviewer mengerjakan secara manual. Halaman produk harus
berubah: bila hasil belum otomatis berbasis AI, tulis “review oleh reviewer”
dan jangan menampilkan nilai jual “AI dalam hitungan menit” untuk pesanan
berbayar.

**Pagar pembatas:** batasi jumlah pesanan sesuai kapasitas reviewer; jangan
menerima pesanan yang tidak bisa diselesaikan dalam SLA.

### 5.2 Pilot Kesiapan Beasiswa Kohor (B2B kampus)

Ini adalah penawaran untuk **satu kohor atau unit** (misalnya 50–100 mahasiswa
dari satu fakultas), bukan lisensi seluruh kampus sejak awal.

**Cakupan yang bisa ditawarkan:**
1. Baseline: mahasiswa mengisi cek kelayakan lewat UDream.
2. Workshop 90–120 menit (strategi beasiswa, pemilihan program, dokumen).
3. Kuota review dokumen untuk peserta terpilih.
4. Laporan agregat dan anonim untuk kampus: kesiapan, kebutuhan bahasa,
   hambatan utama, program yang paling diminati.
5. Rekomendasi tindak lanjut.

**Harga:** jangan menjual “dukungan” atau “pilot gratis”. Susun harga per
cakupan:

> harga = biaya langsung (honor reviewer + fasilitator + operasional) + jam
> kerja tim + margin.

Mulai dari satu pilot berbayar dengan ruang lingkup yang sempit. Harga dan
paket baku dibuat setelah ada kebutuhan nyata dari percakapan pertama.
Pastikan kontrak menyebut data yang boleh diakses kampus hanya data agregat
atau anonim, bukan data pribadi mahasiswa.

### 5.3 Workshop berbayar

Format singkat: “Bedah CV & Esai Beasiswa” 90 menit, maksimal 25–30 peserta,
plus template dan satu voucher review. Harga tiket uji Rp 19.000–29.000. Cocok
untuk acara komunitas kampus atau mitra. Ini bukan tujuan akhir, tetapi cara
cepat mendapat pendapatan awal dan memvalidasi materi.

## 6. Eksperimen harga dan validasi 90 hari

| Waktu | Aktivitas | Ukuran keberhasilan |
| :--- | :--- | :--- |
| Hari 1–14 | Siapkan operasi review: SOP, rubrik, reviewer, SLA, kebijakan refund, pembayaran nyata, kuitansi, dan pembaruan halaman harga | Semua pesanan bisa dibayar dan dikirim tanpa kebingungan |
| Hari 15–30 | Jual ke 10 pengguna hangat (bukan sekadar “minat”): QRIS/VA, tenggat pengerjaan, pengumpulan umpan balik | Minimal 10 pembayaran berhasil dan 10 review terkirim tepat waktu |
| Hari 31–45 | Tawarkan paket 3 dokumen kepada pembeli pertama yang butuh lebih dari satu dokumen | Minimal 3 pembeli paket; catat alasan yang menolak |
| Hari 31–60 | Mulai 5 percakapan dengan unit kampus/fakultas; jalankan 1 workshop berbayar | Minimal 3 percakapan serius; 1 workshop terlaksana |
| Hari 61–90 | Tutup 1 pilot kampus berbayar atau 1 sponsor/CSR | Ada kontrak/pembayaran masuk; hitung margin semua aliran |
| Hari 61–90 | Uji harga tahap kedua (misalnya Rp 49.000 atau layanan prioritas 24 jam) setelah minimal 20 review selesai | Bandingkan konversi dan keluhan; jangan menyimpulkan dari sampel terlalu kecil |

Target di atas adalah target pembelajaran. Bila Hari 45 belum ada 10 pembayaran,
jangan menambah fitur atau kanal baru: perbaiki penawaran, bukti kepercayaan,
dan jalur pembayaran lebih dulu.

## 7. Unit economics dan titik impas

Mengacu `docs/ANALISIS-MODAL-KAMPUS.md`:

- Biaya tetap infrastruktur: **±Rp 1,0–1,3 juta/bulan**.
- Margin kontribusi review tunggal setelah honor reviewer dan biaya pembayaran:
  **±Rp 9.600–23.700/dokumen**.
- Titik impas biaya tetap: **±43–136 review tunggal/bulan**, tergantung margin
  dan biaya tetap.
- Paket 3 dokumen: margin **±Rp 19.600–53.300/paket**, titik impas sekitar
  **19–67 paket/bulan**, tetapi margin per dokumennya lebih rendah.

Konsekuensi:

- Review berbayar cocok untuk membuktikan willingness to pay dan menutup biaya
  reviewer, tetapi sulit menjadi satu-satunya penopang biaya tetap di awal.
- **Pilot kampus** harus menjadi jalur pendapatan utama jangka menengah karena
  nilai kontraknya bisa jauh di atas satu review.
- Grant kampus tetap diperlukan untuk menutup runway sampai pendapatan
  berulang atau kontrak kampus tercapai.
- Jangan menjual di bawah biaya langsung. Untuk setiap penawaran, hitung:
  `pendapatan - honor reviewer - biaya pembayaran - biaya operasi langsung`.

## 8. Risiko dan pagar pengaman

| Risiko | Pencegahan |
| :--- | :--- |
| Menjual AI yang masih simulasi | Untuk pesanan berbayar, tulis metode yang benar-benar dipakai; bila manual, sebut review oleh reviewer |
| Kualitas review tidak konsisten | Rubrik baku, sampel audit, umpan balik pengguna, batas kapasitas |
| Janji kelulusan | Bahasa penawaran: membantu memperbaiki dokumen, bukan menjamin diterima |
| Data pribadi dan dokumen sensitif | Jangan minta KTP/KK atau dokumen sensitif lewat DM; gunakan kanal aman, batasi akses, hapus sesuai kebijakan |
| Konflik komersial | Sponsor tidak membeli peringkat katalog; beri label “Bersama/Sponsored” |
| Reviewer kewalahan | Batasi kuota pesanan; refund atau jadwal ulang bila SLA terlewati |
| Pencatatan keuangan | Catat setiap pemasukan, kuitansi, biaya reviewer, dan izin penggunaan dana kampus |
| Persepsi “jualan di komunitas” | Konten gratis tetap mayoritas; penawaran berbayar jelas dan tidak memaksa |

## 9. Metrik yang dipantau mingguan

- Jumlah percakapan menjadi pembeli dan jumlah transaksi berbayar.
- Pendapatan kotor, honor reviewer, biaya pembayaran, dan margin kontribusi.
- Waktu pengerjaan rata-rata dan jumlah pesanan yang melewati SLA.
- Tingkat keluhan/refund dan kesediaan memberi ulasan.
- Konversi dari pengguna gratis menjadi pembeli review.
- Pipeline kampus: jumlah percakapan, proposal, dan kontrak.
- Untuk setiap aliran: apakah layak dilanjutkan setelah 60–90 hari?

Gunakan `docs/template-eksperimen-monetisasi.csv` untuk mencatat setiap
eksperimen, harga, hasil, dan keputusan.
