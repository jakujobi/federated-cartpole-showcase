import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Regression tests for the confirmed interaction/accessibility review findings:
// touch tap/drag selection on the experiment chart, selection persistence after
// finger lift, the steps-axis vertical cursor, the stepper figure's accessible
// name target, scrollable-region focusability and the no-JS fallback.
//
// Real touch is used where the engine synthesizes PointerEvents from
// touchscreen input (capability-gated touchscreen.tap). The synthetic sequences
// dispatch PointerEvents with pointerType="touch" (asserted explicitly); they
// exercise the component's pointer-event contract, including implicit capture
// retargeting, but they are not physical-touch testing.

const CHART = "[data-chart]";
const READOUT = "[data-readout]";
const LIVE = "[data-explorer] [data-live]";

// Chart plot geometry duplicated from explorer.ts draw(): a tap at fraction fx
// of the svg width lands on this round on the round axis. If the component's
// layout constants change, these tests fail loudly rather than silently drift.
type Layout = { w: number; x0: number; x1: number };
const MOBILE: Layout = { w: 360, x0: 38, x1: 314 };
const DESKTOP: Layout = { w: 900, x0: 52, x1: 800 };
function roundAt(fx: number, l: Layout): number {
  const px = fx * l.w;
  return Math.max(0, Math.min(20, Math.round(((px - l.x0) / (l.x1 - l.x0)) * 20)));
}

async function chartPoint(page: Page, fx: number): Promise<{ x: number; y: number }> {
  const chart = page.locator(CHART);
  await chart.scrollIntoViewIfNeeded();
  const box = await chart.boundingBox();
  if (!box) throw new Error("chart svg has no bounding box");
  return { x: box.x + box.width * fx, y: box.y + box.height / 2 };
}

async function readoutRound(page: Page): Promise<number> {
  const text = await page.locator(READOUT).innerText();
  const match = text.match(/Round (\d+)/);
  if (!match) throw new Error(`readout does not name a round: ${text}`);
  return Number(match[1]);
}

// Dispatch the pointer sequence a touch produces. Real touch pointers are
// implicitly captured after pointerdown, so the move/up/leave events are
// retargeted to the capturing svg — hence dispatching on the svg itself.
// Returns the pointerType of every PointerEvent the page saw.
async function touchSequence(
  page: Page,
  fractions: number[],
  end: "up" | "cancel",
  compatMouse = false,
): Promise<string[]> {
  const points = await Promise.all(fractions.map((f) => chartPoint(page, f)));
  return page.evaluate(({ pts, how, compatMouse }) => {
    const svg = document.querySelector<SVGElement>("[data-chart]");
    if (!svg) throw new Error("missing [data-chart]");
    const seen: string[] = [];
    const dispatch = (type: string, at: { x: number; y: number }, active: boolean) => {
      const init: PointerEventInit = {
        bubbles: true,
        composed: true,
        pointerId: 7,
        pointerType: "touch",
        isPrimary: true,
        clientX: at.x,
        clientY: at.y,
        button: active ? -1 : 0,
        buttons: active ? 1 : 0,
      };
      seen.push(init.pointerType);
      svg.dispatchEvent(new PointerEvent(type, init));
    };
    pts.forEach((p, i) => dispatch(i === 0 ? "pointerdown" : "pointermove", p, true));
    const last = pts[pts.length - 1];
    dispatch(how === "up" ? "pointerup" : "pointercancel", last, false);
    if (how === "up") dispatch("pointerleave", last, false);
    // Browsers also emit pointerType-less compatibility MouseEvents after a
    // touch; they must never move or reset the selection.
    if (compatMouse) {
      for (const type of ["mousedown", "mousemove", "mouseup", "mouseleave"]) {
        svg.dispatchEvent(
          new MouseEvent(type, {
            bubbles: true,
            composed: true,
            clientX: last.x,
            clientY: last.y,
            button: 0,
            buttons: 0,
          }),
        );
      }
    }
    return seen;
  }, { pts: points, how: end, compatMouse });
}

test.describe("explorer touch selection", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("a touch tap picks the nearest round and survives the finger lift", async ({ page }) => {
    await page.goto("/");
    const fx = 0.25;
    const seen = await touchSequence(page, [fx], "up");
    // Explicitly assert the synthetic gesture is a touch pointer.
    expect(seen.length).toBeGreaterThan(0);
    expect(new Set(seen)).toEqual(new Set(["touch"]));

    // The plot keeps handing vertical scrolling to the browser.
    expect(await page.locator(CHART).evaluate((el) => getComputedStyle(el).touchAction)).toBe("pan-y");

    const round = roundAt(fx, MOBILE);
    await expect(page.locator(READOUT)).toContainText(`Round ${round}`);
    // Lift fires a touch pointerleave; the selection must not reset to Round 20.
    await page.waitForTimeout(250);
    await expect(page.locator(READOUT)).toContainText(`Round ${round}`);
    await expect(page.locator(LIVE)).toContainText(`Round ${round}`);
  });

  test("compatibility mouse events after a touch do not reset the selection", async ({ page }) => {
    await page.goto("/");
    const fx = 0.25;
    await touchSequence(page, [fx], "up", true);
    const round = roundAt(fx, MOBILE);
    await expect(page.locator(READOUT)).toContainText(`Round ${round}`);
    await page.waitForTimeout(250);
    await expect(page.locator(READOUT)).toContainText(`Round ${round}`);
    await expect(page.locator(LIVE)).toContainText(`Round ${round}`);
  });

  test("a touch drag follows the finger and persists after release", async ({ page }) => {
    await page.goto("/");
    const [start, mid, end] = [0.2, 0.4, 0.6];
    await touchSequence(page, [start, mid, end], "up");
    await expect(page.locator(READOUT)).toContainText(`Round ${roundAt(end, MOBILE)}`);
    await page.waitForTimeout(250);
    await expect(page.locator(READOUT)).toContainText(`Round ${roundAt(end, MOBILE)}`);
  });

  test("a touch drag cancelled by page scrolling keeps and announces its selection", async ({ page }) => {
    await page.goto("/");
    await touchSequence(page, [0.5, 0.7], "cancel");
    const round = roundAt(0.7, MOBILE);
    await expect(page.locator(READOUT)).toContainText(`Round ${round}`);
    // Even when scrolling takes over, the gesture ends with exactly one
    // settled announcement of the final round — no per-move burst, no silence.
    await expect(page.locator(LIVE)).toContainText(`Round ${round}`, { timeout: 1500 });
    await page.waitForTimeout(250);
    await expect(page.locator(READOUT)).toContainText(`Round ${round}`);
  });

  test("a real touch tap selects and persists (engine-capability gated)", async ({ browser }) => {
    const context = await browser.newContext({ hasTouch: true, viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    await page.goto("/");
    const point = await chartPoint(page, 0.25);
    const probe = page.evaluate(
      () =>
        new Promise<boolean>((resolve) => {
          const timer = window.setTimeout(() => resolve(false), 1500);
          window.addEventListener(
            "pointerdown",
            (event) => {
              window.clearTimeout(timer);
              resolve(event.pointerType === "touch");
            },
            { once: true },
          );
        }),
    );
    await page.touchscreen.tap(point.x, point.y);
    const realTouchPointer = await probe;
    test.skip(
      !realTouchPointer,
      "engine does not synthesize PointerEvents with pointerType=touch from touchscreen input",
    );

    const round = roundAt(0.25, MOBILE);
    await expect(page.locator(READOUT)).toContainText(`Round ${round}`);
    // The finger has lifted; a pointerleave reset would flip this to Round 20.
    await page.waitForTimeout(250);
    expect(await readoutRound(page)).toBe(round);
    await context.close();
  });
});

test.describe("explorer pointer hover and live announcements", () => {
  test("mouse hover selects a round and leaving the plot returns to the final one", async ({ page }) => {
    await page.goto("/");
    const point = await chartPoint(page, 0.3);
    await page.mouse.move(point.x, point.y);
    await expect(page.locator(READOUT)).toContainText(`Round ${roundAt(0.3, DESKTOP)}`);

    await page.mouse.move(5, 5);
    await expect(page.locator(READOUT)).toContainText("Round 20");
  });

  test("the live region announces settled selections, not every pointer move", async ({ page }) => {
    await page.goto("/");
    const point = await chartPoint(page, 0.3);
    await page.mouse.move(point.x, point.y);
    // The visible readout tracks the move immediately...
    await expect(page.locator(READOUT)).toContainText(`Round ${roundAt(0.3, DESKTOP)}`);
    // ...but no live announcement burst while the pointer is still moving.
    expect(await page.locator(LIVE).innerText()).toBe("");
    // Once the hover settles, the selection is announced once.
    await expect(page.locator(LIVE)).toContainText(`Round ${roundAt(0.3, DESKTOP)}`, { timeout: 1500 });

    // Keyboard changes announce immediately.
    await page.locator(CHART).focus();
    await page.keyboard.press("ArrowLeft");
    await expect(page.locator(LIVE)).toContainText(`Round ${roundAt(0.3, DESKTOP) - 1}`, { timeout: 1000 });
  });
});

test.describe("explorer steps axis", () => {
  test("the vertical cursor is hidden on steps and restored on round and question D", async ({ page }) => {
    await page.goto("/");
    const cursor = page.locator(".plot .cursor");
    const display = () => cursor.evaluate((el) => getComputedStyle(el).display);

    // Round axis: the single cursor is meaningful, so it shows.
    expect(await display()).not.toBe("none");

    // Steps axis: one round maps to several x positions, so the line hides.
    await page.locator('input[name="axis"][value="steps"]').check();
    expect(await display()).toBe("none");

    // The per-series rings stay visible and sit at each series' own steps.
    await page.locator(CHART).focus();
    await page.keyboard.press("End");
    await expect(page.locator(READOUT)).toContainText("Round 20");
    const rings = page.locator(".plot .ring");
    expect(await rings.first().evaluate((el) => getComputedStyle(el).display !== "none")).toBe(true);
    const marks = await rings.evaluateAll((nodes) =>
      nodes.map((r) => r.getAttribute("cx") ?? r.getAttribute("x")),
    );
    expect(marks.length).toBeGreaterThan(1);
    expect(new Set(marks).size).toBeGreaterThan(1);

    // Question D is always plotted by round, so its cursor returns...
    await page.getByRole("tab", { name: /Communication/ }).click();
    expect(await display()).not.toBe("none");
    // ...and back on A the still-selected steps axis hides it again.
    await page.getByRole("tab", { name: /Heterogeneity/ }).click();
    expect(await display()).toBe("none");

    // Toggling back to the round axis restores the cursor.
    await page.locator('input[name="axis"][value="round"]').check();
    expect(await display()).not.toBe("none");
    await expect(page.locator(READOUT)).toContainText("Round 20");
  });
});

test.describe("explorer direct labels at mobile width", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("final labels stay inside the viewBox, including question D", async ({ page }) => {
    await page.goto("/");
    const measure = () =>
      page.evaluate(() => {
        const svg = document.querySelector<SVGSVGElement>("[data-chart]");
        if (!svg) throw new Error("missing [data-chart]");
        const width = svg.viewBox.baseVal.width;
        const labels = Array.from(svg.querySelectorAll<SVGTextElement>("text.dlab")).map((t) => {
          const b = t.getBBox();
          return { left: b.x, right: b.x + b.width };
        });
        return { width, labels };
      });
    const check = async () => {
      const { width, labels } = await measure();
      expect(labels.length).toBeGreaterThan(0);
      for (const label of labels) {
        expect(label.left).toBeGreaterThanOrEqual(-0.5);
        expect(label.right).toBeLessThanOrEqual(width + 0.5);
      }
    };

    // Question A: several numeric final labels, all inside.
    await check();
    // Question D: the final "19.92 MiB" label previously ran past the right
    // edge at 390 px; it must now fit without clipping.
    await page.getByRole("tab", { name: /Communication/ }).click();
    await check();
  });
});

test.describe("accessible names and disclosures", () => {
  test("the stepper figure's accessible name target exists", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('figure[data-stepper][aria-labelledby="fig-round-title"]')).toHaveCount(1);
    const target = page.locator("#fig-round-title");
    await expect(target).toHaveCount(1);
    expect(await target.evaluate((el) => el.tagName.toLowerCase())).toBe("figcaption");
    expect(await page.evaluate(() => document.querySelectorAll("#fig-round-title").length)).toBe(1);
  });

  test("stepper focus and chart tab semantics are JavaScript-enabled only", async ({ page }) => {
    await page.goto("/");
    // With JS the stepper panel is focusable and explains the arrow keys.
    const stepperPanel = page.locator("[data-stepper] .panel");
    await expect(stepperPanel).toHaveAttribute("tabindex", "0");
    const stepperLabel = await stepperPanel.getAttribute("aria-label");
    expect(stepperLabel).toContain("arrow keys");
    // The chart panel is a real tabpanel owned by the visible tab.
    await expect(page.locator("#chart-panel")).toHaveAttribute("aria-labelledby", "tab-A");
  });

  test("question tabs support roving focus and retarget the panel", async ({ page }) => {
    await page.goto("/");
    const tabA = page.getByRole("tab", { name: /Heterogeneity/ });
    const tabB = page.getByRole("tab", { name: /Local work/ });
    await tabA.focus();
    await page.keyboard.press("ArrowRight");
    await expect(tabB).toBeFocused();
    await expect(tabB).toHaveAttribute("aria-selected", "true");
    await expect(tabA).toHaveAttribute("aria-selected", "false");
    await expect(page.locator("#chart-panel")).toHaveAttribute("aria-labelledby", "tab-B");
  });

  test("chart and round tables are named, focusable regions when open", async ({ page }) => {
    await page.goto("/");
    await page.locator(".chart-data summary").click();
    const chartScroll = page.locator(".chart-data .table-scroll");
    await expect(chartScroll).toHaveAttribute("role", "region");
    await expect(chartScroll).toHaveAttribute("tabindex", "0");
    expect(await chartScroll.getAttribute("aria-label")).toBeTruthy();
    await expect(page.locator("[data-chart-table] tbody tr")).toHaveCount(21);
    await chartScroll.focus();
    await expect(chartScroll).toBeFocused();

    const cell = page.locator(".cell-table").first();
    await cell.locator("summary").click();
    const cellScroll = cell.locator(".table-scroll");
    await expect(cellScroll).toHaveAttribute("role", "region");
    await expect(cellScroll).toHaveAttribute("tabindex", "0");
    expect(await cellScroll.getAttribute("aria-label")).toContain("homo_N2");
    await expect(cell.locator("tbody tr")).toHaveCount(21);
  });
});

test.describe("mobile axe with every disclosure open", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("axe passes at mobile width with every disclosure open", async ({ page }) => {
    await page.goto("/");
    const summaries = page.locator("details > summary");
    const count = await summaries.count();
    for (let i = 0; i < count; i++) await summaries.nth(i).click();
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    if (serious.length) {
      console.log(
        JSON.stringify(
          serious.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.map((n) => n.target) })),
          null,
          2,
        ),
      );
    }
    expect(serious).toEqual([]);
  });
});

test.describe("without JavaScript", () => {
  test("inert explorer chrome hides and the static tables stay", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    await page.goto("/");

    // Everything that only works with JS is hidden by the noscript stylesheets:
    // the explorer's controls and its whole (empty) chart figure, plus the
    // stepper's inert buttons, keyboard hint and live region.
    for (const selector of [
      ".explorer .explorer-head",
      "#chart-instructions",
      ".explorer .chart-figure",
      "[data-chart-title]",
      "[data-readout]",
      "[data-chart-table]",
      ".stepper .controls",
      ".stepper .hint",
      ".stepper [data-live]",
    ]) {
      await expect(page.locator(selector)).toBeHidden();
    }
    await expect(page.locator(".explorer noscript p.instruction")).toBeVisible();

    // The rendered tables keep every number and open natively.
    await expect(page.locator(".summary-table tbody tr")).toHaveCount(4);
    await expect(page.locator(".summary-table")).toContainText("146.4");
    const cell = page.locator(".cell-table").first();
    await cell.locator("summary").click();
    await expect(cell.locator("table")).toBeVisible();
    await expect(cell.locator("tbody tr")).toHaveCount(21);
    const scroll = cell.locator(".table-scroll");
    await expect(scroll).toHaveAttribute("role", "region");
    await expect(scroll).toHaveAttribute("tabindex", "0");

    // The stepper degrades to its static seven-phase description and keeps a
    // resolvable accessible-name target.
    const phases = page.locator("[data-stepper] details li[data-phase-id]");
    await expect(phases).toHaveCount(7);
    await expect(phases.first()).toContainText("Broadcast the global parameters");
    await expect(page.locator('figure[data-stepper][aria-labelledby="fig-round-title"]')).toHaveCount(1);
    const figTarget = page.locator("#fig-round-title");
    await expect(figTarget).toHaveCount(1);
    await expect(figTarget).toBeVisible();

    // Focus and keyboard instructions are JS-only: the stepper panel is a plain
    // named group, and the chart panel is named by its static label. Axe cannot
    // run without JS, so the references are checked directly here instead.
    const stepperPanel = page.locator("[data-stepper] .panel");
    expect(await stepperPanel.getAttribute("tabindex")).toBeNull();
    expect(await stepperPanel.getAttribute("aria-label")).toBe("Round phases");
    expect(await page.locator("#chart-panel").getAttribute("aria-labelledby")).toBeNull();
    await expect(page.getByRole("tabpanel", { name: /Question A/ })).toBeVisible();
    await context.close();
  });
});
