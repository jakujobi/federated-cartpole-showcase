import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("page shell", () => {
  test("loads every section without console errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    page.on("pageerror", (error) => errors.push(String(error)));
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page).toHaveTitle(/Federated CartPole/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Federated CartPole");
    for (const id of ["task", "federation", "experiments", "demo", "methods"]) {
      await expect(page.locator(`#${id}`)).toBeVisible();
    }
    const nav = page.getByRole("navigation", { name: "Sections" });
    await expect(nav.getByRole("link")).toHaveCount(5);
    expect(errors).toEqual([]);
  });

  test("nav anchors point at real sections", async ({ page }) => {
    await page.goto("/");
    const hrefs = await page.getByRole("navigation", { name: "Sections" }).getByRole("link").evaluateAll(
      (links) => links.map((link) => link.getAttribute("href")),
    );
    for (const href of hrefs) {
      expect(href).toMatch(/^#/);
      await expect(page.locator(href!)).toHaveCount(1);
    }
  });
});

test.describe("round stepper", () => {
  test("steps forward, plays, pauses and reaches the end", async ({ page }) => {
    await page.goto("/");
    const stepper = page.locator("[data-stepper]");
    const step = stepper.locator("[data-step]");
    const title = stepper.locator("[data-title]");
    await expect(step).toHaveText("1");
    await expect(title).toContainText("Broadcast");
    await expect(stepper.getByRole("button", { name: "Back" })).toBeDisabled();
    await expect(stepper.getByRole("button", { name: "Restart" })).toBeDisabled();

    await stepper.getByRole("button", { name: "Next" }).click();
    await expect(step).toHaveText("2");
    await expect(title).toContainText("Collect local trajectories");

    await stepper.getByRole("button", { name: "Play" }).click();
    const pause = stepper.getByRole("button", { name: "Pause" });
    await expect(pause).toBeVisible();
    await expect(pause).not.toHaveAttribute("aria-pressed", /.*/);
    await pause.click();
    const play = stepper.getByRole("button", { name: "Play" });
    await expect(play).toBeVisible();
    await expect(play).not.toHaveAttribute("aria-pressed", /.*/);

    await stepper.locator(".panel").focus();
    await page.keyboard.press("End");
    await expect(step).toHaveText("7");
    await expect(stepper.getByRole("button", { name: "Next" })).toBeDisabled();
    await expect(stepper.getByRole("button", { name: "Restart" })).toBeEnabled();
    await stepper.getByRole("button", { name: "Play" }).click();
    await expect(step).toHaveText("1");
    await expect(title).toContainText("Broadcast");
    await stepper.getByRole("button", { name: "Pause" }).click();

    await page.keyboard.press("Home");
    await expect(step).toHaveText("1");
    await expect(stepper.getByRole("button", { name: "Back" })).toBeDisabled();
  });
});

test.describe("experiment explorer", () => {
  test("switches questions, selectors, axis and keyboard selection", async ({ page }) => {
    await page.goto("/");
    const title = page.locator("[data-chart-title]");
    const legend = page.locator("[data-legend] li");
    const readout = page.locator("[data-readout]");

    await expect(title).toHaveText("Homogeneous vs heterogeneous fleet");
    await expect(legend).toHaveCount(4);
    await expect(readout).toContainText("64.7");

    await page.locator("[data-sd]").check();
    await expect(page.locator(".plot path.band")).toHaveCount(4);
    await page.locator("[data-sd]").uncheck();
    await expect(page.locator(".plot path.band")).toHaveCount(0);

    await page.getByRole("tab", { name: /Local work/ }).click();
    await expect(title).toHaveText("Two vs five local episodes per round");
    await expect(page.locator('[data-control="n"]')).toBeHidden();
    await expect(page.locator('[data-control="setting"]')).toBeVisible();
    await page.locator("[data-select-setting]").selectOption("het");
    await expect(legend).toHaveCount(4);
    await expect(readout).toContainText("88.4");

    await page.getByRole("tab", { name: /Federated vs centralized/ }).click();
    await expect(page.locator('[data-control="cell"]')).toBeVisible();
    await expect(page.locator('[data-control="compare"]')).toBeHidden();
    await page.locator("[data-select-cell]").selectOption("het_N2");
    await expect(legend).toHaveCount(2);
    await expect(readout).toContainText("207.1");

    await page.getByRole("tab", { name: /Communication/ }).click();
    await expect(title).toHaveText("Accounted parameter payload");
    await expect(legend).toHaveCount(1);
    await expect(readout).toContainText("19.92 MiB");
    await expect(page.locator('[data-control="axis"]')).toBeHidden();
    await expect(page.locator("[data-chart-caption]")).toContainText("arithmetic, not a network capture");
    await expect(page.locator("[data-chart-table] tbody tr")).toHaveCount(21);

    await page.getByRole("tab", { name: /Heterogeneity/ }).click();
    await page.locator("[data-compare]").uncheck();
    await expect(legend).toHaveCount(2);
    await page.locator('input[name="axis"][value="steps"]').check();
    await expect(page.locator(".plot .axlabel").first()).toHaveText("cumulative training steps");

    await page.locator("[data-chart]").focus();
    await page.keyboard.press("Home");
    await expect(readout).toContainText("Round 0");
    await page.keyboard.press("End");
    await expect(readout).toContainText("Round 20");
  });

  test("summary table and downloads are complete", async ({ page, request }) => {
    await page.goto("/");
    const rows = page.locator(".summary-table tbody tr");
    await expect(rows).toHaveCount(4);
    await expect(rows.nth(0)).toContainText("64.7");
    await expect(rows.nth(0)).toContainText("87.2");
    await expect(rows.nth(3)).toContainText("88.4");
    await expect(page.locator(".round-tables details")).toHaveCount(4);
    for (const name of ["homo_N2", "homo_N5", "het_N2", "het_N5", "matrix", "manifest"]) {
      const response = await request.get(`/data/${name}.json`);
      expect(response.status(), name).toBe(200);
    }
    const cell = await (await request.get("/data/homo_N5.json")).json();
    expect(cell.final.fed_return_mean).toBe(146.4);
  });

  test("mobile result tables show their numeric cells", async ({ page }) => {
    await page.goto("/");
    await page.setViewportSize({ width: 390, height: 844 });
    const mobile = page.locator(".mobile-results");
    await expect(mobile).toBeVisible();
    const firstSummary = mobile.locator("tbody tr").first();
    await expect(firstSummary.locator("td").nth(0)).toHaveText("64.7");
    await expect(firstSummary.locator("td").nth(1)).toHaveText("87.2");
    // The section numbers are decorative and hidden on mobile; data cells are not.
    await expect(page.locator("#task > .num")).toBeHidden();
    await expect(page.locator(".summary-table tbody tr").first().locator("td").nth(2)).toBeVisible();
    await page.locator("#federation").scrollIntoViewIfNeeded();
    const firstWeight = page.locator(".weights-example tbody tr").first().locator("td");
    await expect(firstWeight.nth(0)).toHaveText("96");
    await expect(firstWeight.nth(0)).toBeVisible();
  });

  test("no horizontal overflow at 360 and 390", async ({ page }) => {
    await page.goto("/");
    for (const width of [360, 390, 768, 1024]) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(150);
      const metrics = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth,
      }));
      expect(metrics.scroll, `width ${width}`).toBeLessThanOrEqual(metrics.client + 1);
    }
  });
});

test.describe("demonstrations", () => {
  test("four native videos with posters and reachable sources", async ({ page, request }) => {
    await page.goto("/");
    const videos = page.locator("#demo video");
    await expect(videos).toHaveCount(4);
    const preload = ["none", "metadata", "metadata", "none"];
    for (let i = 0; i < 4; i++) {
      const video = videos.nth(i);
      await expect(video).toHaveAttribute("controls", "");
      await expect(video).toHaveAttribute("preload", preload[i]);
      await expect(video).not.toHaveAttribute("autoplay");
      await expect(video).toHaveAttribute("poster", /media\/.*-poster\.(jpg|svg)/);
      const src = await video.locator("source").getAttribute("src");
      const response = await request.get(`/${src}`);
      expect(response.status(), src!).toBe(200);
      expect(response.headers()["content-type"]).toContain("video/mp4");
      const poster = await video.getAttribute("poster");
      const posterResponse = await request.get(`/${poster}`);
      expect(posterResponse.status(), poster!).toBe(200);
      expect(posterResponse.headers()["content-type"]).toContain("image/");
    }
  });

  test("explainer metadata, playback and seeking decode in the browser", async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto("/");
    const video = page.locator("#explainer video");
    await expect(video).toHaveAttribute("controls", "");
    await expect(video).not.toHaveAttribute("autoplay");
    // preload="none" keeps the initial route light; load() asks for the
    // metadata explicitly, which is the same request a play press would make.
    await video.evaluate((element) => (element as HTMLVideoElement).load());
    await expect.poll(
      () => video.evaluate((element) => (element as HTMLVideoElement).readyState),
      { timeout: 30_000 },
    ).toBeGreaterThanOrEqual(1);

    const metadata = await video.evaluate((element) => {
      const media = element as HTMLVideoElement;
      return { width: media.videoWidth, height: media.videoHeight, duration: media.duration, error: media.error?.code ?? null };
    });
    expect(metadata).toMatchObject({ width: 1280, height: 720, duration: 82, error: null });

    // Use the browser's native media playback controls/API; no custom player or autoplay.
    const initialTime = await video.evaluate(async (element) => {
      const media = element as HTMLVideoElement;
      await media.play();
      await new Promise((resolve) => setTimeout(resolve, 500));
      media.pause();
      return media.currentTime;
    });
    expect(initialTime).toBeGreaterThan(0);

    await video.evaluate((element) => {
      const media = element as HTMLVideoElement;
      media.currentTime = media.duration - 2;
    });
    await expect.poll(
      () => video.evaluate((element) => (element as HTMLVideoElement).currentTime),
      { timeout: 10_000 },
    ).toBeGreaterThan(79);
    const finalState = await video.evaluate((element) => {
      const media = element as HTMLVideoElement;
      return { time: media.currentTime, error: media.error?.code ?? null };
    });
    expect(finalState.time).toBeGreaterThan(79);
    expect(finalState.error).toBeNull();
  });

  test("explainer is labelled illustrative, silent, and carries a timestamped transcript", async ({ page }) => {
    await page.goto("/");
    // Hero points at the explainer, and the anchor resolves to exactly one card.
    const cta = page.locator(".hero").getByRole("link", { name: /82-second explainer/ });
    await expect(cta).toHaveAttribute("href", "#explainer");
    await expect(page.locator("#explainer")).toHaveCount(1);

    const card = page.locator("#demo figure[data-explainer]");
    const badge = card.locator(".badge");
    await expect(badge).toContainText("Illustrative animation");
    await expect(badge).toContainText("not footage");
    await expect(card).toContainText(/silent/i);

    // The three recordings keep their own distinct labels below the explainer.
    const badges = page.locator("#demo .video-card .badge");
    await expect(badges).toHaveCount(3);
    await expect(badges.nth(0)).toContainText("Edited log replay · not live");
    await expect(badges.nth(1)).toContainText("Single episode · stochastic");
    await expect(badges.nth(2)).toContainText("Recorded terminal run · not live");

    const video = card.locator("video");
    await expect(video).toHaveAttribute("controls", "");
    await expect(video).not.toHaveAttribute("autoplay");

    // Transcript: collapsed behind a native disclosure, named as the text
    // alternative for a silent video, programmatically associated with the
    // player, and describing visuals as well as narration so it can be
    // followed without watching. It opens without JavaScript, and on-screen
    // animated words are never called closed captions.
    const transcript = card.locator("[data-explainer-transcript]");
    await expect(transcript.locator("summary")).toBeVisible();
    await expect(transcript).not.toHaveAttribute("open", "");
    await expect(transcript).toContainText(/text alternative for a silent video/i);
    await expect(card).toContainText(/on-screen text, not closed captions/i);
    const describedBy = await video.getAttribute("aria-describedby");
    expect(describedBy, "video is associated with the transcript").toBeTruthy();
    // The referenced element is the transcript disclosure itself (it holds the cues).
    await expect(page.locator(`#${describedBy} ol li`)).toHaveCount(8);
    await transcript.locator("summary").click();
    await expect(transcript).toHaveAttribute("open", "");
    const cues = transcript.locator("ol li");
    await expect(cues).toHaveCount(8);
    expect(await transcript.locator("ol li[data-time]").count()).toBe(8);
    await expect(cues.nth(0)).toContainText("0:00 to 0:08");
    await expect(cues.nth(0)).toContainText("persistent disclaimer sits at bottom left");
    await expect(cues.nth(0)).toContainText("Illustrative animation, not policy performance");
    await expect(cues.nth(1)).toContainText("half-pole length");
    await expect(cues.nth(1)).toContainText("0.64 to 1.32 m");
    await expect(cues.nth(2)).toContainText("fit environment steps (sᵢ), not episodes");
    await expect(cues.nth(2)).toContainText("weight = client fit steps / total fit steps");
    await expect(cues.nth(2)).toContainText("reported alongside, not averaged");
    await expect(cues.nth(3)).toContainText("not a privacy guarantee");
    await expect(cues.nth(3)).toContainText("The updated policy returns to all");
    await expect(cues.nth(3)).toContainText("Flower deployment mode, not simulation");
    await expect(cues.nth(4)).toContainText("heterogeneous half-poles");
    await expect(cues.nth(4)).toContainText("het_N5");
    await expect(cues.nth(4)).toContainText("10 evaluation episodes");
    await expect(cues.nth(4)).toContainText("88.4 ± 34.9");
    await expect(cues.nth(4)).toContainText("not uncertainty or confidence");
    await expect(cues.nth(5)).toContainText("step-matched within each cell");
    await expect(cues.nth(5)).toContainText("half-poles");
    await expect(cues.nth(5)).toContainText("64.7");
    await expect(cues.nth(5)).toContainText("207.1");
    await expect(cues.nth(6)).toContainText("One seed per cell");
    await expect(cues.nth(6)).toContainText("truncation, not success");
    await expect(cues.nth(7)).toContainText("1:14 to 1:22");
    await expect(cues.nth(7)).toContainText("persistent disclaimer at bottom left");
    await expect(cues.nth(7)).toContainText("Illustrative animation, not policy performance");
    await expect(cues.nth(7)).toContainText("frozen, hash-checked exports");
    await expect(video).toHaveAttribute("width", "1280");
    await expect(video).toHaveAttribute("height", "720");
    const cardBox = await card.boundingBox();
    const videoBox = await video.boundingBox();
    expect(cardBox, "explainer card is laid out").not.toBeNull();
    expect(videoBox, "explainer video is laid out").not.toBeNull();
    expect(videoBox!.width / cardBox!.width, "explainer fills the card width").toBeGreaterThan(0.9);
    await expect(card.locator("figcaption")).toContainText("82 s, 1280 × 720, 24 fps, H.264 yuv420p");
    await expect(card.locator("figcaption")).toContainText("poster is frame 0:53");

    // File facts are computed at build, not hard-coded: the explainer row exists
    // and every size line states kilobytes or says the value lands at final build.
    const facts = page.locator(".demo-facts");
    await expect(facts.locator("dd").filter({ hasText: "82 s · 1280 × 720 · 24 fps · silent · H.264 yuv420p" })).toHaveCount(1);
    const explainerRow = facts.locator("dt").filter({ hasText: "Explainer" }).locator("xpath=following-sibling::dd[1]");
    await expect(explainerRow).toHaveCount(1);
    await expect(explainerRow).toHaveText(/82 s · 1280 × 720 · 24 fps · silent · H\.264 yuv420p · \d+ KB/);
    const totalRow = facts.locator("dd").filter({ hasText: /KB for the four files|final build/ });
    await expect(totalRow).toHaveCount(1);
    await expect(facts.locator("dd").filter({ hasText: "KB" }).first()).toContainText("KB");
  });

  test("terminal demo is labelled as a recorded run with a text equivalent", async ({ page }) => {
    await page.goto("/");
    const card = page.locator("#demo #terminal-demo");
    await expect(card).toHaveCount(1);
    await expect(card.locator(".badge")).toContainText("Recorded terminal run · not live");
    await expect(card).toContainText(/condensed to selected log lines/i);
    await expect(card).toContainText(/not the 20-round research matrix/i);

    const video = card.locator("video");
    await expect(video).toHaveAttribute("aria-label", /Selected log lines are condensed/i);
    await expect(video).toHaveAttribute("controls", "");
    await expect(video).toHaveAttribute("preload", "none");
    await expect(video).not.toHaveAttribute("autoplay");
    await expect(video).toHaveAttribute("width", "1440");
    await expect(video).toHaveAttribute("height", "908");
    await expect(video).toHaveAttribute("poster", "media/terminal-demo-poster.svg");
    await expect(video.locator("source")).toHaveAttribute("src", "media/terminal-demo.mp4");

    // preload="none" keeps the 1.4 MB file off the initial route; load() asks for
    // metadata explicitly, which is the same request a play press would make.
    await video.evaluate((element) => (element as HTMLVideoElement).load());
    await expect.poll(
      () => video.evaluate((element) => (element as HTMLVideoElement).readyState),
      { timeout: 30_000 },
    ).toBeGreaterThanOrEqual(1);
    const metadata = await video.evaluate((element) => {
      const media = element as HTMLVideoElement;
      return { width: media.videoWidth, height: media.videoHeight, duration: media.duration, error: media.error?.code ?? null };
    });
    expect(metadata.width).toBe(1440);
    expect(metadata.height).toBe(908);
    expect(metadata.duration).toBeGreaterThan(70);
    expect(metadata.duration).toBeLessThan(71);
    expect(metadata.error).toBeNull();

    const describedBy = await video.getAttribute("aria-describedby");
    expect(describedBy, "video is associated with the summary").toBeTruthy();
    const summary = page.locator(`#${describedBy}`);
    await expect(summary).toBeVisible();
    await expect(summary).toContainText("moved from 12.5 to 13.0 to 21.0");
    await expect(summary).toContainText("all 13 checks passed");
    await expect(card).toContainText("13/13 validation checks");
    await expect(summary).toContainText("50.657");
    await expect(summary).toContainText("not a network capture");

    const textEquivalent = card.locator("details");
    await textEquivalent.locator("summary").click();
    await expect(textEquivalent).toContainText("1,044,600");
    await expect(textEquivalent).toContainText("2,089,200");
    await expect(textEquivalent).toContainText("source_unchanged");
    await expect(textEquivalent).toContainText("ports_stopped");
  });
});

test.describe("without JavaScript", () => {
  test("results table, captions and videos remain", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator(".summary-table tbody tr")).toHaveCount(4);
    await expect(page.locator(".summary-table")).toContainText("146.4");
    await expect(page.locator("#demo video")).toHaveCount(4);
    const transcript = page.locator("[data-explainer-transcript]");
    await expect(transcript.locator("summary")).toBeVisible();
    await transcript.locator("summary").click();
    await expect(transcript).toHaveAttribute("open", "");
    await expect(transcript.locator("ol li")).toHaveCount(8);
    await expect(transcript).toContainText(/text alternative for a silent video/i);
    await expect(page.locator("noscript p.instruction")).toContainText("needs JavaScript");
    await expect(page.getByRole("heading", { level: 2 })).toHaveCount(5);
    await context.close();
  });
});

test.describe("accessibility", () => {
  test("axe finds no serious or critical violations", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    if (serious.length) {
      console.log(JSON.stringify(serious.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.map((n) => n.target) })), null, 2));
    }
    expect(serious).toEqual([]);
  });
});

// Regression guards for the audited science-content corrections (FACTS.md §4 rows
// 5, 7, 8, 10, 16): one optimizer step per client fit in BOTH N cells; N changes
// collected trajectories/steps and the realized budget, not the update count; the
// budget match between federated and centralized holds within a cell, not across N;
// the fit reply carries parameters plus metrics (step count = FedAvg weight).
test.describe("audited wording", () => {
  test("question B caption and panel avoid causal verbs and false budget claims", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: /Local work/ }).click();
    const caption = page.locator("[data-chart-caption]");
    await expect(caption).toContainText("in this run");
    await expect(caption).toContainText("one gradient update in both cells");
    await expect(caption).toContainText("realized step budget");
    await expect(caption).not.toContainText("raise");
    await expect(caption).not.toContainText("updates per round");

    const panelB = page.locator('[data-panel="B"]');
    await expect(panelB).toBeVisible();
    await expect(panelB).toContainText("matched to its own cell's realized budget");
    await expect(panelB).toContainText("Every client fit is one gradient update in both cells");
    await expect(panelB).not.toContainText("lift");
    await expect(panelB).not.toContainText("at the same step count");
    await expect(panelB).not.toContainText("gradient updates per round");
  });

  test("question C caption scopes the budget match to each cell", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: /Federated vs centralized/ }).click();
    const caption = page.locator("[data-chart-caption]");
    await expect(caption).toContainText("matched on that cell's realized training steps");
    await expect(caption).toContainText("not across N");
  });

  test("summary note keeps the cap statement and carries no best-observed superlative", async ({ page }) => {
    await page.goto("/");
    const note = page.locator(".table-block .note");
    await expect(note).toContainText("Return is capped at 500.");
    await expect(note).not.toContainText("183.4");
    await expect(note).not.toContainText("best observed mean");
  });

  test("federation copy separates the model payload from protocol traffic", async ({ page }) => {
    await page.goto("/");
    const phaseList = page.locator(".stepper .cap ol");
    await expect(phaseList).toContainText("per-client metrics");
    await expect(phaseList).toContainText("the number Flower uses as that client's FedAvg weight");
    await expect(phaseList).toContainText("edited replay");
    const figcaption = page.locator(".stepper .cap");
    await expect(figcaption).toContainText("not a full protocol trace");
    await expect(figcaption).not.toContainText("one scalar");
    await expect(figcaption).not.toContainText("live demonstration");
    await expect(figcaption).not.toContainText("Nothing else travels down");
    await expect(figcaption).not.toContainText("only parameters and a step count");
    await expect(page.locator(".stepper .panel")).not.toContainText("Nothing else travels down");
  });

  test("methods loss notation is a mean over the fit step total T", async ({ page }) => {
    await page.goto("/");
    const loss = page.locator(".eq", { hasText: "REINFORCE loss" });
    await expect(loss.locator(".math")).toContainText("frac{1}{T}");
    await expect(loss.locator(".math")).not.toContainText("frac{1}{N}");
    await expect(loss).toContainText("T is the total number of environment steps");
    const advantage = page.locator(".eq", { hasText: "normalized advantage" });
    await expect(advantage).toContainText("the same T steps collected in the current fit");
    const returns = page.locator(".eq", { hasText: "discounted return" });
    await expect(returns).toContainText("defined per trajectory");
    await expect(page.locator(".config .note")).toContainText("central.budget");
    await expect(page.locator(".config .note")).not.toContainText("config.json");
    await expect(page.locator(".repro .note").first()).toContainText("No absolute paths or ports are reproduced on this site.");
  });

  test("hero keeps the environment-scoped, model-exchange framing", async ({ page }) => {
    await page.goto("/");
    const hero = page.locator(".hero");
    await expect(hero).toContainText("each client trains only in its own environment");
    await expect(hero).toContainText("exchange model parameters instead of trajectories");
    const body = page.locator("body");
    await expect(body).not.toContainText("federated classification task");
    await expect(body).not.toContainText("only the policy");
  });
});
