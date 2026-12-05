import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";
import type { z } from "zod";

import { opportunityCreateSchema, toOpportunityRow } from "../lib/opportunity-schema";

// Gelombang ketujuh: promosi baris `contoh` yang sudah terbit menjadi `resmi`.
//
// Semua ID dipertahankan persis seperti baris lama, supaya tidak lahir pasangan
// contoh+resmi untuk program yang sama. Yang berubah hanya isi yang bisa
// dipertanggungjawabkan ke pengumuman resmi penyelenggara.
//
// Diverifikasi 2026-12-05. Yang sengaja TIDAK diisi: ambang IPK, skor bahasa,
// dan komponen biaya yang tidak disebut di halaman resmi. Nilai netral (0) dan
// bahasa null lebih jujur daripada angka karangan.
//
//  - yseali-2027              : tenggat resmi 12 Okt 2026 (sudah tutup)
//  - erasmus-exchange-2027    : tanpa tenggat pusat; lewat kantor Erasmus kampus
//  - jasso-exchange-2027      : tanpa tenggat langsung; aplikasi lewat kampus Jepang
//  - aims-2027                : tanpa tenggat pusat; seleksi di kampus asal
//  - lpdp-2027                : menjadi LPDP 2026 Tahap 2, tenggat 31 Jul 2026
//  - beasiswa-unggulan-2027   : menjadi Beasiswa Unggulan 2026, tenggat 24 Agu 2026
//  - turkiye-burslari-2027    : menjadi Türkiye Scholarships 2026, tenggat 20 Feb 2026
config({ path: ".env.local" });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL as string,
  process.env.SUPABASE_SERVICE_ROLE_KEY as string,
  { auth: { persistSession: false, autoRefreshToken: false } },
);

const verifiedBy = "riset-prioritas-2026-12-05";

type Input = z.input<typeof opportunityCreateSchema>;

const rows: Input[] = [
  // 1. YSEALI Academic Fellowship — institut lima minggu di kampus AS.
  {
    id: "yseali-2027",
    title: "YSEALI Academic Fellowship 2027",
    organizer: "Pemerintah Amerika Serikat (Kedutaan AS untuk ASEAN)",
    type: "Exchange",
    category: "Exchange",
    country: "Amerika Serikat",
    flag: "🇺🇸",
    levels: ["S1"],
    funding: "Penuh",
    deadline: "2026-10-12",
    fields: ["Sosial", "Bisnis", "Pendidikan"],
    summary:
      "Fellowship lima minggu di kampus Amerika Serikat untuk mahasiswa dan lulusan baru Asia Tenggara. Pendaftaran 2027 ditutup 12 Oktober 2026 pukul 20.00 WIB.",
    description:
      "YSEALI Academic Fellowship menempatkan peserta dari negara anggota ASEAN di kampus Amerika Serikat selama lima minggu untuk institute intensif. Isinya mencakup academic residency, pengembangan kepemimpinan, study tour, dan kegiatan pengabdian masyarakat. Empat tema yang ditawarkan: economic prosperity, liberty and freedom, natural resources, serta peace and security. Pemohon harus warga negara atau penduduk Indonesia, berusia 18-25 tahun pada saat tenggat, dan berstatus mahasiswa S1 aktif atau lulusan baru dalam empat tahun terakhir. Kemampuan bahasa Inggris diperlukan. Biaya visa ditanggung program. Pengumuman resmi menyebut pendaftaran ditutup 12 Oktober 2026 pukul 20.00 WIB, dan untuk siklus 2027 warga Burma dan Laos tidak eligible. Tidak ada ambang IPK atau skor bahasa yang dipublikasikan, jadi katalog tidak mencantumkannya.",
    benefits: [
      "Program lima minggu di kampus Amerika Serikat",
      "Academic residency dan pengembangan kepemimpinan",
      "Study tour",
      "Kegiatan pengabdian masyarakat",
      "Biaya visa ditanggung program",
    ],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 8,
      language: null,
      nomination: false,
      workYears: 0,
      note: "Warga negara atau penduduk Indonesia. Usia 18-25 tahun pada tenggat. Mahasiswa S1 aktif atau lulusan baru maksimal empat tahun terakhir. Butuh kemampuan bahasa Inggris; tidak ada ambang IPK atau skor resmi yang dipublikasikan. Pengumuman 2027 menyebut Burma dan Laos tidak eligible. Tenggat 12 Oktober 2026 pukul 20.00 WIB sudah lewat.",
    },
    documents: [
      "Formulir pendaftaran daring lewat halaman resmi",
      "Dokumen pendukung sesuai petunjuk resmi",
    ],
    sourceUrl: "https://asean.usmission.gov/ysealiafp/",
    verifiedAt: "2026-12-05",
    tags: ["Resmi", "Ditutup", "YSEALI", "ASEAN", "Fellowship", "Amerika Serikat"],
    featured: false,
    status: "published",
    sortOrder: 50,
    dataKind: "resmi",
  },

  // 2. Erasmus+ — pergerakan mahasiswa lewat perjanjian antaruniversitas.
  {
    id: "erasmus-exchange-2027",
    title: "Erasmus+ Student Mobility 2027",
    organizer: "Uni Eropa (Erasmus+ Programme)",
    type: "Exchange",
    category: "Exchange",
    country: "Uni Eropa",
    flag: "🇪🇺",
    levels: ["S1", "S2", "S3"],
    funding: "Sebagian",
    deadline: "",
    fields: ["Semua bidang"],
    summary:
      "Pertukaran mahasiswa ke universitas Eropa lewat perjanjian kerja sama antaruniversitas. Tidak ada formulir atau tenggat pusat; pendaftaran lewat kantor Erasmus kampus asal.",
    description:
      "Erasmus+ mendukung mobilitas mahasiswa di jenjang short-cycle, sarjana, magister, dan doktoral di perguruan tinggi peserta. Bentuknya bisa mobilitas jangka panjang 2-12 bulan atau jangka pendek 5-30 hari yang digabung dengan pembelajaran daring, dengan batas maksimal 12 bulan per siklus studi. Dukungan dana bersifat kontribusi, dan universitas tuan rumah membebaskan biaya kuliah, registrasi, serta ujian. Tidak ada formulir pendaftaran atau tenggat terpusat di tingkat Uni Eropa: mahasiswa mendaftar melalui kantor Erasmus di universitasnya sendiri, dan ketersediaan slot bergantung pada perjanjian yang berlaku.",
    benefits: [
      "Kontribusi dana mobilitas dari program Erasmus+",
      "Pembebasan biaya kuliah, registrasi, dan ujian di universitas tuan rumah",
      "Pengakuan kredit sesuai perjanjian belajar antaruniversitas",
    ],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 14,
      language: null,
      nomination: true,
      workYears: 0,
      note: "Mahasiswa terdaftar di perguruan tinggi peserta Erasmus+ (short-cycle, sarjana, magister, atau doktoral). Durasi jangka panjang 2-12 bulan, jangka pendek 5-30 hari, maksimal 12 bulan per siklus. Tidak ada tenggat pusat; syarat dan seleksi ditentukan kantor Erasmus kampus asal serta universitas tuan rumah.",
    },
    documents: [
      "Learning agreement yang disusun bersama kampus asal dan tujuan",
      "Dokumen pendaftaran sesuai kantor Erasmus kampus asal",
    ],
    sourceUrl:
      "https://erasmus-plus.ec.europa.eu/opportunities/individuals/students/studying-abroad",
    verifiedAt: "2026-12-05",
    tags: ["Resmi", "Erasmus+", "Uni Eropa", "Pertukaran", "ECTS"],
    featured: false,
    status: "published",
    sortOrder: 51,
    dataKind: "resmi",
    applicationStatus: "perlu-cek",
    nextCycle:
      "Tidak ada tenggat pusat: aplikasi dibuka kantor Erasmus masing-masing kampus sepanjang tahun akademik",
  },

  // 3. JASSO — beasiswa untuk mahasiswa yang sudah diterima lewat pertukaran.
  {
    id: "jasso-exchange-2027",
    title: "JASSO Scholarship untuk Mahasiswa Pertukaran di Jepang",
    organizer: "Japan Student Services Organization (JASSO)",
    type: "Exchange",
    category: "Exchange",
    country: "Jepang",
    flag: "🇯🇵",
    levels: ["S1"],
    funding: "Sebagian",
    deadline: "",
    fields: ["Semua bidang"],
    summary:
      "Beasiswa JASSO untuk mahasiswa internasional yang sudah diterima di universitas Jepang lewat perjanjian pertukaran, 8 hari sampai 1 tahun dengan tunjangan 80.000 yen per bulan. Lamaran diajukan oleh kampus Jepang.",
    description:
      "JASSO memberi beasiswa kepada mahasiswa internasional yang diterima di universitas Jepang berdasarkan perjanjian pertukaran antarkampus. Durasi dukungan antara 8 hari sampai 1 tahun, dengan tunjangan 80.000 yen per bulan. Aplikasi tidak diajukan langsung oleh mahasiswa: universitas Jepang yang menyeleksi dan mengajukan penerima ke JASSO, sehingga tidak ada tenggat resmi yang bisa dipakai lintas kampus. Mahasiswa yang ingin ikut diminta menanyakan detail ke kampus asal dan ke universitas Jepang tujuan. Halaman resmi yang dirujuk diperbarui per 31 Januari 2024.",
    benefits: ["Tunjangan 80.000 yen per bulan", "Durasi dukungan 8 hari sampai 1 tahun"],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 8,
      language: null,
      nomination: true,
      workYears: 0,
      note: "Mahasiswa internasional yang diterima di universitas Jepang melalui perjanjian pertukaran. Aplikasi hanya lewat universitas Jepang; tidak ada pendaftaran langsung oleh mahasiswa dan tidak ada tenggat pusat. Detail syarat akademik dan bahasa ditentukan kampus tujuan, jadi periksa ke kantor internasional.",
    },
    documents: [
      "Dokumen yang diminta universitas Jepang tujuan",
      "Konfirmasi status pertukaran dari kampus asal",
    ],
    sourceUrl: "https://www.jasso.go.jp/en/ryugaku/scholarship_j/ukeire.html",
    verifiedAt: "2026-12-05",
    tags: ["Resmi", "JASSO", "Jepang", "Pertukaran", "Jangka pendek"],
    featured: false,
    status: "published",
    sortOrder: 52,
    dataKind: "resmi",
    applicationStatus: "perlu-cek",
    nextCycle:
      "Tanpa tenggat langsung: universitas Jepang mengajukan penerima ke JASSO sesuai jadwal internal kampus",
  },

  // 4. AIMS — pertukaran satu semester di kampus anggota Asia Tenggara.
  {
    id: "aims-2027",
    title: "AIMS Programme — Pertukaran Satu Semester di Asia Tenggara",
    organizer: "SEAMEO RIHED",
    type: "Exchange",
    category: "Exchange",
    country: "Multi-negara",
    flag: "🌏",
    levels: ["S1"],
    funding: "Sebagian",
    deadline: "",
    fields: ["Semua bidang"],
    summary:
      "Pertukaran satu semester bagi mahasiswa S1 di universitas anggota AIMS di Asia Tenggara, termasuk Indonesia. Seleksi lewat kampus asal; dukungan biaya berbeda tiap negara dan kampus.",
    description:
      "AIMS (ASEAN International Mobility for Students) menyediakan pertukaran satu semester bagi mahasiswa sarjana di universitas anggota, dengan Indonesia termasuk di antara sembilan negara anggota. Penerimaan bergantung pada dua tahap: syarat dari universitas tuan rumah dan seleksi di universitas asal. Pengakuan kredit dilakukan berdasarkan kesepakatan antaruniversitas. Besaran dukungan finansial berbeda-beda menurut pemerintah dan universitas asal, jadi tidak ada nilai tetap yang bisa dicantumkan. Calon peserta diarahkan menghubungi kantor kerja sama internasional (IRO) kampus masing-masing untuk jadwal dan rincian siklus berjalan.",
    benefits: [
      "Pertukaran satu semester di universitas anggota AIMS",
      "Pengakuan kredit berdasarkan kesepakatan antaruniversitas",
      "Dukungan finansial bervariasi menurut pemerintah dan universitas asal",
    ],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 8,
      language: null,
      nomination: true,
      workYears: 0,
      note: "Mahasiswa S1 di universitas anggota AIMS. Wajib memenuhi syarat universitas tuan rumah dan lolos seleksi universitas asal. Sembilan negara anggota, termasuk Indonesia. Tidak ada tenggat pusat maupun besaran dana tetap; hubungi kantor kerja sama internasional kampus untuk rincian siklus berjalan.",
    },
    documents: [
      "Dokumen seleksi dari kantor kerja sama internasional kampus asal",
      "Dokumen yang diminta universitas tuan rumah",
    ],
    sourceUrl: "https://aims-rihed.net/get-involved/",
    verifiedAt: "2026-12-05",
    tags: ["Resmi", "AIMS", "ASEAN", "Pertukaran", "Transfer SKS"],
    featured: false,
    status: "published",
    sortOrder: 53,
    dataKind: "resmi",
    applicationStatus: "perlu-cek",
    nextCycle:
      "Tanpa tenggat pusat: jadwal pendaftaran ditentukan tiap kampus anggota melalui kantor kerja sama internasional",
  },

  // 5. LPDP 2026 Tahap 2 — bukan 2027. Jadwal resmi sudah berjalan.
  {
    id: "lpdp-2027",
    title: "Beasiswa LPDP 2026 — Tahap 2",
    organizer: "LPDP Kementerian Keuangan",
    type: "Beasiswa",
    category: "Beasiswa Nasional",
    country: "Multi-negara",
    flag: "🌏",
    levels: ["S2", "S3"],
    funding: "Penuh",
    deadline: "2026-07-31",
    fields: ["Semua bidang"],
    summary:
      "Beasiswa LPDP untuk jenjang magister dan doktoral pada Tahap 2 tahun 2026. Pendaftaran 30 Juni - 31 Juli 2026; hasil akhir diumumkan 30 November 2026.",
    description:
      "Beasiswa LPDP membiayai studi magister dan doktoral, dalam maupun luar negeri. Jadwal resmi Tahap 2 2026: pendaftaran 30 Juni - 31 Juli 2026, verifikasi administrasi 3 Agustus, pengumuman hasil administrasi 28 Agustus, tes scholastic 29 September - 4 Oktober, tes substantif 14 Oktober - 20 November, pengumuman hasil 30 November 2026, dan perkuliahan paling cepat 1 Januari 2027. Syarat detail, termasuk batas IPK dan skor bahasa, diatur dalam panduan resmi pendaftaran yang diterbitkan LPDP; katalog tidak mengarang angka karena ambangnya bisa berbeda antar program dan skema.",
    benefits: [],
    requirements: {
      gpaMin: 0,
      semesterMin: 8,
      semesterMax: 14,
      language: null,
      nomination: false,
      workYears: 0,
      note: "Untuk pelamar jenjang S2 dan S3 pada Tahap 2 2026. Syarat akademik, bahasa, dan dokumen lengkap ada di panduan resmi LPDP; katalog tidak mencantumkan angka karena berbeda per program. Pendaftaran 30 Juni - 31 Juli 2026 sudah ditutup.",
    },
    documents: ["Dokumen sesuai panduan resmi pendaftaran LPDP"],
    sourceUrl: "https://lpdp.kemenkeu.go.id/beasiswa/pendaftaran-beasiswa/",
    verifiedAt: "2026-12-05",
    tags: ["Resmi", "Ditutup", "LPDP", "Pemerintah", "Magister", "Doktoral"],
    featured: false,
    status: "published",
    sortOrder: 54,
    dataKind: "resmi",
    nextCycle: "Menunggu jadwal pendaftaran tahap berikutnya yang diumumkan LPDP",
  },

  // 6. Beasiswa Unggulan 2026 — siklus 2026, bukan 2027.
  {
    id: "beasiswa-unggulan-2027",
    title: "Beasiswa Unggulan 2026",
    organizer: "Kemendikdasmen",
    type: "Beasiswa",
    category: "Beasiswa Nasional",
    country: "Indonesia",
    flag: "🇮🇩",
    levels: ["S1", "S2", "S3"],
    funding: "Sebagian",
    deadline: "2026-08-24",
    fields: ["Semua bidang"],
    summary:
      "Bantuan biaya pendidikan untuk jenjang S1, S2, dan S3 melalui jalur Masyarakat Berprestasi atau Pegawai Kemendikdasmen. Pendaftaran 20-24 Agustus 2026.",
    description:
      "Beasiswa Unggulan memberi biaya pendidikan bagi jenjang S1, S2, dan S3 melalui jalur Masyarakat Berprestasi atau Pegawai Kemendikdasmen, di perguruan tinggi sesuai ketentuan program. Jadwal resmi 2026 membuka pendaftaran 20-24 Agustus 2026; tanggal ini bersifat perkiraan dan bisa berubah, jadi selalu cek halaman resmi. Besaran bantuan dan rincian syarat berbeda per jalur dan ditetapkan dalam ketentuan resmi; katalog tidak mencantumkan angka IPK atau skor bahasa karena tidak dipublikasikan sebagai ambang tetap.",
    benefits: ["Bantuan biaya pendidikan sesuai jalur dan ketentuan resmi"],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 14,
      language: null,
      nomination: false,
      workYears: 0,
      note: "Jenjang S1, S2, dan S3. Dua jalur: Masyarakat Berprestasi dan Pegawai Kemendikdasmen. Syarat dan besaran bantuan berbeda per jalur; tidak ada ambang IPK atau skor bahasa yang dipublikasikan sebagai angka tetap. Pendaftaran 20-24 Agustus 2026 sudah lewat dan tanggalnya bisa berubah.",
    },
    documents: ["Dokumen sesuai ketentuan resmi tiap jalur pendaftaran"],
    sourceUrl: "https://beasiswaunggulan.kemendikdasmen.go.id/",
    verifiedAt: "2026-12-05",
    tags: ["Resmi", "Ditutup", "Beasiswa Unggulan", "Dalam negeri", "Sebagian"],
    featured: false,
    status: "published",
    sortOrder: 55,
    dataKind: "resmi",
    nextCycle: "Siklus 2027 belum diumumkan; pantau halaman resmi Beasiswa Unggulan",
  },

  // 7. Türkiye Scholarships 2026 — siklus 2026, bukan 2027.
  {
    id: "turkiye-burslari-2027",
    title: "Türkiye Scholarships 2026",
    organizer: "Pemerintah Türkiye",
    type: "Beasiswa",
    category: "Beasiswa Internasional",
    country: "Türkiye",
    flag: "🇹🇷",
    levels: ["S1", "S2", "S3"],
    funding: "Penuh",
    deadline: "2026-02-20",
    fields: ["Semua bidang"],
    summary:
      "Beasiswa pemerintah Türkiye yang kompetitif dan penuh waktu untuk mahasiswa internasional dari semua negara, jenjang associate sampai doktoral. Pendaftaran 10 Januari - 20 Februari 2026.",
    description:
      "Türkiye Scholarships adalah beasiswa pemerintah yang dibiayai negara, kompetitif, dan berjalan penuh waktu untuk mahasiswa internasional dari semua negara, mencakup jenjang associate, sarjana, magister, dan doktoral. Paket dukungannya meliputi biaya kuliah, akomodasi, asuransi kesehatan, penempatan universitas, serta fasilitas akademik, sosial, dan budaya. Pendaftaran siklus 2026 dibuka 10 Januari dan ditutup 20 Februari 2026. Jadwal dan ketentuan siklus 2027 belum diumumkan di halaman resmi yang dirujuk.",
    benefits: [
      "Biaya kuliah",
      "Akomodasi",
      "Asuransi kesehatan",
      "Penempatan universitas",
      "Fasilitas akademik, sosial, dan budaya",
    ],
    requirements: {
      gpaMin: 0,
      semesterMin: 1,
      semesterMax: 14,
      language: null,
      nomination: false,
      workYears: 0,
      note: "Mahasiswa internasional dari semua negara, jenjang associate sampai doktoral. Beasiswa kompetitif dan penuh waktu. Pendaftaran 10 Januari - 20 Februari 2026 sudah ditutup. Syarat akademik dan bahasa detail ada di syarat resmi tiap jenjang; katalog tidak mencantumkan ambang angka.",
    },
    documents: ["Dokumen sesuai formulir pendaftaran resmi Türkiye Scholarships"],
    sourceUrl:
      "https://www.turkiyeburslari.gov.tr/announcements/turkiye-scholarships-2026-applications-121",
    verifiedAt: "2026-12-05",
    tags: ["Resmi", "Ditutup", "Türkiye", "Pemerintah", "Semua jenjang"],
    featured: false,
    status: "published",
    sortOrder: 56,
    dataKind: "resmi",
    nextCycle: "Siklus 2027 belum diumumkan; pantau pengumuman resmi Türkiye Scholarships",
  },
];

async function main() {
  for (const input of rows) {
    const row = toOpportunityRow(opportunityCreateSchema.parse(input), verifiedBy);
    const { error } = await supabase.from("opportunities").upsert(row);
    console.log(`${row.id}: ${error ? error.message : "tersimpan"}`);
  }

  const check = await supabase
    .from("opportunities")
    .select("id,data_kind,status,deadline,application_status,next_cycle")
    .in(
      "id",
      rows.map((r) => r.id),
    );
  if (check.error) {
    console.log(`verifikasi baca: ${check.error.message}`);
    return;
  }
  for (const r of check.data ?? []) {
    console.log(
      `cek ${r.id}: ${r.data_kind} ${r.status} deadline=${r.deadline || "-"} status=${r.application_status ?? "-"} next=${r.next_cycle ? "ada" : "-"}`,
    );
  }
}

main();
