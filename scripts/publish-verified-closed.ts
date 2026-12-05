import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

// Mengubah arti kolom `status` menjadi satu hal saja: "tampil di katalog publik".
//
// Sebelumnya `draft` dipakai untuk dua tujuan sekaligus — menyembunyikan data
// yang belum siap, DAN menyembunyikan program terverifikasi yang siklusnya sudah
// tutup. Akibatnya 16 program resmi tidak bisa diakses publik sama sekali, dan
// RLS (yang hanya mengizinkan `published`) membuat filter di kode tidak berguna.
//
// Setelah ini:
//   * `status`  = published | draft   -> hanya soal visibilitas
//   * `data_kind` = resmi | contoh    -> hanya soal asal data
//   * status siklus (buka/ditutup/perlu-cek) selalu diturunkan dari tenggat
//
// Program yang sudah ditutup tetap tampil dengan label "Ditutup" karena pengguna
// perlu tahu programnya ada dan kapan harus menunggu siklus berikutnya.
config({ path: ".env.local" });

async function main() {
  const sb = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL as string,
    process.env.SUPABASE_SERVICE_ROLE_KEY as string,
    { auth: { persistSession: false } },
  );

  const { data: drafts, error } = await sb
    .from("opportunities")
    .select("id,deadline,source_url,verified_at,application_status,next_cycle")
    .eq("data_kind", "resmi")
    .eq("status", "draft");

  if (error) {
    console.log(`GAGAL membaca: ${error.message}`);
    return;
  }

  let published = 0;
  for (const row of drafts ?? []) {
    // Jangan pernah menerbitkan baris resmi tanpa bukti sumber: itu akan
    // menampilkan klaim tanpa jejak verifikasi.
    if (!row.source_url || !row.verified_at) {
      console.log(`LEWATI ${row.id}: tanpa source_url/verified_at`);
      continue;
    }
    if (!row.deadline && !row.application_status) {
      console.log(`LEWATI ${row.id}: tanpa tenggat dan tanpa status eksplisit`);
      continue;
    }

    const { error: updateError } = await sb
      .from("opportunities")
      .update({ status: "published" })
      .eq("id", row.id);

    if (updateError) {
      console.log(`GAGAL ${row.id}: ${updateError.message}`);
    } else {
      published += 1;
      console.log(`TERBIT ${row.id} (dl=${row.deadline || "-"})`);
    }
  }

  console.log(`\n${published} program resmi diterbitkan.`);
}

main();
