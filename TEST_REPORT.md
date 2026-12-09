# Verification report: local 0.2.0 candidate

**Coverage note (2026-12-08):** the table below is the final local quality-review build. It includes
the corrected explainer notation, the first-minute changes, the accessibility and sharing fixes, the
new references/weights/data-dictionary content and the re-rendered media. The quality-review changes
were released as `0018155`. A later copy-editing pass removed em dashes and curly quotes and
re-rendered the explainer; it was released as `820a904`. A final layout pass widened the explainer,
moved the transcript into a native disclosure and removed stacked spacing; it was released as
`8642595`. The live site serves that build. The repository is public at
[github.com/jakujobi/federated-cartpole-showcase](https://github.com/jakujobi/federated-cartpole-showcase).
The 0.1.0 and 0.1.1 archives are historical and are not covered by this report.

The final checks used a fresh production build and the already-installed dependencies. This is not
a clean-install verification. The frozen experiment data and protected training checkout were not
edited.

## Environment

- Final runs: Node.js 22.23.5, npm 10.9.9, Python 3.14.4, Playwright 1.65.2 and FFmpeg/FFprobe.
- Astro requires npm 9.6.5 or newer, and locked transitive dependency `undici` declares Node 22.19.0
  or newer. A fresh clone of commit `d643044` used those supported versions: `npm ci` installed 367
  packages, `npm run check` reported 0/0/0, `npm run build` produced `dist/`, and `npm test` passed
  24/24. npm warned that the version-1 lockfile (created by npm 6) needed supplemental metadata from
  the registry, and the install used a warm cache; a cold-cache install was not tested.
- Browser automation used locally installed Firefox and Chromium. Each suite started a fresh
  loopback-only preview on a free port; no preview was reused and all preview servers were stopped.
- The explainer renderer uses the installed Playwright Chromium executable and local FFmpeg. It
  renders original SVG frames locally; the static site has no FFmpeg or browser runtime dependency.

## Executed checks

| Check | Final result |
|---|---|
| `npm run check` | PASS, exit 0; 0 errors, 0 warnings, 0 hints |
| `npm test` | PASS, exit 0; 26 passed, 0 failed |
| `python3 -I -m unittest discover -s tests -p 'test_release_check.py' -v` | PASS, exit 0; 11 passed |
| `npm run build` | PASS, exit 0; static production build generated |
| Firefox Playwright + axe | PASS, exit 0; 34/34 |
| Chromium Playwright + axe | PASS, exit 0; 34/34 |
| `python3 -I scripts/release_check.py` | PASS, exit 0; 99 files, 0 findings; static route 254,303 bytes (248.3 KiB) |
| `node scripts/payload_check.mjs <fresh-loopback-preview-url>` | PASS, exit 0; 505,733 bytes (493.9 KiB) excluding video, under the 500 KiB budget (6.1 KiB headroom); no failed responses |
| `npm run preserve` | PASS, exit 0; `preserved: true`, `changes: {}` |

The browser suite covers the stepper, explorer controls, keyboard, pointer and emulated touch
selection, touch persistence and cancellation, the step-axis cursor, mobile label bounds, mobile
result-table values, no-JavaScript fallback, named scrollable tables, all four videos, the complete
explainer transcript, and scientific copy. The focused explainer test loads metadata, confirms 1280×720 dimensions and
82-second duration, checks for no media error, exercises play/pause, and seeks near the end. Axe
checks reported no serious or critical findings at the tested settings, including mobile-width
runs with disclosures open. The touchscreen-tap test is emulation, not a physical device; synthetic
pointer tests do not establish real-device drag or browser gesture behavior.

## Deployment status

The repository is public at [github.com/jakujobi/federated-cartpole-showcase](https://github.com/jakujobi/federated-cartpole-showcase),
and the deployed site was built from commit `8642595`, pushed on 2026-12-08. Documentation files are
not part of the build, so later docs-only commits do not change the deployed output. The review build
`0018155` added the compact 360 × 390 mobile diagram, the 300 px desktop phase panel, the
communication ledger, the revised controls and the recorded terminal demo. It was verified live,
including Chromium checks at 1440 and 390 px and 200 responses for the terminal video and poster.
The copy-editing build `820a904` then removed em dashes and curly quotes and re-rendered the
explainer. The layout build `8642595` widened the explainer, collapsed the transcript into a native
disclosure, rebalanced the Task section and removed stacked grid margins. The live site was checked
at 1440 and 390 px and serves the build produced by `8642595`. `netlify.toml` configures Netlify
with `npm run build` and publish directory `dist/`.

## Explainer media verification

| Property | Final value |
|---|---|
| File | `public/media/explainer.mp4` |
| Duration | 82.000000 s |
| Frames | 1,968 at 24/1 fps |
| Dimensions / pixel format | 1280×720, yuv420p |
| Codec | H.264 High, level 4.0 |
| Audio | No audio stream |
| File size | 2,787,548 bytes |
| SHA-256 | `b23318e123daf0f2cdecc675b9769270627063d57c04e86c4e1b20bd92ef863c` |
| Decode | Full `ffmpeg -v error -xerror ... -f null -` completed with exit 0 |
| Faststart | Top-level atoms `ftyp`, `moov`, `free`, `mdat`; `moov` precedes `mdat` |
| Poster | `public/media/explainer-poster.jpg`, 1280×720 MJPEG, 52,166 bytes |
| Poster SHA-256 | `62de1503d8cf74ee534a48a9d950489f6a85f2b5beb5b07a5cdbe0b3bd3ff033` |

The poster is the frame at 53 seconds. An intermediate 102,141-byte poster was legible but pushed the
non-video initial route to 548,945 bytes (536.1 KiB), failing the established 500 KiB budget. The
poster was re-encoded at JPEG quality 60 and inspected at full size. Later candidates measured
498,970 bytes (487.3 KiB) and 499,436 bytes (487.7 KiB). After the final quality-review additions,
the re-rendered explainer and the terminal clip, the initial route measured 505,683 bytes (493.8 KiB).
After the copy-editing pass it measured 505,591 bytes (493.7 KiB). After the layout pass it measured
505,733 bytes (493.9 KiB), leaving 6,267 bytes of headroom under the 512,000-byte budget.

The final quality-review render was inspected at 12, 14, 17, 31 and 32 seconds. The scene-2 badges
read `w` and the scene-4 uplink reads `updated weights w`; the server card reads `averages weights`.
All five badges are visible by 17 seconds. The old `Δw` notation is absent from the renderer, the
transcript, the text equivalent and the MP4. A later copy-editing re-render replaced the on-screen
em dashes with commas, colons and semicolons. Frames at 3, 27.6 and 72.5 seconds were inspected for
the new disclaimer, fine print and scene-7 cards, and the full file decoded with exit 0.

In the final payload run the browser did not fetch the explainer or the terminal clip before playback
(`preload="none"`); it separately transferred 319.7 KiB for the rehearsal and 72.2 KiB for the policy
clip, whose `preload="metadata"` can fetch metadata before playback. Measurements vary with browser and serving
conditions. The scanner's static-route number is a different, narrower measure: it sums the HTML,
favicon and directly referenced Astro CSS/JS, not browser-loaded fonts or posters.

## Terminal demo media verification

| Property | Final value |
|---|---|
| File | `public/media/terminal-demo.mp4` |
| Duration | 70.566667 s |
| Dimensions / pixel format | 1440×908, yuv420p |
| Codec | H.264 (libx264) |
| Audio | No audio stream |
| File size | 1,412,052 bytes |
| Poster | `public/media/terminal-demo-poster.svg`, 2.8 KiB designed title card |
| Source recording | 1920×1080 screen capture; cropped to the terminal window and re-encoded for the web |
| Metadata | Only codec/container tags; no location, author or creation-path fields |

The terminal clip is a screen recording of a real two-round, five-client Flower deployment run. The
terminal view is condensed to selected log lines; the video title, the site caption and the text
equivalent all say so. The run completed in 50.657 s with `success=true`, `validation=true` and 13/13
checks, including `source_unchanged`, `ports_stopped` and `owned_processes_stopped`. Recorded round
means are 12.5 → 13.0 → 21.0, with accounted communication of 1,044,600 bytes in each training round
and 2,089,200 bytes cumulative. These are two-episode readings and a short systems check, not the
20-round matrix. The full log remains in the private project's run artifacts and is not published.

The poster is a designed SVG title card summarizing the recorded run, not a screen photograph. It is
2.8 KiB, so it fits inside the initial-route budget; the terminal MP4 uses `preload="none"` and is not
fetched until playback. The MP4 has no audio and no identifying metadata. The browser test loads metadata, checks the
1440×908 dimensions and ~70.6 s duration, confirms no media error, and checks the SVG poster, the
`none` preload, the visible summary, the text equivalent and the key recorded values.

## Scientific, visual and integration review

A separate scientific re-review compared the exported cells with the frozen matrix, including all
checkpoint rows and source hashes. It checked step weighting, one optimizer update per client fit,
per-cell centralized budgets, terminal-step reward and communication-accounting scope. It found no
remaining scientific blocker. The final render changes after that review were layout and wording
placement only, not data. One seed per cell and ten evaluation episodes remain important limitations,
not proof of significance.

The animation was reviewed through sampled stills, a contact sheet, complete FFmpeg decode and
browser playback tests; the reviewing model did not watch the MP4 in real time. Independent visual
review caught a late scene-8 footer collision. The fine print was moved to the lower-right, the full
video was rerendered, and an independent re-review passed at 1:21. The scene-7 "Observations, not
causes" card was separately confirmed at 1:12. Illustrative scenes carry the persistent disclaimer
"Illustrative animation, not policy performance."

Final evidence:

- `evidence/screenshots/explainer-final-0.2.0-rerender/`: final contact sheet and representative
  frames, including 1:12 and 1:21.
- `evidence/screenshots/site-final-0.2.0-rerender/evidence-explainer-media-1440.png` and
  `evidence-explainer-media-390.png`: final integrated player captures. These media-only captures
  avoid the sticky-header artifact in the earlier element-scoped transcript screenshots.
- `scripts/explainer-transcript.md` and the server-rendered transcript in
  `src/components/Demonstrations.astro`: complete timed text alternative.

## Federation review (2026-12-08)

A post-release review compared the live `#federation` section at 1440, 1024, 768 and 390 px with the
source and captured phase states. An independent vision reviewer confirmed the main defects: on
mobile the 620 px stacked diagram pushed the phase panel and controls below the fold; disabled Back,
Next and Restart looked enabled; and the desktop phase panel was only 253 px wide beside a 760 px
diagram.

The updated build:

- uses a compact 360 × 390 mobile round diagram (down from 360 × 620) and moves the diagram key below
  the phase panel, so the diagram, phase text and controls fit beneath the sticky header in the
  390 × 844 test viewport when the stepper is aligned;
- gives the desktop phase panel 300 px and stacks the stepper below 1100 px rather than cramming it
  beside the diagram at tablet widths;
- makes Play the full-width primary control, groups Back, Next and Restart beneath it, gives disabled
  controls a clear faded state, disables Restart on phase 1, and makes Play at phase 7 restart
  immediately from phase 1;
- replaces the dense communication-accounting paragraph with a three-row ledger (69,640 B per copy;
  1,044,600 B per round; 20,892,000 B / 19.92 MiB over 20 rounds) and adds directional arrowheads to
  the mobile deployment bus.

At that stage the review build passed `astro check` (0/0/0), 24/24 data tests, the production build,
Firefox 32/32, Chromium 32/32, the 97-file release scan with 0 findings, and the 487.7 KiB payload
check. The final quality-review build later passed 26/26 data tests and measured 490.9 KiB (see
"Final quality-review re-verification" below). The accessible seven-phase list, no-JavaScript
fallback, live region and scientific claims are unchanged. Screenshots are in
`evidence/screenshots/federation-review-0.2.0/`. The live Netlify deployment and the public
repository were updated with this build on 2026-12-08; see "Deployment status" above.

Live verification after the deploy: Chromium at 1440 and 390 px confirmed the new markers, the
desktop panel width, the mobile diagram and panel order, the ledger values, the disabled states, the
phase-7-to-phase-1 Play reset and autoplay advance, and the absence of horizontal overflow. One
automated locator click on Pause missed because the phase text changes the panel height between
phases and the control row shifts; a coordinate click at the settled button position stopped autoplay
correctly. That shift is a real, minor moving-target issue and is recorded as an improvement
candidate in `DESIGN_REVIEW.md`.

## Final quality-review re-verification (2026-12-08)

The final local candidate adds the review changes recorded in `REVIEW_FINDINGS.md` and
`IMPROVEMENTS.md`: the `Δw` → full-weights correction and re-render, the hero main-finding block and
explainer-first CTA, the stepper timing and Play/Pause semantics, the observation above the chart,
the mobile results summary and the mobile numeric-cell fix (F25), the JSON field guide, the
references and cite-this-project block, the "why federate" paragraph, the per-client FedAvg weight
table, the transcript disclosure, the print stylesheet, the canonical/OG/Twitter/JSON-LD metadata,
the source/author footer links, the corrected Netlify-HUD disclosure, the `.gitignore` guards and the
synthetic credential-literal test.

Final local checks:

| Check | Result |
|---|---|
| `npm run check` | 0 errors, 0 warnings, 0 hints |
| `npm test` | 26/26 |
| `python3 -I -m unittest discover -s tests -p 'test_release_check.py' -v` | 11/11 |
| `npm run build` | succeeds |
| Firefox Playwright + axe | 33/33 |
| Chromium Playwright + axe | 33/33 |
| `python3 -I scripts/release_check.py` | 97 files, 0 findings; static route 244,613 bytes (238.9 KiB) |
| `node scripts/payload_check.mjs <fresh-loopback-preview-url>` | 502,659 bytes (490.9 KiB), under 512,000 bytes; no failed responses |
| `npm run preserve` | `preserved: true`, `changes: {}` |

Mobile table check: the first 390 px after-captures showed blank numeric cells in the final-results
and weights tables. The cause was a global `.num { display: none; }` rule at ≤960 px that also
matched `td.num`; the rule was intended only for decorative section numbers. It was scoped to
`.section > .num`, a 390 px Playwright test was added, and the Federation and Experiments captures
were regenerated. The new test checks the at-a-glance values, a full-results value, the hidden
section number and a visible FedAvg weight.

Media: the explainer is 82.000000 s, 1,968 frames at 24 fps, 1280×720 yuv420p, H.264 High level 4.0,
2,787,548 bytes, SHA-256
`b23318e123daf0f2cdecc675b9769270627063d57c04e86c4e1b20bd92ef863c`; a full
`ffmpeg -v error -xerror ... -f null -` decode exited 0 with no error output; `moov` precedes
`mdat`. The poster is unchanged at 52,166 bytes, SHA-256
`62de1503d8cf74ee534a48a9d950489f6a85f2b5beb5b07a5cdbe0b3bd3ff033`. Scenes 2 and 4 were checked
at 12, 14, 17, 31 and 32 seconds: the badges read `w`, the uplink reads `updated weights w`, and the
server card reads `averages weights`.

Privacy audit: all six commits in the public history were scanned for absolute local paths, loopback
addresses, the superseded `results_v2` tree and credential-shaped assignments. Every match was a
source/test fixture, a local-development configuration value or a detector pattern; no private path,
address or usable credential was found. The 12 JSON exports were scanned for the same markers with 0
hits. The four MP4s and four posters were checked for location, author, creation-path and other
identifying metadata; the only MP4 tags are codec/container tags. The release scanner's binary list
still records that binary bytes are not content-audited.

Screenshots: `evidence/screenshots/quality-review/` contains before-captures of the live `01a0e2e`
site and after-captures of the local build for hero, task, federation, experiments, demonstrations,
methods and the full page at 1440 and 390 px, with the capture reports. The 390 px before-capture
preserves the blank mobile table values; the regenerated after-captures show the numbers.
Element-scoped captures can show the sticky
header partway down a tall section; that is a capture artifact, not a page-overflow result.

Deployment: the layout pass at `8642595` is live. It includes the quality-review build, the
copy-editing pass and the layout pass.

## What these checks do not establish

- The release scanner is a targeted pattern check on text-suffixed built files, not a comprehensive
  privacy, credential or security audit. It enumerates binary files such as fonts, images and video
  as not content-audited. Its tests now include a synthetic credential-literal fixture, but that
  fixture does not prove every credential format is caught.
- The checks do not establish accessibility with a real screen reader or physical mobile device,
  or correctness in WebKit and every browser or viewport.
- Rebuilding the frozen exports or running the preservation comparison requires the separate private
  training checkout, which is not redistributed. A cold-cache or offline clean installation was not
  tested; the verified clean clone used a warm npm cache.
- The static output assumes domain-root hosting; a subpath requires an Astro `base` configuration and
  a new build. These checks cover the local review build and the later copy and layout edits; the
  live site serves the build produced by `8642595`.
- The local owner-review source package includes audit/evidence material, including private archive
  filenames in `evidence/preservation-baseline.json`; neither it nor binary evidence is cleared for
  public distribution. A separate privacy and rights review is needed before any release.
- A checksum identifies the packaged archive, not a showcase Git commit. The public repository and
  the live site are separate from the private owner-review archive, whose internal audit material is
  not redistributed. Further copy edits and any future release remain owner decisions.
