# Improvements: final quality review

This document records what changed in the quality-review pass, why it changed, and how it was
checked. It is paired with `REVIEW_FINDINGS.md` (what was found) and `TEST_REPORT.md` (the final
verification record). These changes were reviewed, then released with owner approval as commit
`0018155`; later copy and layout passes were released as `820a904` and `8642595`.

## Scientific accuracy and academic integrity

### Full weights, not deltas, in the explainer

The implementation returns each client's full updated parameter vector. The explainer previously
labelled the client's contribution `Δw`, which reads as a parameter difference. The arithmetic is
equivalent because every client starts from the same downlink parameters, but the label described
the protocol incorrectly.

- `scripts/explainer-render.mjs`: scene 2 badges are now `w`; the scene 4 uplink reads
  `updated weights w`; the server card reads `averages weights`.
- `scripts/explainer-transcript.md`: scenes 2 and 4 now say "full updated weights, not a parameter
  difference".
- `src/components/Demonstrations.astro`: the visible text equivalent says the same.
- `tests/data.test.mjs`: a regression test rejects `Δw`/`\u0394w` and checks the corrected labels.
- The MP4 and poster were regenerated and decoded end to end; the final hash is recorded in
  `TEST_REPORT.md`.

### FedAvg weights shown for a real round

`src/components/Federation.astro` now includes the five round-1 `het_N5` fit-step weights
(96, 91, 102, 126, 135; total 550), their rounded shares (17.5%, 16.5%, 18.5%, 22.9%, 24.5%) and
the reported client returns. A regression test recomputes every share and return from
`src/data/generated/het_N5.json`, so the table cannot drift from the export.

### Stronger methodological wording

- `src/components/Methods.astro` now states that the normalized advantage uses the population
  standard deviation (`unbiased=False`) and `ε = 1e-8`.
- A references block cites the CartPole origin, Flower, Adam, FedAvg, Gymnasium and REINFORCE, and
  provides a cite-this-project record.
- The task section adds "Why federate at all?" and repeats that data locality is not a privacy
  guarantee.

No experimental data, seeds, checkpoints or frozen artifacts were changed. No new results were
generated. The centralized baseline and the one-seed/ten-episode limits are unchanged and still
stated on the page.

## First-minute and professor-facing experience

`src/components/Hero.astro` now shows, before the fold:

- a "Main finding" block: a shared policy in every cell, but a higher final mean than the matched
  centralized baseline only in homogeneous N = 5 (146.4 vs 139.3), with the one-seed/descriptive
  caveat;
- "Watch the 82-second explainer" as the primary action, with "Explore the results" secondary;
- a note that the explainer is silent, uses on-screen text, and has a full transcript.

The clip order was corrected at the same time: the explainer is Clip 1, the edited rehearsal is
Clip 2, and the single rollout is Clip 3. `RECORDING_GUIDE.md` and `DESIGN_REVIEW.md` were updated.

## Accessibility and interaction

- **Play/Pause semantics.** Removed `aria-pressed` from the stepper's Play button. The accessible
  name now changes between "Play" and "Pause", which is the correct pattern for an action button.
  `tests/site.spec.ts` asserts the attribute is absent in both states.
- **Stepper pacing.** `STEP_MS` increased from 2,800 ms to 4,500 ms. Autoplay's polite live region
  announces only "Step X of 7: title"; the full phase text is announced on pause, manual navigation
  or keyboard use, so a screen reader is not flooded every 4.5 seconds.
- **Observation before chart.** The question-specific observation and limitation moved above the
  chart, so the takeaway and caveat precede the curve.
- **Mobile results summary.** A compact "At a glance" table appears below 700 px before the full
  horizontal-scrolling results table.
- **Mobile numeric cells.** A global `.num { display: none; }` rule, intended to hide the decorative
  section numbers, also matched every `td.num`; at ≤960 px the results tables rendered blank numbers.
  Scoped the rule to `.section > .num` and added a 390 px browser test that checks the at-a-glance
  values, the full results table and the Federation weight table.
- **Transcript disclosure.** The transcript note now says "Complete text alternative, not a caption
  track" and states that the video is silent.
- **Print stylesheet.** `src/styles/runtime.css` hides controls, video, navigation and downloads in
  print, opens disclosure content, and avoids breaking figures and tables across pages.

## Performance and payload

- The explainer now uses `preload="none"`; the two small recorded clips keep
  `preload="metadata"`. The browser test explicitly calls `load()` before checking metadata and
  seek behavior, so the test verifies playback rather than relying on speculative preloading.
- Netlify headers now cache `/_astro/*` immutably for one year and `/media/*` for one day.
- `NODE_VERSION` is pinned to the version used for the final checks.
- The final initial-route measurement is recorded in `TEST_REPORT.md`. The review did not remove the
  explainer poster or subset fonts; those are the remaining levers if the budget needs more room.

## Privacy, security and licensing

- The footer and README no longer claim that the hosted page makes no external requests. They say
  the site's own code sets no cookies, does not autoplay and does not track, and that Netlify injects
  its own badge/HUD script on the hosted page; disabling it is a host setting.
- `.gitignore` now excludes the internal `FACTS.md`, `coordination/` and
  `evidence/preservation-baseline.json` so they cannot be committed accidentally.
- `tests/test_release_check.py` now has a synthetic credential-literal fixture, assembled at runtime
  so the test source itself contains no credential-shaped literal.
- The release audit checked every commit in the public history, all JSON exports and the media
  metadata. No private absolute path, loopback address, superseded `results_v2` marker or usable
  credential was found. The details and residual limits are in `REVIEW_FINDINGS.md` (F03/F20/F21).
- Licensing was not changed: code remains Hippocratic License 2.1; prose, figures, data and video
  remain CC BY 4.0.

## Sharing, reuse and portfolio presentation

- `src/layouts/Base.astro` now emits a canonical URL, Open Graph fields, a Twitter
  `summary_large_image` card, image dimensions/alt text and a `WebSite` JSON-LD record with author
  and licence.
- `src/components/Footer.astro` links the public source repository and the author profile.
- The results downloads have a field guide for `rounds`, `clients`, `central`, `final`, `comm` and
  `manifest.json`.
- Methods has a references block and a cite-this-project block.
- The Federation section now shows the real per-client weight example rather than only describing
  the weighting rule.

## Post-review layout pass

Released as `8642595`.

- The explainer now fills its card instead of sharing a row with the full transcript. At 1440 px the
  video is 994 px wide, about 96 percent of the card.
- The transcript is a native `<details>` disclosure below the video. It is closed by default, opens
  without JavaScript, and shows all eight cues in two desktop columns.
- Removed top margins that were stacking on top of the 28 px grid row gap in Demonstrations,
  Experiments, Federation and Methods.
- Rebalanced the Task section so "Why federate at all?" sits under Figure 3 instead of leaving a
  large empty column under the policy figure.
- Added a desktop regression check for explainer width and updated the transcript tests for the
  closed and open states.

## Verification

The final local results are in `TEST_REPORT.md`. In summary:

- `npm run check`: 0 errors, 0 warnings, 0 hints.
- `npm test`: 26/26.
- Release-scanner unit tests: 11/11.
- Firefox and Chromium Playwright + axe: 34/34 each.
- Production build: succeeds.
- Release scan: 0 findings; initial static route under the 500 KiB budget.
- Explainer: re-rendered, full decode, metadata checked; final SHA-256 in `TEST_REPORT.md`.
- History, JSON and media-metadata audit: no private markers found.

## Deferred, and owner decisions

- **Voiceover/narration** was not implemented. It is being planned separately by the owner; see
  `VOICEOVER_HANDOFF.md`.
- **A second seed, more evaluation episodes, a mixed-environment centralized baseline, secure
  aggregation or differential privacy** are experiment changes, not website fixes. They remain in
  the "what would strengthen the claim" list.
- **Netlify HUD**: the owner can disable it in the site settings if a strictly script-free page is
  required. The source cannot remove a host-injected script.
- **Deployment and publication**: completed with owner approval. Commit `8642595` is pushed and the
  live Netlify site serves it, including the terminal clip, the copy edits and the layout pass.
