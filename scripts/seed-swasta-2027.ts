import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

import {
  opportunityCreateSchema,
  toOpportunityRow,
} from "../lib/opportunity-schema";

// Beasiswa swasta dari pengumuman resmi yang diverifikasi 2026-12-05.
// Sumber: admisi.umy.ac.id/beasiswa/ dan masukkampus.smbbtelkom.ac.id/
config({ path: ".env.local" });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL as string,
  process.env.SUPABASE_SERVICE_ROLE_KEY as string,
  { auth: { persistSession: false, autoRefreshToken: false } },
);

const verifiedBy = "riset-swasta-2026-12-05";

const umySource = "https://admisi.umy.ac.id/beasiswa/";

const rows = [
  {
    id: "beasiswa-dokter-muhammadiyah-umy-2027-resmi",
    title: "Beasiswa Dokter dan Dokter Gigi Muhammadiyah UMY 2027",
    organizer: "Universitas Muhammadiyah Yogyakarta",
    type: "Beasiswa",
    category: "Beasiswa Swasta",
    country: "Indonesia",
    flag: "🇮🇩",
    levels: ["S1"],
    funding: "Penuh",
    deadline: "2027-03-31",
    fields: ["Kesehatan"],
    summary:
      "Pendaftaran 1 Des 2026–31 Mar 2027 untuk lulusan IPA 2026/2027, kader Muhammadiyah dari panti, pesantren, atau SMA Muhammadiyah.",
    description:
      "Beasiswa UMY untuk calon mahasiswa program studi Kedokteran dan Kedokteran Gigi. Membebaskan biaya studi 7 semester S1 dan 4 semester profesi, dengan bantuan biaya hidup, buku, dan penelitian serta pembebasan asrama 2 semester. Kewajiban: IP minimal 2,75 per semester, aktif di IMM, menyelesaikan studi tepat waktu, bersedia mengabdi di amal usaha Muhammadiyah bidang kesehatan, dan tidak menikah selama studi.",
    benefits: [
      "Bebas biaya studi 7 semester S1 dan 4 semester profesi",
      "Bantuan biaya hidup",
      "Bantuan biaya buku dan penelitian",
      "Pembebasan biaya asrama 2 semester",
    ],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 2,
      language: null,
      nomination: false,
      workYears: 0,
      note: "Tidak ada IPK minimal saat pendaftaran; IP tiap semester minimal 2,75. Lulusan IPA 2026/2027, orang tua/wali maksimal S1/D4, tidak buta warna, kader Muhammadiyah dari panti asuhan/pondok pesantren/SMA Muhammadiyah, dan surat keterangan tidak mampu.",
    },
    documents: [
      "Scan ijazah SMA",
      "Scan rapor SMA kelas X–XII (5 semester)",
      "Surat keterangan tinggal di panti/pesantren minimal 2 tahun",
      "Surat rekomendasi pimpinan Muhammadiyah",
      "Surat pengantar sekolah",
      "Surat kesediaan mengabdi di amal usaha Muhammadiyah",
      "Kartu keluarga",
      "Pas foto terbaru",
      "Surat keterangan tidak mampu",
      "Surat keterangan penghasilan orang tua",
      "Foto rumah tampak depan, samping, dan dalam",
    ],
    sourceUrl: umySource,
    verifiedAt: "2026-12-05",
    tags: ["Resmi", "Kader Muhammadiyah", "Kesehatan"],
    featured: false,
    status: "published",
    sortOrder: 10,
    dataKind: "resmi",
  },
  {
    id: "beasiswa-hafizh-muhammadiyah-umy-2027-resmi",
    title: "Beasiswa Hafizh Muhammadiyah Gelombang 1 UMY 2027",
    organizer: "Universitas Muhammadiyah Yogyakarta",
    type: "Beasiswa",
    category: "Beasiswa Swasta",
    country: "Indonesia",
    flag: "🇮🇩",
    levels: ["S1"],
    funding: "Penuh",
    deadline: "2027-01-29",
    fields: ["Semua bidang"],
    summary:
      "Pendaftaran 1 Des 2026–29 Jan 2027 untuk penghafal Al-Qur'an minimal 8 juz, lulusan 2025–2027.",
    description:
      "Pembebasan seluruh biaya studi 4 tahun untuk program Sarjana/Sarjana Terapan atau 3 tahun untuk Diploma Tiga, dievaluasi setiap semester. Penerima wajib aktif di IMM dan mempertahankan atau menambah hafalan; IP minimal 3,00 untuk ilmu sosial dan 2,75 untuk ilmu eksakta.",
    benefits: ["Pembebasan seluruh biaya studi 4 tahun (S1)"],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 2,
      language: null,
      nomination: false,
      workYears: 0,
      note: "Tidak ada IPK minimal saat pendaftaran. Hafalan minimal 8 juz bersertifikat, lulusan 2025–2027, dan tidak sedang menerima beasiswa lain. IP lanjutan ≥3,00 (sosial) atau ≥2,75 (eksakta).",
    },
    documents: [
      "Scan ijazah SMA (jika sudah ada)",
      "Scan rapor semester 1–5",
      "Sertifikat hafalan minimal 8 juz",
      "Pas foto terbaru",
      "Surat keterangan penghasilan orang tua",
      "Bukti prestasi/peringkat siswa (jika ada)",
    ],
    sourceUrl: umySource,
    verifiedAt: "2026-12-05",
    tags: ["Resmi", "Hafizh", "Gelombang 1"],
    featured: false,
    status: "published",
    sortOrder: 11,
    dataKind: "resmi",
  },
  {
    id: "beasiswa-kaum-umy-2027-resmi",
    title: "Beasiswa Kader Unggulan Muhammadiyah (KAUM) Gelombang 1 UMY",
    organizer: "Universitas Muhammadiyah Yogyakarta",
    type: "Beasiswa",
    category: "Beasiswa Swasta",
    country: "Indonesia",
    flag: "🇮🇩",
    levels: ["S1"],
    funding: "Penuh",
    deadline: "2027-01-29",
    fields: ["Semua bidang"],
    summary:
      "Pendaftaran 1 Des 2026–29 Jan 2027 untuk kader Muhammadiyah aktif di Ortom dengan rekomendasi pimpinan.",
    description:
      "Pembebasan seluruh biaya studi 4 tahun untuk Sarjana/Sarjana Terapan atau 3 tahun untuk Diploma Tiga, dievaluasi setiap semester. Penerima wajib aktif di IMM dan memiliki IP minimal 3,00 untuk ilmu sosial atau 2,75 untuk ilmu eksakta.",
    benefits: ["Pembebasan seluruh biaya studi 4 tahun (S1)"],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 2,
      language: null,
      nomination: false,
      workYears: 0,
      note: "Tidak ada IPK minimal saat pendaftaran. Wajib NBM, aktif di Ortom dengan SK/surat keterangan, rekomendasi pimpinan Ortom, tidak menerima beasiswa lain, dan pendapatan orang tua ≤Rp3.000.000/bulan atau ≤Rp750.000 per jiwa.",
    },
    documents: [
      "Scan ijazah SMA (jika sudah ada)",
      "Scan rapor semester 1–5",
      "Surat rekomendasi pimpinan Muhammadiyah",
      "Surat keterangan aktif di Ortom",
      "Pas foto terbaru",
      "Scan slip penghasilan orang tua",
      "Surat keterangan tidak mampu",
      "Kartu keluarga",
      "Foto rumah tampak depan, samping, dan dalam",
    ],
    sourceUrl: umySource,
    verifiedAt: "2026-12-05",
    tags: ["Resmi", "Kader Muhammadiyah", "Gelombang 1"],
    featured: false,
    status: "published",
    sortOrder: 12,
    dataKind: "resmi",
  },
  {
    id: "beasiswa-masuk-kampus-x-telkom-2027-resmi",
    title: "Beasiswa Masuk Kampus X Telkom University 2027",
    organizer: "Telkom University",
    type: "Beasiswa",
    category: "Beasiswa Swasta",
    country: "Indonesia",
    flag: "🇮🇩",
    levels: ["S1"],
    funding: "Penuh",
    deadline: "2026-12-23",
    fields: ["Semua bidang"],
    summary:
      "Pendaftaran 10 Nov–23 Des 2026; seleksi berkas dan rapor semester 1–4, tes online, dan wawancara.",
    description:
      "Jalur penerimaan mahasiswa baru Telkom University bagi siswa SMA/SMK/MA dengan beasiswa hingga 100% sampai lulus. Seleksi meliputi berkas dan rapor semester 1–4, tes online, dan wawancara. Pengumuman akhir 29 Januari 2027.",
    benefits: ["Beasiswa hingga 100% sampai lulus"],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 2,
      language: null,
      nomination: false,
      workYears: 0,
      note: "Tidak ada IPK minimal; seleksi memakai rapor semester 1–4. Lulusan SMA/SMK/MA 2025, 2026, atau 2027. Sertifikat penghargaan bersifat opsional.",
    },
    documents: [
      "Scan rapor semester 1–4",
      "Berkas pendaftaran diunggah online",
      "Sertifikat penghargaan (opsional)",
    ],
    sourceUrl: "https://masukkampus.smbbtelkom.ac.id/",
    verifiedAt: "2026-12-05",
    tags: ["Resmi", "Perusahaan", "Beasiswa penuh"],
    featured: false,
    status: "published",
    sortOrder: 13,
    dataKind: "resmi",
  },
];

async function main() {
  for (const input of rows) {
    const row = toOpportunityRow(
      opportunityCreateSchema.parse(input),
      verifiedBy,
    );
    const { error } = await supabase.from("opportunities").upsert(row);
    console.log(`${row.id}: ${error ? error.message : "tersimpan"}`);
  }
}

main();
