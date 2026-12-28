# SOP Verifikasi Penawaran Beasiswa dan Magang

| Atribut | Nilai |
| :--- | :--- |
| Versi | 1.0 |
| Tanggal berlaku | 28 Desember 2026 |
| Pemilik | Tim Katalog UDream AI |
| Cakupan | Semua entri `Beasiswa`, `Exchange`, dan `Magang` di katalog peluang |
| Dokumen terkait | `lib/opportunity-schema.ts`, `lib/cycle-guard.ts`, `scripts/check-catalog-integrity.ts`, `docs/template-log-verifikasi.csv` |

Dokumen ini adalah prosedur operasional standar. Aturan teknis di kode dan
pemeriksa integritas tetap berlaku; bila ada perbedaan, aturan yang lebih ketat
yang dipakai.

## 1. Tujuan

Memastikan setiap peluang yang tayang sebagai **resmi** dapat
dipertanggungjawabkan ke sumber primer penyelenggara, tidak memuat tanggal atau
syarat karangan, dan diperbarui ketika penyelenggara mengubah informasi.

SOP ini menutup tiga risiko utama:

1. Pengguna mengambil keputusan dari tenggat atau syarat yang salah.
2. Peluang yang sudah tutup masih tampil sebagai terbuka.
3. Klaim resmi tidak bisa ditelusuri karena sumber tidak dicatat.

## 2. Definisi

- **Peluang resmi** — entri dengan `dataKind = resmi` yang diverifikasi ke
  pengumuman atau halaman resmi penyelenggara.
- **Data contoh** — entri ilustratif (`dataKind = contoh`) untuk prototipe.
  Tidak pernah punya tenggat, `verifiedAt`, atau status siklus.
- **Sumber primer (Tier 1)** — sumber yang diterbitkan penyelenggara program
  sendiri.
- **Bukti** — URL sumber, kutipan relevan, waktu akses, dan arsip halaman
  (PDF/screenshot) bila halaman dinamis atau berisiko berubah.
- **Field berisiko tinggi** — tenggat, status siklus, pembiayaan (`funding`),
  manfaat, syarat utama, dan `sourceUrl`.

## 3. Prinsip wajib

1. **Sumber primer adalah bukti.** Blog, akun agregator, dan hasil AI hanya
   petunjuk awal, bukan dasar publikasi.
2. **Jangan mengarang tanggal.** Bila sumber resmi tidak menyebut tanggal,
   kosongkan `deadline` dan jelaskan di `nextCycle` atau `requirements.note`.
3. **Dua orang untuk setiap publikasi baru.** Verifikator dan reviewer harus
   orang berbeda. Tidak ada publikasi oleh orang yang sama yang baru saja
   mengisi draf.
4. **Data contoh tidak boleh menutupi data resmi.** Jika program yang sama sudah
   punya entri resmi, turunkan entri contoh menjadi draft.
5. **Semua perubahan tercatat.** Perubahan kolom tercatat otomatis di
   `verification_logs`; bukti sumber dan persetujuan reviewer dicatat di log
   bukti manual (Lampiran A).
6. **Bila ragu, jangan tayang.** Pilih draft atau `perlu-cek` sesuai aturan
   Bagian 8.

## 4. Peran dan tanggung jawab

| Peran | Tanggung jawab | Batasan |
| :--- | :--- | :--- |
| Verifikator | Mencari sumber, mengisi draf, mencatat bukti, mengusulkan status | Tidak boleh menyetujui revisinya sendiri |
| Reviewer | Memeriksa ulang sumber dan seluruh field berisiko tinggi; menyetujui atau mengembalikan | Tidak boleh mengubah isi substansi tanpa mencatat perubahan |
| Admin publikasi | Mengeksekusi publish/unpublish setelah reviewer menyetujui, menjalankan pemeriksaan, merapikan log | Tidak boleh meloloskan publikasi tanpa persetujuan reviewer |
| Pemilik katalog | Audit bulanan, menyelesaikan konflik sumber, memelihara SOP | — |

Untuk tim kecil: minimal **verifikator ≠ reviewer**. Admin publikasi boleh
merangkap salah satu peran setelah persetujuan reviewer tercatat.

## 5. Hierarki sumber

| Tingkat | Contoh | Boleh jadi dasar publikasi? |
| :--- | :--- | :--- |
| Tier 1 — resmi penyelenggara | Halaman program di situs penyelenggara, portal pendaftaran resmi, panduan PDF resmi, pengumuman resmi, halaman karier resmi | Ya |
| Tier 2 — pendukung | Halaman resmi kampus/lembaga yang ikut mengelola program | Hanya untuk konteks dan verifikasi silang; sumber utama tetap Tier 1 |
| Tier 3 — bukan bukti | Blog, media massa, akun info beasiswa, repost poster, screenshot tanpa URL, hasil AI | Tidak |

Untuk magang, sumber Tier 1 adalah halaman karier resmi perusahaan/lembaga,
portal program resmi kementerian/kampus, atau portal rekrutmen resmi
penyelenggara. Job board pihak ketiga hanya boleh menjadi petunjuk awal.

## 6. Alur kerja

### 6.1 Intake dan deduplikasi

1. Kumpulkan kandidat dari kanal resmi penyelenggara, laporan pengguna, atau
   pantauan berkala tim.
2. Cari di katalog apakah program dengan siklus yang sama sudah ada. ID mengikuti
   pola `<program>-<tahun>[-resmi]`; jangan membuat ID baru hanya karena beda
   kapitalisasi atau singkatan.
3. Jika entri `contoh` untuk program yang sama sudah ada, siapkan penggantian:
   entri resmi menjadi baris utama, entri contoh diturunkan menjadi draft.
4. Buat atau perbarui baris sebagai `draft` terlebih dahulu.

### 6.2 Kumpulkan bukti

1. Buka sumber Tier 1 dan simpan URL final (bukan URL hasil pencarian atau
   pemendek tautan).
2. Catat **kutipan persis** untuk setiap field berisiko tinggi.
3. Simpan arsip PDF/screenshot bila halaman dinamis, akan dihapus, atau
   informasinya mudah berubah. Nama berkas:
   `YYYY-MM-DD_<opportunity_id>_<sumber>.pdf` (atau `.png`).
4. Catat waktu akses dalam ISO 8601, misalnya `2026-12-28T10:15:00+07:00`.
5. Jika sumber hanya bisa dibaca lewat login, minta tangkapan layar resmi atau
   PDF panduan; bila tetap tidak bisa diverifikasi, jangan tayang.

### 6.3 Isi draf

Isi field sesuai Bagian 7. Ketentuan penulisan:

- `summary` maksimal 600 karakter; `description` maksimal 4.000 karakter;
  `requirements.note` maksimal 500 karakter; `nextCycle` maksimal 200 karakter.
- Tulis dalam Bahasa Indonesia yang netral. Jangan memakai klaim promosi yang
  tidak ada di sumber ("pasti diterima", "paling mudah", "dijamin").
- Tanggal `deadline` hanya berisi `YYYY-MM-DD`. Jam dan zona waktu penutupan
  ditulis di deskripsi atau `requirements.note` bila sumber menyebutkannya.
- Ketidakpastian ditulis di `requirements.note` atau `nextCycle`, bukan
  disembunyikan.
- Jangan mengubah arti field: rincian magang yang tidak punya field khusus
  ditulis di `description`, dan manfaat di `benefits`.

### 6.4 Review independen

Reviewer wajib:

1. Membuka sendiri `sourceUrl` dan memastikan halaman masih bisa diakses.
2. Mencocokkan **100% field berisiko tinggi** dengan kutipan sumber:
   `deadline`, `applicationStatus`, `nextCycle`, `funding`, `benefits`,
   `requirements`, `documents`, dan `sourceUrl`.
3. Memeriksa konsistensi status siklus dengan aturan Bagian 8.
4. Memastikan `summary`/`description` tidak melebihi klaim sumber.
5. Menandai log bukti: `disetujui`, `revisi`, atau `ditolak`.

Reviewer tidak perlu menulis ulang seluruh deskripsi, tetapi harus menolak
kembali bila ada satu field berisiko tinggi yang tidak didukung sumber.

### 6.5 Putuskan dan publikasikan

| Kondisi | Keputusan |
| :--- | :--- |
| Sumber Tier 1 bisa diakses, field berisiko tinggi cocok, reviewer setuju | `status = published`, `dataKind = resmi`, isi `verifiedAt` = tanggal verifikasi, catat `verifiedBy` bila alur admin menyediakannya |
| Sumber tidak bisa diakses, ambigu, atau belum cukup | Jangan publish. Biarkan `draft`; bila tetap tayang, gunakan `applicationStatus = perlu-cek` tanpa `deadline` dan jelaskan di `nextCycle` |
| Program sudah tutup dan tanggal tutup resmi diketahui | `deadline` = tanggal tutup, `applicationStatus = ditutup` (atau biarkan null agar diturunkan dari tenggat), isi `nextCycle` hanya bila resmi disebutkan |
| Program tutup tanpa tanggal resmi | `deadline` kosong, `applicationStatus = ditutup`, dan `nextCycle` wajib diisi; bila informasi siklus berikutnya belum ada, simpan sebagai draft |
| Program masih buka dengan tanggal pasti | `deadline` = tanggal tutup, `applicationStatus` boleh null atau `buka`; `buka` wajib punya tenggat yang belum lewat |
| Tenggat tidak diumumkan tetapi siklus berulang | `deadline` kosong, `applicationStatus = perlu-cek`, `nextCycle` berisi status resmi dan kanal pemantauan |

Setelah reviewer setuju:

1. Admin publikasi menjalankan perubahan.
2. Jalankan `npm run data:check` dan `npm run test:status`.
3. Pastikan tidak ada error sebelum batch dianggap selesai.
4. Perbarui log bukti manual dengan nama reviewer dan tanggal persetujuan.

### 6.6 Pantau dan perbarui

| Kondisi | Frekuensi cek ulang |
| :--- | :--- |
| Kandidat baru sebelum publish | Maksimal 2 hari kerja sejak masuk antrean |
| Tenggat < 7 hari | Setiap 24–48 jam |
| Tenggat 7–30 hari | Setiap 7 hari |
| Tenggat > 30 hari atau buka umum | Setiap 14 hari |
| Magang dengan rekrutmen rolling | Setiap 14 hari; cek apakah kuota/batch berubah |
| Sudah ditutup | Setiap 30 hari sampai siklus baru diumumkan |
| Laporan pengguna tentang kesalahan | Hari yang sama |
| Audit menyeluruh katalog | Sebulan sekali |

Saat mengecek ulang, perbarui `verifiedAt` ke tanggal pengecekan meskipun tidak
ada field yang berubah, lalu catat di log bukti. Untuk peluang yang lewat
tenggat, `applicationStatus` akan diturunkan menjadi `ditutup`; pastikan
`nextCycle` terisi bila tenggat kosong.

## 7. Checklist field

### 7.1 Semua peluang

| Field | Yang harus dicek | Aturan |
| :--- | :--- | :--- |
| `id` | Konsisten dengan pola program dan tahun | Unik, huruf kecil, angka, tanda hubung; maksimal 100 karakter |
| `title` | Nama resmi program | Maksimal 200 karakter; jangan menambah klaim |
| `organizer` | Penyelenggara resmi | Maksimal 200 karakter |
| `type` / `category` | Jenis dan kategori | `Beasiswa`, `Exchange`, atau `Magang`; kategori sesuai daftar resmi |
| `country` / `flag` | Negara program | Maksimal 100 karakter; bendera sesuai negara |
| `levels` | Jenjang sasaran | Minimal satu dari `S1`, `S2`, `S3` |
| `funding` | `Penuh` atau `Sebagian` | Hanya salah satu dari dua nilai; untuk magang, pilih sesuai manfaat nyata yang diumumkan |
| `deadline` | Tanggal penutupan resmi | `YYYY-MM-DD` atau kosong; jangan menebak |
| `fields` | Bidang studi yang eligible | Ambil dari sumber; gunakan "Semua bidang" hanya bila sumber menyatakannya |
| `summary` / `description` | Ringkasan dan penjelasan | Setia pada sumber; tidak ada janji kelulusan |
| `benefits` | Manfaat nyata | Hanya yang disebut sumber; jangan masukkan hal yang tidak dijanjikan |
| `requirements` | Syarat utama | Lihat 7.2 dan 7.3; nilai sesuai batas skema |
| `documents` | Dokumen yang diminta | Hanya dokumen yang disebut sumber |
| `sourceUrl` | URL sumber Tier 1 | Wajib `http://` atau `https://`, dapat diakses |
| `verifiedAt` | Tanggal verifikasi | Wajib untuk `resmi`; format tanggal ISO; kosong untuk `contoh` |
| `tags` | Kata kunci | Relevan, bukan klaim |
| `status` | `published` atau `draft` | Hanya `published` setelah reviewer setuju |
| `dataKind` | `resmi` atau `contoh` | `resmi` hanya untuk hasil verifikasi |
| `applicationStatus` | `buka` / `ditutup` / `perlu-cek` / null | Ikuti Bagian 8 |
| `nextCycle` | Status siklus berikutnya | Maksimal 200 karakter; hanya informasi resmi atau perkiraan yang berlabel jelas |

### 7.2 Beasiswa dan Exchange

- Kewarganegaraan yang eligible dan batasan usia.
- Komponen yang dibiayai (kuliah, uang saku, tiket, asuransi, dll.) serta yang
  tidak dibiayai.
- Ikatan dinas, kewajiban kembali, atau larangan menerima beasiswa lain.
- Mekanisme nominasi kampus (`requirements.nomination`) dan batas kuota bila ada.
- `requirements.language`: `levelMin` 2/3/4 dan label maksimal 120 karakter;
  pakai `null` bila program tidak meminta kemampuan bahasa.
- `requirements.highSchool` hanya untuk program yang menyasar lulusan SMA/sederajat.
- Batas IPK, semester (`semesterMin`/`semesterMax`), pengalaman kerja
  (`workYears`), dan catatan penting lain di `requirements.note`.

### 7.3 Magang

Selain field umum, pastikan sumber resmi mendukung:

- Status mahasiswa aktif, jurusan, semester, dan IPK.
- Mode kerja (onsite/hybrid/remote), lokasi penempatan, dan durasi.
- Uang saku: tulis hanya bila sumber menyatakan nominal atau status berbayar.
- Konversi SKS, sertifikat, mentor, dan mekanisme penempatan.
- Jenis rekrutmen: batch, rolling, atau tidak disebutkan.
- Dokumen seleksi: CV, portofolio, transkrip, surat izin kampus, esai, dan lain-lain.
- Jalur lamar resmi. Jangan menulis "dijamin ditempatkan" bila tidak dinyatakan.

## 8. Aturan status siklus dan tanggal

Aturan ini sama dengan `checkCycleConsistency` di `lib/cycle-guard.ts` dan
diperiksa oleh `scripts/check-catalog-integrity.ts`.

| `deadline` | `applicationStatus` | `nextCycle` | Status tayang yang boleh |
| :--- | :--- | :--- | :--- |
| Kosong | `null` | Boleh ada | Hanya untuk `draft`; baris resmi terbit wajib punya tenggat atau `nextCycle` |
| Kosong | `buka` | — | Tidak valid |
| Kosong | `ditutup` | Wajib ada | Boleh, untuk program tutup tanpa tanggal resmi |
| Kosong | `perlu-cek` | Dianjurkan diisi | Boleh, dengan penjelasan di `nextCycle` |
| Ada, tanggal belum lewat | `null` atau `buka` | Opsional | Boleh |
| Ada, tanggal sudah lewat | `null` atau `ditutup` | Opsional | Boleh |
| Ada, tanggal belum lewat | `ditutup` | — | Tidak valid |
| Ada, tanggal sudah lewat | `buka` | — | Tidak valid |
| Ada | `perlu-cek` | — | Tidak valid |

Aturan khusus:

- `resmi` wajib memiliki `sourceUrl` yang valid dan `verifiedAt`.
- `resmi` yang terbit wajib punya `deadline` atau `nextCycle`; jika keduanya
  tidak ada, simpan sebagai draft.
- `contoh` tidak boleh memiliki `deadline`, `verifiedAt`, atau
  `applicationStatus`.
- Draf `resmi` boleh menyimpan tenggat resmi terakhir yang sudah lewat sebagai
  dasar label tutup; draf `contoh` tidak boleh menyimpan tenggat sama sekali.
- `nextCycle` hanya diisi dari pernyataan resmi atau perkiraan yang diberi label
  "diperkirakan" dan menyebut dasar pola resminya. Jangan menulis tanggal pasti
  yang tidak pernah diumumkan.

## 9. Kasus khusus

| Situasi | Tindakan |
| :--- | :--- |
| Sumber resmi tidak bisa dibuka | Cari arsip atau pengumuman resmi pengganti. Bila tidak ada, jangan publish; turunkan ke draft atau `perlu-cek` tanpa deadline |
| Pengumuman hanya ada di media sosial | Anggap petunjuk. Cari tautan resmi di situs/portal penyelenggara. Bila tidak ada, jangan jadikan dasar publikasi |
| Dua sumber resmi berbeda | Utamakan sumber penyelenggara program. Catat perbedaan di log bukti; bila belum jelas, kosongkan tenggat dan tandai `perlu-cek` |
| Tenggat diperpanjang | Perbarui `deadline`, catat perubahan, verifikasi ulang ke sumber, dan perbarui `verifiedAt` |
| Tenggat sudah lewat tetapi tanggal tutup tidak pernah diumumkan | Kosongkan `deadline`; isi `applicationStatus = ditutup` dan `nextCycle`; bila `nextCycle` belum diketahui, simpan draft |
| Program tutup permanen | Tandai `ditutup` dengan penjelasan di `nextCycle`/deskripsi; jangan hapus riwayat tanpa persetujuan pemilik katalog |
| Rekrutmen rolling | Isi `deadline` kosong, `applicationStatus = perlu-cek`, `nextCycle` menjelaskan bahwa pendaftaran bergulir; cek berkala |
| Pembiayaan ambigu | Jangan memilih `Penuh` bila sumber hanya menyebut sebagian komponen; gunakan `Sebagian` dan tulis rinciannya di `benefits`/`requirements.note` |
| Program sama muncul lagi tahun berikutnya | Buat/pindahkan satu baris untuk siklus terbaru; jangan menerbitkan dua baris resmi untuk program dan siklus yang sama |
| Perubahan setelah terbit | Perbarui, jalankan pemeriksaan, catat perubahan di log bukti; koreksi publikasi dalam 24 jam |
| Data contoh vs resmi | Jika sudah ada entri resmi, turunkan entri contoh menjadi draft walau judulnya sedikit berbeda |

## 10. Log bukti dan arsip

Audit otomatis database (`verification_logs`) mencatat perubahan kolom, pelaku,
dan waktu. Log itu **tidak** menyimpan kutipan sumber atau persetujuan reviewer,
jadi tim wajib memelihara log bukti manual dengan template di
`docs/template-log-verifikasi.csv`.

Kolom log bukti:

| Kolom | Isi |
| :--- | :--- |
| `tanggal_verifikasi` | Tanggal verifikasi (`YYYY-MM-DD`) |
| `opportunity_id` | ID peluang |
| `nama_program` | Nama program |
| `field` | Field yang dicek/diubah |
| `nilai_lama` | Nilai sebelum perubahan (kosong bila baru) |
| `nilai_baru` | Nilai sesudah perubahan |
| `url_sumber` | URL Tier 1 |
| `kutipan_sumber` | Kutipan persis dari sumber |
| `arsip_bukti` | Path/lokasi arsip PDF/screenshot |
| `diakses_pada` | Waktu akses ISO 8601 dengan zona waktu |
| `verifikator` | Nama orang yang memverifikasi |
| `reviewer` | Nama orang yang menyetujui |
| `status_review` | `disetujui`, `revisi`, atau `ditolak` |
| `catatan` | Catatan konflik, keterbatasan, atau alasan |

Simpan arsip bukti di penyimpanan tim yang bisa diakses reviewer. Jangan
menyimpan data pribadi pengguna atau lampiran pendaftaran di arsip publik.

## 11. Pemeriksaan sebelum selesai

Jalankan dari akar repositori:

```bash
npm run data:check
npm run test:status
```

`npm run data:check` memeriksa katalog di Supabase (duplikat, data resmi tanpa
sumber, tenggat lampau, status tidak konsisten, data contoh membawa tanggal
karangan). CI juga menjalankan `npx tsc --noEmit` pada push dan pull request.

Sebuah batch verifikasi baru boleh dianggap selesai bila:

- [ ] Semua peluang baru/berubah sudah ditinjau reviewer berbeda.
- [ ] `npm run data:check` bersih (kode keluar 0).
- [ ] `npm run test:status` lulus.
- [ ] Log bukti terisi untuk setiap field berisiko tinggi yang berubah.
- [ ] `verifiedAt` diperbarui untuk peluang yang dicek ulang.
- [ ] Tidak ada data `contoh` yang tayang sebagai resmi atau membawa tanggal karangan.

## 12. KPI dan audit bulanan

| Indikator | Target |
| :--- | :--- |
| Peluang `published` + `resmi` dengan `sourceUrl` Tier 1 dan `verifiedAt` | 100% |
| Peluang dengan tenggat hasil tebakan | 0 |
| Peluang `buka` yang tenggatnya sudah lewat | 0 |
| Koreksi kesalahan yang dilaporkan | ≤ 24 jam |
| Kandidat baru selesai diverifikasi | ≤ 2 hari kerja |
| Audit sampel acak | 10 peluang per bulan |

Audit bulanan dilakukan pemilik katalog: pilih 10 peluang resmi secara acak
(campuran yang masih buka, akan tutup, dan sudah tutup), buka `sourceUrl` dan
log bukti, lalu catat temuan. Temuan berulang menjadi bahan perbaikan SOP atau
pemeriksaan otomatis.
