// Next.js 16 requires route segment config (e.g. `dynamic`) to be a literal in
// the source file. This app builds in two modes: a normal server build (routes
// must be force-dynamic) and a static export build (routes must be
// force-static). Swap the literal around `next build` and restore afterwards so
// the committed source stays in the normal-build form.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const files = [
  "app/opportunities/[id]/page.tsx",
  "app/api/opportunities/route.ts",
  "app/api/admin/opportunities/route.ts",
  "app/api/admin/opportunities/[id]/route.ts",
  "app/api/admin/logs/route.ts",
];

const backupDir = join(
  tmpdir(),
  `next16-route-config-${createHash("sha256").update(root).digest("hex").slice(0, 16)}`,
);
const dynamicLine = /export const dynamic = "(?:force-dynamic|force-static)";/;
const canonicalLine = 'export const dynamic = "force-dynamic";';

function withCanonical(content) {
  if (!dynamicLine.test(content)) {
    throw new Error(`No recognizable \`dynamic\` export found in a route file.`);
  }
  return content.replace(dynamicLine, canonicalLine);
}

function restore() {
  if (!existsSync(backupDir)) return;
  for (const file of readdirSync(backupDir)) {
    const target = join(root, file.replace(/__/g, "/"));
    writeFileSync(target, readFileSync(join(backupDir, file), "utf8"));
  }
  rmSync(backupDir, { recursive: true, force: true });
}

const action = process.argv[2] ?? "prepare";

if (action === "restore") {
  restore();
} else if (action === "prepare") {
  // Always start from the canonical source; guards against an interrupted
  // static-export build leaving force-static literals behind.
  restore();
  const staticExport = process.env.STATIC_EXPORT === "1";
  if (staticExport) mkdirSync(backupDir, { recursive: true });
  for (const file of files) {
    const target = join(root, file);
    const canonical = withCanonical(readFileSync(target, "utf8"));
    writeFileSync(target, canonical);
    if (staticExport) {
      writeFileSync(join(backupDir, file.replace(/\//g, "__")), canonical);
      writeFileSync(
        target,
        canonical.replace(canonicalLine, 'export const dynamic = "force-static";'),
      );
    }
  }
} else {
  throw new Error(`Unknown action: ${action}`);
}
