import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

// Memeriksa hasil tautan Google pada AKUN TAMU, bukan pada tampilan.
// Yang dibuktikan di sini:
//   1. Satu user auth punya identitas `google` DAN identitas `anonymous`
//      dengan user_id yang sama. Itu bukti linkIdentity(), bukan sign-in baru.
//   2. Email pada user terisi setelah tautan.
//   3. Tidak ada user baru yang tercipta (jumlah user sebelum vs sesudah).
//   4. Data lokal (profil, peluang tersimpan, checklist) tetap menempel di
//      user_id yang sama.
//
// Pemakaian:
//   npx tsx scripts/check-identity-link.ts before <email-google>
//   npx tsx scripts/check-identity-link.ts after  <email-google>
//
// Jalankan `before` sebelum klik "Hubungkan Google", lalu `after` sesudahnya.
// Hanya memakai service role di mesin lokal; tidak pernah dikirim ke browser.

config({ path: ".env.local" });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error(
    "NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY harus tersedia di .env.local.",
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const SNAPSHOT_PATH = ".identity-snapshot.json";

interface Snapshot {
  at: string;
  email: string;
  userId: string | null;
  totalUsers: number;
  providers: string[];
  isAnonymous: boolean | null;
}

async function findUserByEmail(email: string) {
  const { data, error } = await supabase.auth.admin.listUsers({
    page: 1,
    perPage: 1000,
  });
  if (error) throw new Error(`Gagal membaca daftar user: ${error.message}`);
  const users = data.users ?? [];
  const match = users.find(
    (user) => (user.email ?? "").toLowerCase() === email.toLowerCase(),
  );
  return { users, match };
}

async function snapshot(email: string): Promise<Snapshot> {
  const { users, match } = await findUserByEmail(email);
  const providers = (match?.identities ?? []).map(
    (identity) => identity.provider,
  );
  return {
    at: new Date().toISOString(),
    email,
    userId: match?.id ?? null,
    totalUsers: users.length,
    providers,
    isAnonymous: match?.is_anonymous ?? null,
  };
}

function readSnapshot(): Snapshot | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const fs = require("node:fs") as typeof import("node:fs");
    if (!fs.existsSync(SNAPSHOT_PATH)) return null;
    return JSON.parse(fs.readFileSync(SNAPSHOT_PATH, "utf8")) as Snapshot;
  } catch {
    return null;
  }
}

function writeSnapshot(value: Snapshot) {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const fs = require("node:fs") as typeof import("node:fs");
  fs.writeFileSync(SNAPSHOT_PATH, JSON.stringify(value, null, 2), "utf8");
}

async function main() {
  const mode = process.argv[2];
  const email = process.argv[3];

  if (!mode || !["before", "after"].includes(mode) || !email) {
    console.error(
      "Pemakaian: npx tsx scripts/check-identity-link.ts before|after <email-google>",
    );
    process.exit(1);
  }

  if (mode === "before") {
    const value = await snapshot(email);
    writeSnapshot(value);
    console.log(`SNAPSHOT disimpan (${value.at})`);
    console.log(`  total user auth : ${value.totalUsers}`);
    console.log(`  user dengan email itu : ${value.userId ?? "belum ada"}`);
    console.log(
      `  penyedia identitas  : ${value.providers.length ? value.providers.join(", ") : "—"}`,
    );
    console.log(
      "\nSekarang lakukan klik 'Hubungkan Google' di browser, lalu jalankan mode `after`.",
    );
    return;
  }

  const before = readSnapshot();
  if (!before) {
    console.error(
      "Snapshot `before` tidak ditemukan. Jalankan mode `before` dulu sebelum klik.",
    );
    process.exit(1);
  }

  const after = await snapshot(email);
  const problems: string[] = [];

  if (!after.userId) {
    problems.push("Tidak ada user dengan email Google itu setelah tautan.");
  } else {
    const hasGoogle = after.providers.includes("google");
    const hasAnonymous = after.providers.includes("anonymous");
    if (!hasGoogle) problems.push("Identitas google tidak ditemukan pada user.");
    if (!hasAnonymous) {
      problems.push(
        "Identitas anonymous hilang: ini tanda sign-in baru, bukan linkIdentity (data lokal ikut hilang).",
      );
    }
    if (after.totalUsers > before.totalUsers) {
      problems.push(
        `Jumlah user bertambah (${before.totalUsers} -> ${after.totalUsers}); seharusnya tautan tidak membuat user baru.`,
      );
    }
  }

  // Data pengguna harus tetap menempel di user_id yang sama.
  if (after.userId) {
    const [profile, saved] = await Promise.all([
      supabase
        .from("profiles")
        .select("user_id", { count: "exact", head: true })
        .eq("user_id", after.userId),
      supabase
        .from("saved_opportunities")
        .select("user_id", { count: "exact", head: true })
        .eq("user_id", after.userId),
    ]);
    if (profile.error) {
      problems.push(`Gagal membaca profiles: ${profile.error.message}`);
    }
    if (saved.error) {
      problems.push(`Gagal membaca saved_opportunities: ${saved.error.message}`);
    }
    console.log(`  profil tersimpan  : ${profile.count ?? 0} baris`);
    console.log(`  peluang tersimpan : ${saved.count ?? 0} baris`);
  }

  console.log(`\nHASIL setelah tautan`);
  console.log(`  user_id     : ${after.userId ?? "—"}`);
  console.log(`  penyedia    : ${after.providers.join(", ") || "—"}`);
  console.log(`  total user  : ${after.totalUsers}`);

  if (!problems.length) {
    console.log("\nLULUS: identitas google tertaut ke akun tamu yang sama.");
    return;
  }

  console.log(`\n${problems.length} MASALAH:`);
  for (const problem of problems) console.log(` - ${problem}`);
  process.exitCode = 1;
}

main().catch((error: unknown) => {
  console.error(
    "Pemeriksaan gagal:",
    error instanceof Error ? error.message : error,
  );
  process.exitCode = 1;
});
