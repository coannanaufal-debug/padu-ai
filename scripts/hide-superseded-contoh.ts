import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

// Baris `contoh` untuk program yang sudah punya baris `resmi` terverifikasi
// disembunyikan dari katalog. Kalau dibiarkan, katalog menampilkan tenggat
// karangan dari data contoh padahal pengumuman resminya menyatakan sudah tutup.
config({ path: ".env.local" });

const superseded = [
  "australia-awards-2027",
  "chevening-2027",
  "stipendium-hungaricum-2027",
];

async function main() {
  const sb = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL as string,
    process.env.SUPABASE_SERVICE_ROLE_KEY as string,
    { auth: { persistSession: false } },
  );

  for (const id of superseded) {
    const { error, count } = await sb
      .from("opportunities")
      .update({ status: "draft" }, { count: "exact" })
      .eq("id", id)
      .eq("data_kind", "contoh");

    console.log(`${id}: ${error ? error.message : `${count ?? 0} baris contoh disembunyikan`}`);
  }

  const { data } = await sb
    .from("opportunities")
    .select("id,status,data_kind")
    .eq("status", "published");
  const rows = data ?? [];
  console.log(
    `PUBLISHED ${rows.length} | RESMI ${rows.filter((r) => r.data_kind === "resmi").length} | CONTOH ${rows.filter((r) => r.data_kind === "contoh").length}`,
  );
}

main();
