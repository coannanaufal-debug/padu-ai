import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";
import type { z } from "zod";

import { opportunityCreateSchema, toOpportunityRow } from "../lib/opportunity-schema";

// Gelombang keenam: nama program diambil sebagai petunjuk dari kartu publik
// luarkampus.id, tetapi SEMUA isi di bawah diverifikasi ulang di pengumuman
// resmi penyelenggara. Tidak ada angka, syarat, atau tanggal yang berasal dari
// aggregator.
//
// Diverifikasi 2026-12-05 (8 program):
//  - ASEAN Undergraduate Scholarship (NTU)  : buka 15 Okt 2026 - 20 Jan 2027
//  - 2027 NJUST Lanshan Scholarship          : buka 20 Okt 2026 - 15 Mei 2027
//  - KAUST VSRP Internship                   : sepanjang tahun, tanpa tenggat
//  - BI Presidential Scholarship             : 1 Mar 2027
//  - Amgen Scholars (4 tuan rumah Asia)      : 1 Feb 2027 per tuan rumah
//    Tiap kampus punya pengumuman dan proses sendiri, jadi dimasukkan sebagai
//    entri terpisah, bukan satu baris "Asia" yang menyembunyikan perbedaan.
//  - Tsinghua Amgen TIDAK dimasukkan: halaman Application masih menulis
//    "Mar. 1, 2026" padahal footer menyebut 2027, jadi tenggatnya ambigu.
//
// Ditolak (tidak dapat diverifikasi, tidak dimasukkan):
//  - Royal Thai Government Scholarship: tidak ada halaman resmi yang bisa
//    dibuka publik (mfa.go.th 404, ocsc.go.th Cloudflare 403, tica/go.th dan
//    inter.mua.go.th domain mati). Kartu aggregator bahkan bertentangan sendiri
//    soal jenjang (D3 D4 S1 dan S2 S3 di satu halaman).
//  - ASEAN Undergraduate Scholarship (SMU): alamat resmi 404; situs SMU
//    memblokir hampir semua jalur (Incapsula).
//  - ETH SSRF: tidak ditemukan halaman resmi SSRF di situs ETH; seluruh
//    kandidat URL 404.
//  - UTokyo Global Management Program: halaman resmi 404, tidak ada
//    pengumuman 2027 yang bisa dibaca.
//  - Umm Al-Qura (pelatihan bahasa Arab): tidak ada halaman beasiswa resmi;
//    /en/ali 404, beranda hanya kalender akademik.
//  - Beasiswa Stimulan Kab. Serdang Bedagai: situs pemkab tidak memuat
//    pengumuman beasiswa; pencarian "beasiswa" mengembalikan beranda saja.
//  - Sandiaga Uno Entrepreneurship: domain sandiagauno.com tidak resolve.
config({ path: ".env.local" });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL as string,
  process.env.SUPABASE_SERVICE_ROLE_KEY as string,
  { auth: { persistSession: false, autoRefreshToken: false } },
);

const verifiedBy = "riset-prioritas-2026-12-05";

type Input = z.input<typeof opportunityCreateSchema>;

const rows: Input[] = [
  {
    id: "asean-ug-ntu-2027-resmi",
    title: "ASEAN Undergraduate Scholarship 2027 - NTU Singapura",
    organizer: "Nanyang Technological University (NTU)",
    type: "Beasiswa",
    category: "Beasiswa Internasional",
    country: "Singapura",
    flag: "🇸🇬",
    levels: ["S1"],
    funding: "Penuh",
    deadline: "2027-01-20",
    fields: ["Semua bidang"],
    summary:
      "Beasiswa S1 penuh untuk warga negara ASEAN selain Singapura, termasuk Indonesia. Pendaftaran beasiswa memakai jendela yang sama dengan pendaftaran masuk; untuk Ijazah SMA Indonesia ditutup 20 Januari 2027.",
    description:
      "ASEAN Undergraduate Scholarship dari NTU terbuka untuk warga negara atau penduduk tetap negara ASEAN selain Singapura, termasuk Indonesia. Beasiswa menanggung biaya kuliah bersubsidi setelah Tuition Grant, tunjangan hidup S$5.800 per tahun akademik, tunjangan akomodasi S$3.000 per tahun, serta tunjangan komputer sekali bayar S$1.750. Penerima wajib memelihara IPK kumulatif minimal 3,5 dari 5,0 dan mengikuti Community Involvement Programme. Tidak ada ikatan kerja khusus beasiswa ini, selain ikatan tiga tahun yang memang berlaku bagi semua penerima Tuition Grant. Yang membedakan: pendaftaran beasiswa mengikuti jendela pendaftaran admission, bukan tenggat terpisah. Untuk pemegang Ijazah SMA Indonesia jendela admission dibuka 15 Oktober 2026 dan ditutup 20 Januari 2027, jadi tanggal itu juga batas akhir pendaftaran beasiswa. Pelamar harus mendaftar admission lebih dahulu, lalu mengisi formulir beasiswa dengan nomor pendaftaran yang diberikan, disertai esai pribadi maksimal 250 kata dan penilaian guru.",
    benefits: [
      "Biaya kuliah bersubsidi ditanggung penuh setelah Tuition Grant",
      "Tunjangan hidup S$5.800 per tahun akademik",
      "Tunjangan akomodasi S$3.000 per tahun akademik",
      "Tunjangan komputer sekali bayar S$1.750",
    ],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 2,
      language: {
        levelMin: 3,
        label: "IELTS 6,5 (writing dan speaking 6,5) / TOEFL iBT 90",
      },
      nomination: false,
      workYears: 0,
      note: "Warga negara atau penduduk tetap ASEAN selain Singapura. Untuk Ijazah SMA Indonesia, skor bahasa Inggris wajib dikirim paling lambat pada tenggat pendaftaran. Prestasi akademik dinilai dari hasil ujian akhir sekolah; tidak ada ambang IPK. Wajib memelihara IPK minimal 3,5/5,0 bila diterima.",
    },
    documents: [
      "Pendaftaran admission NTU lebih dahulu",
      "Formulir beasiswa dengan nomor pendaftaran",
      "Esai pribadi maksimal 250 kata",
      "Pas foto ukuran paspor",
      "Penilaian guru lewat tautan resmi NTU",
      "Bukti skor IELTS atau TOEFL iBT",
    ],
    sourceUrl:
      "https://www.ntu.edu.sg/admissions/undergraduate/scholarships-and-awards/scholarship-opportunities/detail/asean-undergraduate-scholarship",
    verifiedAt: "2026-12-05",
    tags: ["Resmi", "NTU", "ASEAN", "Sarjana", "Singapura"],
    featured: false,
    status: "published",
    sortOrder: 42,
    dataKind: "resmi",
  },
  {
    id: "lanshan-njust-2027-resmi",
    title: "2027 NJUST Lanshan Scholarship - Nanjing, Tiongkok",
    organizer: "Nanjing University of Science and Technology (NJUST)",
    type: "Beasiswa",
    category: "Beasiswa Internasional",
    country: "Tiongkok",
    flag: "🇨🇳",
    levels: ["S1", "S2", "S3"],
    funding: "Penuh",
    deadline: "2027-05-15",
    fields: ["STEM", "Teknologi", "Sains", "Computer Science"],
    summary:
      "Beasiswa institusi NJUST untuk S1, S2, dan S3 warga negara non-Tiongkok. Pendaftaran 20 Oktober 2026 - 15 Mei 2027 untuk masuk September 2027.",
    description:
      "Lanshan Scholarship adalah beasiswa institusi Nanjing University of Science and Technology untuk mahasiswa internasional jenjang sarjana, magister, dan doktoral, baik program berbahasa Mandarin maupun Inggris. Cakupannya bertingkat: untuk S1 ada kategori A+ (kuliah dan asrama dibebaskan plus stipend CNY 1.000 per bulan), A (kuliah dibebaskan), B (potongan kuliah 50 persen), dan C (asrama dibebaskan); untuk S2 satu kategori penuh dengan kuliah dan asrama dibebaskan plus stipend CNY 1.500 per bulan; untuk S3 tiga kategori dengan stipend CNY 1.500 sampai 3.500 per bulan. Semua kategori mendapat asuransi kesehatan. Penerima wajib mengikuti evaluasi kinerja tahunan. Pendaftaran dibuka 20 Oktober 2026 dan ditutup 15 Mei 2027, dengan pengumuman hasil dan penerbitan dokumen pada Juli 2027. Pelamar S1 wajib mengikuti China Scholastic Competency Assessment (CSCA) dan mengirim skornya; pelamar S2/S3 dianjurkan menghubungi calon pembimbing lebih dulu, tetapi surat penerimaan pembimbing tidak wajib. Biaya pendaftaran CNY 500 tidak dapat dikembalikan.",
    benefits: [
      "S1: bebas kuliah dan asrama plus stipend CNY 1.000/bulan (kategori A+)",
      "S1: bebas kuliah (kategori A), potongan 50 persen (B), atau bebas asrama (C)",
      "S2: bebas kuliah dan asrama plus stipend CNY 1.500/bulan",
      "S3: bebas kuliah dan asrama plus stipend CNY 1.500-3.500/bulan",
      "Asuransi kesehatan menyeluruh untuk semua kategori",
    ],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 14,
      language: {
        levelMin: 3,
        label: "IELTS 6,0 / TOEFL iBT 85 / Duolingo 105 (program Inggris); HSK 5 (S1) atau HSK 6 (S2/S3) untuk program Mandarin",
      },
      nomination: false,
      workYears: 0,
      note: "Warga negara non-Tiongkok, sehat jasmani dan rohani, tanpa catatan pelanggaran. S1: ijazah SMA atau setara, umumnya usia 18-25 tahun, wajib skor CSCA. S2: gelar sarjana, umumnya maksimal 35 tahun. S3: gelar magister, umumnya maksimal 40 tahun. Tidak ada ambang IPK numerik; prestasi akademik dinilai 30-40 persen. Sertifikat bahasa boleh menyusul lewat email paling lambat 15 Mei 2027.",
    },
    documents: [
      "Halaman paspor yang berlaku minimal 12 bulan",
      "Skor CSCA (khusus S1)",
      "Ijazah dan transkrip resmi terjemahan",
      "Sertifikat kemampuan bahasa",
      "Personal statement minimal 800 kata (S1) atau rencana studi minimal 1.000 kata (S2/S3)",
      "Dua surat rekomendasi",
      "Formulir pemeriksaan kesehatan orang asing",
      "Surat keterangan tidak memiliki catatan pidana",
      "Bukti kemampuan dana",
    ],
    sourceUrl: "https://study.njust.edu.cn/b7/80/c4406a374656/page.htm",
    verifiedAt: "2026-12-05",
    tags: ["Resmi", "NJUST", "Lanshan", "Tiongkok", "Sarjana", "Magister"],
    featured: false,
    status: "published",
    sortOrder: 43,
    dataKind: "resmi",
  },
  {
    id: "kaust-vsrp-2027-resmi",
    title: "KAUST Visiting Student Research Program (VSRP) 2027",
    organizer: "King Abdullah University of Science and Technology (KAUST)",
    type: "Magang",
    category: "Magang",
    country: "Arab Saudi",
    flag: "🇸🇦",
    levels: ["S1", "S2"],
    funding: "Penuh",
    deadline: "",
    fields: ["STEM", "Sains", "Teknologi"],
    summary:
      "Riset magang penuh di KAUST untuk mahasiswa tahun ketiga/keempat S1 dan S2 bidang STEM, durasi 2-6 bulan. Pendaftaran dibuka sepanjang tahun mengikuti proyek yang tersedia.",
    description:
      "Visiting Student Research Program (VSRP) KAUST adalah magang riset penuh di lebih dari 100 proyek yang dipimpin dosen, untuk mahasiswa tahun ketiga atau keempat jenjang sarjana dan mahasiswa magister di bidang sains, teknologi, teknik, dan matematika. Durasi magang 2 sampai 6 bulan dan tanggal mulai serta selesai bisa dipilih sendiri sepanjang tahun, sehingga tidak ada tenggat tunggal: pelamar mendaftar ke proyek tertentu yang sedang dibuka. Program menanggung biaya kuliah, kamar tidur dan kamar mandi pribadi, tiket pesawat pulang-pergi, dan stipend USD 1.000 per bulan, tanpa biaya pendaftaran. Magang ini sering jadi persiapan studi magister atau doktoral. Pemegang PhD, mahasiswa KAUST, dan alumni KAUST tidak eligible. Pelamar hanya boleh mengirim satu aplikasi pada satu waktu.",
    benefits: [
      "Stipend USD 1.000 per bulan",
      "Kamar tidur dan kamar mandi pribadi",
      "Tiket pesawat pulang-pergi ke KAUST",
      "Akses laboratorium inti dan fasilitas riset",
      "Kegiatan sosial dan budaya",
      "Tanpa biaya pendaftaran",
    ],
    requirements: {
      gpaMin: 3.5,
      semesterMin: 5,
      semesterMax: 14,
      language: {
        levelMin: 3,
        label: "IELTS 6,5 (semua bagian minimal 6) / TOEFL iBT 4,5 / PTE 64 / Duolingo 110",
      },
      nomination: false,
      workYears: 0,
      note: "Mahasiswa S1 tahun ketiga atau keempat, atau mahasiswa S2, bidang STEM. IPK minimal 3,5 dari 4,0. Skor bahasa boleh menyusul saat melamar, tetapi wajib memenuhi ambang bila diterima. Lulusan yang gelarnya selesai maksimal satu tahun sebelum magang dimulai masih boleh melamar. Pemegang PhD, mahasiswa dan alumni KAUST tidak eligible.",
    },
    documents: [
      "Transkrip resmi semua gelar dalam bahasa Inggris",
      "Satu surat rekomendasi dari dosen kampus asal",
      "Paspor berlaku minimal 6 bulan",
      "Statement of purpose",
      "CV",
    ],
    sourceUrl: "https://admissions.kaust.edu.sa/study/internships",
    verifiedAt: "2026-12-05",
    tags: ["Resmi", "KAUST", "VSRP", "Riset", "Arab Saudi", "Pendaftaran sepanjang tahun"],
    featured: false,
    status: "published",
    sortOrder: 44,
    dataKind: "resmi",
    nextCycle: "Pendaftaran sepanjang tahun; proyek dibuka bergulir",
  },
  {
    id: "amgen-utokyo-2027-resmi",
    title: "UTokyo Amgen Scholars Program 2027 - Riset Biomedis 8 Minggu",
    organizer: "The University of Tokyo",
    type: "Magang",
    category: "Magang",
    country: "Jepang",
    flag: "🇯🇵",
    levels: ["S1"],
    funding: "Sebagian",
    deadline: "2027-02-01",
    fields: ["Kesehatan", "Sains", "STEM"],
    summary:
      "Riset laboratorium biomedis 8 minggu di University of Tokyo untuk mahasiswa S1 yang berkuliah di universitas Asia, termasuk Indonesia. Pendaftaran 1 November 2026 - 1 Februari 2027 pk 15.00 JST; sekitar 10 peserta.",
    description:
      "UTokyo Amgen Scholars menempatkan sekitar 10 mahasiswa sarjana dari universitas di Asia untuk bekerja penuh waktu di laboratorium riset biomedis dan bioteknologi di University of Tokyo selama delapan minggu. Periode program 3 Juni sampai 5 Agustus 2027, ditutup dengan Amgen Scholars Asia Symposium di Kyoto yang wajib diikuti. Pelamar memilih satu topik proyek dari daftar dosen tuan rumah; tidak boleh melamar ke lebih dari satu proyek, dan tidak boleh menghubungi dosen langsung. Pendaftaran daring dibuka 1 November 2026 dan ditutup 1 Februari 2027 pukul 15.00 JST lewat sistem TAO, termasuk dua surat rekomendasi yang harus sudah masuk sebelum tenggat. Program menyediakan akomodasi di sekitar kampus Hongo atau Yayoi, tiket pesawat pulang-pergi, dan stipend JPY 280.000 untuk makan serta transportasi lokal. Bukan beasiswa gelar: program ini pengalaman riset musim panas, bukan kuliah S2 atau S3.",
    benefits: [
      "Stipend JPY 280.000",
      "Akomodasi selama program",
      "Tiket pesawat pulang-pergi rute paling langsung dan ekonomis",
      "Biaya mengikuti Amgen Scholars Asia Symposium di Kyoto",
      "Kelas bahasa Jepang daring dan kegiatan budaya",
    ],
    requirements: {
      gpaMin: 0,
      semesterMin: 3,
      semesterMax: 8,
      language: {
        levelMin: 2,
        label: "TOEFL iBT 72 / IELTS 5,5 / TOEIC 1095 (bila bahasa Inggris bukan bahasa pertama dan program tidak berbahasa Inggris)",
      },
      nomination: false,
      workYears: 0,
      note: "Mahasiswa aktif S1 yang berkuliah di universitas Asia, termasuk Indonesia; tidak harus warga negara Asia. Sudah menyelesaikan tahun pertama, belum lulus sebelum program dimulai, dan akan kembali berkuliah minimal satu semester setelahnya. Tidak ada ambang IPK numerik; yang dinilai rekam akademik yang kuat, minat riset, dan rencana melanjutkan PhD. Mahasiswa yang sudah punya gelar sarjana sebelumnya tidak eligible.",
    },
    documents: [
      "Transkrip akademik terbaru dalam bahasa Inggris",
      "Surat keterangan aktif kuliah berisi tanggal mulai dan perkiraan lulus",
      "Bukti kemampuan bahasa Inggris atau surat keterangan bahasa pengantar",
      "CV satu halaman",
      "Dua surat rekomendasi lewat TAO",
      "Statement of purpose dan kuesioner",
    ],
    sourceUrl: "https://www.u-tokyo.ac.jp/en/prospective-students/amgen_program.html",
    verifiedAt: "2026-12-05",
    tags: ["Resmi", "Amgen", "UTokyo", "Riset", "Biomedis", "Jepang"],
    featured: false,
    status: "published",
    sortOrder: 45,
    dataKind: "resmi",
  },
  {
    id: "amgen-kyoto-2027-resmi",
    title: "Kyoto University Amgen Scholars Program 2027 - Riset 9 Minggu",
    organizer: "Kyoto University",
    type: "Magang",
    category: "Magang",
    country: "Jepang",
    flag: "🇯🇵",
    levels: ["S1"],
    funding: "Sebagian",
    deadline: "2027-02-01",
    fields: ["Kesehatan", "Sains", "STEM"],
    summary:
      "Program riset sembilan minggu di Kyoto University untuk mahasiswa S1 dari universitas Asia, termasuk Indonesia. Pendaftaran ditutup 1 Februari 2027 pk 15.00 JST; sekitar 10 peserta.",
    description:
      "Kyoto University Amgen Scholars adalah program sembilan minggu yang terdiri dari proyek riset intensif delapan minggu di laboratorium Kyoto University dan keikutsertaan wajib di Amgen Scholars Asia Symposium. Periode program 4 Juni sampai 5 Agustus 2027, dengan sekitar 10 peserta. Bidang yang tersedia mencakup biokimia, bioinformatika, bioteknologi, imunologi, farmakologi, neurosains, dan biologi molekuler. Pendaftaran daring dibuka 1 November 2026 pukul 15.00 JST dan ditutup 1 Februari 2027 pukul 15.00 JST; hasil diumumkan akhir Maret 2027. Program menyediakan tiket pesawat ekonomi, akomodasi di Kyoto, dan beasiswa JPY 180.000 yang dibayar dua tahap. Mahasiswa magister dan doktoral tidak eligible. Peserta wajib mengatur asuransi kesehatan sendiri dan mendaftar Co-op Liability Insurance Kyoto University saat tiba.",
    benefits: [
      "Beasiswa JPY 180.000 (dibayar dua tahap)",
      "Tiket pesawat ekonomi pulang-pergi",
      "Akomodasi di Kyoto selama program",
      "Riset penuh waktu di laboratorium Kyoto University",
      "Keikutsertaan wajib di Amgen Scholars Asia Symposium",
    ],
    requirements: {
      gpaMin: 0,
      semesterMin: 3,
      semesterMax: 8,
      language: {
        levelMin: 2,
        label: "TOEFL iBT 72 / IELTS 5,5 / TOEIC 1095 (bila bahasa Inggris bukan bahasa pertama dan program tidak berbahasa Inggris)",
      },
      nomination: false,
      workYears: 0,
      note: "Mahasiswa aktif S1 yang berkuliah di universitas Asia, termasuk Indonesia; Indonesia tercantum eksplisit di daftar negara eligible. Sudah menyelesaikan tahun pertama, belum lulus sebelum program dimulai, dan akan kembali berkuliah minimal satu semester setelahnya. Tidak ada ambang IPK numerik; yang dinilai rekam akademik yang kuat dan minat PhD. Mahasiswa S2 dan S3 tidak eligible.",
    },
    documents: [
      "Transkrip akademik dalam bahasa Inggris",
      "Surat keterangan aktif kuliah",
      "Bukti kemampuan bahasa Inggris bila diperlukan",
      "CV",
      "Dua surat rekomendasi",
      "Statement of purpose",
    ],
    sourceUrl: "https://www.kugd.k.kyoto-u.ac.jp/en/amgenscholars/",
    verifiedAt: "2026-12-05",
    tags: ["Resmi", "Amgen", "Kyoto", "Riset", "Biomedis", "Jepang"],
    featured: false,
    status: "published",
    sortOrder: 46,
    dataKind: "resmi",
  },
  {
    id: "amgen-nus-2027-resmi",
    title: "NUS Amgen Scholars Program 2027 - Riset Biomedis di Singapura",
    organizer: "National University of Singapore (NUS)",
    type: "Magang",
    category: "Magang",
    country: "Singapura",
    flag: "🇸🇬",
    levels: ["S1"],
    funding: "Sebagian",
    deadline: "2027-02-01",
    fields: ["Kesehatan", "Sains", "STEM"],
    summary:
      "Riset intensif sekitar dua bulan di lebih dari 200 laboratorium ilmu hayati NUS untuk mahasiswa S1 dari universitas Asia, termasuk Indonesia. Pendaftaran ditutup 1 Februari 2027.",
    description:
      "NUS Amgen Scholars menempatkan mahasiswa sarjana dari universitas di Asia untuk riset intensif sekitar dua bulan di laboratorium ilmu hayati National University of Singapore, mencakup biologi, biokimia, fisiologi, farmakologi, mikrobiologi, dan anatomi. Bidang risetnya antara lain genomik molekuler, penuaan, perkembangan dan pencitraan sel, penyakit infeksi, kanker, sel punca, struktur protein, serta desain obat. Program berakhir dengan presentasi poster atau oral di simposium yang diikuti Amgen Scholars dari seluruh Asia. Tidak ada syarat kewarganegaraan: yang penting terdaftar sebagai mahasiswa S1 di universitas Asia. Pendaftaran baru ditutup 1 Februari 2027, dengan tiga hari tambahan khusus untuk unggah dokumen. Program memberi stipend yang dibayar dua tahap, akomodasi, serta penggantian tiket pesawat setelah tiba di Singapura. Pengalaman riset sebelumnya diutamakan tetapi tidak wajib.",
    benefits: [
      "Stipend yang dibayar dua tahap",
      "Akomodasi selama program",
      "Penggantian tiket pesawat pulang-pergi ke Singapura",
      "Akses lebih dari 200 laboratorium ilmu hayati",
      "Presentasi di simposium Amgen Scholars Asia",
    ],
    requirements: {
      gpaMin: 0,
      semesterMin: 3,
      semesterMax: 8,
      language: {
        levelMin: 2,
        label: "TOEFL iBT 72 / IELTS 5,5 (atau surat keterangan bahasa pengantar dari kampus)",
      },
      nomination: false,
      workYears: 0,
      note: "Mahasiswa aktif S1 di universitas Asia, termasuk Indonesia; tidak ada syarat kewarganegaraan. Sudah menyelesaikan tahun pertama, belum lulus sebelum program dimulai, dan akan kembali kuliah minimal satu semester setelahnya. Lulusan baru dan mahasiswa yang gelarnya selesai sebelum program berakhir tidak eligible. Tidak ada ambang IPK numerik; yang dinilai prestasi akademik, surat rekomendasi, dan minat riset/PhD. Duolingo tidak diterima.",
    },
    documents: [
      "Transkrip akademik (bahasa asing disertai terjemahan resmi kampus)",
      "Surat keterangan aktif kuliah",
      "Bukti kemampuan bahasa Inggris atau surat keterangan bahasa pengantar",
      "Dua surat rekomendasi dari dosen",
      "CV dan esai sesuai formulir NUS",
    ],
    sourceUrl: "https://www.dbs.nus.edu.sg/outreach/amgen-scholars-program/",
    verifiedAt: "2026-12-05",
    tags: ["Resmi", "Amgen", "NUS", "Riset", "Biomedis", "Singapura"],
    featured: false,
    status: "published",
    sortOrder: 47,
    dataKind: "resmi",
  },
  {
    id: "amgen-iiit-hyderabad-2027-resmi",
    title: "Amgen Scholars Program 2027 - IIIT Hyderabad, AI untuk Kesehatan",
    organizer: "IIIT Hyderabad",
    type: "Magang",
    category: "Magang",
    country: "India",
    flag: "🇮🇳",
    levels: ["S1"],
    funding: "Sebagian",
    deadline: "2027-02-01",
    fields: ["Kesehatan", "STEM", "Computer Science", "Data Science/Statistics"],
    summary:
      "Riset 8 minggu di IIIT Hyderabad dengan fokus AI dan machine learning untuk kesehatan, obat, dan sains dasar. Untuk 10 mahasiswa S1 dari Asia; pendaftaran ditutup 1 Februari 2027.",
    description:
      "Amgen Scholars Program di IIIT Hyderabad menerima 10 mahasiswa sarjana dari kawasan Asia untuk pelatihan riset intensif delapan minggu dengan penekanan pada penerapan AI dan machine learning di bidang kesehatan, penemuan dan pengembangan obat, serta sains dasar. Setiap peserta dibimbing satu dosen dan bergabung ke laboratorium riset aktif untuk mengerjakan proyek tertentu. Program mencakup kuliah mingguan, tutorial, dan sesi praktik, ditutup dengan laporan riset dan presentasi poster atau oral di Amgen Scholars Asia Symposium yang diadakan di Kyoto. Jadwal 2027: pendaftaran dibuka 1 November 2026, ditutup 1 Februari 2027. Peserta tiba di Hyderabad 6 Juni 2027, program mulai 7 Juni 2027, berangkat ke Kyoto 1 Agustus 2027, simposium 2-5 Agustus 2027, lalu pulang 5 Agustus 2027. Program menyediakan stipend, akomodasi di kampus, dan bantuan perjalanan.",
    benefits: [
      "Stipend",
      "Akomodasi di kampus",
      "Bantuan perjalanan",
      "Bimbingan satu dosen di laboratorium riset aktif",
      "Presentasi di Amgen Scholars Asia Symposium, Kyoto",
    ],
    requirements: {
      gpaMin: 0,
      semesterMin: 3,
      semesterMax: 8,
      language: {
        levelMin: 2,
        label: "TOEFL iBT 72 / IELTS 5,5 / TOEIC 1095 (bila bahasa Inggris bukan bahasa pertama)",
      },
      nomination: false,
      workYears: 0,
      note: "Mahasiswa aktif S1 di universitas Asia, termasuk Indonesia; tidak harus warga negara Asia. Sudah menyelesaikan tahun pertama, belum lulus sebelum program dimulai, dan akan kembali kuliah minimal satu semester setelahnya. Tidak ada ambang IPK numerik; yang dinilai rekam akademik yang kuat, minat riset, dan rencana melanjutkan PhD. Latar belakang AI/ML membantu tetapi pengumuman resmi tidak mewajibkannya. Program magister dan doktoral tidak eligible.",
    },
    documents: [
      "Transkrip akademik dalam bahasa Inggris",
      "Surat keterangan aktif kuliah",
      "Bukti kemampuan bahasa Inggris bila diperlukan",
      "CV",
      "Dua surat rekomendasi",
      "Statement of purpose",
    ],
    sourceUrl: "https://amgenscholars.iiit.ac.in/",
    verifiedAt: "2026-12-05",
    tags: ["Resmi", "Amgen", "IIIT Hyderabad", "Riset", "AI", "India"],
    featured: false,
    status: "published",
    sortOrder: 48,
    dataKind: "resmi",
  },
  {
    id: "bi-presidential-scholarship-2027-resmi",
    title: "BI Presidential Scholarship 2027 - Magister di Norwegia",
    organizer: "BI Norwegian Business School",
    type: "Beasiswa",
    category: "Beasiswa Internasional",
    country: "Norwegia",
    flag: "🇳🇴",
    levels: ["S2"],
    funding: "Penuh",
    deadline: "2027-03-01",
    fields: ["Bisnis", "Business/Entrepreneurship", "Economics"],
    summary:
      "Beasiswa masuk magister di BI Norwegian Business School: kuliah penuh sampai dua tahun plus stipend NOK 50.000 per semester untuk pelamar internasional. Ditutup 1 Maret 2027.",
    description:
      "BI Presidential Scholarship diberikan kepada pelamar dengan rekam akademik unggul yang diterima di program magister penuh waktu kampus Oslo, Bergen, atau Trondheim. Untuk pelamar internasional, beasiswa menanggung biaya kuliah penuh sampai dua tahun dan stipend biaya hidup NOK 50.000 per semester, dengan syarat kemajuan studi terpenuhi. Ini beasiswa masuk, jadi hanya untuk tahun pertama program magister dan bagi yang belum pernah menempuh gelar magister. Nilai akademik menjadi dasar seleksi, bukan kebutuhan finansial: ambang resminya adalah nilai keseluruhan A pada skala ECTS atau ekuivalen nilai tertinggi pada skala internasional. Pelamar mengirim CV dan surat lamaran beasiswa maksimal satu halaman lewat bagian Scholarship di portal pendaftaran admission, bukan lewat email. Tenggatnya 1 Maret 2027 dan sekaligus menjadi tenggat pendaftaran admission; lamaran terlambat tidak diproses. Pengumuman beasiswa menyusul setelah tawaran admission dan paling lambat akhir April 2027. Pelamar BI-Luiss Joint Masters in Marketing tidak eligible.",
    benefits: [
      "Biaya kuliah penuh sampai dua tahun",
      "Stipend biaya hidup NOK 50.000 per semester untuk pelamar internasional",
      "Dipertimbangkan juga untuk Master's International Scholarship",
    ],
    requirements: {
      gpaMin: 0,
      semesterMin: 8,
      semesterMax: 8,
      language: null,
      nomination: false,
      workYears: 0,
      note: "Warga negara Norwegia atau internasional, termasuk Indonesia. Wajib sudah menyelesaikan gelar sarjana dan belum pernah menempuh gelar magister. Ambang resmi adalah nilai keseluruhan A pada skala ECTS atau ekuivalen nilai tertinggi pada skala internasional; tidak ada angka IPK 4,0 yang dipublikasikan, jadi aplikasi tidak memakai ambang numerik. Syarat dan tenggat bahasa mengikuti admission magister BI yang bersangkutan. Wajib mendaftar admission dan beasiswa bersamaan.",
    },
    documents: [
      "Pendaftaran admission magister lewat portal BI",
      "CV",
      "Surat lamaran beasiswa maksimal satu halaman",
      "Dokumen admission magister yang lengkap",
      "Bukti skor bahasa sesuai program tujuan",
    ],
    sourceUrl:
      "https://www.bi.no/en/programmes-and-individual-courses/scholarships/bi-presidential-scholarships/",
    verifiedAt: "2026-12-05",
    tags: ["Resmi", "BI", "Norwegia", "Magister", "Bisnis"],
    featured: false,
    status: "published",
    sortOrder: 49,
    dataKind: "resmi",
  },
];

async function main() {
  // Baris lama yang menggabungkan seluruh Amgen Asia ke satu entri dihapus:
  // penggantinya adalah empat entri per kampus tuan rumah, supaya tenggat,
  // cakupan dana, dan syarat tiap kampus tidak tercampur.
  const legacy = await supabase
    .from("opportunities")
    .delete()
    .eq("id", "amgen-scholars-asia-2027-resmi");
  console.log(
    `hapus amgen-scholars-asia-2027-resmi: ${legacy.error ? legacy.error.message : "selesai"}`,
  );

  for (const input of rows) {
    const row = toOpportunityRow(opportunityCreateSchema.parse(input), verifiedBy);
    // Draft contoh mengosongkan tenggat; draft resmi tetap menyimpan tenggat
    // terverifikasi karena itulah dasar label Ditutup.
    if (input.status === "draft" && input.dataKind === "contoh") row.deadline = "";
    const { error } = await supabase.from("opportunities").upsert(row);
    console.log(`${row.id}: ${error ? error.message : "tersimpan"}`);
  }
}

main();
