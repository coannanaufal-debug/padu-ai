import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";
import type { z } from "zod";

import {
  opportunityCreateSchema,
  toOpportunityRow,
} from "../lib/opportunity-schema";

// 20 program prioritas, diverifikasi 2026-12-05 dari halaman resmi.
// Hanya 3 yang masih berlaku; 5 lainnya sudah terverifikasi tetapi
// pendaftarannya ditutup, jadi disimpan sebagai draft yang jujur.
config({ path: ".env.local" });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL as string,
  process.env.SUPABASE_SERVICE_ROLE_KEY as string,
  { auth: { persistSession: false, autoRefreshToken: false } },
);

const verifiedBy = "riset-prioritas-2026-12-05";

type Input = z.input<typeof opportunityCreateSchema>;

const active: Input[] = [
  {
    id: "beasiswa-garuda-2027-resmi",
    title: "Beasiswa Garuda S1 Luar Negeri 2027",
    organizer: "Kemdiktisaintek dan LPDP",
    type: "Beasiswa",
    category: "Beasiswa Internasional",
    country: "Multi-negara",
    flag: "🌏",
    levels: ["S1"],
    funding: "Penuh",
    deadline: "2027-01-04",
    fields: ["Semua bidang"],
    summary:
      "Pendaftaran 12 Nov 2026–4 Jan 2027 untuk lulusan kelas 12 dengan rapor rata-rata minimal 85 dan IELTS 6,5.",
    description:
      "Beasiswa Garuda membiayai studi S1/D4 di universitas mitra luar negeri. Pendaftaran dibuka 12 November 2026 dan ditutup 4 Januari 2027. Seleksi memakai rapor kelas XII, tes potensi akademik, dan sertifikat bahasa. Cakupan biaya mengikuti ketentuan resmi di situs penyelenggara.",
    benefits: [],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 2,
      language: {
        levelMin: 3,
        label: "IELTS 6,5 (band ≥6,0) / TOEFL iBT 86 / ITP 550",
      },
      nomination: false,
      workYears: 0,
      note: "Untuk siswa kelas 12/D4. Rapor rata-rata ≥85 (IB 36 / A-Level AAA / ACT 28), IQ ≥120, SAT ≥1200 atau TBS ≥1000, surat sehat ≤6 bulan, dan personal statement. Alternatif bahasa: Prancis B2, Spanyol B1, Mandarin HSK4 180, Jepang N3, Jerman C1.",
    },
    documents: [
      "KTP/KK/KIA atau paspor",
      "Rapor nilai",
      "Sertifikat IQ",
      "SAT ≥1200 atau TBS ≥1000",
      "Sertifikat bahasa",
      "Surat keterangan sehat ≤6 bulan",
      "Personal statement",
    ],
    sourceUrl: "https://beasiswagaruda.kemdiktisaintek.go.id/",
    verifiedAt: "2026-12-05",
    tags: ["Resmi", "S1 Luar Negeri"],
    featured: false,
    status: "published",
    sortOrder: 20,
    dataKind: "resmi",
  },
  {
    id: "fulbright-2027",
    title: "Fulbright Master's & Doctoral Scholarship 2027",
    organizer: "AMINEF dan Pemerintah Amerika Serikat",
    type: "Beasiswa",
    category: "Beasiswa Internasional",
    country: "Amerika Serikat",
    flag: "🇺🇸",
    levels: ["S2", "S3"],
    funding: "Penuh",
    deadline: "2027-02-15",
    fields: ["Semua bidang"],
    summary:
      "Tenggat 15 Februari 2027 pukul 23:59 WIB untuk program Master dan Doktor; IPK minimal 3,00.",
    description:
      "Fulbright Foreign Student Program untuk warga Indonesia yang menempuh S2 atau S3 di Amerika Serikat. Pendaftaran ditutup 15 Februari 2027 pukul 23:59 WIB. Persyaratan nilai dan dokumen mengikuti pengumuman resmi AMINEF.",
    benefits: [],
    requirements: {
      gpaMin: 3,
      semesterMin: 8,
      semesterMax: 14,
      language: {
        levelMin: 3,
        label: "Master IELTS 6,5 / TOEFL iBT 80; Doktor IELTS 7,0 / iBT 90",
      },
      nomination: false,
      workYears: 0,
      note: "IPK minimal 3,00/4. Master: IELTS 6,5 atau TOEFL iBT 80 (ITP 550). Doktor: IELTS 7,0 atau iBT 90 (ITP 575).",
    },
    documents: [
      "Formulir aplikasi",
      "Study objective dan personal statement",
      "Writing sample",
      "Skor tes bahasa",
      "3 surat referensi",
      "Transkrip dan ijazah legalisasi",
      "KTP atau paspor",
      "CV",
    ],
    sourceUrl:
      "https://www.aminef.or.id/grants-for-indonesians/fulbright-programs/scholarship/fulbright-masters-degree-scholarship/",
    verifiedAt: "2026-12-05",
    tags: ["Resmi", "S2", "S3"],
    featured: false,
    status: "published",
    sortOrder: 21,
    dataKind: "resmi",
  },
  {
    id: "manaaki-nz-2027-resmi",
    title: "Manaaki New Zealand Scholarships — Tertiary Intake 2027",
    organizer: "New Zealand Ministry of Foreign Affairs and Trade",
    type: "Beasiswa",
    category: "Beasiswa Internasional",
    country: "Selandia Baru",
    flag: "🇳🇿",
    levels: ["S1", "S2", "S3"],
    funding: "Penuh",
    deadline: "2027-03-31",
    fields: ["Semua bidang"],
    summary:
      "Pendaftaran 1–31 Maret 2027 untuk studi S1/S2/S3 di Selandia Baru.",
    description:
      "Halaman resmi menyatakan pendaftaran Tertiary Intake 2027 akan dibuka 1 Maret 2027 dan ditutup 31 Maret 2027. Tes bahasa hanya diperlukan bagi kandidat yang masuk shortlist; di Indonesia biaya tes dibiayai program.",
    benefits: [],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 14,
      language: {
        levelMin: 3,
        label: "S1 IELTS 6,0 / iBT 80; S2 IELTS 6,5 / iBT 90 (writing 21)",
      },
      nomination: false,
      workYears: 0,
      note: "Tidak ada angka IPK nasional; syarat akademik mengikuti universitas tujuan. Tes bahasa hanya untuk shortlisted dan di Indonesia dibiayai program.",
    },
    documents: ["Transkrip dan grading scale", "Versi terverifikasi/terjemahan"],
    sourceUrl: "https://www.nzscholarships.govt.nz/international-tertiary-students/",
    verifiedAt: "2026-12-05",
    tags: ["Resmi", "Selandia Baru"],
    featured: false,
    status: "published",
    sortOrder: 22,
    dataKind: "resmi",
  },
];

const closed: Input[] = [
  {
    id: "mext-2027",
    title: "MEXT Scholarship 2027 — Research Student & Gakubu",
    organizer: "Kementerian Pendidikan Jepang (MEXT) dan Kedubes Jepang di Indonesia",
    type: "Beasiswa",
    category: "Beasiswa Internasional",
    country: "Jepang",
    flag: "🇯🇵",
    levels: ["S1", "S2", "S3"],
    funding: "Penuh",
    deadline: "2026-04-22",
    fields: ["Semua bidang"],
    summary:
      "Pengumuman 2027 sudah ada, tetapi pendaftaran ditutup 22 April 2026 (S2/S3) dan 19 April 2026 (S1).",
    description:
      "Program beasiswa pemerintah Jepang untuk Research Student (S2/S3) dan Gakubu (S1). Data ini sengaja disimpan sebagai draft karena masa pendaftaran 2027 sudah berakhir.",
    benefits: [],
    requirements: {
      gpaMin: 3.2,
      semesterMin: 8,
      semesterMax: 14,
      language: {
        levelMin: 2,
        label: "S2/S3 TOEFL iBT 72 / IELTS 5,5 / JLPT N2",
      },
      nomination: false,
      workYears: 0,
      note: "S2/S3: IPK ≥3,2 dan TOEFL iBT 72 / IELTS 5,5 / JLPT N2. S1: nilai ≥85 per mata pelajaran dan JLPT N3 / J-Test D-E / EJU 240. Pendaftaran S2/S3 1–22 April 2026, S1 1–19 April 2026.",
    },
    documents: [
      "Application Form 2027",
      "Research plan",
      "Transkrip nilai",
      "Ijazah",
      "Surat rekomendasi",
      "Abstrak",
      "Sertifikat bahasa",
    ],
    sourceUrl: "https://www.id.emb-japan.go.jp/itpr_id/sch_rs.html",
    verifiedAt: "2026-12-05",
    tags: ["Resmi", "Pendaftaran ditutup"],
    featured: false,
    status: "draft",
    sortOrder: 23,
    dataKind: "resmi",
  },
  {
    id: "teladan-tanoto-2027-resmi",
    title: "Beasiswa Kepemimpinan TELADAN 2027 — Tanoto Foundation",
    organizer: "Tanoto Foundation",
    type: "Beasiswa",
    category: "Beasiswa Swasta",
    country: "Indonesia",
    flag: "🇮🇩",
    levels: ["S1"],
    funding: "Penuh",
    deadline: "2026-09-07",
    fields: ["Semua bidang"],
    summary:
      "Pendaftaran 1 Juli–7 September 2026 sudah ditutup; untuk mahasiswa baru S1 di 10 perguruan tinggi mitra.",
    description:
      "Program beasiswa kepemimpinan Tanoto Foundation untuk mahasiswa tahun pertama di 10 perguruan tinggi mitra. Pendaftaran siklus 2027 sudah ditutup 7 September 2026, sehingga data disimpan sebagai draft.",
    benefits: [],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 2,
      language: null,
      nomination: false,
      workYears: 0,
      note: "Tidak memakai IPK; rata-rata rapor kelas XII minimal 8,0/10. Bahasa Indonesia baik, kemampuan Inggris nilai tambah. Pendaftaran online tanpa biaya.",
    },
    documents: ["Formulir online di situs resmi"],
    sourceUrl: "https://www.tanotofoundation.org/teladan-2027/",
    verifiedAt: "2026-12-05",
    tags: ["Resmi", "Pendaftaran ditutup"],
    featured: false,
    status: "draft",
    sortOrder: 24,
    dataKind: "resmi",
  },
  {
    id: "bakti-bca-2027-resmi",
    title: "Beasiswa Bakti BCA 2027",
    organizer: "Bank Central Asia (BCA)",
    type: "Beasiswa",
    category: "Beasiswa Swasta",
    country: "Indonesia",
    flag: "🇮🇩",
    levels: ["S1"],
    funding: "Penuh",
    deadline: "2026-09-30",
    fields: ["Semua bidang"],
    summary:
      "Batch 2027 dibuka 3 Agustus–30 September 2026 dan sudah ditutup; manfaat berlaku Januari–Desember 2027.",
    description:
      "Beasiswa Bakti BCA untuk mahasiswa S1. Pendaftaran batch 2027 resmi dibuka 3 Agustus 2026 dan ditutup 30 September 2026, sehingga data disimpan sebagai draft.",
    benefits: [],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 14,
      language: null,
      nomination: false,
      workYears: 0,
      note: "Pendaftaran 3 Agustus–30 September 2026 sudah ditutup. Manfaat beasiswa berlaku Januari–Desember 2027. Syarat detail mengikuti pengumuman resmi BCA.",
    },
    documents: ["Dokumen yang tercantum pada pengumuman resmi BCA"],
    sourceUrl:
      "https://www.bca.co.id/id/tentang-bca/media-riset/pressroom/siaran-pers/2026/08/10/04/11/beasiswa-bakti-bca-2027-resmi-dibuka-komitmen-cetak-talenta-muda",
    verifiedAt: "2026-12-05",
    tags: ["Resmi", "Pendaftaran ditutup"],
    featured: false,
    status: "draft",
    sortOrder: 25,
    dataKind: "resmi",
  },
  {
    id: "djarum-beasiswa-plus-2027",
    title: "Djarum Beasiswa Plus 2027",
    organizer: "Djarum Foundation",
    type: "Beasiswa",
    category: "Beasiswa Swasta",
    country: "Indonesia",
    flag: "🇮🇩",
    levels: ["S1"],
    funding: "Penuh",
    deadline: "2026-06-10",
    fields: ["Semua bidang"],
    summary:
      "Siklus 2026/2027 ditutup 10 Juni 2026 dengan pengumuman 12 Oktober 2026; belum ada siklus 2027/2028.",
    description:
      "Data resmi dari portal pendaftaran Djarum Beasiswa Plus. Situs utama dilindungi pemeriksaan browser, sehingga verifikasi hanya memakai subdomain pendaftaran resmi. Disimpan sebagai draft karena pendaftaran sudah ditutup.",
    benefits: [],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 14,
      language: null,
      nomination: false,
      workYears: 0,
      note: "Siklus 2026/2027 ditutup 10 Juni 2026 dan hasil diumumkan 12 Oktober 2026. Belum ada pengumuman pendaftaran siklus 2027/2028 pada portal resmi.",
    },
    documents: ["Dokumen yang tercantum pada portal pendaftaran resmi"],
    sourceUrl: "https://register.djarumbeasiswaplus.org/",
    verifiedAt: "2026-12-05",
    tags: ["Resmi", "Pendaftaran ditutup"],
    featured: false,
    status: "draft",
    sortOrder: 26,
    dataKind: "resmi",
  },
  {
    id: "erasmus-mundus-2027",
    title: "Erasmus Mundus Joint Masters 2027",
    organizer: "European Commission / EACEA",
    type: "Beasiswa",
    category: "Beasiswa Internasional",
    country: "Uni Eropa",
    flag: "🇪🇺",
    levels: ["S2"],
    funding: "Penuh",
    deadline: "2027-01-31",
    fields: ["Semua bidang"],
    summary:
      "Program magistral bersama dengan tenggat yang ditentukan tiap konsorsium, umumnya Oktober 2026–Januari 2027.",
    description:
      "Halaman resmi menyatakan pendaftaran umumnya dibuka antara Oktober dan Januari untuk studi yang dimulai tahun berikutnya. Tidak ada tenggat pusat yang tunggal, sehingga data disimpan sebagai draft dan pengguna harus mengecek katalog resmi tiap program.",
    benefits: [],
    requirements: {
      gpaMin: 0,
      semesterMin: 8,
      semesterMax: 14,
      language: null,
      nomination: false,
      workYears: 0,
      note: "Tidak ada angka IPK atau syarat bahasa tunggal: keduanya ditentukan masing-masing program konsorsium. Tenggat 31 Januari 2027 hanya perkiraan umum, bukan tanggal resmi pusat.",
    },
    documents: ["Dokumen sesuai ketentuan program konsorsium"],
    sourceUrl:
      "https://www.eacea.ec.europa.eu/scholarships/erasmus-mundus-catalogue_en",
    verifiedAt: "2026-12-05",
    tags: ["Resmi", "Tenggat per program"],
    featured: false,
    status: "draft",
    sortOrder: 27,
    dataKind: "resmi",
  },
];

async function main() {
  for (const input of [...active, ...closed]) {
    const row = toOpportunityRow(
      opportunityCreateSchema.parse(input),
      verifiedBy,
    );
    // Draft resmi tetap menyimpan tenggat terverifikasi: itulah dasar label
    // Ditutup di katalog. Hanya draft contoh yang mengosongkan tenggat.
    if (input.status === "draft" && input.dataKind === "contoh") row.deadline = "";
    const { error } = await supabase.from("opportunities").upsert(row);
    console.log(`${row.id}: ${error ? error.message : "tersimpan"}`);
  }
}

main();
