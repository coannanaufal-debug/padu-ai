import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";
import { isValidIsoDay } from "../lib/iso-date";

// Pemeriksa integritas katalog. Jalankan sebelum deploy:
//   npx tsx scripts/check-catalog-integrity.ts
// Keluar dengan kode 1 bila ada masalah, supaya bisa dipakai di CI.
//
// Yang diperiksa:
//  1. Dua baris terbit yang tampak seperti program yang sama (judul mirip).
//  2. Baris `contoh` terbit padahal sudah ada baris `resmi` untuk program sama.
//  3. Baris terbit yang tenggatnya sudah lewat.
//  4. Baris `resmi` tanpa source_url atau verified_at.
//  5. Baris draft yang masih menyimpan tenggat (harus dikosongkan).
//  6. Kategori di luar daftar resmi.
//  7. Baris resmi terbit tanpa tenggat dan tanpa next_cycle.
//  8. Baris `contoh` terbit yang masih punya tenggat atau verified_at.
config({ path: ".env.local" });

interface Row {
  id: string;
  title: string;
  organizer: string;
  status: string;
  data_kind: string;
  deadline: string | null;
  source_url: string | null;
  verified_at: string | null;
  category: string;
  application_status: string | null;
  next_cycle: string | null;
}

// Kunci program diturunkan dari id, bukan judul. Judul terlalu berisik:
// "Beasiswa Garuda" dan "Magang Kemenlu" berbagi kata "2027" dan "luar negeri"
// padahal programnya berbeda. Id kita mengikuti pola yang konsisten:
//   <program>-<tahun>[-<tahun>][-resmi]
// jadi cukup buang akhiran tahun dan penanda sumber.
function programKey(id: string): string {
  return id
    .toLowerCase()
    .replace(/-resmi$/, "")
    .replace(/-contoh$/, "")
    .replace(/-20\d{2}(-20\d{2})?$/, "");
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

const VALID_STATUS = new Set(["buka", "ditutup", "perlu-cek"]);

async function main() {
  const sb = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL as string,
    process.env.SUPABASE_SERVICE_ROLE_KEY as string,
    { auth: { persistSession: false } },
  );

  const { data, error } = await sb
    .from("opportunities")
    .select(
      "id,title,organizer,status,data_kind,deadline,source_url,verified_at,category,application_status,next_cycle",
    )
    .order("id");

  if (error) {
    console.log(`GAGAL membaca database: ${error.message}`);
    process.exit(1);
  }

  const rows = (data ?? []) as Row[];
  const published = rows.filter((r) => r.status === "published");
  const drafts = rows.filter((r) => r.status !== "published");
  const problems: string[] = [];

  // 1-2. Program sama punya lebih dari satu baris terbit.
  const byKey = new Map<string, Row[]>();
  for (const r of published) {
    const key = programKey(r.id);
    byKey.set(key, [...(byKey.get(key) ?? []), r]);
  }
  for (const [key, group] of byKey) {
    if (group.length < 2) continue;
    const kinds = group.map((r) => r.data_kind).sort().join("+");
    const label =
      kinds === "contoh+resmi"
        ? "contoh menutupi resmi"
        : "kemungkinan duplikat";
    problems.push(
      `${label}: program "${key}" terbit ${group.length}x -> ${group
        .map((r) => `${r.id} (${r.data_kind})`)
        .join(", ")}`,
    );
  }

  // 3. Status siklus yang tidak konsisten dengan tenggat. Ini pemeriksaan
  //    paling penting: tujuannya memastikan tidak ada baris yang bilang "buka"
  //    padahal tenggatnya sudah lewat, atau sebaliknya. Status yang diturunkan
  //    dari tenggat memang tidak bisa bertentangan, tetapi status yang diisi
  //    manual oleh admin bisa — dan itu yang akan menipu pengguna.
  const now = today();
  for (const r of rows) {
    if (r.data_kind !== "resmi") {
      if (r.application_status) {
        problems.push(
          `data contoh tidak boleh punya status siklus: ${r.id} (${r.application_status})`,
        );
      }
      continue;
    }

    if (r.application_status && !VALID_STATUS.has(r.application_status)) {
      problems.push(
        `status siklus tidak dikenal: ${r.id} (${r.application_status})`,
      );
      continue;
    }

    if (r.deadline && !isValidIsoDay(r.deadline)) {
      problems.push(`tenggat bukan tanggal yang sah: ${r.id} (${r.deadline})`);
      continue;
    }

    // Status turunan dari tenggat harus cocok dengan kenyataan hari ini.
    if (r.deadline && r.application_status) {
      const derived = r.deadline >= now ? "buka" : "ditutup";
      if (r.application_status !== derived) {
        problems.push(
          `status "${r.application_status}" bertentangan dengan tenggat ${r.deadline} (seharusnya "${derived}"): ${r.id}`,
        );
      }
    }

    // "ditutup" tanpa tanggal sah, tapi harus dijelaskan lewat next_cycle.
    if (r.application_status === "ditutup" && !r.deadline && !r.next_cycle) {
      problems.push(
        `ditutup tanpa tenggat dan tanpa next_cycle: ${r.id} (pengguna tidak tahu kapan menunggu)`,
      );
    }

    // "perlu-cek" tidak boleh punya tanggal: kalau tanggalnya ada, statusnya
    // harus diturunkan dari tanggal itu, bukan dibiarkan "perlu-cek".
    if (r.application_status === "perlu-cek" && r.deadline) {
      problems.push(
        `perlu-cek padahal punya tenggat ${r.deadline}: ${r.id}`,
      );
    }
  }

  // 4. Baris resmi tanpa bukti sumber.
  for (const r of rows) {
    if (r.data_kind !== "resmi") continue;
    if (!r.source_url || !/^https?:\/\//.test(r.source_url)) {
      problems.push(`resmi tanpa source_url: ${r.id}`);
    }
    if (!r.verified_at) {
      problems.push(`resmi tanpa verified_at: ${r.id}`);
    }
  }

  // 5. Draft `contoh` tidak boleh membawa tenggat. Baris contoh yang sudah
  //    digantikan baris resmi disimpan sebagai draft; tenggat karangannya harus
  //    kosong supaya tidak pernah ikut terbit kalau statusnya diubah.
  //    Draft `resmi` justru HARUS membawa tenggat asli: itu tanggal resmi
  //    terakhir yang diumumkan, dan itulah dasar label "Ditutup".
  for (const r of drafts) {
    if (r.data_kind === "contoh" && r.deadline) {
      problems.push(`draft contoh masih punya tenggat: ${r.id} (${r.deadline})`);
    }
  }

  // 6. Kategori di luar daftar resmi.
  const allowed = new Set([
    "Beasiswa Nasional",
    "Beasiswa Internasional",
    "Beasiswa Swasta",
    "Exchange",
    "Magang",
  ]);
  for (const r of rows) {
    if (!allowed.has(r.category)) {
      problems.push(`kategori tidak dikenal: ${r.id} (${r.category})`);
    }
  }

  // 7. Setiap baris resmi yang TERBIT harus bisa menjelaskan dirinya sendiri
  //    kepada pengguna: entah punya tenggat (buka/ditutup), atau punya status
  //    eksplisit beserta siklus berikutnya. Baris yang terbit tanpa keduanya
  //    akan tampil sebagai "Belum pasti" tanpa petunjuk apa pun — pengguna
  //    ditinggalkan tanpa arah, padahal labelnya "Resmi".
  for (const r of published) {
    if (r.data_kind !== "resmi") continue;
    if (!r.deadline && !r.next_cycle) {
      problems.push(
        `resmi terbit tanpa tenggat dan tanpa next_cycle: ${r.id} (pengguna tidak tahu kapan harus siap)`,
      );
    }
  }

  // 8. Baris `contoh` yang TERBIT tidak boleh membawa tanggal karangan.
  //    Tenggat dan tanggal verifikasi pada data contoh adalah karangan: tidak
  //    ada pengumuman resmi yang bisa dirujuk. Kalau dibiarkan, katalog akan
  //    menampilkan label "Diverifikasi" untuk data yang tidak pernah
  //    diverifikasi, dan tenggat yang tidak pernah ada.
  for (const r of published) {
    if (r.data_kind !== "contoh") continue;
    if (r.verified_at) {
      problems.push(`contoh terbit tidak boleh punya verified_at: ${r.id}`);
    }
    if (r.deadline) {
      problems.push(`contoh terbit tidak boleh punya tenggat: ${r.id}`);
    }
  }

  console.log(
    `TOTAL ${rows.length} | TERBIT ${published.length} | DRAFT ${drafts.length} | ` +
      `RESMI-TERBIT ${published.filter((r) => r.data_kind === "resmi").length}`,
  );

  if (problems.length === 0) {
    console.log("BERSIH: tidak ada masalah integritas.");
    return;
  }

  console.log(`\n${problems.length} MASALAH:`);
  for (const p of problems) console.log(` - ${p}`);
  process.exitCode = 1;
}

main();
