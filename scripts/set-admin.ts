import { config } from "dotenv";

// Kredensial hanya dibaca dari file lokal yang ter-ignore git.
config({ path: ".env.cloud.local" });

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
  const adminEmail = requireEnv("ADMIN_EMAIL");

  const query =
    "update public.users u set role = 'admin' from auth.users a where u.id = a.id and a.email = $1 returning u.id";

  const response = await fetch(
    `https://api.supabase.com/v1/projects/${projectRef}/database/query`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query,
        parameters: [adminEmail],
        read_only: false,
      }),
    },
  );

  if (!response.ok) {
    const detail = await errorDetail(response);
    throw new Error(
      `Gagal menetapkan admin (HTTP ${response.status})${detail}`,
    );
  }

  // Cek juga payload: API dapat mengembalikan error di dalam body JSON.
  const data: unknown = await response.json().catch(() => null);
  if (data && typeof data === "object" && !Array.isArray(data)) {
    const fields = data as Record<string, unknown>;
    if (fields.error) {
      const message =
        typeof fields.error === "string" ? fields.error : "error tidak diketahui";
      throw new Error(`Gagal menetapkan admin: ${redact(message).slice(0, 500)}`);
    }
  }

  const affected = Array.isArray(data) ? data.length : 1;
  console.log(`Role admin diterapkan pada ${affected} baris.`);
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(redact(message));
  process.exitCode = 1;
});
