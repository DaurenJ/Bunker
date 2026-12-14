import { chromium } from "playwright";
const browser = await chromium.launch();
let n = 0;
const shot = async (page) => console.log("SHOT" + (++n) + ":" + (await page.screenshot({ type: "jpeg", quality: 50 })).toString("base64"));
const latin = (page) => page.evaluate(() => {
  const out = new Set();
  const it = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let t = it.nextNode(); t; t = it.nextNode()) {
    const p = t.parentElement; if (!p || p.closest("[data-notr],script,style") ) continue;
    const r = p.getBoundingClientRect(); if (!r.width || getComputedStyle(p).visibility === "hidden") continue;
    const v = (t.nodeValue || "").trim(); if (/[A-Za-z]{3,}/.test(v)) out.add(v.slice(0, 60));
  }
  return [...out];
});
for (const locale of ["ko-KR", "de-DE"]) {
  const page = await browser.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("http://127.0.0.1:8080/");
  await page.evaluate(() => { localStorage.setItem("bunker.prologue", "1"); });
  await page.reload();
  await page.waitForFunction(() => window.__engine && window.__store, null, { timeout: 30000 });
  await page.waitForTimeout(3500);
  console.log(locale, "SETTINGS", JSON.stringify(await page.evaluate(() => window.__store.getState().meta.settings)));
  console.log(locale, "LATIN menu", JSON.stringify(await latin(page)));
  await shot(page);
  const btns = await page.$$("button");
  await page.evaluate(() => window.__store.getState().setScreen("settings"));
  await page.waitForTimeout(800);
  console.log(locale, "LATIN settings", JSON.stringify(await latin(page)));
  await shot(page);
  await page.evaluate(() => window.__store.getState().setScreen("howto"));
  await page.waitForTimeout(800);
  console.log(locale, "LATIN howto", JSON.stringify(await latin(page)));
  await shot(page);
  await page.evaluate(() => { const g = window.__engine; g.startRun(true); window.__store.getState().setScreen("playing"); });
  await page.waitForTimeout(9000);
  await page.evaluate(() => { const s = window.__engine.sim; s.pop?.(s.player.x, s.player.y - 60, ["БАМ!"], ["BAM!"]); });
  await page.waitForTimeout(250);
  console.log(locale, "LATIN game", JSON.stringify(await latin(page)));
  await shot(page);
  // переключение языка вручную: обратно на русский
  await page.evaluate(() => window.__store.getState().patchSettings({ lang: "ru", loc: "ru" }));
  await page.waitForTimeout(800);
  console.log(locale, "after RU", JSON.stringify((await latin(page)).slice(0, 8)));
  console.log("ERRORS", JSON.stringify(errors));
  await page.close();
}
await browser.close();
