import { config } from "dotenv";
import { readFile } from "node:fs/promises";

// Kredensial hanya dibaca dari file lokal yang ter-ignore git.
config({ path: ".env.cloud.local" });

// Nilai yang sudah dibaca disimpan agar bisa dihapus dari pesan error
// apabila API tidak sengaja mengembalikannya lagi di body respons.
const sensitive: string[] = [];

function redact(text: string): string {
  return sensitive.reduce(
    (result, value) => (value ? result.split(value).join("[REDACTED]") : result),
    text,
  );
}

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `${name} tidak ditemukan. Isi ${name} di .env.cloud.local sebelum menjalankan script ini.`,
    );
  }
  sensitive.push(value);
  return value;
}

async function errorDetail(response: Response): Promise<string> {
  try {
    const body: unknown = await response.json();
    if (body && typeof body === "object") {
      const fields = body as Record<string, unknown>;
      const message =
        fields.message ?? fields.error ?? fields.msg ?? fields.details;
      if (typeof message === "string" && message.length > 0) {
        return `: ${redact(message).slice(0, 500)}`;
      }
    }
  } catch {
    // Body bukan JSON: jangan pernah mengembalikan teks mentahnya.
  }
  return "";
}

async function main(): Promise<void> {
  const accessToken = requireEnv("SUPABASE_ACCESS_TOKEN");
  const projectRef = requireEnv("SUPABASE_PROJECT_REF");

  const migrationPath = process.argv[2] ?? "supabase/migrations/0001_init.sql";
  const query = await readFile(migrationPath, "utf8");
  console.log(`Menerapkan ${migrationPath}`);
  const name = `padu_ai_init_${Date.now()}`;

  const response = await fetch(
    `https://api.supabase.com/v1/projects/${projectRef}/database/migrations`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        "Idempotency-Key": name,
      },
      body: JSON.stringify({ query, name }),
    },
  );

  if (!response.ok) {
    const detail = await errorDetail(response);
    throw new Error(
      `Gagal menerapkan migrasi (HTTP ${response.status})${detail}`,
    );
  }

  console.log("Migrasi diterapkan.");
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(redact(message));
  process.exitCode = 1;
});
