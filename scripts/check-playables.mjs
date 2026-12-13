// Проверка сборки под YouTube Playables: размеры файлов, имена, абсолютные пути, объём до gameReady.
import { readdirSync, statSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { gzipSync } from "node:zlib";
import { chromium } from "playwright";
const root = "dist-playables";
const files = [];
const walk = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); const s = statSync(p); if (s.isDirectory()) walk(p); else files.push({ p: relative(root, p), size: s.size }); } };
walk(root);
const total = files.reduce((a, f) => a + f.size, 0);
console.log("FILES", files.length, "TOTAL_MiB", (total / 1048576).toFixed(2));
const big = files.filter((f) => f.size > 512 * 1024).sort((a, b) => b.size - a.size);
console.log("OVER_512KiB", big.length, JSON.stringify(big.map((f) => [f.p, Math.round(f.size / 1024)])));
const bad = files.filter((f) => f.p.split("/").some((seg) => !/^[A-Za-z0-9_.\-]+$/.test(seg)));
console.log("BAD_NAMES", bad.length, JSON.stringify(bad.map((f) => f.p).slice(0, 20)));
const abs = [];
for (const f of files) {
  if (!/\.(js|css|html)$/.test(f.p)) continue;
  const t = readFileSync(join(root, f.p), "utf8");
  const m = t.match(/["'(`]\/(sprites|assets|audio|fonts|story|music)\/[^"'`)]{1,60}/g);
  if (m) abs.push([f.p, [...new Set(m)].slice(0, 5)]);
}
console.log("ABS_PATHS", abs.length, JSON.stringify(abs));
// Сколько качается до gameReady (меню) — в сжатом виде, как отдаёт YouTube.
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true });
let raw = 0, gz = 0, n = 0, readyAt = null;
const t0 = Date.now();
page.on("response", async (r) => { try { const b = await r.body(); if (readyAt === null) { raw += b.length; gz += gzipSync(b).length; n++; } } catch {} });
await page.exposeFunction("__ready", () => { if (readyAt === null) readyAt = Date.now() - t0; });
await page.addInitScript(() => {
  const fake = { game: { firstFrameReady() {}, gameReady() { window.__ready(); }, loadData: async () => "", saveData: async () => {} }, system: { isAudioEnabled: () => true, onPause() { return () => {}; }, onResume() { return () => {}; }, onAudioEnabledChange() { return () => {}; }, getLanguage: async () => "ru" }, engagement: { sendScore: async () => {} }, IN_PLAYABLES_ENV: true, SDK_VERSION: "test" };
  Object.defineProperty(window, "ytgame", { get: () => fake, set: () => {}, configurable: true });
});
await page.route(/youtube\.com\/game_api/, (r) => r.abort());
await page.goto("http://127.0.0.1:8080/");
for (let i = 0; i < 40 && readyAt === null; i++) await page.waitForTimeout(500);
await page.waitForTimeout(1500);
console.log("READY_MS", readyAt, "REQS", n, "INITIAL_RAW_MiB", (raw / 1048576).toFixed(2), "INITIAL_GZ_MiB", (gz / 1048576).toFixed(2));
const shot = (await page.screenshot({ type: "jpeg", quality: 45 })).toString("base64");
for (let i = 0; i < shot.length; i += 4000) console.log("SHOTyt:" + shot.slice(i, i + 4000));
// Короткий бой: не упала ли игра после разбиения кода на файлы.
const errs = [];
page.on("pageerror", (e) => errs.push(e.message));
await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /играть|play/i.test(x.textContent || "")); b?.click(); });
await page.waitForTimeout(15000);
console.log("PLAY_ERRORS", errs.length, JSON.stringify(errs.slice(0, 5)));
const shot2 = (await page.screenshot({ type: "jpeg", quality: 45 })).toString("base64");
for (let i = 0; i < shot2.length; i += 4000) console.log("SHOTplay:" + shot2.slice(i, i + 4000));
await browser.close();
