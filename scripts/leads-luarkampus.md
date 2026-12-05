# Leads luarkampus.id — catatan internal, BUKAN sumber data

Halaman yang dipakai: homepage publik `luarkampus.id` (20 kartu beasiswa).
Tidak login, tidak mengambil halaman `/beasiswa/<id>` (terkunci di balik login),
tidak menyalin deskripsi. Nama program hanya dipakai sebagai petunjuk.

Aturan yang mengikat pekerjaan ini:
- `source_url` di database HARUS pengumuman penyelenggara, tidak pernah luarkampus.id.
- Tanggal dari aggregator hanya pembanding; tanggal resmi harus tertulis di sumber.
- Tidak ada program yang diinsert tanpa verifikasi 6 pertanyaan.

## 20 kartu di homepage

| Program | Jenjang (agg.) | Negara | Keputusan awal |
|---|---|---|---|
| Sekolah Cendekia BAZNAS (SCB) | SMP | Indonesia | gugur: jenjang SMP |
| Stimulan Kab. Serdang Bedagai | D3 D4 S1 | Indonesia | kandidat 12 |
| Mentari Lazismu UMY | SMP SMA | Indonesia | gugur: jenjang sekolah |
| Global Management Program (GMP) | S1 S2 | Jepang | kandidat 1 |
| Global UGRAD | D4 S1 | Amerika Serikat | sudah terverifikasi (AMINEF) — lewati |
| KAUST VSRP | S1 S2 | Saudi Arabia | kandidat 2 |
| AFS Global STEM Academies | SMA | Brasil/India/Mesir | gugur: jenjang sekolah |
| ETH SSRF | S1 S2 | Swiss | kandidat 3 |
| ASEAN UG — NTU | SMA S1 Gap | Singapura | kandidat 4 |
| ASEAN UG — SMU | S1 | Singapura | kandidat 5 |
| Amgen Scholars Asia | S1 | Singapura | kandidat 6 |
| Umm Al-Qura (pelatihan bahasa Arab) | S1 S2 S3 | Saudi | kandidat 11 (prioritas akhir) |
| JIS Bhinneka Tunggal Ika | SMP | Indonesia | gugur: jenjang SMP |
| Lanshan — NJUST | S1 S2 S3 | Tiongkok | kandidat 8 |
| UTokyo Amgen | S1 | Jepang | kandidat 7 |
| Bantuan UKT ITB | S1 | Indonesia | tolak: bantuan internal kampus |
| Sandiaga Uno Entrepreneurship | S1 | Indonesia | kandidat 10 (prioritas akhir) |
| Royal Thai Government | D3 D4 S1 **dan** S2 S3 | Thailand | kandidat 9 — agg. bertentangan sendiri |
| Bantuan UKT/SPP UNDIP Batch 2 | D3 D4 S1 | Indonesia | tolak: bantuan internal kampus |
| BI Presidential Scholarship | S2 | Norwegia | kandidat — cek: BI Norwegian Business School, bukan Bank Indonesia |

## Catatan mutu aggregator

- Kartu Royal Thai Government menyebut `D3 D4 S1` di satu tempat dan `S2 S3`
  di tempat lain dalam SATU halaman. Angka aggregator tidak boleh dipercaya.
- Halaman detail program mengalihkan ke `/login`; tidak ada pengumuman resmi
  yang bisa diperiksa publik di sana.
- Platform berbayar ("akses semua fasilitas dengan sekali bayar"); materi
  berhak cipta. Tidak ada penyalinan isi.

## Status verifikasi

Gelombang keenam (2026-12-05): 8 program terbit dari petunjuk nama di kartu
luarkampus.id, semuanya diverifikasi ulang di halaman resmi penyelenggara.

| Program | Hasil | Tenggat resmi | Sumber |
| --- | --- | --- | --- |
| ASEAN UG - NTU | terbit | 2027-01-20 | ntu.edu.sg /detail/ |
| Lanshan - NJUST | terbit | 2027-05-15 | study.njust.edu.cn |
| KAUST VSRP | terbit (perlu-cek, tanpa tenggat) | sepanjang tahun | admissions.kaust.edu.sa |
| BI Presidential | terbit | 2027-03-01 | bi.no |
| Amgen - UTokyo | terbit | 2027-02-01 | u-tokyo.ac.jp |
| Amgen - Kyoto | terbit | 2027-02-01 | kugd.k.kyoto-u.ac.jp |
| Amgen - NUS | terbit | 2027-02-01 | dbs.nus.edu.sg |
| Amgen - IIIT Hyderabad | terbit | 2027-02-01 | amgenscholars.iiit.ac.in |

Ditolak, dengan alasan:

- **Royal Thai Government**: tidak ada halaman resmi yang bisa dibuka publik
  (mfa.go.th 404, ocsc.go.th Cloudflare 403, tica.go.th dan inter.mua.go.th
  domain mati). Kartu aggregator bertentangan sendiri soal jenjang.
- **ASEAN UG - SMU**: alamat resmi 404; situs SMU memblokir hampir semua
  jalur (Incapsula). Tidak ada pengumuman yang bisa dibaca publik.
- **ETH SSRF**: seluruh kandidat URL di situs ETH 404; tidak ada halaman
  beasiswa SSRF resmi.
- **UTokyo Global Management Program**: halaman resmi 404.
- **Umm Al-Qura (pelatihan bahasa Arab)**: /en/ali 404; beranda hanya
  kalender akademik, tidak ada halaman beasiswa.
- **Stimulan Kab. Serdang Bedagai**: situs pemkab tidak memuat pengumuman
  beasiswa; pencarian "beasiswa" mengembalikan beranda.
- **Sandiaga Uno Entrepreneurship**: domain sandiagauno.com tidak resolve.
- **Amgen - Tsinghua**: halaman Application masih menulis tenggat
  "Mar. 1, 2026" sementara footer menyebut 2027; tanggal ambigu, tidak
  dimasukkan.

Entri gabungan lama `amgen-scholars-asia-2027-resmi` dihapus dan diganti empat
entri per kampus, supaya tenggat, cakupan dana, dan syarat tidak tercampur.
