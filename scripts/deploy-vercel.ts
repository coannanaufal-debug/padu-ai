import { config } from "dotenv";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";

// .env.cloud.local lebih diutamakan; dotenv tidak menimpa nilai yang sudah ada.
config({ path: ".env.cloud.local" });
config({ path: ".env.local" });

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

// Di Windows, spawn() tanpa shell tidak bisa menjalankan npx.cmd (ENOENT/EINVAL).
// Memanggil npx-cli.js lewat node.exe tetap mempertahankan shell: false.
function npxInvocation(): { command: string; prefixArgs: string[] } {
  if (process.platform !== "win32") {
    return { command: "npx", prefixArgs: [] };
  }
  const cli = join(
    dirname(process.execPath),
    "node_modules",
    "npm",
    "bin",
    "npx-cli.js",
  );
  if (existsSync(cli)) {
    return { command: process.execPath, prefixArgs: [cli] };
  }
  return { command: "npx.cmd", prefixArgs: [] };
}

async function main(): Promise<void> {
  const vercelToken = requireEnv("VERCEL_TOKEN");
  const supabaseUrl = requireEnv("NEXT_PUBLIC_SUPABASE_URL");
  const supabaseAnonKey = requireEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  const projectName = optionalEnv("VERCEL_PROJECT_NAME");
  const scope = optionalEnv("VERCEL_SCOPE");

  const { command, prefixArgs } = npxInvocation();

  async function run(label: string, args: string[]): Promise<void> {
    console.log(label);
    await new Promise<void>((resolve, reject) => {
      const child = spawn(command, [...prefixArgs, "vercel@latest", ...args], {
        stdio: "inherit",
        shell: false,
        // Token dikirim lewat environment, bukan flag --token di command line.
        env: { ...process.env, VERCEL_TOKEN: vercelToken },
      });

      child.on("error", (error) => {
        reject(new Error(`${label} gagal dimulai: ${error.message}`));
      });

      child.on("close", (code, signal) => {
        if (code === 0) {
          resolve();
          return;
        }
        const reason = code === null ? `sinyal ${signal}` : `exit code ${code}`;
        reject(new Error(`${label} gagal (${reason}).`));
      });
    });
  }

  if (projectName) {
    const args = ["link", "--yes", "--project", projectName];
    if (scope) args.push("--scope", scope);
    await run("Menghubungkan proyek Vercel...", args);
  }

  await run("Menambahkan NEXT_PUBLIC_SUPABASE_URL ke Vercel...", [
    "env",
    "add",
    "NEXT_PUBLIC_SUPABASE_URL",
    "--environment",
    "production",
    "--value",
    supabaseUrl,
    "--no-sensitive",
    "--yes",
    "--force",
  ]);

  await run("Menambahkan NEXT_PUBLIC_SUPABASE_ANON_KEY ke Vercel...", [
    "env",
    "add",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    "--environment",
    "production",
    "--value",
    supabaseAnonKey,
    "--no-sensitive",
    "--yes",
    "--force",
  ]);

  const deployArgs = ["--prod", "--yes"];
  if (scope) deployArgs.push("--scope", scope);
  await run("Deploy ke Vercel production...", deployArgs);

  console.log("Deploy Vercel selesai.");
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(redact(message));
  process.exitCode = 1;
});
