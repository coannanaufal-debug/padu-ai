import { spawn } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";

// QA runtime memakai Chrome headless + CDP. Metode ini dipakai karena
// `agent-browser` CLI menggantung di lingkungan ini.
const CHROME =
  "C:/Program Files/Google/Chrome/Application/chrome.exe";
const PORT = 9333;

const AXE_CDN =
  "https://cdnjs.cloudflare.com/ajax/libs/axe-core/4.10.2/axe.min.js";
// Cadangan bila jaringan gagal. Isinya axe-core versi yang sama.
const AXE_CACHE = "C:/Users/User/AppData/Local/Temp/opencode/axe.min.js";
const OUTPUT = "C:/Users/User/AppData/Local/Temp/opencode/qa-result.json";

// CSP produksi hanya mengizinkan `script-src 'self' 'unsafe-inline'`, jadi
// `<script src>` ke cdnjs diblokir. Sumber axe diambil di Node lalu disuntikkan
// sebagai teks lewat CDP, sehingga tidak pernah lewat jaringan halaman.
async function loadAxeSource(): Promise<string> {
  try {
    const res = await fetch(AXE_CDN);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    if (!text.includes("axe")) throw new Error("isi bukan axe-core");
    return text;
  } catch (e) {
    const reason = e instanceof Error ? e.message : String(e);
    try {
      const cached = await readFile(AXE_CACHE, "utf8");
      console.log(`axe: unduh gagal (${reason}); memakai cache ${AXE_CACHE}`);
      return cached;
    } catch {
      throw new Error(
        `Gagal mengambil axe-core: ${reason}. Cache ${AXE_CACHE} juga tidak ada. ` +
          "Simpan axe.min.js di lokasi itu lalu jalankan ulang.",
      );
    }
  }
}

async function main() {
  const axeSource = await loadAxeSource();
  console.log(`axe: sumber ${axeSource.length} byte siap`);
  const chrome = spawn(CHROME, [
    "--headless=new",
    `--remote-debugging-port=${PORT}`,
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-gpu",
    "--user-data-dir=C:/Users/User/AppData/Local/Temp/opencode/chrome-qa",
    "about:blank",
  ]);
  chrome.on("error", (e) => console.log("chrome spawn error:", e.message));

  try {
    await delay(2500);
    const targets = (await fetch(`http://127.0.0.1:${PORT}/json/list`).then((r) =>
      r.json(),
    )) as Array<{ type: string; webSocketDebuggerUrl: string }>;
    const page = targets.find((t) => t.type === "page");
    if (!page) throw new Error("no page target");

    const ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((res, rej) => {
      ws.onopen = res;
      ws.onerror = rej;
    });

    let id = 0;
    const pending = new Map<number, { res: (v: any) => void; rej: (e: any) => void }>();
    ws.onmessage = (event) => {
      const msg = JSON.parse(String(event.data));
      if (msg.id && pending.has(msg.id)) {
        const { res, rej } = pending.get(msg.id)!;
        pending.delete(msg.id);
        msg.error ? rej(new Error(JSON.stringify(msg.error))) : res(msg.result);
      }
    };
    const send = (method: string, params: any = {}) =>
      new Promise<any>((res, rej) => {
        const msgId = ++id;
        pending.set(msgId, { res, rej });
        ws.send(JSON.stringify({ id: msgId, method, params }));
      });

    const evaluate = async (expression: string) => {
      const result = await send("Runtime.evaluate", {
        expression,
        returnByValue: true,
        awaitPromise: true,
        userGesture: true,
      });
      if (result.exceptionDetails) {
        throw new Error(result.exceptionDetails.text ?? "eval failed");
      }
      return result.result.value;
    };

    await send("Page.enable");
    await send("Runtime.enable");
    await send("Log.enable");
    // Suntikkan axe ke setiap dokumen baru lewat CDP. Skrip debugger tidak
    // terkena CSP halaman, jadi tidak perlu `unsafe-eval` atau akses jaringan.
    await send("Page.addScriptToEvaluateOnNewDocument", {
      source: axeSource,
    });
    const jsErrors: string[] = [];
    ws.addEventListener("message", (event) => {
      const msg = JSON.parse(String(event.data));
      if (msg.method === "Log.entryAdded" && msg.params.entry.level === "error") {
        jsErrors.push(msg.params.entry.text);
      }
      if (msg.method === "Runtime.exceptionThrown") {
        jsErrors.push(msg.params.exceptionDetails.text);
      }
    });

    const pages = [
      "http://localhost:3000/opportunities/",
      "http://localhost:3000/opportunities/chevening-2027-2028-resmi/",
      "http://localhost:3000/opportunities/mext-2027/",
      "http://localhost:3000/opportunities/amgen-kyoto-2027-resmi/",
      "http://localhost:3000/opportunities/kaust-vsrp-2027-resmi/",
      "http://localhost:3000/opportunities/iisma-2027/",
      "http://localhost:3000/dashboard/",
    ];

    for (const url of pages) {
      await send("Emulation.setDeviceMetricsOverride", {
        width: 360,
        height: 800,
        deviceScaleFactor: 1,
        mobile: true,
      });
      await send("Page.navigate", { url });
      await delay(3000);

      const probe = await evaluate(`(() => {
        const doc = document.documentElement;
        const img = Array.from(document.images).find(i => i.src.includes("/brand/logo"));
        return {
          overflow: doc.scrollWidth - doc.clientWidth,
          scrollWidth: doc.scrollWidth,
          clientWidth: doc.clientWidth,
          title: document.title,
          bodyText: document.body.innerText.slice(0, 60),
          logoNaturalWidth: img ? img.naturalWidth : 0,
        };
      })()`);

      const axe = await evaluate(`(async () => {
        if (!window.axe) {
          // Tanpa axe: suntikan CDP gagal, dan eval diblokir CSP (tidak ada
          // unsafe-eval). Lempar pesan jelas daripada laporan palsu.
          throw new Error("axe tidak tersedia di dokumen ini (inject CDP gagal)");
        }
        const res = await window.axe.run(document, {
          runOnly: { type: "tag", values: ["wcag2a", "wcag2aa"] },
        });
        return res.violations.map(v => ({
          id: v.id, impact: v.impact, nodes: v.nodes.length,
          target: v.nodes[0]?.target?.join(" "),
        }));
      })()`);

      console.log(`\n== ${url}`);
      console.log(`   overflow=${probe.overflow}px (${probe.scrollWidth}/${probe.clientWidth})`);
      console.log(`   logo naturalWidth=${probe.logoNaturalWidth}`);
      console.log(`   axe violations=${axe.length}`);
      for (const v of axe) console.log(`     - ${v.id} (${v.impact}) x${v.nodes}: ${v.target}`);
    }

    // Cek tambahan: logo harus benar-benar termuat, minimal di beranda.
    await send("Page.navigate", { url: "http://localhost:3000/" });
    await delay(3000);
    const logo = await evaluate(`(() => {
      const imgs = Array.from(document.images).filter(i => i.src.includes("/brand/logo"));
      return imgs.map(i => ({ complete: i.complete, w: i.naturalWidth, h: i.naturalHeight }));
    })()`);
    console.log(`\nlogo di /: ${JSON.stringify(logo)}`);

    console.log(`\nJS errors: ${jsErrors.length}`);
    for (const e of jsErrors) console.log(`  ! ${e}`);

    await writeFile(
      OUTPUT,
      JSON.stringify({ jsErrors, axeVersion: "4.10.2" }, null, 2),
    );
    ws.close();
  } finally {
    chrome.kill();
  }
}

main().catch((e) => {
  console.log("QA FAILED:", e.message);
  process.exitCode = 1;
});
