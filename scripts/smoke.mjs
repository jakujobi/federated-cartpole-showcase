// Quick interaction smoke check against the local preview (Playwright Firefox).
import { firefox } from "@playwright/test";

const url = process.argv[2] ?? "http://127.0.0.1:4321/";
const browser = await firefox.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });
page.on("pageerror", (err) => errors.push(String(err)));
await page.goto(url, { waitUntil: "networkidle" });

const result = {};
const chartTitle = () => page.locator("[data-chart-title]").textContent();
const readout = () => page.locator("[data-readout]").textContent();

result.initial = { title: await chartTitle(), legend: await page.locator("[data-legend] li").count(), readout: (await readout())?.slice(0, 90) };

await page.locator('[data-q="B"]').click();
result.b = {
  title: await chartTitle(),
  nHidden: await page.locator('[data-control="n"]').isHidden(),
  settingVisible: await page.locator('[data-control="setting"]').isVisible(),
  legend: await page.locator("[data-legend] li").count(),
};

await page.locator('[data-q="C"]').click();
result.c = {
  title: await chartTitle(),
  cellVisible: await page.locator('[data-control="cell"]').isVisible(),
  compareHidden: await page.locator('[data-control="compare"]').isHidden(),
  legend: await page.locator("[data-legend] li").count(),
};
await page.locator("[data-select-cell]").selectOption("het_N2");
result.cHetN2 = { readout: (await readout())?.slice(0, 120), title: await chartTitle() };

await page.locator('[data-q="D"]').click();
result.d = {
  title: await chartTitle(),
  legend: await page.locator("[data-legend] li").count(),
  readout: (await readout())?.slice(0, 120),
  axisHidden: await page.locator('[data-control="axis"]').isHidden(),
};

await page.locator('[data-q="A"]').click();
await page.locator('input[name="axis"][value="steps"]').check();
result.steps = { xLabel: await page.locator(".plot .axlabel").first().textContent(), sub: await page.locator("[data-chart-sub]").textContent() };

await page.locator("[data-chart]").focus();
await page.keyboard.press("Home");
result.home = (await readout())?.slice(0, 90);
await page.keyboard.press("ArrowRight");
result.right = (await readout())?.slice(0, 90);

await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(250);
result.mobile = await page.evaluate(() => ({
  overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
  scrollWidth: document.documentElement.scrollWidth,
}));
result.errors = errors;
console.log(JSON.stringify(result, null, 2));
await browser.close();
