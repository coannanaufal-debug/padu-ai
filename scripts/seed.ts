import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

import { OPPORTUNITIES } from "../lib/data";

// Melayani dua kasus: environment CI yang sudah di-set, dan `.env.local` lokal.
config({ path: ".env.local" });

const supabaseUrl = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl) {
  console.error(
    "SUPABASE_URL tidak ditemukan. Set SUPABASE_URL (atau NEXT_PUBLIC_SUPABASE_URL) di environment sebelum menjalankan seed.",
  );
  process.exit(1);
}

if (!serviceRoleKey) {
  console.error(
    "SUPABASE_SERVICE_ROLE_KEY tidak ditemukan. Set key SERVER-ONLY ini di environment sebelum menjalankan seed.",
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

async function main(): Promise<void> {
  // Baris yang bukan `resmi` adalah data contoh: tanggal karangan tidak boleh
  // ikut tersimpan, kalau tidak UI akan mengklaimnya "Diverifikasi".
  const rows = OPPORTUNITIES.map((opportunity, index) => {
    const dataKind = opportunity.dataKind ?? "contoh";
    const isSample = dataKind !== "resmi";
    return {
      id: opportunity.id,
      title: opportunity.title,
      organizer: opportunity.organizer,
      type: opportunity.type,
      category: opportunity.category,
      country: opportunity.country,
      flag: opportunity.flag,
      levels: opportunity.levels,
      funding: opportunity.funding,
      deadline: isSample ? "" : opportunity.deadline,
      fields: opportunity.fields,
      summary: opportunity.summary,
      description: opportunity.description,
      benefits: opportunity.benefits,
      requirements: opportunity.requirements,
      documents: opportunity.documents,
      source_url: opportunity.sourceUrl,
      verified_at: isSample ? null : opportunity.verifiedAt,
      tags: opportunity.tags,
      featured: opportunity.featured ?? false,
      sort_order: index,
      status: "published",
      data_kind: dataKind,
      application_status: isSample ? null : (opportunity.applicationStatus ?? null),
    };
  });

  const { error } = await supabase
    .from("opportunities")
    .upsert(rows, { onConflict: "id" });

  if (error) {
    throw new Error(`Gagal meng-upsert opportunities: ${error.message}`);
  }

  console.log(`Seed selesai: ${rows.length} opportunities tersimpan.`);
}

main().catch((error: unknown) => {
  console.error("Seed gagal:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
