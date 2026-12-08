// Initial-route payload measurement. Loads the page in Firefox, waits for network idle,
// and sums transfer sizes from Resource Timing for everything except video (budget: 500 KB).
// Usage: node scripts/payload_check.mjs <url> [--budget-kb 500]
import { firefox } from "@playwright/test";

const url = process.argv[2] ?? "http://127.0.0.1:4321/";
const budgetIndex = process.argv.indexOf("--budget-kb");
const budgetKb = budgetIndex >= 0 ? Number(process.argv[budgetIndex + 1]) : 500;

const browser = await firefox.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
const failures = [];
page.on("response", (response) => {
  if (response.status() >= 400) failures.push(`${response.status()} ${response.url()}`);
});
await page.goto(url, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts?.ready);
await page.waitForTimeout(500);

const entries = await page.evaluate(() => {
  const nav = performance.getEntriesByType("navigation")[0];
  const resources = performance.getEntriesByType("resource").map((entry) => ({
    name: entry.name,
    initiatorType: entry.initiatorType,
    transferSize: entry.transferSize,
    encodedBodySize: entry.encodedBodySize,
    decodedBodySize: entry.decodedBodySize,
  }));
  return {
    document: nav
      ? {
          name: nav.name,
          transferSize: nav.transferSize,
          encodedBodySize: nav.encodedBodySize,
          decodedBodySize: nav.decodedBodySize,
        }
      : null,
    resources,
  };
});
await browser.close();

const all = [
  ...(entries.document ? [{ ...entries.document, initiatorType: "document" }] : []),
  ...entries.resources,
];
const isVideo = (entry) => entry.initiatorType === "video" || /\.(mp4|webm)(\?|$)/.test(entry.name);
const pageEntries = all.filter((entry) => !isVideo(entry));
const mediaEntries = all.filter(isVideo);
const bytes = (entry) => entry.transferSize || entry.encodedBodySize || entry.decodedBodySize || 0;
const total = pageEntries.reduce((sum, entry) => sum + bytes(entry), 0);
const byType = {};
for (const entry of pageEntries) {
  const key = entry.initiatorType || "other";
  byType[key] = (byType[key] ?? 0) + bytes(entry);
}
const round = (value) => Math.round((value / 1024) * 10) / 10;
const report = {
  url,
  budgetKb,
  totalBytes: total,
  totalKb: round(total),
  withinBudget: total <= budgetKb * 1024,
  byType: Object.fromEntries(Object.entries(byType).map(([key, value]) => [key, round(value)])),
  mediaBytes: mediaEntries.reduce((sum, entry) => sum + bytes(entry), 0),
  mediaRequests: mediaEntries
    .sort((a, b) => bytes(b) - bytes(a))
    .map((entry) => ({ type: entry.initiatorType, kb: round(bytes(entry)), url: entry.name })),
  requests: pageEntries
    .sort((a, b) => bytes(b) - bytes(a))
    .map((entry) => ({ type: entry.initiatorType, kb: round(bytes(entry)), url: entry.name })),
  failures,
};
console.log(JSON.stringify(report, null, 2));
process.exit(report.withinBudget && failures.length === 0 ? 0 : 1);
