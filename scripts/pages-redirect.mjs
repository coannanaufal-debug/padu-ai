import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const TARGET = "https://udream-ai-swart.vercel.app";
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";
const OUT_DIR = "out";

const html = `<!doctype html>
<html lang="id">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>UDream AI — memuat versi terbaru…</title>
    <meta http-equiv="refresh" content="0;url=${TARGET}/" />
  </head>
  <body>
    <p>
      UDream AI sekarang di
      <a href="${TARGET}/">udream-ai-swart.vercel.app</a>. Mengalihkan…
    </p>
    <script>
      (function () {
        var base = ${JSON.stringify(BASE_PATH)};
        var path = window.location.pathname || "/";
        if (base && path.indexOf(base) === 0) path = path.slice(base.length);
        if (!path.startsWith("/")) path = "/" + path;
        var search = window.location.search || "";
        var hash = window.location.hash || "";
        window.location.replace(${JSON.stringify(TARGET)} + path + search + hash);
      })();
    </script>
  </body>
</html>
`;

async function htmlFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await htmlFiles(full)));
    else if (entry.name.endsWith(".html")) files.push(full);
  }
  return files;
}

const files = await htmlFiles(OUT_DIR);
for (const file of files) await writeFile(file, html, "utf8");
await writeFile(join(OUT_DIR, "404.html"), html, "utf8");
console.log(`${files.length} halaman diarahkan ke ${TARGET}`);
