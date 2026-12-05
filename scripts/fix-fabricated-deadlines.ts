import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

// Koreksi kejujuran data. Sebelumnya beberapa baris diberi tenggat yang tidak
// benar-benar tertulis di halaman resmi, hanya disimpulkan dari pola tahun
// sebelumnya. Itu persis yang tidak boleh dilakukan: tanggal karangan membuat
// pengguna mengira punya waktu sampai tanggal yang tidak pernah diumumkan.
//
// Aturan yang dipakai di sini:
//   * Bila pengumuman resmi menyebut tanggal penutupan -> simpan di `deadline`.
//   * Bila pengumuman hanya menyatakan "sudah ditutup" tanpa tanggal ->
//     kosongkan `deadline`, isi `application_status = 'ditutup'`.
//   * Bila pengumuman menyebut perkiraan siklus berikutnya -> simpan di
//     `next_cycle` supaya pengguna tahu kapan harus menunggu.
config({ path: ".env.local" });

interface Row {
  id: string;
  deadline?: string;
  applicationStatus?: "buka" | "ditutup" | "perlu-cek";
  nextCycle?: string;
  reason: string;
}

const corrections: Row[] = [
  {
    id: "chevening-2027-2028-resmi",
    // Halaman resmi Chevening Indonesia hanya menulis "Applications for
    // 2027-2028 Chevening Scholarships are now closed." Tanpa tanggal.
    deadline: "",
    applicationStatus: "ditutup",
    nextCycle: "Siklus 2028/2029 biasanya dibuka sekitar Agustus 2027",
    reason: "halaman resmi tidak menyebut tanggal penutupan",
  },
  {
    id: "stipendium-hungaricum-2027-2028-resmi",
    // Pengumuman 26 Nov 2026: pendaftaran akan segera dibuka, tenggat belum ada.
    deadline: "",
    applicationStatus: "perlu-cek",
    nextCycle: "Diumumkan 26 November 2026 bahwa pendaftaran segera dibuka",
    reason: "tenggat belum diumumkan",
  },
  {
    id: "erasmus-mundus-2027",
    // Tidak ada tenggat tunggal: setiap konsorsium punya tanggal sendiri.
    deadline: "",
    applicationStatus: "perlu-cek",
    nextCycle: "Tenggat per konsorsium, umumnya Oktober 2026–Januari 2027",
    reason: "tidak ada tenggat tunggal, tiap konsorsium berbeda",
  },
];

async function main() {
  const sb = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL as string,
    process.env.SUPABASE_SERVICE_ROLE_KEY as string,
    { auth: { persistSession: false } },
  );

  for (const c of corrections) {
    const { error, count } = await sb
      .from("opportunities")
      .update({
        deadline: c.deadline ?? "",
        application_status: c.applicationStatus ?? null,
        next_cycle: c.nextCycle ?? null,
      }, { count: "exact" })
      .eq("id", c.id)
      .eq("data_kind", "resmi");

    console.log(
      `${c.id}: ${error ? error.message : `${count ?? 0} baris dikoreksi`} — ${c.reason}`,
    );
  }
}

main();
