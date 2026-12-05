import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

// Swedish Institute Scholarships for Global Professionals 2027: baris ini
// tersimpan sebagai draft tanpa tenggat, padahal tahap 1-nya sedang berjalan.
//
// Struktur siklusnya dua tahap, dan itu yang membuat baris ini mudah salah:
//   1. Lamaran ke program master lewat University Admissions —
//      dibuka 16 Okt 2026, ditutup 15 Jan 2027. Ini langkah yang bisa
//      dikerjakan SEKARANG.
//   2. Portal beasiswa SI — dibuka 8 Feb 2027, ditutup 24 Feb 2027.
//
// Karena itu `deadline` diisi 2027-01-15 (tahap 1, masih buka), dan tahap 2
// dijelaskan di `next_cycle`. Menyimpan tahap 2 sebagai tenggat akan salah:
// pengguna akan mengira belum ada yang bisa dilakukan sampai Februari.
config({ path: ".env.local" });

async function main() {
  const sb = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL as string,
    process.env.SUPABASE_SERVICE_ROLE_KEY as string,
    { auth: { persistSession: false } },
  );

  const { error, count } = await sb
    .from("opportunities")
    .update({
      deadline: "2027-01-15",
      application_status: null,
      next_cycle:
        "Tahap 2 (portal beasiswa SI) dibuka 8–24 Februari 2027",
      status: "published",
    }, { count: "exact" })
    .eq("id", "swedish-institute-global-professionals-2027-resmi")
    .eq("data_kind", "resmi");

  console.log(
    error ? `GAGAL: ${error.message}` : `${count ?? 0} baris diperbarui`,
  );
}

main();
