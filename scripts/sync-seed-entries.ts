import fs from "node:fs";

import { newPrograms } from "./seed-beasiswa-2027-batch";

// Menyisipkan entri `SEED_OPPORTUNITIES` untuk lib/data.ts dari sumber yang
// sama dengan skrip seed Supabase, supaya katalog cadangan tidak pernah
// berbeda dari database.
//
// Ditulis langsung lewat fs (bukan stdout + pipe) karena pipe PowerShell
// merusak emoji dan tanda pisah en-dash menjadi mojibake.
//
// Jalankan: npx tsx scripts/sync-seed-entries.ts

function literal(value: unknown, indent = 0): string {
  const pad = "  ".repeat(indent);
  const next = "  ".repeat(indent + 1);

  if (typeof value === "string") return JSON.stringify(value);
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (value === null) return "null";

  if (Array.isArray(value)) {
    if (value.length === 0) return "[]";
    if (value.every((v) => typeof v !== "object" || v === null)) {
      return `[${value.map((v) => literal(v, 0)).join(", ")}]`;
    }
    return `[\n${value.map((v) => `${next}${literal(v, indent + 1)},`).join("\n")}\n${pad}]`;
  }

  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>);
    return `{\n${entries
      .map(([k, v]) => `${next}${k}: ${literal(v, indent + 1)},`)
      .join("\n")}\n${pad}}`;
  }

  throw new Error(`Tipe tidak didukung: ${typeof value}`);
}

// `status` dan `sortOrder` hanya milik tabel database, bukan tipe Opportunity.
const FORBIDDEN = new Set(["status", "sortOrder"]);

const body = newPrograms
  .map((program) => {
    const clean = Object.fromEntries(
      Object.entries(program).filter(([k]) => !FORBIDDEN.has(k)),
    );
    return `  {\n${Object.entries(clean)
      .map(([k, v]) => `    ${k}: ${literal(v, 2)},`)
      .join("\n")}\n  },`;
  })
  .join("\n");

const dataPath = "lib/data.ts";
const src = fs.readFileSync(dataPath, "utf8");

const eol = src.includes("\r\n") ? "\r\n" : "\n";

// Idempoten: kalau blok ini sudah pernah disisipkan, jangan tambahkan lagi.
const MARKER = "// --- Batch pelengkap 2026-12-12";
if (src.includes(MARKER)) {
  console.log("blok batch sudah ada di lib/data.ts; dilewati");
  process.exit(0);
}

const anchor = '    tags: ["Resmi", "S1", "Dalam dan luar negeri"],' + eol + "  }," + eol + eol + "];";

if (!src.includes(anchor)) {
  console.log("ANCHOR NOT FOUND");
  process.exit(1);
}

const header = [
  '    tags: ["Resmi", "S1", "Dalam dan luar negeri"],',
  "  },",
  "",
  "  // --- Batch pelengkap 2026-12-12 -------------------------------------",
  "  // Jalur SMA kelas 12, exchange berbatas usia, dan pelengkap kuliah.",
  "  // Program yang tenggat 2027-nya belum terbit memakai status",
  "  // perlu-cek + nextCycle; yang pendaftarannya sudah lewat menyimpan",
  "  // tenggat aslinya.",
].join(eol);

const block = `${header}${eol}${body.replace(/\n/g, eol)}${eol}];`;

fs.writeFileSync(dataPath, src.replace(anchor, block), "utf8");
console.log(`inserted ${newPrograms.length} programs`);
