import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";
import type { z } from "zod";

import { opportunityCreateSchema, toOpportunityRow } from "../lib/opportunity-schema";

// Gelombang kelima kelompok C, diverifikasi 2026-12-05.
// ETH Zurich ESOP punya tanggal pasti dan terbuka untuk semua kewarganegaraan,
// tetapi jendela pendaftaran HS27 sudah ditutup 30 November 2026.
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
    id: "eth-zurich-esop-2027-resmi",
    title: "ETH Zurich Excellence Scholarship (ESOP) 2027",
    organizer: "ETH Zurich / ETH Foundation",
    type: "Beasiswa",
    category: "Beasiswa Internasional",
    country: "Swiss",
    flag: "🇨🇭",
    levels: ["S2"],
    funding: "Penuh",
    deadline: "2026-11-30",
    fields: ["Teknologi", "Sains"],
    summary:
      "Beasiswa penuh magister di ETH Zurich plus pembebasan biaya kuliah dan mentor; jendela pendaftaran HS27 ditutup 30 November 2026 dan kuota sekitar 60 penerima.",
    description:
      "Excellence Scholarship & Opportunity Programme (ESOP) dari ETH Zurich membiayai penuh biaya studi dan hidup selama masa magister, ditambah pembebasan biaya kuliah, pendampingan mentor, dan jaringan ETH Foundation. Nilainya 13.500 franc Swiss per semester mulai semester HS27, diberikan untuk durasi normal program (tiga atau empat semester). Untuk tahun akademik 2027/28 tersedia sekitar 60 beasiswa dan keputusan diumumkan akhir Maret. Yang membedakan: ESOP hanya bisa dilamar pada jendela pendaftaran pertama program magister, dan pendaftaran dilakukan lewat eApply yang sama dengan pendaftaran admission magister. Pelamar menyiapkan pre-proposal tesis magister yang disusun sendiri, serta dua nama profesor sebagai pemberi referensi bila program studi tidak meminta referensi. Evaluasi dilakukan Admissions Committee program masing-masing, keputusan akhir di tangan Rektor ETH Zurich. Jendela pendaftaran HS27 dibuka 1 November dan ditutup 30 November 2026 pukul 23.59 waktu Eropa Tengah.",
    benefits: [
      "Tunjangan hidup dan studi 13.500 CHF per semester mulai HS27",
      "Pembebasan penuh biaya kuliah",
      "Pendampingan mentor",
      "Akses jaringan ETH Foundation",
    ],
    requirements: {
      gpaMin: 3.5,
      semesterMin: 8,
      semesterMax: 14,
      language: null,
      nomination: false,
      workYears: 0,
      note: "Terbuka untuk semua kewarganegaraan, termasuk Indonesia. Wajib punya hasil sangat baik pada gelar sarjana, sekitar 10 persen teratas program studi, dinilai sendiri oleh pelamar. Wajib melamar pada jendela pendaftaran pertama program magister. Belum pernah dan tidak sedang menempuh magister. Perlu pre-proposal tesis dan dua profesor sebagai pemberi referensi. Seleksi bisa mencakup wawancara telepon atau video pada Februari. Jendela HS27 sudah ditutup 30 November 2026.",
    },
    documents: [
      "Pendaftaran admission magister ETH lewat eApply",
      "Pre-proposal tesis magister",
      "Dua surat referensi dari profesor",
      "Transkrip nilai sarjana",
      "CV dengan nomor telepon yang bisa dihubungi",
    ],
    sourceUrl:
      "https://ethz.ch/students/en/studies/financial/scholarships/excellencescholarship.html",
    verifiedAt: "2026-12-05",
    tags: ["Resmi", "ETH Zurich", "Magister", "Swiss", "Pendaftaran ditutup"],
    featured: false,
    status: "draft",
    sortOrder: 41,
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
