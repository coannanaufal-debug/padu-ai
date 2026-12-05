import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";
import type { z } from "zod";

import { opportunityCreateSchema, toOpportunityRow } from "../lib/opportunity-schema";

// Gelombang kelima kelompok B, diverifikasi 2026-12-05 dari halaman resmi.
//
// Hasil pemeriksaan 9 program:
//  - INPEX Scholarship 2027          : tutup 31 Okt 2026 -> draft
//  - Honjo International Scholarship : tutup 31 Okt 2026 -> draft
//  - ETH Zurich ESOP                 : tutup 30 Nov 2026 -> tidak dimasukkan
//  - KAIST Fall 2027                 : jadwal ADMISSION universitas, bukan
//                                      beasiswa -> tidak dimasukkan
//  - Mitsui-Bussan                   : hanya "mulai Januari 2027", tanpa tanggal
//  - Ajinomoto                       : halaman bertanggal sudah 404, tidak ada
//                                      pengumuman AY2028
//  - ADB-JSP                         : tanpa tanggal siklus; lewat institusi
//  - IsDB 2027-2028                  : tanpa tanggal buka/tutup terpublikasi
//  - SatuBeasiswa                    : portal informasi Kemdiktisaintek, bukan
//                                      pemberi beasiswa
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
    id: "inpex-scholarship-2027-resmi",
    title: "INPEX Scholarship 2027 untuk Pelamar Indonesia",
    organizer: "INPEX Scholarship Foundation",
    type: "Beasiswa",
    category: "Beasiswa Internasional",
    country: "Jepang",
    flag: "🇯🇵",
    levels: ["S2"],
    funding: "Penuh",
    deadline: "2026-10-31",
    fields: ["Teknologi", "Sains", "Kesehatan"],
    summary:
      "Beasiswa penuh magister STEM di universitas Jepang khusus warga negara Indonesia; pendaftaran 2027 ditutup 31 Oktober 2026 dan hanya menerima 4 penerima.",
    description:
      "INPEX Scholarship Foundation didirikan tahun 1981 dari donasi Indonesia Petroleum, Ltd. (sekarang INPEX CORPORATION) untuk mempererat hubungan Jepang dan Indonesia lewat pertukaran mahasiswa. Beasiswa ini khusus warga negara Indonesia yang ingin menempuh magister di bidang STEM (sains, teknik, pertanian, kedokteran, farmasi, arsitektur) di universitas Jepang. Kuota hanya empat penerima. Yang ditanggung: seluruh biaya akademik termasuk biaya ujian masuk, ujian penerimaan, SPP, dan biaya fasilitas; tiket pesawat ekonomi pulang-pergi dari kota besar di Indonesia ke Tokyo; tunjangan hidup 160.000 yen per bulan; tunjangan kedatangan 60.000 yen; dukungan belajar bahasa Jepang maksimal 72.000 yen; serta dukungan konferensi dan riset lapangan maksimal 200.000 yen per tahun. Pendaftaran periode 2027 dibuka 1 Agustus dan ditutup 31 Oktober 2026 pukul 23.59 waktu Tokyo, dikirim lewat email ke isf-foundation@inpex.com. Seleksi berkas lalu wawancara, penerima diumumkan akhir Maret 2027, dan wajib tiba di Jepang paling lambat 31 Maret 2028.",
    benefits: [
      "Biaya akademik penuh termasuk biaya ujian masuk dan SPP",
      "Tiket pesawat ekonomi pulang-pergi Indonesia–Tokyo",
      "Tunjangan hidup 160.000 yen per bulan",
      "Tunjangan kedatangan 60.000 yen",
      "Dukungan belajar bahasa Jepang maksimal 72.000 yen",
      "Dukungan konferensi dan riset lapangan maksimal 200.000 yen per tahun",
    ],
    requirements: {
      gpaMin: 3.0,
      semesterMin: 8,
      semesterMax: 14,
      language: { levelMin: 3, label: "TOEFL iBT / IELTS resmi, tes setelah Oktober 2024" },
      nomination: false,
      workYears: 0,
      note: "Hanya warga negara Indonesia. Sarjana bidang STEM dari universitas Indonesia bereputasi, minimal 16 tahun pendidikan formal. Usia di bawah 30 tahun pada batas akhir. IPK minimal 3,0/4,0. Wajib surat penerimaan dari calon pembimbing di universitas Jepang dan izin kampus atau pemberi kerja. TOEFL iBT atau IELTS resmi yang diambil setelah Oktober 2024. Pendaftaran 2027 sudah ditutup 31 Oktober 2026.",
    },
    documents: [
      "Formulir aplikasi INPEX 2027",
      "Transkrip nilai resmi",
      "Surat rekomendasi dari pembimbing S1 atau pemberi kerja",
      "Ijazah atau surat keterangan akan lulus",
      "Surat penerimaan dari calon pembimbing di universitas Jepang",
      "CV",
      "Skor TOEFL iBT atau IELTS setelah Oktober 2024",
      "Sertifikat JLPT (opsional)",
      "Pasfoto",
    ],
    sourceUrl:
      "https://www.inpex-s.com/pdf/Announcement_of_Scholarships_2027_for_Indonesian.pdf",
    verifiedAt: "2026-12-05",
    tags: ["Resmi", "Khusus Indonesia", "Jepang", "STEM", "Pendaftaran ditutup"],
    featured: false,
    status: "draft",
    sortOrder: 39,
    dataKind: "resmi",
  },
  {
    id: "honjo-international-scholarship-2027-resmi",
    title: "Honjo International Scholarship 2027",
    organizer: "Honjo International Scholarship Foundation",
    type: "Beasiswa",
    category: "Beasiswa Internasional",
    country: "Jepang",
    flag: "🇯🇵",
    levels: ["S2", "S3"],
    funding: "Sebagian",
    deadline: "2026-10-31",
    fields: ["Semua bidang"],
    summary:
      "Tunjangan hidup bulanan untuk mahasiswa asing di sekolah pascasarjana Jepang; pendaftaran 2027 ditutup 31 Oktober 2026 dan kuota sekitar 10 orang.",
    description:
      "Honjo International Scholarship Foundation memberi tunjangan hidup bulanan kepada mahasiswa asing yang sedang atau akan menempuh gelar magister atau doktoral di sekolah pascasarjana Jepang. Semua kewarganegaraan dan semua bidang riset diterima, dan yang membedakan: pelamar boleh mendaftar langsung ke yayasan tanpa pra-seleksi universitas. Pelamar dari luar Jepang juga boleh mendaftar selama sudah diterima di sekolah pascasarjana Jepang. Nilai tunjangan bergantung lama program: 230.000 yen per bulan untuk program 1–2 tahun, 210.000 yen untuk program 3 tahun, dan 180.000 yen untuk program lebih dari 3 tahun. Pendaftaran 2027 dibuka 1 September dan ditutup 31 Oktober 2026, sudah ditutup. Seleksi berkas diumumkan 31 Januari 2027, wawancara 8 Februari 2027 (Tokyo atau panggilan video), hasil akhir 31 Maret 2027. Kuota sekitar sepuluh penerima.",
    benefits: [
      "Tunjangan hidup 230.000 yen per bulan untuk program 1–2 tahun",
      "Tunjangan hidup 210.000 yen per bulan untuk program 3 tahun",
      "Tunjangan hidup 180.000 yen per bulan untuk program di atas 3 tahun",
    ],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 14,
      language: null,
      nomination: false,
      workYears: 0,
      note: "Terbuka untuk semua kewarganegaraan termasuk Indonesia dan semua bidang riset. Wajib sedang atau akan menempuh gelar magister atau doktoral di sekolah pascasarjana Jepang, dan sudah diterima di program tersebut bila mendaftar dari luar Jepang. Tidak memerlukan pra-seleksi universitas; pendaftaran langsung ke yayasan. Wajib mengunggah video dua menit tentang riset. Tunjangan hanya biaya hidup, tidak mencakup biaya kuliah. Pendaftaran 2027 sudah ditutup 31 Oktober 2026.",
    },
    documents: [
      "Formulir aplikasi daring Honjo",
      "Rencana riset memakai templat resmi",
      "Video dua menit tentang riset",
      "Surat keterangan diterima di sekolah pascasarjana Jepang",
      "Transkrip akademik",
    ],
    sourceUrl: "https://www.hisf.or.jp/en/scholarship/foreigner/",
    verifiedAt: "2026-12-05",
    tags: ["Resmi", "Jepang", "Pascasarjana", "Tunjangan hidup", "Pendaftaran ditutup"],
    featured: false,
    status: "draft",
    sortOrder: 40,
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
