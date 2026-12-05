import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";
import type { z } from "zod";

import { opportunityCreateSchema, toOpportunityRow } from "../lib/opportunity-schema";

// Gelombang ketiga, diverifikasi 2026-12-05 dari halaman resmi.
// Hanya program yang punya pengumuman resmi dengan tanggal pasti yang dimasukkan.
// 1 masih buka (Gates Cambridge) -> published.
// 3 terverifikasi tapi belum buka / sudah tutup -> draft.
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
    id: "gates-cambridge-2027-2028-resmi",
    title: "Gates Cambridge Scholarship 2027/28",
    organizer: "Gates Cambridge Trust, University of Cambridge",
    type: "Beasiswa",
    category: "Beasiswa Internasional",
    country: "Inggris",
    flag: "🇬🇧",
    levels: ["S2", "S3"],
    funding: "Penuh",
    deadline: "2026-12-08",
    fields: ["Semua bidang"],
    summary:
      "Beasiswa penuh pascasarjana di University of Cambridge; pendaftaran putaran internasional dibuka 11 September 2026 dan ditutup 8 Desember 2026 atau 6 Januari 2027 tergantung program.",
    description:
      "Gates Cambridge membiayai penuh studi pascasarjana di University of Cambridge untuk warga negara di luar Inggris Raya. Program yang didanai adalah PhD (penuh atau paruh waktu), MLitt, dan kursus pascasarjana satu tahun, dengan beberapa pengecualian seperti MBA, MFin, MASt, dan gelar sarjana. Seleksi memakai empat kriteria: keunggulan akademik, alasan memilih program, komitmen memperbaiki kehidupan orang lain, dan kapasitas kepemimpinan. Pendaftaran putaran internasional dibuka 11 September 2026. Batas akhir bergantung pada program yang dituju: umumnya 8 Desember 2026 atau 6 Januari 2027 pukul 23.59 waktu Inggris, mengikuti Course Funding Deadline di direktori program Cambridge. Hasil diumumkan paling lambat 8 Maret 2027.",
    benefits: [
      "Biaya kuliah penuh",
      "Tunjangan hidup",
      "Tunjangan keluarga untuk mahasiswa yang membawa tanggungan",
      "Dana penelitian dan konferensi (sesuai ketentuan)",
      "Asuransi kesehatan",
    ],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 14,
      language: null,
      nomination: false,
      workYears: 0,
      note: "Warga negara di luar Inggris Raya, termasuk Indonesia. Tidak ada batas usia dan tidak ada minimum IPK resmi; seleksi menilai transkrip, referensi, dan potensi akademik. Syarat skor bahasa mengikuti ketentuan program Cambridge yang dituju, bukan ketentuan khusus Gates. Pelamar PhD perlu menghubungi calon pembimbing lebih dulu. Batas akhir internasional 8 Desember 2026 atau 6 Januari 2027 tergantung program.",
    },
    documents: [
      "Formulir pendaftaran pascasarjana Cambridge (bagian admission dan funding)",
      "Transkrip nilai",
      "Dua referensi akademik",
      "Referensi khusus Gates Cambridge",
      "Proposal riset (khusus pelamar PhD)",
      "Empat esai seleksi Gates Cambridge",
    ],
    sourceUrl: "https://www.gatescambridge.org/apply/timeline/",
    verifiedAt: "2026-12-05",
    tags: ["Resmi", "Pascasarjana", "Cambridge", "Pendaftaran dibuka"],
    featured: true,
    status: "published",
    sortOrder: 31,
    dataKind: "resmi",
  },
  {
    id: "swedish-institute-global-professionals-2027-resmi",
    title: "SI Scholarship for Global Professionals 2027",
    organizer: "Swedish Institute",
    type: "Beasiswa",
    category: "Beasiswa Internasional",
    country: "Swedia",
    flag: "🇸🇪",
    levels: ["S2"],
    funding: "Penuh",
    deadline: "2027-01-15",
    fields: [
      "Governance",
      "Public Health",
      "Entrepreneurship and Innovation",
      "STEM",
    ],
    summary:
      "Beasiswa penuh magister di Swedia; Indonesia termasuk 34 negara yang eligible. Program magister didaftarkan lewat University Admissions paling lambat 15 Januari 2027, beasiswa dibuka 8–24 Februari 2027.",
    description:
      "SI Scholarship for Global Professionals membiayai penuh studi magister satu atau dua tahun di universitas Swedia, khusus bidang Governance, Public Health, Entrepreneurship and Innovation, serta STEM. Indonesia termasuk dalam 34 negara yang berhak melamar. Alurnya dua tahap: pertama mendaftar program magister yang eligible melalui University Admissions pada 16 Oktober 2026 sampai 15 Januari 2027, lalu mengajukan beasiswa pada 8 sampai 24 Februari 2027 (portal ditutup 14.59 CET pada hari terakhir). Hanya pelamar yang diterima atau diterima bersyarat pada program eligible per hari pengumuman admission yang bisa dinilai. Pengumuman beasiswa 22 April 2027.",
    benefits: [
      "Biaya kuliah penuh, dibayarkan langsung ke universitas",
      "Tunjangan hidup SEK 12.000 per bulan",
      "Hibah perjalanan SEK 15.000 (satu kali)",
      "Keanggotaan SI Network for Global Professionals",
    ],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 14,
      language: null,
      nomination: false,
      workYears: 0,
      note: "Warga negara Indonesia (salah satu dari 34 negara eligible), wajib membayar biaya kuliah di University Admissions, dan sudah diterima pada program magister yang eligible. Wajib punya pengalaman kerja minimal 3.000 jam sebelum Februari 2027, dihitung maksimal dari tiga pemberi kerja, serta pengalaman kepemimpinan. Tidak ada minimum IPK resmi; syarat bahasa mengikuti program yang dituju.",
    },
    documents: [
      "Bukti pendaftaran dan pembayaran biaya aplikasi University Admissions",
      "Bukti pengalaman kerja memakai templat resmi SI",
      "Bukti pengalaman kepemimpinan",
      "Paspor",
    ],
    sourceUrl:
      "https://si.se/en/apply/scholarships/swedish-institute-scholarships-for-global-professionals/",
    verifiedAt: "2026-12-05",
    tags: ["Resmi", "Magister", "Swedia", "Belum dibuka"],
    featured: false,
    status: "draft",
    sortOrder: 32,
    dataKind: "resmi",
  },
  {
    id: "lester-pearson-2027-resmi",
    title: "Lester B. Pearson International Scholarship 2027",
    organizer: "University of Toronto",
    type: "Beasiswa",
    category: "Beasiswa Internasional",
    country: "Kanada",
    flag: "🇨🇦",
    levels: ["S1"],
    funding: "Penuh",
    deadline: "2026-11-06",
    fields: ["Semua bidang"],
    summary:
      "Beasiswa penuh empat tahun S1 di University of Toronto lewat nominasi sekolah; siklus masuk September 2027 sudah ditutup 6 November 2026.",
    description:
      "Lester B. Pearson International Scholarship membiayai kuliah, buku, biaya insidental, dan asrama penuh selama empat tahun di University of Toronto. Sekolah hanya boleh menominasikan satu siswa per tahun, sehingga jalur ini tidak bisa dilamar langsung tanpa nominasi. Untuk masuk September 2027, nominasi sekolah ditutup 9 Oktober 2026, pendaftaran admission U of T ditutup 16 Oktober 2026, dan formulir beasiswa ditutup 6 November 2026. Sekitar 37 penerima dipilih setiap tahun.",
    benefits: [
      "Biaya kuliah penuh empat tahun",
      "Buku dan biaya insidental",
      "Dukungan asrama penuh",
    ],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 14,
      language: null,
      nomination: true,
      workYears: 0,
      note: "Untuk siswa kelas akhir sekolah menengah pada 2026/2027 atau lulusan paling cepat Juni 2026 yang akan mulai kuliah September 2027. Wajib warga negara asing yang butuh izin belajar, dan wajib dinominasikan sekolah. Mahasiswa yang sudah menempuh pendidikan tinggi tidak eligible. Siklus 2027 sudah ditutup 6 November 2026.",
    },
    documents: [
      "Nominasi dari sekolah",
      "Pendaftaran admission University of Toronto",
      "Formulir beasiswa Pearson",
      "Transkrip dan dokumen pendukung",
    ],
    sourceUrl: "https://future.utoronto.ca/pearson-scholarships/",
    verifiedAt: "2026-12-05",
    tags: ["Resmi", "S1", "Kanada", "Pendaftaran ditutup"],
    featured: false,
    status: "draft",
    sortOrder: 33,
    dataKind: "resmi",
  },
  {
    id: "kip-kuliah-2026-resmi",
    title: "KIP Kuliah 2026",
    organizer: "Kementerian Pendidikan Tinggi, Sains, dan Teknologi",
    type: "Beasiswa",
    category: "Beasiswa Nasional",
    country: "Indonesia",
    flag: "🇮🇩",
    levels: ["S1"],
    funding: "Sebagian",
    deadline: "2026-11-01",
    fields: ["Semua bidang"],
    summary:
      "Bantuan biaya kuliah untuk mahasiswa dari keluarga kurang mampu; pendaftaran akun 2026 dibuka 3 Februari sampai 1 November 2026 dan sudah ditutup.",
    description:
      "KIP Kuliah memberi akses pendidikan tinggi bagi siswa berprestasi dari keluarga dengan keterbatasan ekonomi, mencakup biaya kuliah dan bantuan biaya hidup sesuai ketentuan. Pendaftaran memakai NISN, NPSN, dan NIK yang valid di Dapodik. Pada siklus 2026, pendaftaran akun siswa dibuka 3 Februari sampai 1 November 2026, seleksi SNBP 10–18 Februari 2026, UTBK-SNBT 25 Maret–7 April 2026, serta seleksi mandiri PTN dan PTS 15 Juni–1 November 2026. Kelayakan desil dicek lewat DTSEN. Jadwal 2027 belum diumumkan.",
    benefits: [
      "Bantuan biaya kuliah sesuai ketentuan perguruan tinggi",
      "Bantuan biaya hidup bulanan",
      "Berlaku untuk jalur SNBP, UTBK-SNBT, dan seleksi mandiri",
    ],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 14,
      language: null,
      nomination: false,
      workYears: 0,
      note: "Untuk siswa yang akan masuk perguruan tinggi negeri maupun swasta dan berasal dari keluarga kurang mampu secara ekonomi. Wajib punya NISN, NPSN, dan NIK valid serta terdata di DTSEN. Hanya untuk perguruan tinggi negeri di bawah Kemdiktisaintek dan PTKIN Kemenag pada jalur SNBP. Siklus 2026 sudah ditutup 1 November 2026; jadwal 2027 belum ada.",
    },
    documents: [
      "NISN, NPSN, dan NIK yang valid",
      "Kartu Keluarga dan dokumen penghasilan orang tua",
      "Rapor atau transkrip",
      "Bukti pendaftaran seleksi masuk perguruan tinggi",
    ],
    sourceUrl: "https://kip-kuliah.kemdiktisaintek.go.id/",
    verifiedAt: "2026-12-05",
    tags: ["Resmi", "Nasional", "Pendaftaran ditutup"],
    featured: false,
    status: "draft",
    sortOrder: 34,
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

  // Perbaiki duplikat: baris contoh Australia Awards masih terbit bersama
  // baris resmi, sehingga katalog menampilkan dua kartu untuk program sama.
  const { error: dupError } = await supabase
    .from("opportunities")
    .update({ status: "draft" })
    .eq("id", "australia-awards-2027")
    .eq("data_kind", "contoh");
  console.log(
    `australia-awards-2027 (contoh): ${dupError ? dupError.message : "disembunyikan dari katalog"}`,
  );
}

main();
