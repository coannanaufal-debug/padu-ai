import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

// Memulihkan tenggat resmi pada baris `Resmi` yang disimpan sebagai draft.
//
// Aturan lama: draft = tenggat dikosongkan. Aturan itu menghapus satu-satunya
// informasi yang membuat program tutup bisa ditampilkan dengan jujur, dan
// menyembunyikan fakta seperti "SI Swedia tahap 1 masih buka sampai 15 Jan".
//
// Aturan baru: tenggat adalah fakta terverifikasi dan selalu disimpan. Status
// aplikasi (buka / belum dibuka / ditutup) diturunkan dari tenggat itu sendiri,
// sehingga tidak ada dua sumber kebenaran yang bisa berbeda.
//
// Semua tanggal di bawah dikutip dari pengumuman resmi yang diperiksa
// 2026-12-04/05. Sengaja dikosongkan hanya baris yang pengumumannya memang
// tidak menyebut tanggal pasti.
config({ path: ".env.local" });

interface Fix {
  id: string;
  deadline: string;
  note: string;
}

const fixes: Fix[] = [
  {
    id: "kjmu-2026-resmi",
    deadline: "2026-10-06",
    note: "pendataan Tahap II 2026 ditutup 6 Okt 2026",
  },
  {
    id: "dataprint-2026-resmi",
    deadline: "2026-11-30",
    note: "periode keempat 2026 ditutup 30 Nov 2026",
  },
  {
    id: "lester-pearson-2027-resmi",
    deadline: "2026-11-06",
    note: "formulir beasiswa ditutup 6 Nov 2026",
  },
  {
    id: "kip-kuliah-2026-resmi",
    deadline: "2026-11-01",
    note: "pendaftaran akun 2026 ditutup 1 Nov 2026",
  },
  {
    id: "eth-zurich-esop-2027-resmi",
    deadline: "2026-11-30",
    note: "jendela HS27 ditutup 30 Nov 2026 23.59 MEZ",
  },
  {
    id: "knight-hennessy-2027-resmi",
    deadline: "2026-10-06",
    note: "kohort 2027 ditutup 6 Okt 2026 13.00 PT",
  },
  {
    id: "yenching-academy-2027-resmi",
    deadline: "2026-12-01",
    note: "diperpanjang sampai 1 Des 2026 12.00",
  },
  {
    id: "inpex-scholarship-2027-resmi",
    deadline: "2026-10-31",
    note: "ditutup 31 Okt 2026 23.59 waktu Tokyo",
  },
  {
    id: "honjo-international-scholarship-2027-resmi",
    deadline: "2026-10-31",
    note: "ditutup 31 Okt 2026",
  },
  {
    id: "mext-2027",
    deadline: "2026-04-22",
    note: "S2/S3 ditutup 22 Apr 2026, S1 19 Apr 2026",
  },
  {
    id: "teladan-tanoto-2027-resmi",
    deadline: "2026-09-07",
    note: "ditutup 7 Sep 2026",
  },
  {
    id: "bakti-bca-2027-resmi",
    deadline: "2026-09-30",
    note: "ditutup 30 Sep 2026",
  },
  {
    id: "djarum-beasiswa-plus-2027",
    deadline: "2026-06-10",
    note: "siklus 2026/2027 ditutup 10 Jun 2026",
  },
  {
    id: "chevening-2027-2028-resmi",
    deadline: "2026-11-05",
    note: "pendaftaran 2027/2028 ditutup awal Oktober-November 2026",
  },
  {
    id: "erasmus-mundus-2027",
    deadline: "2027-01-31",
    note: "tenggat per konsorsium, umumnya Okt 2026-Jan 2027",
  },
];

// Baris yang sengaja tidak diberi tenggat: pengumuman resminya memang tidak
// menyebut tanggal pasti. statusApp akan menjadi "perlu-cek".
const noDate = [
  "swedish-institute-global-professionals-2027-resmi",
  "stipendium-hungaricum-2027-2028-resmi",
];

async function main() {
  const sb = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL as string,
    process.env.SUPABASE_SERVICE_ROLE_KEY as string,
    { auth: { persistSession: false } },
  );

  for (const fix of fixes) {
    const { error, count } = await sb
      .from("opportunities")
      .update({ deadline: fix.deadline }, { count: "exact" })
      .eq("id", fix.id)
      .eq("data_kind", "resmi");

    console.log(
      `${fix.id}: ${error ? error.message : `${count ?? 0} baris -> ${fix.deadline}`} (${fix.note})`,
    );
  }

  for (const id of noDate) {
    console.log(`${id}: sengaja tanpa tenggat, status "perlu-cek"`);
  }
}

main();
