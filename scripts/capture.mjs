// Screenshot evidence tooling (Playwright + Firefox). Usage:
//   node scripts/capture.mjs <url-or-file> <outdir> [--name hero] [--widths 1440,390] [--selector "#id"]
// Writes full-page PNGs per viewport into <outdir>/evidence-<name>-<width>.png and prints a JSON
// report with console errors, failed requests and page overflow metrics.
import { firefox } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const args = process.argv.slice(2);
if (args.length < 2) {
  console.error("usage: node scripts/capture.mjs <url-or-file> <outdir> [--name x] [--widths 1440,390] [--selector css]");
  process.exit(2);
}
let [target, outdir] = args;
const opt = (name, fallback) => {
  const index = args.indexOf(`--${name}`);
  return index >= 0 ? args[index + 1] : fallback;
};
const name = opt("name", "page");
const widths = opt("widths", "1440,390").split(",").map(Number);
const selector = opt("selector", null);
const reduced = args.includes("--reduced-motion");
if (!/^[a-z]+:\/\//.test(target)) target = `file://${path.resolve(target)}`;

const heights = { 360: 780, 390: 844, 768: 1024, 1024: 768, 1440: 900 };
await mkdir(outdir, { recursive: true });
const browser = await firefox.launch();
const report = [];
try {
  for (const width of widths) {
    const context = await browser.newContext({
      viewport: { width, height: heights[width] ?? 900 },
      deviceScaleFactor: 1,
      reducedMotion: reduced ? "reduce" : "no-preference",
    });
    const page = await context.newPage();
    const consoleErrors = [];
    const failed = [];
    page.on("console", (message) => { if (message.type() === "error") consoleErrors.push(message.text()); });
    page.on("requestfailed", (request) => failed.push(`${request.url()} ${request.failure()?.errorText ?? ""}`));
    page.on("response", (response) => { if (response.status() >= 400) failed.push(`${response.status()} ${response.url()}`); });
    await page.goto(target, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts?.ready);
    const metrics = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      scrollHeight: document.documentElement.scrollHeight,
      title: document.title,
    }));
    const file = path.join(outdir, `evidence-${name}-${width}.png`);
    const subject = selector ? page.locator(selector).first() : page;
    await subject.screenshot({ path: file, fullPage: !selector });
    report.push({ width, file, ...metrics, horizontalOverflow: metrics.scrollWidth > metrics.clientWidth, consoleErrors, failed });
    await context.close();
  }
} finally {
  await browser.close();
}
console.log(JSON.stringify(report, null, 2));
