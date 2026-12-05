import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

// Mengosongkan tanggal karangan pada SEMUA baris `contoh`.
//
// Baris contoh (data ilustrasi, bukan hasil riset) selama ini membawa tenggat
// dan tanggal verifikasi yang dikarang. UI memperlakukannya sebagai fakta:
// label "Diverifikasi" muncul, dan tenggat palsu membuat program tampak buka
// atau tutup padahal tidak ada pengumuman resmi yang bisa dirujuk.
//
// Keputusan: tanggal karangan dibuang seluruhnya (Opsi B). Status siklus
// turunan dari tenggat kosong akan menjadi "perlu-cek" — jujur, karena memang
// belum ada tanggal pasti. Penghapusan ini idempoten.
config({ path: ".env.local" });

async function main() {
  const sb = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL as string,
    process.env.SUPABASE_SERVICE_ROLE_KEY as string,
    { auth: { persistSession: false } },
  );

  const { data, error } = await sb
    .from("opportunities")
    .select("id,status,deadline,verified_at,application_status")
    .eq("data_kind", "contoh");

  if (error) {
    console.log(`GAGAL membaca database: ${error.message}`);
    process.exit(1);
  }

  const rows = data ?? [];
  let updated = 0;

  for (const row of rows) {
    const { error: updateError } = await sb
      .from("opportunities")
      .update({
        deadline: "",
        verified_at: null,
        application_status: null,
        next_cycle: null,
      })
      .eq("id", row.id);

    if (updateError) {
      console.log(`GAGAL ${row.id}: ${updateError.message}`);
      process.exit(1);
    }

    updated += 1;
    console.log(`${row.id} | ${row.status} | tenggat & verifikasi dikosongkan`);
  }

  console.log(`\n${updated} baris contoh dibersihkan.`);
}

main().catch((error: unknown) => {
  console.error("Bersih-bersih gagal:", error instanceof Error ? error.message : error);
  process.exit(1);
});
