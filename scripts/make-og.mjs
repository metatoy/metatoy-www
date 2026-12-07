// Builds the share image (1200x630) for a writing post: public/og/writing/<slug>.png.
// Same look as the site card (public/og/metatoy-og.png): paper background, Archivo headline, Newsreader italic in blue,
// IBM Plex Mono labels, the metatoy mark.
//
//   node scripts/make-og.mjs <slug> "<kicker>" "<headline>" "<italic line>"
//
// Uses Playwright's Chromium. metatoy-www has no Playwright dependency, so the script borrows the one installed in the
// validonce React example (PLAYWRIGHT_FROM overrides the folder). Fonts load from Google Fonts at render time.
import { mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const [slug, kicker, headline, italic] = process.argv.slice(2);
if (!slug || !headline) {
  console.error('usage: node scripts/make-og.mjs <slug> "<kicker>" "<headline>" "<italic line>"');
  process.exit(2);
}
const from = process.env.PLAYWRIGHT_FROM ?? resolve(root, "../validonce/examples/react-form/package.json");
const { chromium } = createRequire(from)("@playwright/test");

const esc = (s = "") => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const mark = readFileSync(join(root, "public/brand/metatoy-mark.svg"), "utf8");

const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@800;900&family=Newsreader:ital,wght@1,400&family=IBM+Plex+Mono:wght@400;500&display=block" rel="stylesheet">
<style>
  *{margin:0;box-sizing:border-box}
  body{width:1200px;height:630px;background:#f4f3ef;color:#17160f;font-family:'IBM Plex Mono',monospace;
       background-image:radial-gradient(#e4e2dc 1px,transparent 1px);background-size:22px 22px}
  .wrap{position:absolute;inset:0;padding:72px 84px 60px;display:flex;flex-direction:column}
  .top{display:flex;align-items:center;gap:16px}
  .top svg{width:52px;height:52px;border-radius:10px}
  .brand{font-weight:500;font-size:26px}
  .kicker{margin-left:auto;font-size:20px;letter-spacing:.2em;text-transform:uppercase;color:#54534d}
  h1{font-family:'Archivo',sans-serif;font-weight:900;font-size:68px;line-height:1.02;letter-spacing:-.025em;
     margin-top:56px;max-width:1030px;text-wrap:balance}
  .it{font-family:'Newsreader',serif;font-style:italic;font-size:46px;line-height:1.15;color:#2733d0;margin-top:22px;
      max-width:1030px;text-wrap:balance}
  .foot{margin-top:auto;border-top:1.5px solid #dcdad3;padding-top:22px;display:flex;justify-content:space-between;
        font-size:22px;color:#17160f}
  .foot span:last-child{color:#54534d}
</style></head><body><div class="wrap">
  <div class="top">${mark}<span class="brand">metatoy</span><span class="kicker">${esc(kicker)}</span></div>
  <h1>${esc(headline)}</h1>
  ${italic ? `<div class="it">${esc(italic)}</div>` : ""}
  <div class="foot"><span>metatoy.com/writing</span><span>Nathan O'Brien</span></div>
</div></body></html>`;

const out = join(root, "public/og/writing", `${slug}.png`);
mkdirSync(dirname(out), { recursive: true });
// OG_CHANNEL=chrome uses the installed Google Chrome when Playwright's own Chromium is not downloaded.
const browser = await chromium.launch(process.env.OG_CHANNEL ? { channel: process.env.OG_CHANNEL } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
// Long headlines: shrink the type until the italic line clears the footer rule by at least 28px.
await page.evaluate(() => {
  const h1 = document.querySelector("h1"), it = document.querySelector(".it"), foot = document.querySelector(".foot");
  const last = () => (it ?? h1).getBoundingClientRect().bottom;
  for (let size = 68; size >= 50 && last() > foot.getBoundingClientRect().top - 28; size -= 2) {
    h1.style.fontSize = `${size}px`;
    if (it) it.style.fontSize = `${Math.round(size * 0.68)}px`;
    h1.style.marginTop = `${Math.round(size * 0.7)}px`;
  }
});
const overflow = await page.evaluate(() => document.querySelector(".foot").getBoundingClientRect().bottom > 630);
if (overflow) throw new Error("text too long: the footer is pushed off the card; shorten the headline or italic line");
await page.screenshot({ path: out, type: "png" });
await browser.close();
console.log(out);
