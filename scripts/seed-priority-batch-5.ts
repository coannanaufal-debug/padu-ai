import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";
import type { z } from "zod";

import { opportunityCreateSchema, toOpportunityRow } from "../lib/opportunity-schema";

// Gelombang kelima (kelompok universitas/lembaga internasional), diverifikasi
// 2026-12-05 langsung dari halaman resmi.
//
// Hasil pemeriksaan 8 program:
//  - Boustany Cambridge MBA 2027 : masih buka  -> terbit
//  - Knight-Hennessy 2027        : tutup 6 Okt 2026 -> draft
//  - Yenching Academy 2027       : tutup 1 Des 2026 -> draft
//  - Clarendon 2027-28           : tanpa tenggat tunggal, ikut tenggat program
//  - Schwarzman 2028-29          : baru rentang bulan (Apr-Sep 2027)
//  - Rotary Peace 2027-28        : tutup, tanggal pasti tidak dipublikasikan
//  - Rhodes Scholarship          : konstituen Global ditangguhkan, Indonesia
//                                  tidak punya jalur -> tidak dimasukkan
//  - Aga Khan ISP                : Indonesia tidak ada di daftar negara eligible
//                                  -> tidak dimasukkan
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
    id: "boustany-cambridge-mba-2027-resmi",
    title: "Boustany Cambridge MBA Scholarship 2027",
    organizer: "Boustany Foundation",
    type: "Beasiswa",
    category: "Beasiswa Internasional",
    country: "Inggris",
    flag: "🇬🇧",
    levels: ["S2"],
    funding: "Sebagian",
    // Halaman resmi: "Deadline for the submission of candidacy: 31st May 2027."
    deadline: "2027-05-31",
    fields: ["Bisnis"],
    summary:
      "Bantuan 75% biaya kuliah MBA Cambridge untuk kelas Autumn 2027, ditambah biaya perjalanan dan akomodasi magang dua bulan di Monaco. Pendaftaran ditutup 31 Mei 2027.",
    description:
      "Boustany Cambridge MBA Scholarship diberikan setiap dua tahun sekali untuk program MBA 12 bulan di Judge Business School, University of Cambridge. Penerima menjadi anggota Pembroke College. Nilai bantuannya 75% dari biaya kuliah, ditambah biaya perjalanan dan akomodasi selama magang dua bulan di kantor Boustany Foundation di Monaco. Urutan yang wajib dipahami: beasiswa ini hanya bisa dilamar setelah pelamar menerima tawaran admission dari program Cambridge MBA, dan berkas harus menyertakan surat penerimaan tersebut beserta skor GMAT dan CV berfoto. Seleksi berlanjut ke satu atau beberapa wawancara dengan yayasan, lalu satu penerima dipilih dan beasiswa diberikan pada Juni 2027.",
    benefits: [
      "Bantuan 75% biaya kuliah Cambridge MBA",
      "Biaya perjalanan dan akomodasi magang di Monaco",
      "Keanggotaan Pembroke College",
    ],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 14,
      language: null,
      nomination: false,
      workYears: 0,
      note: "Terbuka untuk semua kewarganegaraan, termasuk Indonesia, tetapi prioritas diberikan kepada pelamar keturunan Lebanon. Wajib sudah memegang tawaran admission Cambridge MBA sebelum melamar beasiswa. Wajib menyerahkan skor GMAT dan CV berfoto. Penerima wajib menjalani magang dua bulan tidak berbayar di Monaco; biaya perjalanan, makan, dan akomodasi ditanggung yayasan. Tenggat 31 Mei 2027, beasiswa diberikan Juni 2027.",
    },
    documents: [
      "Surat tawaran admission dari Cambridge MBA",
      "CV dengan foto",
      "Skor GMAT",
      "Formulir aplikasi Boustany Foundation",
    ],
    sourceUrl:
      "https://boustany-foundation.org/scholarships/programs/cambridge-university-mba-scholarship/",
    verifiedAt: "2026-12-05",
    tags: ["Resmi", "MBA", "Cambridge", "Sebagian", "Pendaftaran dibuka"],
    featured: false,
    status: "published",
    sortOrder: 36,
    dataKind: "resmi",
  },
  {
    id: "knight-hennessy-2027-resmi",
    title: "Knight-Hennessy Scholars 2027",
    organizer: "Stanford University",
    type: "Beasiswa",
    category: "Beasiswa Internasional",
    country: "Amerika Serikat",
    flag: "🇺🇸",
    levels: ["S2", "S3"],
    funding: "Penuh",
    deadline: "2026-10-06",
    fields: ["Semua bidang"],
    summary:
      "Beasiswa penuh pascasarjana di Stanford; pendaftaran kohort 2027 ditutup 6 Oktober 2026 dan kohort 2028 baru dibuka musim panas 2027.",
    description:
      "Knight-Hennessy Scholars membiayai penuh studi pascasarjana di Stanford University, digabung dengan program pengembangan kepemimpinan. Pelamar mendaftar ke program gelar Stanford pilihan mereka sekaligus ke Knight-Hennessy. Batas akhir kohort 2027 adalah 6 Oktober 2026 pukul 13.00 waktu Pasifik, berlaku sama untuk semua pelamar. Kohort 2028 baru akan dibuka pada musim panas 2027 dan tanggal pastinya belum diumumkan. Tidak ada batas usia dan tidak diperlukan surat dukungan atau nominasi dari institusi.",
    benefits: [
      "Biaya kuliah penuh",
      "Tunjangan hidup",
      "Tunjangan buku dan perlengkapan",
      "Program pengembangan kepemimpinan",
      "Komunitas alumni Knight-Hennessy",
    ],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 14,
      language: null,
      nomination: false,
      workYears: 0,
      note: "Terbuka untuk semua kewarganegaraan, termasuk Indonesia, dan tidak ada batas usia. Tidak memerlukan nominasi atau surat dukungan. Wajib mendaftar ke program gelar Stanford sekaligus. Kohort 2027 sudah ditutup 6 Oktober 2026; kohort 2028 dibuka musim panas 2027 tanpa tanggal pasti.",
    },
    documents: [
      "Aplikasi Knight-Hennessy",
      "Aplikasi program gelar Stanford",
      "Esai dan riwayat akademik",
      "Dua rekomendasi",
      "Skor bahasa Inggris sesuai ketentuan program Stanford",
    ],
    sourceUrl:
      "https://knight-hennessy.stanford.edu/admission/preparing-your-applications/application-deadlines",
    verifiedAt: "2026-12-05",
    tags: ["Resmi", "Stanford", "Pascasarjana", "Pendaftaran ditutup"],
    featured: false,
    status: "draft",
    sortOrder: 37,
    dataKind: "resmi",
  },
  {
    id: "yenching-academy-2027-resmi",
    title: "Yenching Academy 2027",
    organizer: "Yenching Academy, Peking University",
    type: "Beasiswa",
    category: "Beasiswa Internasional",
    country: "Tiongkok",
    flag: "🇨🇳",
    levels: ["S2"],
    funding: "Penuh",
    deadline: "2026-12-01",
    fields: ["Sosial", "Bisnis"],
    summary:
      "Beasiswa magister satu tahun di Peking University bidang studi Tiongkok; pendaftaran 2027 diperpanjang sampai 1 Desember 2026 pukul 12.00 dan sudah tutup.",
    description:
      "Yenching Academy membiayai program magister satu tahun di Peking University yang berfokus pada Tiongkok kontemporer, dengan kuliah dalam bahasa Inggris. Pendaftaran untuk masuk 2027 semula ditutup 30 November 2026, lalu diperpanjang sampai 1 Desember 2026 pukul 12.00 siang karena gangguan portal. Pelamar membuat akun di portal Yenching Academy dan mengirimkan berkas dalam bahasa Inggris, termasuk formulir, pernyataan pribadi, dan surat rekomendasi. Tidak ada batas usia resmi, tetapi belum ada pelamar di atas 29 tahun yang diterima, dan gelar sarjana harus sudah diperoleh paling lambat Agustus tahun masuk.",
    benefits: [
      "Biaya kuliah penuh",
      "Akomodasi di kampus",
      "Tunjangan hidup bulanan",
      "Asuransi kesehatan",
      "Perjalanan studi lapangan",
    ],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 14,
      language: null,
      nomination: false,
      workYears: 0,
      note: "Terbuka untuk pelamar internasional termasuk Indonesia. Wajib sudah atau akan menyelesaikan gelar sarjana paling lambat Agustus tahun masuk. Tidak ada batas usia resmi, tetapi belum ada penerima di atas 29 tahun. Berkas dalam bahasa Inggris. Pendaftaran masuk 2027 sudah ditutup 1 Desember 2026 pukul 12.00.",
    },
    documents: [
      "Formulir aplikasi daring Yenching Academy",
      "Pernyataan pribadi dalam bahasa Inggris",
      "Transkrip dan ijazah sarjana",
      "Surat rekomendasi",
      "Paspor",
    ],
    sourceUrl: "https://yenchingacademy.pku.edu.cn/info/1040/5833.htm",
    verifiedAt: "2026-12-05",
    tags: ["Resmi", "Peking University", "Magister", "Pendaftaran ditutup"],
    featured: false,
    status: "draft",
    sortOrder: 38,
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
