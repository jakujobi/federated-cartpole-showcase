// Capture interactive states for visual review. Usage:
//   node scripts/capture-states.mjs <url> <outdir> [--widths 1440,390]
// Each shot is a section screenshot after driving the public controls only.
import { firefox } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const args = process.argv.slice(2);
if (args.length < 2) {
  console.error("usage: node scripts/capture-states.mjs <url> <outdir> [--widths 1440,390]");
  process.exit(2);
}
const [url, outdir] = args;
const widthIndex = args.indexOf("--widths");
const widths = (widthIndex >= 0 ? args[widthIndex + 1] : "1440,390").split(",").map(Number);
const nameIndex = args.indexOf("--name");
const prefix = nameIndex >= 0 ? args[nameIndex + 1] : "v2";
const heights = { 390: 844, 768: 1024, 1440: 900 };

await mkdir(outdir, { recursive: true });
const browser = await firefox.launch();
const report = [];
try {
  for (const width of widths) {
    const context = await browser.newContext({ viewport: { width, height: heights[width] ?? 900 } });
    const page = await context.newPage();
    await page.goto(url, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts?.ready);

    const shot = async (name, selector) => {
      const file = path.join(outdir, `evidence-${prefix}-${name}-${width}.png`);
      await page.locator(selector).first().screenshot({ path: file });
      report.push({ name, width, file });
    };

    await page.getByRole("tab", { name: /Local work/ }).click();
    await shot("tabB", "#chart-panel");

    await page.getByRole("tab", { name: /Federated vs centralized/ }).click();
    await page.locator("[data-select-cell]").selectOption("het_N2");
    await shot("tabC", "#chart-panel");

    await page.getByRole("tab", { name: /Communication/ }).click();
    await shot("tabD", "#chart-panel");

    await context.close();
  }
} finally {
  await browser.close();
}
console.log(JSON.stringify(report, null, 2));
