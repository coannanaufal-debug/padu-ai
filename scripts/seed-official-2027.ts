import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

import { opportunityCreateSchema, toOpportunityRow } from "../lib/opportunity-schema";

// Data resmi: hanya dari pengumuman resmi yang sudah diverifikasi 2026-12-04.
// Sumber: lihat field sourceUrl pada setiap baris.
config({ path: ".env.local" });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL as string,
  process.env.SUPABASE_SERVICE_ROLE_KEY as string,
  { auth: { persistSession: false, autoRefreshToken: false } },
);

const verifiedBy = "riset-resmi-2026-12-04";

const australia = opportunityCreateSchema.parse({
  id: "australia-awards-2027-resmi",
  title: "Australia Awards Indonesia — Masters & PhD (studi 2028)",
  organizer: "Australia Awards in Indonesia",
  type: "Beasiswa",
  category: "Beasiswa Internasional",
  country: "Australia",
  flag: "🇦🇺",
  levels: ["S2", "S3"],
  funding: "Penuh",
  deadline: "2027-04-28",
  fields: ["Semua bidang"],
  summary:
    "Pendaftaran 1 Februari–28 April 2027 pukul 11.00 WIB untuk studi mulai 2028 di Australia.",
  description:
    "Beasiswa pemerintah Australia untuk WNI yang menempuh Masters atau PhD. Pendaftaran dibuka 1 Februari 2027 dan ditutup 28 April 2027 pukul 11.00 WIB untuk studi yang dimulai pada 2028. Syarat dan cakupan pendanaan mengikuti pengumuman resmi di tautan sumber.",
  benefits: [],
  requirements: {
    gpaMin: 2.75,
    semesterMin: 8,
    semesterMax: 8,
    language: {
      levelMin: 3,
      label: "IELTS 6.0 (non-target); 4.5 (equity)",
    },
    nomination: false,
    workYears: 0,
    note: "IPK minimal: Masters 2.9 / PhD 3.0 untuk kategori non-target; 2.75 untuk kategori equity. Syarat bahasa dan dokumen mengikuti kategori masing-masing pada pengumuman resmi.",
  },
  documents: [
    "Ijazah dan transkrip tersertifikasi",
    "KTP",
    "Akta lahir",
    "CV / Resume",
    "Sertifikat tes bahasa Inggris",
    "Referee report",
  ],
  sourceUrl:
    "https://www.australiaawardsindonesia.org/content/31/12/important-dates?sub=true",
  verifiedAt: "2026-12-04",
  tags: ["Resmi", "Studi 2028"],
  featured: false,
  status: "published",
  sortOrder: 1,
  dataKind: "resmi",
});

const chevening = {
  ...toOpportunityRow(
    opportunityCreateSchema.parse({
      id: "chevening-2027-2028-resmi",
      title: "Chevening Scholarship 2027–2028 (Indonesia)",
      organizer: "Chevening Secretariat (FCDO)",
      type: "Beasiswa",
      category: "Beasiswa Internasional",
      country: "Inggris",
      flag: "🇬🇧",
      levels: ["S2"],
      funding: "Penuh",
      deadline: "2026-10-31",
      fields: ["Semua bidang"],
      summary:
        "Pendaftaran 2027–2028 sudah ditutup Oktober 2026; studi dimulai September/Oktober 2027.",
      description:
        "Halaman resmi Indonesia menyatakan: applications for 2027-2028 Chevening Scholarships are now closed. Timeline resmi mencantumkan pembukaan Agustus 2026 dan penutupan Oktober 2026 pukul 11.00 UTC, tanpa tanggal harian pada halaman yang dapat diakses. Studi dimulai September/Oktober 2027.",
      benefits: [],
      requirements: {
        gpaMin: 0,
        semesterMin: 8,
        semesterMax: 8,
        language: null,
        nomination: false,
        workYears: 2,
        note: "S1 selesai minimal 2 tahun sebelum tenggat; pengalaman kerja minimal 2 tahun / 2.800 jam; 3 pilihan course UK; komitmen kembali ke Indonesia 2 tahun. Tidak ada syarat IPK. Tenggat harian tidak dicantumkan pada halaman resmi yang diakses.",
      },
      documents: ["Photo ID", "Ijazah S1", "Surat rekomendasi", "3 pilihan course UK"],
      sourceUrl: "https://www.chevening.org/scholarship/indonesia/",
      verifiedAt: "2026-12-04",
      tags: ["Resmi", "Pendaftaran ditutup"],
      featured: false,
      status: "draft",
      sortOrder: 2,
      dataKind: "resmi",
    }),
    verifiedBy,
  ),
  deadline: "",
};

const stipendium = {
  ...toOpportunityRow(
    opportunityCreateSchema.parse({
      id: "stipendium-hungaricum-2027-2028-resmi",
      title: "Stipendium Hungaricum 2027/2028",
      organizer: "Stipendium Hungaricum — Tempus Public Foundation",
      type: "Beasiswa",
      category: "Beasiswa Internasional",
      country: "Hungaria",
      flag: "🇭🇺",
      levels: ["S1", "S2", "S3"],
      funding: "Penuh",
      deadline: "2027-12-31",
      fields: ["Semua bidang"],
      summary:
        "Pengumuman 26 November 2026: pendaftaran 2027/2028 akan segera dibuka; tenggat belum diumumkan.",
      description:
        "Pengumuman resmi 26 November 2026 menyatakan pendaftaran program 2027/2028 akan segera dibuka. Tanggal pembukaan, penutupan, dan syarat belum dipublikasikan pada halaman tersebut. Data ini sengaja disimpan sebagai draft dan belum boleh dipakai untuk penilaian akhir.",
      benefits: [],
      requirements: {
        gpaMin: 0,
        semesterMin: 1,
        semesterMax: 14,
        language: null,
        nomination: false,
        workYears: 0,
        note: "Tenggat dan syarat belum diumumkan. Data awal hanya dari pengumuman resmi 26 November 2026; perbarui setelah syarat dipublikasikan.",
      },
      documents: [],
      sourceUrl:
        "https://stipendiumhungaricum.hu/news/stipendium-hungaricum-scholarship-applications-opening-soon/",
      verifiedAt: "2026-12-04",
      tags: ["Resmi", "Tenggat belum diumumkan"],
      featured: false,
      status: "draft",
      sortOrder: 3,
      dataKind: "resmi",
    }),
    verifiedBy,
  ),
  deadline: "",
};

async function main() {
  const rows: Record<string, unknown>[] = [
    toOpportunityRow(australia, verifiedBy),
    chevening,
    stipendium,
  ];

  for (const record of rows) {
    const { error } = await supabase.from("opportunities").upsert(record);
    console.log(`${record.id}: ${error ? error.message : "tersimpan"}`);
  }
}

main();
