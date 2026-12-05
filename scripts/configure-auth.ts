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

function optionalEnv(name: string): string | undefined {
  const value = process.env[name];
  if (!value) return undefined;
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

  const googleClientId = optionalEnv("GOOGLE_CLIENT_ID");
  const googleClientSecret = optionalEnv("GOOGLE_CLIENT_SECRET");
  const siteUrl = optionalEnv("SITE_URL");

  const body: Record<string, unknown> = {
    external_anonymous_users_enabled: true,
    // Akun tamu perlu `linkIdentity()` agar data lokalnya tidak hilang saat
    // masuk dengan Google. Supabase menolak linkIdentity bila manual linking
    // mati, jadi setelan ini wajib aktif.
    security_manual_linking_enabled: true,
  };

  // Jangan kirim field Google sama sekali bila kredensialnya tidak lengkap:
  // Supabase hanya akan mengubah field yang memang dikirim.
  if (googleClientId && googleClientSecret) {
    body.external_google_enabled = true;
    body.external_google_client_id = googleClientId;
    body.external_google_secret = googleClientSecret;
  } else {
    console.log(
      "Catatan: Google OAuth tidak dikonfigurasi otomatis. Lengkapi GOOGLE_CLIENT_ID dan GOOGLE_CLIENT_SECRET di .env.cloud.local lalu konfigurasikan manual di dashboard Supabase.",
    );
  }

  if (siteUrl) {
    body.site_url = siteUrl;
    // Supabase mengabaikan `redirectTo` yang tidak ada di allow list, lalu
    // melempar pengguna ke site_url. Akibatnya /auth/callback tidak pernah
    // jalan dan kode PKCE tidak tertukar. Daftar ini membuat redirect
    // produksi dan pengembangan lokal diterima.
    body.uri_allow_list = [
      `${siteUrl}/**`,
      "http://localhost:3000/**",
    ].join(",");
  }

  const response = await fetch(
    `https://api.supabase.com/v1/projects/${projectRef}/config/auth`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    },
  );

  if (!response.ok) {
    const detail = await errorDetail(response);
    throw new Error(
      `Gagal memperbarui konfigurasi auth (HTTP ${response.status})${detail}`,
    );
  }

  console.log("Konfigurasi auth diperbarui.");
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(redact(message));
  process.exitCode = 1;
});
