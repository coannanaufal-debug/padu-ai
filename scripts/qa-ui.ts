import { spawn } from "node:child_process";
import { writeFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";

// QA runtime memakai Chrome headless + CDP. Metode ini dipakai karena
// `agent-browser` CLI menggantung di lingkungan ini.
const CHROME =
  "C:/Program Files/Google/Chrome/Application/chrome.exe";
const PORT = 9333;

async function main() {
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
        return {
          overflow: doc.scrollWidth - doc.clientWidth,
          scrollWidth: doc.scrollWidth,
          clientWidth: doc.clientWidth,
          title: document.title,
          bodyText: document.body.innerText.slice(0, 60),
        };
      })()`);

      const axe = await evaluate(`(async () => {
        if (!window.axe) {
          const s = document.createElement("script");
          s.src = "https://cdnjs.cloudflare.com/ajax/libs/axe-core/4.10.2/axe.min.js";
          document.head.appendChild(s);
          await new Promise((r, j) => { s.onload = r; s.onerror = j; });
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
      console.log(`   axe violations=${axe.length}`);
      for (const v of axe) console.log(`     - ${v.id} (${v.impact}) x${v.nodes}: ${v.target}`);
    }

    console.log(`\nJS errors: ${jsErrors.length}`);
    for (const e of jsErrors) console.log(`  ! ${e}`);

    await writeFile(
      "C:/Users/User/AppData/Local/Temp/opencode/qa-result.json",
      JSON.stringify({ jsErrors }, null, 2),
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
