import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";
import { pathToFileURL } from "node:url";

import {
  opportunityCreateSchema,
  toOpportunityRow,
} from "../lib/opportunity-schema";

// Batch pelengkap katalog: menutup celah jalur SMA (dari 7 menjadi 12+ program
// yang benar-benar terbuka untuk kelas 12) dan menambah pilihan kuliah.
//
// Sumber riset: portal resmi masing-masing penyelenggara, dicek Desember 2026.
// Aturan yang dipegang: tanggal tidak pernah dikarang. Program yang jadwal
// siklus berikutnya belum terbit masuk sebagai "perlu-cek" + nextCycle;
// program yang pendaftarannya sudah lewat menyimpan tenggat aslinya dan
// otomatis tampil sebagai "ditutup".
//
// Jalankan: npx tsx scripts/seed-beasiswa-2027-batch.ts
config({ path: ".env.local" });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL as string,
  process.env.SUPABASE_SERVICE_ROLE_KEY as string,
  { auth: { persistSession: false, autoRefreshToken: false } },
);

const VERIFIED_AT = "2026-12-12";
const VERIFIED_BY = "riset-batch-2026-12-12";

/**
 * Jadikan baris lama sebagai draft.
 *
 * Pemeriksa integritas punya dua aturan yang berlawanan arah di sini:
 * draft `contoh` wajib tanpa tenggat (tanggalnya karangan), sedangkan draft
 * `resmi` justru wajib tetap membawa tenggat aslinya (itu tanggal resmi
 * terakhir yang diumumkan). Jadi yang dikosongkan hanya baris contoh.
 */
async function retireAsDraft(id: string, reason: string) {
  const { data, error: readError } = await supabase
    .from("opportunities")
    .select("data_kind")
    .eq("id", id)
    .maybeSingle();

  if (readError) {
    console.log(`${id}: ${readError.message}`);
    return;
  }
  if (!data) {
    console.log(`${id}: tidak ada di database (dilewati)`);
    return;
  }

  const isContoh = data.data_kind === "contoh";
  const { error } = await supabase
    .from("opportunities")
    .update({
      status: "draft",
      ...(isContoh ? { deadline: "", verified_at: null } : {}),
    })
    .eq("id", id);
  console.log(`${id}: ${error ? error.message : `draft (${reason})`}`);
}

const hs = (
  patch: Record<string, unknown>,
  note: string,
): Record<string, unknown> => ({ open: true, ...patch, note });

export const newPrograms = [
  // ---------------------------------------------------------------- jalur SMA
  {
    id: "bim-2027-resmi",
    title: "Beasiswa Indonesia Maju (BIM) 2027",
    organizer: "Puspresnas, Kemendikdasmen",
    type: "Beasiswa",
    category: "Beasiswa Nasional",
    country: "Multi-negara",
    flag: "🌏",
    levels: ["S1"],
    funding: "Penuh",
    deadline: "",
    applicationStatus: "perlu-cek",
    nextCycle:
      "Pola beberapa tahun terakhir membuka pendaftaran sekitar Mei–Juni. Jadwal angkatan berikutnya belum diumumkan; pantau bim.kemdiktisaintek.go.id.",
    fields: ["Semua bidang"],
    summary:
      "Beasiswa pemerintah untuk peserta didik berprestasi akademik maupun non-akademik, termasuk jalur persiapan S1 dalam dan luar negeri.",
    description:
      "BIM dikelola Puspresnas untuk menjaring siswa berprestasi. Sebagian skema berupa pembinaan persiapan S1 luar negeri (bahasa, SAT/ACT, konseling aplikasi kampus), sebagian lain mendukung studi S1 di dalam negeri. Seleksi menilai prestasi kompetisi, rapor, esai, dan rekomendasi sekolah. Perhatikan bahwa skema persiapan S1 luar negeri umumnya menyasar siswa kelas XI, sedangkan skema lain menyasar kelas XII — cek panduan tahun berjalan sebelum menyiapkan berkas.",
    benefits: [
      "Pembinaan persiapan studi S1",
      "Dukungan biaya pendidikan sesuai skema",
      "Pendampingan aplikasi kampus tujuan",
    ],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 2,
      language: null,
      nomination: false,
      workYears: 0,
      // Tanpa ambang rapor numerik: BIM menilai prestasi kompetisi lebih dulu,
      // dan ambang pastinya berbeda per skema serta berubah tiap angkatan.
      highSchool: hs(
        {},
        "Untuk peserta didik SMA/SMK/MA berprestasi. Nilai utama adalah prestasi kompetisi akademik/non-akademik yang diakui Puspresnas atau rekomendasi sekolah. Skema persiapan S1 luar negeri umumnya untuk kelas XI; skema lain untuk kelas XII. Syarat rinci mengikuti panduan angkatan berjalan.",
      ),
    },
    documents: [
      "Rapor semester 1–4",
      "Sertifikat prestasi kompetisi",
      "Surat rekomendasi sekolah",
      "Esai motivasi",
      "Rencana studi",
    ],
    sourceUrl: "https://bim.kemdiktisaintek.go.id/",
    verifiedAt: VERIFIED_AT,
    tags: ["Resmi", "S1", "Kelas 12", "Prestasi"],
    featured: false,
    status: "published",
    sortOrder: 30,
    dataKind: "resmi",
  },
  {
    id: "beasiswa-unggulan-2027-resmi",
    title: "Beasiswa Unggulan 2027",
    organizer: "Puslapdik, Kemendikdasmen",
    type: "Beasiswa",
    category: "Beasiswa Nasional",
    country: "Indonesia",
    flag: "🇮🇩",
    levels: ["S1", "S2", "S3"],
    funding: "Sebagian",
    deadline: "",
    applicationStatus: "perlu-cek",
    nextCycle:
      "Pendaftaran 2026 dibuka 20–24 Agustus 2026 dan sudah ditutup. Jadwal 2027 belum diumumkan; pantau beasiswaunggulan.kemendikdasmen.go.id.",
    fields: ["Semua bidang"],
    summary:
      "Bantuan biaya pendidikan dalam negeri untuk mahasiswa berprestasi, dengan cakupan yang berbeda per jalur.",
    description:
      "Beasiswa Unggulan mendukung biaya pendidikan di kampus dalam negeri untuk jalur masyarakat berprestasi. Periode pendaftaran sangat singkat — pada 2026 hanya lima hari, 20–24 Agustus. Karena itu siswa kelas 12 maupun mahasiswa disarankan menyiapkan rapor, surat rekomendasi, dan esai jauh sebelum pengumuman dibuka.",
    benefits: [
      "Bantuan biaya kuliah",
      "Dukungan biaya pendidikan lain sesuai jalur",
      "Tidak ada ikatan dinas",
    ],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 8,
      language: null,
      nomination: false,
      workYears: 0,
      // Ambang akademik berbeda per jalur dan hanya diumumkan saat pendaftaran
      // dibuka, jadi tidak dipatok di sini.
      highSchool: hs(
        {},
        "Jalur masyarakat berprestasi terbuka untuk calon mahasiswa maupun mahasiswa aktif. Ambang rapor/IPK dan komponen biaya berbeda per jalur serta baru diumumkan saat pendaftaran dibuka. Periode pendaftaran 2026 hanya 20–24 Agustus.",
      ),
      note: "Komponen biaya dan syarat berbeda per jalur.",
    },
    documents: [
      "Transkrip nilai atau rapor",
      "Surat keterangan aktif kuliah (bila sudah kuliah)",
      "Surat rekomendasi",
      "Esai",
      "Bukti prestasi",
      "Kartu keluarga",
    ],
    sourceUrl: "https://beasiswaunggulan.kemendikdasmen.go.id/",
    verifiedAt: VERIFIED_AT,
    tags: ["Resmi", "S1", "Kelas 12", "Dalam negeri"],
    featured: false,
    status: "published",
    sortOrder: 31,
    dataKind: "resmi",
  },
  {
    id: "osc-medcom-2027-resmi",
    title: "OSC Medcom.id 2027 (Online Scholarship Competition)",
    organizer: "Medcom.id",
    type: "Beasiswa",
    category: "Beasiswa Swasta",
    country: "Indonesia",
    flag: "🇮🇩",
    levels: ["S1"],
    funding: "Sebagian",
    deadline: "",
    applicationStatus: "perlu-cek",
    nextCycle:
      "OSC 2027 direncanakan dibuka sekitar Februari 2027, bergeser dari periode semester ganjil sebelumnya. Pantau osc.medcom.id.",
    fields: ["Semua bidang"],
    summary:
      "Kompetisi beasiswa daring untuk siswa kelas 12 yang menghubungkan pelamar dengan ratusan program S1 di kampus mitra lewat satu tes serentak.",
    description:
      "OSC mempertemukan calon mahasiswa dengan kampus mitra dalam satu seleksi tes daring serentak. Pelamar memilih kampus dan program studi tujuan, lalu mengikuti tes. Pendaftaran dikenai biaya registrasi (Rp50.000 pada siklus sebelumnya) — biaya ini bukan biaya kuliah dan perlu diperhitungkan.",
    benefits: [
      "Potongan atau pembebasan biaya kuliah di kampus mitra",
      "Satu tes untuk banyak pilihan kampus",
      "Pendampingan proses masuk kampus mitra",
    ],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 2,
      language: null,
      nomination: false,
      workYears: 0,
      highSchool: hs(
        {},
        "Terbuka untuk siswa kelas 12 SMA/SMK/MA sederajat dan santri. Pendaftaran dikenai biaya registrasi (Rp50.000 pada siklus sebelumnya). Seleksi berupa tes online serentak; besaran beasiswa berbeda per kampus mitra.",
      ),
    },
    documents: [
      "Rapor semester 1–4",
      "Kartu keluarga",
      "Pas foto",
      "Bukti pembayaran registrasi",
    ],
    sourceUrl: "https://osc.medcom.id/",
    verifiedAt: VERIFIED_AT,
    tags: ["Resmi", "S1", "Kelas 12", "Kampus mitra"],
    featured: false,
    status: "published",
    sortOrder: 32,
    dataKind: "resmi",
  },
  {
    id: "sampoerna-university-2027-resmi",
    title: "Beasiswa Sampoerna University 2027",
    organizer: "Sampoerna University",
    type: "Beasiswa",
    category: "Beasiswa Swasta",
    country: "Indonesia",
    flag: "🇮🇩",
    levels: ["S1"],
    funding: "Sebagian",
    deadline: "",
    applicationStatus: "perlu-cek",
    nextCycle:
      "Seleksi beasiswa angkatan 2027 digelar per kota mulai 18 September 2026 dan bergulir sesuai jadwal daerah. Gelombang berikutnya belum diumumkan; pantau sampoernauniversity.ac.id.",
    fields: ["Teknologi", "Bisnis", "Sains"],
    summary:
      "Potongan biaya kuliah hingga penuh untuk siswa kelas 12 yang lolos seleksi tes, pada universitas berkurikulum Amerika Serikat.",
    description:
      "Sampoerna University menyelenggarakan seleksi beasiswa bertahap untuk calon mahasiswa angkatan 2027. Seleksi dijalankan per kota dengan jadwal yang tidak seragam, sehingga tanggal pasti bergantung pada daerah pendaftar. Besaran penghargaan bervariasi, sebagian hingga penuh biaya kuliah.",
    benefits: [
      "Potongan biaya kuliah hingga 100%",
      "Kurikulum dan gelar berstandar Amerika Serikat",
      "Jalur dua gelar ke kampus mitra luar negeri",
    ],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 2,
      language: {
        levelMin: 3,
        label: "IELTS 6,5 / TOEFL iBT 79 untuk program dua gelar",
      },
      nomination: false,
      workYears: 0,
      highSchool: hs(
        {},
        "Untuk siswa kelas 12 atau lulusan SMA/setara (termasuk IB, GED, dan dokumen kesetaraan). Transkrip/rapor dua semester terakhir wajib. Skor TOEFL iBT 79 atau IELTS 6,5 diperlukan untuk program dua gelar.",
      ),
    },
    documents: [
      "Rapor dua semester terakhir",
      "Ijazah atau surat keterangan lulus",
      "Sertifikat bahasa Inggris",
      "Esai atau personal statement",
      "Pas foto",
    ],
    sourceUrl: "https://sampoernauniversity.ac.id/id/",
    verifiedAt: VERIFIED_AT,
    tags: ["Resmi", "S1", "Kelas 12", "Kurikulum AS"],
    featured: false,
    status: "published",
    sortOrder: 33,
    dataKind: "resmi",
  },
  {
    id: "adik-2027-resmi",
    title: "ADik 2027 — Afirmasi Pendidikan Tinggi",
    organizer: "Kemdiktisaintek",
    type: "Beasiswa",
    category: "Beasiswa Nasional",
    country: "Indonesia",
    flag: "🇮🇩",
    levels: ["S1"],
    funding: "Penuh",
    deadline: "",
    applicationStatus: "perlu-cek",
    nextCycle:
      "Pada 2026 permohonan akun dibuka 18–26 Februari dan pendaftaran 27 Februari–22 Mei. Jadwal 2027 belum diumumkan; pantau adik.kemdiktisaintek.go.id.",
    fields: ["Semua bidang"],
    summary:
      "Beasiswa afirmasi untuk calon mahasiswa dari daerah 3T, orang asli Papua, dan anak pekerja migran Indonesia.",
    description:
      "ADik memberi akses pendidikan tinggi bagi kelompok yang selama ini terhambat jarak dan keterbatasan layanan pendidikan. Seleksi mengikuti skema afirmasi, sedangkan pembiayaan mengikuti skema KIP Kuliah. Pendaftar umumnya harus direkomendasikan pemerintah daerah, koordinator sekolah ADEM, atau Atase Pendidikan dan Kebudayaan.",
    benefits: [
      "Biaya kuliah penuh",
      "Bantuan biaya hidup bulanan",
      "Pembiayaan mengikuti skema KIP Kuliah",
    ],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 2,
      language: null,
      nomination: true,
      workYears: 0,
      // economicNeed sengaja tidak dipasang: syarat ADik adalah asal daerah
      // khusus, bukan kepemilikan KIP/DTKS/SKTM, jadi memakainya akan menolak
      // pelamar yang sebenarnya berhak.
      highSchool: hs(
        {},
        "Untuk calon mahasiswa dari daerah 3T (terdepan, terluar, tertinggal), orang asli Papua, atau anak pekerja migran Indonesia. Umumnya perlu rekomendasi pemerintah daerah, koordinator sekolah ADEM, atau Atdikbud. Pembiayaan mengikuti skema KIP Kuliah.",
      ),
    },
    documents: [
      "Ijazah dan rapor semester 1–4",
      "Surat keterangan domisili daerah 3T",
      "Surat rekomendasi pemerintah daerah atau Atdikbud",
      "Kartu keluarga",
      "NISN dan NIK",
    ],
    sourceUrl: "https://adik.kemdiktisaintek.go.id/",
    verifiedAt: VERIFIED_AT,
    tags: ["Resmi", "S1", "Afirmasi", "Daerah 3T"],
    featured: false,
    status: "published",
    sortOrder: 34,
    dataKind: "resmi",
  },
  {
    id: "politeknik-astra-2027-resmi",
    title: "Beasiswa Politeknik Astra 2027",
    organizer: "Astra dan Politeknik Astra",
    type: "Beasiswa",
    category: "Beasiswa Swasta",
    country: "Indonesia",
    flag: "🇮🇩",
    levels: ["S1"],
    funding: "Penuh",
    deadline: "2026-11-30",
    nextCycle:
      "Batch 1 2027 ditutup 30 November 2026. Batch berikutnya biasanya dibuka pada awal tahun; pantau pmb.polytechnic.astra.ac.id.",
    fields: ["Teknologi", "Bisnis"],
    summary:
      "Kuliah gratis program D3/D4 di Politeknik Astra untuk lulusan SMA/SMK/MA dengan nilai rapor minimal 80.",
    description:
      "Beasiswa Politeknik Astra membiayai pendidikan vokasi D3/D4 di kampus milik Astra, dengan kurikulum yang terhubung langsung ke dunia industri. Seleksi memakai nilai rapor dan tes CBT. Batch 1 angkatan 2027 dibuka 28 Oktober–30 November 2026 dan sudah ditutup, dengan tes CBT pada 5 Desember 2026.",
    benefits: [
      "Bebas biaya pendidikan",
      "Uang saku bulanan",
      "Kesempatan magang dan penawaran kerja di grup Astra",
    ],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 2,
      language: null,
      nomination: false,
      workYears: 0,
      highSchool: hs(
        { raporMin: 80 },
        "Untuk siswa kelas XII yang lulus 2027, atau lulusan 2026 dengan gap year maksimal satu tahun. Nilai rapor minimal 80 tanpa nilai di bawah 75. Jenjangnya D3/D4, bukan S1. Batch 1 2027 ditutup 30 November 2026.",
      ),
    },
    documents: [
      "Rapor semester 1–5",
      "Ijazah atau surat keterangan lulus",
      "Kartu keluarga",
      "Pas foto",
    ],
    sourceUrl: "https://pmb.polytechnic.astra.ac.id/",
    verifiedAt: VERIFIED_AT,
    tags: ["Resmi", "D3/D4", "Kelas 12", "Vokasi"],
    featured: false,
    status: "published",
    sortOrder: 35,
    dataKind: "resmi",
  },
  {
    id: "afs-year-program-2027-2028-resmi",
    title: "AFS Year Program 2027/2028",
    organizer: "Yayasan Bina Antarbudaya (AFS Indonesia)",
    type: "Exchange",
    category: "Exchange",
    country: "Multi-negara",
    flag: "🌏",
    levels: ["S1"],
    funding: "Penuh",
    deadline: "2026-10-27",
    nextCycle:
      "Pendaftaran AFS Year Program 2028/2029 diperkirakan dibuka sekitar Oktober 2027; pantau seleksibinaantarbudaya.or.id.",
    fields: ["Semua bidang"],
    summary:
      "Pertukaran pelajar satu tahun ke luar negeri: bersekolah dan tinggal bersama keluarga angkat.",
    description:
      "AFS Year Program menempatkan pelajar SMA Indonesia di sekolah dan keluarga angkat di negara tujuan selama kurang lebih sepuluh bulan. Yang dinilai adalah nilai rapor, prestasi, esai, wawancara, dan kesiapan adaptasi budaya. Pendaftaran 2027/2028 berlangsung 13–27 Oktober 2026 dan sudah ditutup.",
    benefits: [
      "Biaya program dan tiket pesawat",
      "Keluarga angkat dan sekolah di negara tujuan",
      "Asuransi selama program",
      "Pembekalan dan pendampingan relawan",
    ],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 2,
      language: null,
      nomination: false,
      workYears: 0,
      highSchool: hs(
        { raporMin: 80, ageMax: 17 },
        "Untuk siswa kelas X–XI SMA/SMK/MA, lahir 15 Januari 2010–1 Agustus 2011, nilai rata-rata minimal 80. Kelas XII tidak memenuhi syarat karena program berjalan satu tahun penuh di luar negeri. Pendaftaran 2027/2028 ditutup 27 Oktober 2026.",
      ),
    },
    documents: [
      "Rapor semester terakhir",
      "Surat izin orang tua",
      "Esai motivasi",
      "Paspor",
      "Surat keterangan sehat",
    ],
    sourceUrl: "https://seleksibinaantarbudaya.or.id/panduan",
    verifiedAt: VERIFIED_AT,
    tags: ["Resmi", "Exchange", "Kelas X–XI", "Satu tahun"],
    featured: false,
    status: "published",
    sortOrder: 36,
    dataKind: "resmi",
  },
  {
    id: "flex-global-2027-2028-resmi",
    title: "FLEX Global Program 2027/2028",
    organizer: "Bina Antarbudaya dan Kedutaan Besar Amerika Serikat",
    type: "Exchange",
    category: "Exchange",
    country: "Amerika Serikat",
    flag: "🇺🇸",
    levels: ["S1"],
    funding: "Penuh",
    deadline: "2026-10-27",
    nextCycle:
      "Pendaftaran FLEX Global 2028/2029 diperkirakan dibuka sekitar Oktober 2027; pantau seleksibinaantarbudaya.or.id.",
    fields: ["Semua bidang"],
    summary:
      "Pertukaran pelajar satu tahun akademik di Amerika Serikat, dibiayai penuh pemerintah AS.",
    description:
      "FLEX Global memberi pelajar Indonesia kesempatan menjalani satu tahun akademik di SMA Amerika Serikat, Agustus 2027–Juni 2028, dengan biaya penuh. Seleksi mencakup berkas, tes bahasa Inggris, dan wawancara. Pendaftaran 2027/2028 ditutup 27 Oktober 2026.",
    benefits: [
      "Biaya program dan tiket pesawat",
      "Keluarga angkat dan sekolah di Amerika Serikat",
      "Asuransi kesehatan",
      "Orientasi dan pembekalan",
    ],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 2,
      language: null,
      nomination: false,
      workYears: 0,
      highSchool: hs(
        { ageMax: 17 },
        "Untuk pelajar kelas 10–11 SMA/SMK/MA yang lahir 15 Januari 2010–1 Agustus 2011. Kelas XII tidak memenuhi syarat. Program berlangsung Agustus 2027–Juni 2028. Pendaftaran ditutup 27 Oktober 2026.",
      ),
    },
    documents: [
      "Rapor semester terakhir",
      "Surat izin orang tua",
      "Esai",
      "Paspor",
      "Surat keterangan sehat",
    ],
    sourceUrl: "https://seleksibinaantarbudaya.or.id/",
    verifiedAt: VERIFIED_AT,
    tags: ["Resmi", "Exchange", "Kelas X–XI", "Amerika Serikat"],
    featured: false,
    status: "published",
    sortOrder: 37,
    dataKind: "resmi",
  },
  {
    id: "kl-yes-spring-2027-resmi",
    title: "KL-YES Spring 2027",
    organizer: "Kedutaan Besar Amerika Serikat Jakarta",
    type: "Exchange",
    category: "Exchange",
    country: "Amerika Serikat",
    flag: "🇺🇸",
    levels: ["S1"],
    funding: "Penuh",
    deadline: "2026-09-15",
    nextCycle:
      "Pendaftaran musim semi 2028 diperkirakan dibuka sekitar September 2027; pantau id.usembassy.gov.",
    fields: ["Semua bidang"],
    summary:
      "Pertukaran pelajar satu semester di Amerika Serikat untuk siswa SMA kelas 10–11.",
    description:
      "Kennedy-Lugar Youth Exchange and Study (KL-YES) adalah program pertukaran pelajar yang didanai Departemen Luar Negeri Amerika Serikat. Peserta tinggal bersama keluarga angkat dan bersekolah di SMA setempat selama satu semester. Pendaftaran Spring 2027 ditutup 15 September 2026.",
    benefits: [
      "Biaya program dan tiket pesawat",
      "Keluarga angkat dan sekolah di Amerika Serikat",
      "Asuransi kesehatan",
      "Orientasi sebelum keberangkatan",
    ],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 2,
      language: null,
      nomination: false,
      workYears: 0,
      highSchool: hs(
        { ageMax: 17 },
        "Untuk siswa SMA/SMK/MA kelas 10–11 berusia 15–16 tahun. Kelas XII tidak memenuhi syarat. Pendaftaran Spring 2027 ditutup 15 September 2026.",
      ),
    },
    documents: [
      "Rapor semester terakhir",
      "Surat izin orang tua",
      "Esai",
      "Paspor",
      "Formulir kesehatan",
    ],
    sourceUrl: "https://id.usembassy.gov/id/program-pertukaran-yes/",
    verifiedAt: VERIFIED_AT,
    tags: ["Resmi", "Exchange", "Kelas X–XI", "Satu semester"],
    featured: false,
    status: "published",
    sortOrder: 38,
    dataKind: "resmi",
  },

  // ------------------------------------------------------------ jalur kuliah
  {
    id: "beasiswa-cendekia-baznas-2027-resmi",
    title: "Beasiswa Cendekia BAZNAS 2027",
    organizer: "BAZNAS",
    type: "Beasiswa",
    category: "Beasiswa Nasional",
    country: "Indonesia",
    flag: "🇮🇩",
    levels: ["S1"],
    funding: "Sebagian",
    deadline: "",
    applicationStatus: "perlu-cek",
    nextCycle:
      "Beasiswa Cendekia BAZNAS biasanya dibuka sekitar Juli. Jadwal 2027 belum diumumkan; pantau beasiswa.baznas.go.id.",
    fields: ["Semua bidang"],
    summary:
      "Bantuan UKT dan pembinaan untuk mahasiswa semester lanjut di kampus mitra BAZNAS, dari dana zakat.",
    description:
      "Beasiswa Cendekia BAZNAS mendukung mahasiswa D4/S1 yang sudah menempuh semester 5 di salah satu kampus mitra. Dana berasal dari zakat dan disalurkan sebagai bantuan UKT, dukungan riset tugas akhir, serta pembinaan bulanan bersama mentor.",
    benefits: [
      "Bantuan UKT hingga Rp7 juta per semester",
      "Dana riset tugas akhir",
      "Pembinaan bulanan bersama mentor BAZNAS",
    ],
    requirements: {
      gpaMin: 0,
      semesterMin: 5,
      semesterMax: 8,
      language: null,
      nomination: true,
      workYears: 0,
      note: "Untuk mahasiswa D4/S1 semester 5 di kampus mitra BAZNAS. Ambang IPK mengikuti ketentuan tiap kampus mitra.",
    },
    documents: [
      "Transkrip nilai dan KHS semester terakhir",
      "KRS semester berjalan",
      "KTP dan kartu keluarga",
      "Surat keterangan aktif kuliah",
      "Surat rekomendasi kampus",
    ],
    sourceUrl: "https://beasiswa.baznas.go.id",
    verifiedAt: VERIFIED_AT,
    tags: ["Resmi", "S1", "Kampus mitra", "Zakat"],
    featured: false,
    status: "published",
    sortOrder: 39,
    dataKind: "resmi",
  },
  {
    id: "pertamina-sobat-bumi-2027-resmi",
    title: "Beasiswa Pertamina Sobat Bumi 2027",
    organizer: "Pertamina Foundation",
    type: "Beasiswa",
    category: "Beasiswa Swasta",
    country: "Indonesia",
    flag: "🇮🇩",
    levels: ["S1"],
    funding: "Sebagian",
    deadline: "",
    applicationStatus: "perlu-cek",
    nextCycle:
      "Pendaftaran 2026 berlangsung 1–31 Mei. Jadwal 2027 belum diumumkan; pantau beasiswa.pertaminafoundation.org.",
    fields: ["Semua bidang"],
    summary:
      "Bantuan biaya kuliah dan pembinaan lingkungan untuk mahasiswa S1/D3/D4 di perguruan tinggi mitra Pertamina.",
    description:
      "Sobat Bumi mendukung mahasiswa aktif di kampus mitra Pertamina Foundation berupa bantuan UKT/SPP, tunjangan biaya hidup, dan pembinaan berwawasan lingkungan. Penerima diharapkan menjalankan program keberlanjutan di kampusnya.",
    benefits: [
      "Bantuan UKT/SPP",
      "Tunjangan biaya hidup",
      "Pembinaan berwawasan lingkungan",
      "Jaringan penerima beasiswa Pertamina",
    ],
    requirements: {
      gpaMin: 3.0,
      semesterMin: 4,
      semesterMax: 8,
      language: null,
      nomination: true,
      workYears: 0,
      note: "Mahasiswa aktif S1/D3/D4 di perguruan tinggi mitra Pertamina Foundation, minimal semester 4, IPK minimal 3,00, dan tidak sedang cuti.",
    },
    documents: [
      "Transkrip nilai",
      "Kartu mahasiswa",
      "Surat keterangan aktif kuliah",
      "Esai motivasi",
      "Sertifikat kegiatan organisasi atau sosial",
    ],
    sourceUrl: "https://beasiswa.pertaminafoundation.org/",
    verifiedAt: VERIFIED_AT,
    tags: ["Resmi", "S1", "Kampus mitra", "Lingkungan"],
    featured: false,
    status: "published",
    sortOrder: 40,
    dataKind: "resmi",
  },
  {
    id: "beasiswa-bank-indonesia-2027-resmi",
    title: "Beasiswa Bank Indonesia 2027 (GenBI)",
    organizer: "Bank Indonesia",
    type: "Beasiswa",
    category: "Beasiswa Nasional",
    country: "Indonesia",
    flag: "🇮🇩",
    levels: ["S1"],
    funding: "Sebagian",
    deadline: "",
    applicationStatus: "perlu-cek",
    nextCycle:
      "Pendaftaran biasanya dibuka pada semester ganjil melalui unit beasiswa kampus mitra. Jadwal 2027 belum diumumkan; pantau bi.go.id dan kanal GenBI kampusmu.",
    fields: ["Semua bidang"],
    summary:
      "Bantuan biaya pendidikan dari Bank Indonesia bagi mahasiswa S1 semester menengah melalui seleksi yang dikoordinasikan kampus mitra.",
    description:
      "Beasiswa Bank Indonesia menyasar mahasiswa S1 aktif di kampus mitra. Penerima memperoleh bantuan biaya pendidikan dan bergabung dalam komunitas Generasi Baru Indonesia (GenBI) yang menjalankan kegiatan literasi, sosial, dan pengembangan kapasitas. Pendaftaran dibuka melalui unit beasiswa kampus, sehingga kuota dan jadwal tiap kampus berbeda.",
    benefits: [
      "Bantuan biaya pendidikan per semester",
      "Keanggotaan komunitas GenBI",
      "Pelatihan literasi keuangan dan pengembangan kapasitas",
      "Kegiatan sosial dan pengabdian masyarakat",
    ],
    requirements: {
      gpaMin: 3.0,
      semesterMin: 4,
      semesterMax: 6,
      language: null,
      nomination: true,
      workYears: 0,
      note: "Pendaftaran melalui unit beasiswa kampus mitra; kuota tiap kampus terbatas.",
    },
    documents: [
      "Transkrip nilai",
      "Surat keterangan aktif kuliah",
      "CV",
      "Esai motivasi",
      "Surat rekomendasi kampus",
      "Sertifikat prestasi atau kegiatan",
    ],
    sourceUrl: "https://www.bi.go.id",
    verifiedAt: VERIFIED_AT,
    tags: ["Resmi", "S1", "Kampus mitra", "GenBI"],
    featured: false,
    status: "published",
    sortOrder: 41,
    dataKind: "resmi",
  },
  {
    id: "xl-future-leaders-2027-resmi",
    title: "XL Future Leaders 2027",
    organizer: "XL Axiata",
    type: "Beasiswa",
    category: "Beasiswa Swasta",
    country: "Indonesia",
    flag: "🇮🇩",
    levels: ["S1"],
    funding: "Sebagian",
    deadline: "",
    applicationStatus: "perlu-cek",
    nextCycle:
      "Pendaftaran angkatan berikutnya belum diumumkan; pantau kanal resmi XL Future Leaders dan unit kemahasiswaan kampusmu.",
    fields: ["Semua bidang"],
    summary:
      "Program pengembangan kepemimpinan dua tahun untuk mahasiswa semester awal, dengan pelatihan, mentoring, dan proyek sosial.",
    description:
      "XL Future Leaders membina mahasiswa tahun pertama dan kedua melalui pelatihan kepemimpinan, komunikasi, kewirausahaan, dan proyek sosial yang dipandu mentor. Program berjalan sekitar dua tahun dan menuntut komitmen mengikuti rangkaian pertemuan.",
    benefits: [
      "Pelatihan kepemimpinan dan soft skill",
      "Mentoring dari praktisi",
      "Proyek sosial berkelompok",
      "Jaringan alumni lintas kampus",
    ],
    requirements: {
      gpaMin: 3.0,
      semesterMin: 1,
      semesterMax: 4,
      language: null,
      nomination: false,
      workYears: 0,
      note: "Mahasiswa aktif S1/D4 semester 1–4 di perguruan tinggi Indonesia, usia maksimal 21 tahun, dan bersedia mengikuti program dua tahun.",
    },
    documents: [
      "CV",
      "Transkrip nilai",
      "Esai motivasi",
      "Surat keterangan aktif kuliah",
    ],
    sourceUrl: "https://www.xl.co.id/",
    verifiedAt: VERIFIED_AT,
    tags: ["Resmi", "S1", "Kepemimpinan", "Semester awal"],
    featured: false,
    status: "published",
    sortOrder: 42,
    dataKind: "resmi",
  },
  {
    id: "kse-2027-resmi",
    title: "Beasiswa Karya Salemba Empat (KSE) 2027",
    organizer: "Yayasan Karya Salemba Empat",
    type: "Beasiswa",
    category: "Beasiswa Swasta",
    country: "Indonesia",
    flag: "🇮🇩",
    levels: ["S1"],
    funding: "Sebagian",
    deadline: "2026-11-22",
    nextCycle:
      "Pendaftaran tambahan 2026/2027 ditutup 22 November 2026. Siklus berikutnya biasanya dibuka sekitar Februari; pantau kse.or.id.",
    fields: ["Semua bidang"],
    summary:
      "Bantuan biaya hidup dan pembinaan untuk mahasiswa S1/D4 berprestasi di perguruan tinggi mitra KSE.",
    description:
      "KSE menyalurkan beasiswa dari donatur korporasi kepada mahasiswa S1/D4 di kampus mitra. Selain tunjangan biaya hidup, penerima mengikuti pembinaan keterampilan dan kegiatan jejaring antar-kampus. Pelamar tidak boleh sedang menerima beasiswa lain.",
    benefits: [
      "Tunjangan biaya hidup per semester",
      "Pembinaan soft skill dan karier",
      "Jejaring alumni lintas kampus",
    ],
    requirements: {
      gpaMin: 3.25,
      semesterMin: 2,
      semesterMax: 6,
      language: null,
      nomination: true,
      workYears: 0,
      note: "Mahasiswa aktif S1/D4 di perguruan tinggi mitra, IPK minimal 3,25, dan tidak sedang menerima atau mengajukan beasiswa lain.",
    },
    documents: [
      "Transkrip nilai",
      "Surat keterangan aktif kuliah",
      "Surat rekomendasi kampus",
      "Esai motivasi",
      "Kartu keluarga",
    ],
    sourceUrl: "https://kse.or.id/beasiswa",
    verifiedAt: VERIFIED_AT,
    tags: ["Resmi", "S1", "Kampus mitra", "Biaya hidup"],
    featured: false,
    status: "published",
    sortOrder: 43,
    dataKind: "resmi",
  },
  {
    id: "beasiswa-astra-s1-2027-resmi",
    title: "Beasiswa Astra S1 2027",
    organizer: "PT Astra International",
    type: "Beasiswa",
    category: "Beasiswa Swasta",
    country: "Indonesia",
    flag: "🇮🇩",
    levels: ["S1"],
    funding: "Sebagian",
    deadline: "",
    applicationStatus: "perlu-cek",
    nextCycle:
      "Jadwal pendaftaran 2027 belum diumumkan; pantau astra.co.id dan kanal Beasiswa Astra.",
    fields: ["Semua bidang"],
    summary:
      "Bantuan biaya pendidikan untuk mahasiswa S1 semester menengah dengan prestasi akademik dan aktif berorganisasi.",
    description:
      "Beasiswa Astra menyasar mahasiswa S1 yang sedang menempuh semester menengah. Selain bantuan biaya pendidikan, penerima berkesempatan mengikuti pembinaan dan program pengembangan diri dari grup Astra.",
    benefits: [
      "Bantuan biaya pendidikan",
      "Pembinaan dan pelatihan keterampilan",
      "Jejaring penerima beasiswa Astra",
    ],
    requirements: {
      gpaMin: 3.0,
      semesterMin: 4,
      semesterMax: 6,
      language: null,
      nomination: false,
      workYears: 0,
      note: "Mahasiswa aktif S1 semester 4 atau 6 dengan prestasi akademik dan keaktifan organisasi. Ambang IPK mengikuti panduan tahun berjalan.",
    },
    documents: [
      "Transkrip nilai",
      "Surat keterangan aktif kuliah",
      "CV",
      "Esai motivasi",
      "Sertifikat organisasi atau prestasi",
    ],
    sourceUrl: "https://www.astra.co.id/blogs-and-articles/beasiswa-astra",
    verifiedAt: VERIFIED_AT,
    tags: ["Resmi", "S1", "Prestasi", "Pengembangan diri"],
    featured: false,
    status: "published",
    sortOrder: 44,
    dataKind: "resmi",
  },
];

async function main() {
  const dryRun = process.env.DRY_RUN === "1";
  let added = 0;
  for (const input of newPrograms) {
    const parsed = opportunityCreateSchema.parse(input);
    if (dryRun) {
      added += 1;
      console.log(`${parsed.id}: valid (dry-run)`);
      continue;
    }
    const row = toOpportunityRow(parsed, VERIFIED_BY);
    const { error } = await supabase.from("opportunities").upsert(row);
    if (error) {
      console.error(`${parsed.id}: ${error.message}`);
      continue;
    }
    added += 1;
    console.log(`${parsed.id}: tersimpan`);
  }

  // Entri lama digantikan versi resmi di atas. Kunci program pada pemeriksa
  // integritas membuang akhiran tahun, jadi keduanya akan terbaca sebagai
  // duplikat kalau sama-sama terbit.
  if (!dryRun) {
    await retireAsDraft(
      "beasiswa-unggulan-2027",
      "digantikan beasiswa-unggulan-2027-resmi",
    );
    await retireAsDraft(
      "beasiswa-bank-indonesia-2027",
      "digantikan beasiswa-bank-indonesia-2027-resmi",
    );
  }

  console.log(
    `\n${dryRun ? "Dry-run" : "Selesai"}: ${added}/${newPrograms.length} program ${dryRun ? "lolos validasi" : "tersimpan"}.`,
  );
}

// Jalankan `main()` hanya saat file ini dieksekusi langsung, bukan saat
// diimpor `sync-seed-entries.ts`. Perbandingan dilakukan lewat
// `pathToFileURL`, sebab di Windows `import.meta.url` memakai tiga garis
// miring (file:///D:/...) sementara penggabungan string biasa hanya
// menghasilkan dua — guard versi string membuat `main()` diam-diam tidak
// pernah berjalan.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}