import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

import {
  opportunityCreateSchema,
  toOpportunityRow,
} from "../lib/opportunity-schema";

// Menambahkan jalur SMA kelas 12 ke katalog resmi:
//  - Garuda, KIP Kuliah, GKS-U, Türkiye Bursları, BPI
//  - Beasiswa Masuk Kampus X Telkom (rapor semester 1–4)
//
// Sumber riset: pengumuman resmi masing-masing penyelenggara (Desember 2026).
// Jalankan: npx tsx scripts/seed-sma-2027.ts
config({ path: ".env.local" });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL as string,
  process.env.SUPABASE_SERVICE_ROLE_KEY as string,
  { auth: { persistSession: false, autoRefreshToken: false } },
);

const VERIFIED_BY = "riset-sma-2026-12-11";

async function mergeRequirements(
  id: string,
  patch: Record<string, unknown>,
): Promise<void> {
  const { data, error } = await supabase
    .from("opportunities")
    .select("requirements")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(`${id}: ${error.message}`);
  if (!data) {
    console.log(`${id}: tidak ditemukan, dilewati`);
    return;
  }

  const existing =
    data.requirements && typeof data.requirements === "object"
      ? (data.requirements as Record<string, unknown>)
      : {};

  const { error: updateError } = await supabase
    .from("opportunities")
    .update({ requirements: { ...existing, ...patch } })
    .eq("id", id);

  if (updateError) throw new Error(`${id}: ${updateError.message}`);
  console.log(`${id}: requirements diperbarui`);
}

async function setStatus(id: string, status: "published" | "draft") {
  const { error } = await supabase
    .from("opportunities")
    .update({ status })
    .eq("id", id);
  console.log(`${id}: ${error ? error.message : `status ${status}`}`);
}

const newPrograms = [
  {
    id: "gks-u-2027-resmi",
    title: "Global Korea Scholarship (GKS-U) 2027",
    organizer: "Pemerintah Korea Selatan",
    type: "Beasiswa",
    category: "Beasiswa Internasional",
    country: "Korea Selatan",
    flag: "🇰🇷",
    levels: ["S1"],
    funding: "Penuh",
    deadline: "",
    applicationStatus: "ditutup",
    nextCycle:
      "Siklus GKS-U 2028 diperkirakan diumumkan sekitar September 2027; pantau Study in Korea.",
    fields: ["Semua bidang"],
    summary:
      "Beasiswa pemerintah Korea untuk S1: usia di bawah 25 tahun, nilai sekolah ≥80% atau peringkat top 20%.",
    description:
      "GKS-U membiayai studi sarjana di universitas Korea melalui jalur kedutaan atau universitas. Sebagian besar penerima mengikuti kursus bahasa Korea satu tahun sebelum masuk program utama. Siklus 2027 sudah ditutup; persiapan bahasa dan dokumen bisa dimulai untuk siklus berikutnya.",
    benefits: [
      "Biaya kuliah penuh",
      "Biaya hidup bulanan",
      "Kursus bahasa Korea satu tahun",
      "Tiket pesawat",
      "Asuransi kesehatan",
    ],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 2,
      language: {
        levelMin: 2,
        label: "IELTS 5.5 / TOEFL iBT 46 / TOPIK 3",
      },
      nomination: false,
      workYears: 0,
      highSchool: {
        open: true,
        raporMin: 80,
        classRankPercentMax: 20,
        ageMax: 24,
        graduationYear: 2027,
        note: "Jalur S1 untuk lulusan SMA: usia di bawah 25 tahun, nilai keseluruhan ≥80% atau peringkat top 20%. Siklus 2027 sudah ditutup.",
      },
    },
    documents: [
      "Ijazah dan transkrip rapor",
      "Sertifikat bahasa",
      "Rencana studi",
      "Personal statement",
      "Surat rekomendasi",
      "Formulir kesehatan",
    ],
    sourceUrl: "https://www.studyinkorea.go.kr",
    verifiedAt: "2026-12-11",
    tags: ["Resmi", "S1", "Kelas 12"],
    featured: false,
    status: "published",
    sortOrder: 21,
    dataKind: "resmi",
  },
  {
    id: "turkiye-burslari-2027-resmi",
    title: "Türkiye Bursları 2027",
    organizer: "Pemerintah Türkiye",
    type: "Beasiswa",
    category: "Beasiswa Internasional",
    country: "Türkiye",
    flag: "🇹🇷",
    levels: ["S1", "S2", "S3"],
    funding: "Penuh",
    deadline: "",
    applicationStatus: "perlu-cek",
    nextCycle:
      "Pendaftaran biasanya dibuka 10 Januari–20 Februari. Pengumuman resmi siklus 2027 belum terbit; pantau portal Türkiye Bursları.",
    fields: ["Semua bidang"],
    summary:
      "Beasiswa pemerintah Türkiye untuk S1–S3; jalur S1 terbuka bagi lulusan SMA di bawah 21 tahun dengan rapor minimal 70%.",
    description:
      "Türkiye Bursları membiayai studi di universitas Türkiye, termasuk biaya kuliah, biaya hidup, akomodasi, dan kursus bahasa Turki satu tahun. Pelamar memilih program dan universitas, lalu mengikuti seleksi berkas dan wawancara. Tanggal pasti siklus 2027 belum diumumkan.",
    benefits: [
      "Biaya kuliah penuh",
      "Biaya hidup bulanan",
      "Akomodasi",
      "Asuransi kesehatan",
      "Kursus bahasa Turki",
    ],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 2,
      language: null,
      nomination: false,
      workYears: 0,
      highSchool: {
        open: true,
        raporMin: 70,
        ageMax: 20,
        graduationYear: 2027,
        note: "Jalur S1 untuk lulusan SMA: usia di bawah 21 tahun dan nilai rapor minimal 70%. Tanggal pendaftaran 2027 belum diumumkan.",
      },
    },
    documents: [
      "Ijazah dan transkrip",
      "Sertifikat bahasa",
      "Motivation letter",
      "Surat rekomendasi",
      "Paspor",
      "Foto",
    ],
    sourceUrl: "https://www.turkiyeburslari.gov.tr/",
    verifiedAt: "2026-12-11",
    tags: ["Resmi", "S1", "Kelas 12"],
    featured: false,
    status: "published",
    sortOrder: 22,
    dataKind: "resmi",
  },
  {
    id: "kip-kuliah-2027-resmi",
    title: "KIP Kuliah 2027",
    organizer: "Kemdiktisaintek",
    type: "Beasiswa",
    category: "Beasiswa Nasional",
    country: "Indonesia",
    flag: "🇮🇩",
    levels: ["S1"],
    funding: "Penuh",
    deadline: "",
    applicationStatus: "perlu-cek",
    nextCycle:
      "Siklus 2027 belum diumumkan; pantau portal KIP Kuliah untuk jadwal pembukaan akun.",
    fields: ["Semua bidang"],
    summary:
      "Bantuan biaya kuliah untuk calon mahasiswa dari keluarga kurang mampu, termasuk siswa kelas 12 yang akan masuk perguruan tinggi.",
    description:
      "KIP Kuliah membiayai biaya kuliah dan biaya hidup bagi mahasiswa dari keluarga kurang mampu secara ekonomi. Pendaftaran akun 2026 dibuka 3 Februari–1 November 2026 dan sudah ditutup. Siklus 2027 belum diumumkan, tetapi siswa kelas 12 bisa menyiapkan NISN, NPSN, NIK, dan bukti ekonomi sejak sekarang.",
    benefits: [
      "Biaya kuliah penuh",
      "Bantuan biaya hidup bulanan",
      "Tidak ada ikatan dinas",
    ],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 2,
      language: null,
      nomination: false,
      workYears: 0,
      highSchool: {
        open: true,
        economicNeed: ["kip", "dtks", "sktm"],
        note: "Untuk siswa yang akan masuk perguruan tinggi dan berasal dari keluarga kurang mampu. Wajib punya NISN, NPSN, dan NIK valid serta terdata di DTSEN.",
      },
    },
    documents: [
      "NISN dan NPSN",
      "NIK dan kartu keluarga",
      "Bukti KIP / DTKS / SKTM",
      "Rapor semester 1–4",
    ],
    sourceUrl: "https://kip-kuliah.kemdiktisaintek.go.id/",
    verifiedAt: "2026-12-11",
    tags: ["Resmi", "S1", "Kebutuhan ekonomi"],
    featured: false,
    status: "published",
    sortOrder: 23,
    dataKind: "resmi",
  },
  {
    id: "bpi-2027-resmi",
    title: "Beasiswa Pendidikan Indonesia (BPI) 2027 — S1",
    organizer: "Kemdiktisaintek",
    type: "Beasiswa",
    category: "Beasiswa Nasional",
    country: "Multi-negara",
    flag: "🌏",
    levels: ["S1"],
    funding: "Penuh",
    deadline: "",
    applicationStatus: "perlu-cek",
    nextCycle:
      "Siklus BPI 2027 belum diumumkan; jadwal biasanya dibuka sekitar Februari–Mei. Pantau portal resmi BPI.",
    fields: ["Semua bidang"],
    summary:
      "Beasiswa S1 dalam dan luar negeri untuk lulusan SMA/SMK/MA berprestasi, dengan rapor rata-rata minimal 80.",
    description:
      "BPI membiayai studi sarjana di perguruan tinggi dalam atau luar negeri. Seleksi menilai rapor, prestasi, esai, dan rencana studi. Siklus 2027 belum diumumkan, jadi tanggal pendaftaran belum bisa dipastikan; periksa portal resmi sebelum menyiapkan berkas.",
    benefits: [
      "Biaya kuliah penuh",
      "Biaya hidup bulanan",
      "Dukungan biaya pendukung sesuai ketentuan",
    ],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 2,
      language: null,
      nomination: false,
      workYears: 0,
      highSchool: {
        open: true,
        raporMin: 80,
        note: "Untuk lulusan SMA/SMK/MA yang akan menempuh S1. Rata-rata rapor minimal 80 (skala 100) atau IPK minimal 3,00 bila sudah kuliah. Ketentuan usia, bahasa, dan dokumen mengikuti panduan BPI tahun berjalan.",
      },
    },
    documents: [
      "Rapor semester 1–4",
      "Ijazah atau surat keterangan lulus",
      "Esai dan rencana studi",
      "Surat rekomendasi",
      "Sertifikat bahasa bila ada",
    ],
    sourceUrl: "https://beasiswa.kemdiktisaintek.go.id/",
    verifiedAt: "2026-12-11",
    tags: ["Resmi", "S1", "Dalam dan luar negeri"],
    featured: false,
    status: "published",
    sortOrder: 24,
    dataKind: "resmi",
  },
];

async function main() {
  // Program resmi yang sudah ada: tambahkan syarat jalur SMA tanpa menimpa
  // requirements lain yang mungkin diedit admin.
  await mergeRequirements("beasiswa-garuda-2027-resmi", {
    highSchool: {
      open: true,
      raporMin: 85,
      graduationYear: 2027,
      iqMin: 120,
      satMin: 1200,
      note: "Untuk siswa kelas 12/D4. Rapor rata-rata ≥85 (IB 36 / A-Level AAA / ACT 28), IQ ≥120, SAT ≥1200 atau TBS ≥1000, surat sehat ≤6 bulan, dan personal statement. Alternatif bahasa: Prancis B2, Spanyol B1, Mandarin HSK4 180, Jepang N3, Jerman C1.",
    },
  });

  await mergeRequirements("beasiswa-masuk-kampus-x-telkom-2027-resmi", {
    highSchool: {
      open: true,
      note: "Seleksi memakai rapor semester 1–4. Terbuka untuk lulusan SMA/SMK/MA 2025, 2026, atau 2027; sertifikat penghargaan bersifat opsional.",
    },
  });

  await mergeRequirements("asean-ug-ntu-2027-resmi", {
    highSchool: {
      open: true,
      note: "Terbuka untuk lulusan SMA Indonesia. Prestasi akademik dinilai dari hasil ujian akhir sekolah, tanpa ambang rapor numerik. Skor bahasa Inggris wajib dikirim paling lambat pada tenggat pendaftaran.",
    },
  });

  for (const input of newPrograms) {
    const parsed = opportunityCreateSchema.parse(input);
    const row = toOpportunityRow(parsed, VERIFIED_BY);
    const { error } = await supabase.from("opportunities").upsert(row);
    console.log(`${parsed.id}: ${error ? error.message : "diperbarui"}`);
  }

  // Siklus lama tetap tersimpan sebagai draft supaya riwayat tidak hilang,
  // tetapi tidak muncul sebagai duplikat di katalog publik.
  await setStatus("gks-2027", "draft");
  await setStatus("turkiye-burslari-2027", "draft");
  await setStatus("kip-kuliah-2026-resmi", "draft");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
