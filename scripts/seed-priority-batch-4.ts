import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";
import type { z } from "zod";

import { opportunityCreateSchema, toOpportunityRow } from "../lib/opportunity-schema";

// Gelombang keempat, diverifikasi 2026-12-05.
// Hanya Eiffel yang punya pengumuman 2027 resmi dan masih terbuka.
// Catatan penting: pendaftaran dilakukan oleh institusi Prancis, bukan mahasiswa.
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
    id: "france-excellence-eiffel-2027-resmi",
    title: "France Excellence Eiffel 2027",
    organizer: "Kementerian Eropa dan Luar Negeri Prancis / Campus France",
    type: "Beasiswa",
    category: "Beasiswa Internasional",
    country: "Prancis",
    flag: "🇫🇷",
    levels: ["S2", "S3"],
    funding: "Penuh",
    deadline: "2027-01-06",
    fields: ["Semua bidang"],
    summary:
      "Beasiswa magister dan doktoral di Prancis; berkas dikirim institusi Prancis ke Campus France paling lambat 6 Januari 2027.",
    description:
      "France Excellence Eiffel dibiayai Kementerian Eropa dan Luar Negeri Prancis untuk menarik mahasiswa asing terbaik ke program magister dan doktoral di perguruan tinggi Prancis, dengan prioritas bidang yang menjadi kepentingan Prancis. Kampanye 2027 dibuka Oktober 2026 dan berkas harus diterima Campus France paling lambat 6 Januari 2027. Hasil diumumkan mulai 12 April 2027. Yang penting dipahami: pendaftaran tidak dilakukan langsung oleh mahasiswa. Hanya institusi Prancis yang boleh mengirimkan berkas, jadi pelamar harus lebih dulu menghubungi program magister atau doktoral yang dituju dan meyakinkan mereka untuk menominasikan.",
    benefits: [
      "Tunjangan hidup bulanan",
      "Biaya transportasi internasional",
      "Asuransi kesehatan dan tanggungan",
      "Bantuan aktivitas budaya",
      "Biaya kuliah tidak ditanggung langsung, mengikuti kebijakan kampus",
    ],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 14,
      language: null,
      nomination: true,
      workYears: 0,
      note: "Warga negara asing, maksimal 29 tahun untuk jenjang magister dan 35 tahun untuk doktoral. Berkas hanya bisa dikirim oleh institusi pendidikan tinggi Prancis, bukan oleh pelamar langsung. Tidak ada minimum IPK resmi. Batas akhir berkas di Campus France 6 Januari 2027.",
    },
    documents: [
      "Berkas yang disiapkan bersama institusi Prancis",
      "CV dan riwayat akademik",
      "Proposal studi atau riset",
      "Surat dukungan institusi Prancis",
    ],
    sourceUrl:
      "https://www.campusfrance.org/en/france-excellence-eiffel-scholarship-program",
    verifiedAt: "2026-12-05",
    tags: ["Resmi", "Prancis", "Lewat institusi", "Pendaftaran dibuka"],
    featured: false,
    status: "published",
    sortOrder: 35,
    dataKind: "resmi",
  },
];

async function main() {
  for (const input of rows) {
    const row = toOpportunityRow(opportunityCreateSchema.parse(input), verifiedBy);
    const { error } = await supabase.from("opportunities").upsert(row);
    console.log(`${row.id}: ${error ? error.message : "tersimpan"}`);
  }
}

main();
