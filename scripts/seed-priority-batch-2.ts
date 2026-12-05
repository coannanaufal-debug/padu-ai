import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";
import type { z } from "zod";

import { opportunityCreateSchema, toOpportunityRow } from "../lib/opportunity-schema";

// 20 program prioritas gelombang kedua, diverifikasi 2026-12-05.
// Dari 20 yang diperiksa hanya 2 yang punya pengumuman resmi dengan tanggal
// pasti — keduanya sudah tutup, jadi disimpan sebagai draft.
// Sisanya: belum ada siklus 2027, domain resmi mati, atau tanpa tanggal.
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
    id: "kjmu-2026-resmi",
    title: "Kartu Jakarta Mahasiswa Unggul (KJMU)",
    organizer: "Dinas Pendidikan Provinsi DKI Jakarta",
    type: "Beasiswa",
    category: "Beasiswa Nasional",
    country: "Indonesia",
    flag: "🇮🇩",
    levels: ["S1"],
    funding: "Sebagian",
    deadline: "2026-10-06",
    fields: ["Semua bidang"],
    summary:
      "Bantuan biaya pendidikan untuk mahasiswa DKI Jakarta; pendataan Tahap II 2026 dibuka 30 September–6 Oktober 2026 dan sudah ditutup.",
    description:
      "KJMU adalah bantuan biaya peningkatan mutu pendidikan dari Pemerintah Provinsi DKI Jakarta. Pendataan Tahap II Tahun 2026 dibuka 30 September sampai 6 Oktober 2026 melalui p4op.jakarta.go.id/kjmu. Pendaftaran sudah ditutup, sehingga data disimpan sebagai draft. Sejak Pergub 20/2026, penerima juga mencakup mahasiswa perguruan tinggi swasta terakreditasi B atau C di wilayah Jakarta.",
    benefits: [],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 14,
      language: null,
      nomination: false,
      workYears: 0,
      note: "Penerima baru wajib ber-NIK DKI Jakarta dan berdomisili minimal lima tahun berturut-turut, terdaftar di DTSEN Desil 1–5 atau penerima panti sosial, serta lulus pendidikan menengah paling lama tiga tahun lalu. Pendaftaran Tahap II 2026 (30 Sep–6 Okt 2026) sudah ditutup.",
    },
    documents: [
      "Data diri, data wali, dan kontak darurat",
      "Berkas persyaratan yang diunggah di p4op.jakarta.go.id/kjmu",
    ],
    sourceUrl:
      "https://disdik.jakarta.go.id/berita/pendataan-kjmu-tahap-ii-tahun-2026-resmi-dibuka",
    verifiedAt: "2026-12-05",
    tags: ["Resmi", "Pendaftaran ditutup", "DKI Jakarta"],
    featured: false,
    status: "draft",
    sortOrder: 28,
    dataKind: "resmi",
  },
  {
    id: "dataprint-2026-resmi",
    title: "Beasiswa DataPrint 2026",
    organizer: "DataPrint (program CSR)",
    type: "Beasiswa",
    category: "Beasiswa Swasta",
    country: "Indonesia",
    flag: "🇮🇩",
    levels: ["S1"],
    funding: "Sebagian",
    deadline: "2026-11-30",
    fields: ["Semua bidang"],
    summary:
      "Empat periode pendaftaran sepanjang 2026; periode terakhir 1 Oktober–30 November 2026 dengan pengumuman 7 Desember 2026.",
    description:
      "Beasiswa DataPrint tahun 2026 dibagi menjadi empat periode pendaftaran dua bulanan. Periode 4 dibuka 1 Oktober dan ditutup 30 November 2026, dengan pengumuman 7 Desember 2026. Dana beasiswa berupa uang tunai rata-rata Rp500 ribu yang diberikan satu kali, bukan pembiayaan penuh biaya pendidikan. Penilaian berdasarkan video esai, prestasi, keaktifan, dan link info beasiswa.",
    benefits: ["Dana tunai rata-rata Rp500.000 per penerima (satu kali)"],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 14,
      language: null,
      nomination: false,
      workYears: 0,
      note: "Terbuka untuk pelajar dan mahasiswa aktif pengguna produk DataPrint. Tidak ada kuota per daerah atau per kampus. Penilaian memakai video esai, prestasi, keaktifan, dan link info beasiswa. Pendaftaran periode 4 2026 (1 Okt–30 Nov 2026) sudah ditutup.",
    },
    documents: ["Formulir pendaftaran sesuai jenjang", "Video esai sesuai tema"],
    sourceUrl: "https://beasiswadataprint.com/",
    verifiedAt: "2026-12-05",
    tags: ["Resmi", "Pendaftaran ditutup"],
    featured: false,
    status: "draft",
    sortOrder: 29,
    dataKind: "resmi",
  },
];

async function main() {
  for (const input of rows) {
    const row = toOpportunityRow(opportunityCreateSchema.parse(input), verifiedBy);
    // Draft resmi tetap menyimpan tenggat terverifikasi: itulah dasar label
    // Ditutup di katalog. Hanya draft contoh yang mengosongkan tenggat.
    if (input.status === "draft" && input.dataKind === "contoh") row.deadline = "";
    const { error } = await supabase.from("opportunities").upsert(row);
    console.log(`${row.id}: ${error ? error.message : "tersimpan"}`);
  }
}

main();
