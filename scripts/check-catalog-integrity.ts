import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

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

async function main() {
  const sb = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL as string,
    process.env.SUPABASE_SERVICE_ROLE_KEY as string,
    { auth: { persistSession: false } },
  );

  const { data, error } = await sb
    .from("opportunities")
    .select(
      "id,title,organizer,status,data_kind,deadline,source_url,verified_at,category",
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

  // 3. Tenggat sudah lewat tapi masih terbit.
  const now = today();
  for (const r of published) {
    if (r.deadline && r.deadline < now) {
      problems.push(
        `tenggat lewat tapi masih terbit: ${r.id} (${r.deadline})`,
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

  // 5. Draft yang masih membawa tenggat.
  for (const r of drafts) {
    if (r.deadline) {
      problems.push(`draft masih punya tenggat: ${r.id} (${r.deadline})`);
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
