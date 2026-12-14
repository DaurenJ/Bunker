// Как на itch.io: игра из zip лежит во вложенной папке на другом домене и открывается в iframe.
import { chromium } from "playwright";
import http from "node:http";
import { readFile } from "node:fs/promises";
import { join, extname } from "node:path";
const dist = join(process.cwd(), "dist-playables");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webp": "image/webp", ".png": "image/png", ".woff2": "font/woff2", ".woff": "font/woff", ".svg": "image/svg+xml", ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".jpg": "image/jpeg" };
http.createServer(async (req, res) => {
  const u = decodeURIComponent(req.url.split("?")[0]);
  if (!u.startsWith("/html/123/")) { res.writeHead(404); res.end(); return; }
  try { const b = await readFile(join(dist, u.slice(10) || "index.html")); res.writeHead(200, { "content-type": types[extname(u)] || "application/octet-stream" }); res.end(b); }
  catch { console.log("404", u); res.writeHead(404); res.end(); }
}).listen(8090);
http.createServer((req, res) => {
  res.writeHead(200, { "content-type": "text/html" });
  res.end(`<!doctype html><body style="margin:0;background:#222"><iframe id="g" allow="autoplay; fullscreen *; gamepad" allowfullscreen width="480" height="854" frameborder="0" src="http://127.0.0.1:8090/html/123/index.html"></iframe></body>`);
}).listen(8091);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 500, height: 880 } });
const logs = [];
page.on("console", (m) => logs.push(m.type() + ": " + m.text()));
page.on("pageerror", (e) => logs.push("pageerror: " + e.message));
page.on("requestfailed", (r) => logs.push("FAILED " + r.url() + " " + r.failure()?.errorText));
page.on("response", (r) => { if (r.status() >= 400) logs.push("HTTP " + r.status() + " " + r.url()); });
await page.goto("http://localhost:8091/");
for (const t of [5, 15, 30]) {
  await page.waitForTimeout(t === 5 ? 5000 : 10000 + (t === 30 ? 5000 : 0));
  const f = page.frames().find((x) => x.url().includes("/html/123/"));
  const txt = f ? await f.evaluate(() => document.body.innerText.slice(0, 200)).catch((e) => "ERR " + e.message) : "no frame";
  console.log("T", t, JSON.stringify(txt));
  const b = await page.screenshot({ type: "jpeg", quality: 50 }); const s = b.toString("base64");
  for (let i = 0; i < s.length; i += 4000) console.log(`SHOT_${t}:` + s.slice(i, i + 4000));
}
console.log("LOGS\n" + logs.slice(0, 40).join("\n"));
await browser.close();
process.exit(0);
