# Review findings — final quality review

**Project:** Federated CartPole, AIE 721 Programming Assignment I (Track B)
**Review date:** 2026-12-08
**Candidate:** released commit `0018155` (quality-review changes plus the recorded terminal demo),
built on `01a0e2e`
**Live site:** https://fedcartpole.netlify.app/
**Public repository:** https://github.com/jakujobi/federated-cartpole-showcase

This review was commissioned before submission to the course professor and before the project is
treated as a lasting public portfolio piece. It is a refinement and quality-assurance pass, not a
redesign. The review began on the live `01a0e2e` build; the reviewed changes were later released as
`0018155` with the owner's approval. The review itself did not change the deployment.

## Method

The review combined:

- a baseline read of the site, repository, frozen exports, previous verification records and the
  recorded media;
- independent read-only reviews by separate agents for scientific accuracy and academic integrity,
  frontend/accessibility, and privacy/release hygiene;
- an additional independent review package supplied by the owner;
- direct arithmetic and source checks against the frozen exports;
- browser checks with Playwright (Firefox and Chromium) and axe-core;
- a privacy audit of every commit in the public history, the JSON exports and the media metadata;
- before/after screenshots at 1440 px and 390 px, plus section captures.

The review did not have a human professor, a real screen reader, a physical mobile device, or a
second experimental seed. Those limits are recorded under “Review limitations” and are not treated
as passed checks.

## Severity

| Level | Meaning |
|---|---|
| **P0** | Blocks submission or publication: false scientific claim, private-data exposure, broken core page. |
| **P1** | Materially weakens the academic case or the release gate; fix before submission. |
| **P2** | Meaningful comprehension, accessibility, presentation or reuse improvement; fix selectively. |
| **P3** | Worth recording; out of scope for this pass or needs owner decisions/resources. |

## Summary

**No P0 finding remains.** Four P1 findings were confirmed and addressed. The P2 findings that were
implemented are listed below; the P3 record states what remains open.

| ID | Priority | Finding | Disposition |
|---|---|---|---|
| F01 | P1 | Explainer represented full client weights as deltas (`Δw`) | Fixed in renderer, transcript, text equivalents and a regression test; video re-rendered |
| F02 | P1 | First minute did not state the main finding; explainer was visually secondary | Fixed: hero finding block and explainer-first CTA |
| F03 | P1 | Privacy/release verification was incomplete for history, binaries and credentials | Fixed for tracked history, JSON, media metadata and scanner coverage; residual limits recorded |
| F25 | P1 | At ≤960 px, `.num { display:none }` hid every numeric table cell, including the final results | Fixed: rule scoped to decorative section numbers; browser test added |
| F04 | P2 | `preload="metadata"` could transfer video before the viewer pressed play | Fixed for the explainer (`preload="none"`); small clips keep metadata; measured |
| F05 | P2 | 2.8 s stepper interval was too short for the longer phase text | Fixed: 4.5 s, pause no longer re-announces the whole panel |
| F06 | P2 | Play/Pause used `aria-pressed`, an anti-pattern for a changing action label | Fixed: label changes; `aria-pressed` removed and asserted absent |
| F07 | P2 | Chart observation and limitation appeared after the chart | Fixed: moved above the chart and styled as a lead-in |
| F08 | P2 | No canonical URL, social image, Twitter card or structured data | Fixed in `Base.astro`; OG/Twitter/JSON-LD added |
| F09 | P2 | Explainer was labelled Clip 3 although it is the first clip | Fixed: explainer = Clip 1, rehearsal = Clip 2, rollout = Clip 3 |
| F10 | P2 | Final-results table was slow to scan at phone width | Fixed: compact mobile summary table before the full table; values visible after F25 |
| F11 | P2 | Downloads had no field dictionary | Fixed: JSON field guide beside the downloads |
| F12 | P2 | No references or citation block for an academic/portfolio artifact | Fixed: six references and a cite-this-project block in Methods |
| F13 | P2 | The page did not explain why federated learning is used at all | Fixed: “Why federate at all?” paragraph with the data-locality caveat |
| F14 | P2 | “Complete text track” could be read as a caption track for a silent video | Fixed: “Complete text alternative, not a caption track” |
| F15 | P2 | No print presentation | Fixed: print stylesheet keeps prose, tables and text alternatives |
| F16 | P2 | FedAvg weights were described but never shown for real clients | Fixed: round-1 `het_N5` client weights table, checked against the export |
| F17 | P2 | Initial-route payload headroom was small | Measured again after the changes; recorded in `TEST_REPORT.md` |
| F18 | P3 | No human usability session, screen-reader pass or physical-device test | Recorded; automated checks and semantic review only |
| F19 | P3 | One seed per cell and ten evaluation episodes | Scientific limitation, disclosed throughout; not fixable in this pass |
| F20 | P3 | Binary assets are not content-scanned by the release scanner | Recorded; metadata and file types audited manually |
| F21 | P3 | Netlify injects its own badge/HUD script | Disclosed; can only be disabled in the host's site settings |
| F22 | P3 | No WebKit/Safari run | Recorded; Firefox and Chromium only |
| F23 | P3 | No wide-area latency, secure aggregation or differential privacy | Scientific scope limits, disclosed |
| F24 | P3 | External reference links are not continuously link-checked | Recorded; links checked once during this review |

## P1 findings

### F01 — The explainer showed full weights as deltas

**Evidence.** The implementation returns the client's full updated parameters, not a parameter
difference: the client reply carries `self.get_parameters(config)` and the server aggregates with
`weighted_by_key="num-examples"`. The explainer's scene 2 badges and scene 4 uplink tile used `Δw`,
which reads as “the client sends a delta”. Because every client starts from the same downlink
parameters, averaging full parameters and averaging deltas give the same arithmetic result — but the
label described the protocol incorrectly.

**Why it matters.** A professor or a portfolio reader who knows FedAvg would see a mismatch between
the animation and the implementation. Scientific communication should describe the mechanism that
was actually run.

**Disposition.** Changed the scene 2 badge to `w`, the scene 4 uplink to `updated weights w`, and the
server label to `averages weights`. Updated `scripts/explainer-transcript.md` and the text
equivalent in `Demonstrations.astro` to say “full updated weights, not a parameter difference”.
Added a regression test that fails if `Δw` or the old labels return. Re-rendered the MP4 and poster
and inspected scenes 2 and 4.

**Verification.** `npm test` includes “the explainer shows full updated client weights, not parameter
differences”. The rendered video was decoded end to end and sampled at the affected scenes; see
`TEST_REPORT.md` for the final hash and decode result.

### F02 — The first minute did not state the result, and the explainer was secondary

**Evidence.** The hero led with the question and abstract, then offered “Watch the explainer” as a
ghost button beside “Explore the results”. A reader had to reach the experiments section to learn
that federated training beat the matched centralized baseline in only one of four cells.

**Why it matters.** A professor scanning the first screen should see the question, the main
descriptive result and its caveat. A portfolio visitor should be able to start the short explainer
immediately.

**Disposition.** Added a “Main finding” block to the hero: one shared policy in every cell, but a
higher final mean than the matched centralized baseline only in homogeneous N = 5 (146.4 vs 139.3),
with the one-seed/descriptive caveat. Made “Watch the 82-second explainer” the primary CTA and moved
the recorded demonstrations after it. Added a one-line note that the explainer is silent and has a
full transcript.

**Verification.** Browser tests assert the hero framing and the explainer anchor; the 1440 px and
390 px after-captures show the finding block above the fold. The live-region and focus behavior were
not changed by this edit.

### F03 — Privacy and release verification was incomplete

**Evidence.** The release scanner is a targeted text scanner. It enumerates binary files but does not
audit their bytes, and the previous report said the credential rule had no dedicated test fixture.
The site also claimed “no analytics, no tracking, no external requests”, while the hosted page
receives a Netlify badge/HUD script from the host.

**Why it matters.** A public portfolio repository should not overclaim privacy, and the release gate
should be able to demonstrate that a credential-shaped literal is caught.

**Disposition.**
- Corrected the claims in the footer and README: the site's own code sets no cookies, does not
  autoplay and does not track; Netlify injects its own badge/HUD on the hosted page; the host
  setting is the only way to remove it.
- Added `.gitignore` entries for the internal `FACTS.md`, `coordination/` and
  `evidence/preservation-baseline.json` so they cannot be committed accidentally.
- Added a synthetic, non-usable credential fixture to `tests/test_release_check.py`; the fixture
  is assembled at runtime so the test source contains no credential-shaped literal.
- Audited every commit in the public history for absolute local paths, loopback addresses, the
  superseded `results_v2` tree and credential-shaped assignments. All matches were source/test
  fixtures or local-development configuration; no private path, address or secret was found.
- Audited `public/data/*.json` and `src/data/generated/*.json`: 12 files, 0 hits for absolute paths,
  IPv4 addresses, loopback names, `results_v2` or credential assignments.
- Audited the four MP4s and four posters: no location, author, creation-time path or other
  identifying metadata; the only tags are codec/container tags.

**Residual risk.** The scanner still does not content-scan binary bytes (fonts, images, video). The
manual metadata check is a point-in-time audit, not a guarantee. The Netlify HUD remains on the live
site until the owner disables it in the host settings. These are recorded as F20/F21.

### F25 — Mobile results tables hid every numeric cell

**Evidence.** `src/styles/tokens.css` had a global `.num { display: none; }` rule inside the
`max-width: 960px` media query. That class was intended for the decorative section numbers
(`<div class="num" aria-hidden="true">03</div>`), but the results tables also use `td class="num"`.
At phone width the final-results table therefore showed the cell and fleet labels with blank N,
federated, centralized, best, training-step and payload cells; the round-by-round tables and the new
at-a-glance table were blank in the same way. A 390 px capture of the live `01a0e2e` site confirms
the defect (the numbers are absent, not merely off-screen).

**Why it matters.** A reader opening the showcase on a phone saw no result values at all. This
undermines the main academic content on the most common reading device and made the new mobile
summary table ineffective.

**Disposition.** Scoped the rule to `.section > .num` so only decorative section numbers are hidden.
Added a Playwright test at 390 px that asserts the at-a-glance values (64.7 / 87.2), a full
results-table value, the hidden section number, and a visible round-1 FedAvg weight cell.

**Verification.** Firefox and Chromium both pass 34/34 after the terminal-demo test was added
(33/33 at the time of the F25 fix). The regenerated 390 px captures show the
numbers in the at-a-glance table, the full table and the Federation weight example.

## P2 findings and changes

### F04 — Video preloading

The explainer is 2.7 MiB and was marked `preload="metadata"`; Chromium could fetch video data before
the viewer pressed play. Set the explainer to `preload="none"`. The two small recorded clips keep
`preload="metadata"` because their posters and metadata are useful in the demonstrations grid. The
explainer test now calls `load()` explicitly before checking metadata and playback, which is the same
request a play press makes.

### F05 — Stepper pacing and live-region noise

`STEP_MS` was 2.8 s, which is shorter than the reading time of several phase paragraphs. Raised it to
4.5 s. Autoplay now announces only “Step X of 7: title” in the polite live region; the full phase text
is announced on pause, manual navigation or keyboard use. The Play/Pause label is the only state
signal.

### F06 — Play/Pause semantics

The button changed its accessible name from “Play” to “Pause” but also carried `aria-pressed`. A
toggle button's label should be stable if `aria-pressed` is used; an action button's label should
change. Removed `aria-pressed` from the markup and added a browser test that asserts it is absent in
both states.

### F07 — Observation before the chart

Moved the question-specific observation and limitation above the chart. A reader now sees the
takeaway and its caveat before the curve. The panels remain inside the tab panel and continue to
switch with the question tabs.

### F08 — Sharing and portfolio metadata

Added a canonical URL, `og:site_name`, `og:type`, `og:url`, `og:image` (the explainer poster with
alt text and dimensions), Twitter card metadata and a small `WebSite` JSON-LD block with the author,
licence and language. The page is a single static document, so the canonical URL is the site root.

### F09 — Clip numbering

The explainer is the first clip a reader encounters; it was labelled “Clip 3” while the rehearsal and
rollout were “Clip 2” and “Clip 3”. Renumbered to Clip 1 (explainer), Clip 2 (edited rehearsal) and
Clip 3 (single rollout), and updated the recording guide and design review references.

### F10–F16 — Comprehension, reuse and print

- A compact mobile summary table now precedes the full results table below 700 px.
- The downloads area has a `<details>` field guide for `rounds`, `clients`, `central`, `final`,
  `comm` and `manifest.json`.
- Methods now has six references (Barto et al. 1983; Beutel et al. 2020; Kingma & Ba 2015;
  McMahan et al. 2017; Towers et al. 2024; Williams 1992) and a cite-this-project block.
- The task section explains why federated learning is used and repeats that data locality is not a
  privacy guarantee.
- The transcript note says “complete text alternative, not a caption track” for the silent video.
- A print stylesheet hides controls, videos and navigation, opens disclosure content, and keeps
  figures and tables from breaking across pages.
- Federation now shows the five round-1 `het_N5` fit-step weights and reported returns, checked
  against the frozen export by a regression test.

## P3 findings recorded, not implemented

- **F18 — Human usability and assistive-technology testing.** The review used automated axe checks,
  semantic inspection and viewport/touch emulation. No real screen reader, physical phone or
  moderated usability session was available. The browser suite's touch test is emulation.
- **F19 — Statistical scope.** One seed per cell and ten evaluation episodes per checkpoint. The
  site says this repeatedly; no significance, ranking or causal claim is made. Adding seeds is an
  experiment, not a website fix.
- **F20 — Binary content scanning.** The release scanner checks text-suffixed files only. The manual
  metadata audit found nothing, but binary bytes are not continuously scanned.
- **F21 — Host-injected HUD.** Netlify's badge/HUD is injected by the host, not the site source. The
  owner can disable it in the Netlify site settings; the source cannot remove it.
- **F22 — Browser coverage.** Firefox and Chromium were exercised; WebKit/Safari was not.
- **F23 — Distributed-systems scope.** All six processes ran on one host over loopback. No
  wide-area latency, loss, secure aggregation, differential privacy or poisoning robustness was
  measured.
- **F24 — Link checking.** The six reference links were checked during this review; there is no
  continuous external link checker in CI.

## Scientific and numerical audit

The review re-derived the public arithmetic from the frozen exports and the page copy:

| Check | Result |
|---|---|
| Policy parameters | `(4×128+128) + (128×128+128) + (128×2+2) = 17,410` float32 = 69,640 bytes per model |
| Payload per round | `3 copies × 5 clients × 69,640 = 1,044,600` bytes |
| Twenty rounds | `20 × 1,044,600 = 20,892,000` bytes = 19.92 MiB |
| Scene 3 example | `96+91+102+126+135 = 550` fit steps; shares 17.5, 16.5, 18.5, 22.9, 24.5% (rounded; 99.9%) |
| Four finals (fed, central) | (64.7, 87.2), (146.4, 139.3), (66.6, 207.1), (88.4, 183.4) |
| Federated training steps | 8,349; 33,284; 7,071; 28,943 |
| Centralized budget | Matched to each cell's realized federated steps round by round |

The page's interpretation is consistent with the data: the only cell where the federated final mean
exceeds the matched centralized final is homogeneous N = 5 (146.4 vs 139.3). The other three cells
favour centralized. This is a descriptive comparison of one seed per cell, not a method ranking.
The 500-step cap is described as a truncation, not proof of success. The ±1 SD bands are across
evaluation episodes, not across seeds. The centralized baseline is matched on realized steps but is
not trained on the same mixed environments in heterogeneous cells.

## Review limitations

- No human professor review, no real screen reader, no physical mobile device, no moderated
  usability session.
- No second seed, no confidence intervals across runs, no causal identification.
- No WebKit/Safari run; no wide-area network measurement.
- The explainer was reviewed through stills, contact sheets, a full decode and browser playback, not
  by watching the entire MP4 in real time.
- The review package supplied by the owner is treated as evidence of what that reviewer reported,
  not as a substitute for the checks recorded in `TEST_REPORT.md`.

## Release status

**Post-review addendum (2026-12-08).** The owner approved the release. Commit `0018155` includes the
four P1 fixes, the implemented P2 changes, and the recorded terminal-demo clip. It was pushed to
`origin/main`, and the live Netlify site was verified to serve it: the review markers, the terminal
video (`200`, `video/mp4`) and its SVG poster (`200`, `image/svg+xml`) are present. The earlier
"not pushed" status described the review handoff, not the current release. Later copy and layout
passes were released as `820a904` and `8642595`; the layout build widens the explainer, collapses
the transcript into a native disclosure and removes stacked spacing. See `TEST_REPORT.md` for the
final counts and the Mimosa dependency-advisory caveat.
