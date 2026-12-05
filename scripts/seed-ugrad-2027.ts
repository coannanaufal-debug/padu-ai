import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

import { opportunityCreateSchema, toOpportunityRow } from "../lib/opportunity-schema";

// Memperbarui baris contoh "global-ugrad-2027" menjadi data resmi terverifikasi.
// Sumber: AMINEF (halaman diperbarui 4 Des 2026).
config({ path: ".env.local" });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL as string,
  process.env.SUPABASE_SERVICE_ROLE_KEY as string,
  { auth: { persistSession: false, autoRefreshToken: false } },
);

const input = opportunityCreateSchema.parse({
  id: "global-ugrad-2027",
  title: "Global UGRAD 2027/28 — Pertukaran Satu Semester ke Amerika Serikat",
  organizer: "AMINEF dan U.S. Department of State",
  type: "Exchange",
  category: "Exchange",
  country: "Amerika Serikat",
  flag: "🇺🇸",
  levels: ["S1"],
  funding: "Penuh",
  deadline: "2027-01-11",
  fields: [
    "Business/Entrepreneurship",
    "Computer Science",
    "Cybersecurity",
    "Data Science/Statistics",
    "Economics",
    "STEM",
    "Supply Chain Management",
    "Semiconductors",
  ],
  summary:
    "Pertukaran non-gelar satu semester ke kampus AS; pendaftaran ditutup 11 Januari 2027 pukul 23.59 EST.",
  description:
    "Global UGRAD membawa mahasiswa S1 dari lebih dari 50 negara untuk satu semester studi non-gelar di Amerika Serikat. Di Indonesia program ini dikelola AMINEF. Peserta ditempatkan pada semester Gasal 2027 (Agustus–Desember 2027) atau Genap 2028 (Januari–Mei 2028), dan harus siap ditempatkan di salah satunya. Program mencakup kuliah penuh waktu, mata kuliah sejarah dan budaya Amerika, 20 jam pengabdian masyarakat, serta pelatihan pengembangan profesional.",
  benefits: [
    "Biaya kuliah satu semester di kampus AS",
    "Tunjangan hidup dan asuransi",
    "Tiket pesawat pulang-pergi",
    "Pelatihan pengembangan profesional",
  ],
  requirements: {
    gpaMin: 0,
    semesterMin: 3,
    semesterMax: 7,
    language: {
      levelMin: 3,
      label: "IELTS 6,0 / TOEFL iBT 58–70 / ITP 500–523 / Duolingo 100–115",
    },
    nomination: false,
    workYears: 0,
    note: "WNI, berusia di atas 18 tahun per 1 Agustus 2027, terdaftar penuh waktu di program S1/D4 luring di Indonesia, sudah menempuh minimal satu semester, dan masih punya minimal satu semester setelah Desember 2027. Prioritas semester 3–5. Skor bahasa maksimal dua tahun terakhir. Bidang yang didanai terbatas pada daftar resmi (bisnis, STEM, komputer, ekonomi, dan sejenisnya). Wajib memenuhi aturan residensi dua tahun visa J-1.",
  },
  documents: [
    "Formulir aplikasi daring di globalugrad.smapply.us",
    "Transkrip nilai",
    "Skor tes bahasa Inggris (maks. 2 tahun terakhir)",
    "Berkas pendukung prestasi dan kegiatan",
  ],
  sourceUrl:
    "https://www.aminef.or.id/grants-for-indonesians/fulbright-programs/fellowships/global-undergraduate-exchange-program/",
  verifiedAt: "2026-12-05",
  tags: ["Resmi", "Pertukaran", "S1"],
  featured: false,
  status: "published",
  sortOrder: 30,
  dataKind: "resmi",
});

async function main() {
  const row = toOpportunityRow(input, "riset-prioritas-2026-12-05");
  const { error } = await supabase.from("opportunities").upsert(row);
  console.log(`${row.id}: ${error ? error.message : "diperbarui"}`);
}

main();
