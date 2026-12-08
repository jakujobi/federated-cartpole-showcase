# Verification report — local 0.2.0 candidate

**Coverage note (2026-12-08):** every result below was measured on the final local 0.2.0 candidate,
including the corrected closing-scene explainer render and optimized poster. The repository is public
at [github.com/jakujobi/federated-cartpole-showcase](https://github.com/jakujobi/federated-cartpole-showcase).
The site is hosted at https://fedcartpole.netlify.app/; the deployment status of this build is recorded
under “Deployment status” below. The 0.1.0 and 0.1.1 archives are historical and are not covered by
this report.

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
| `npm test` | PASS, exit 0; 24 passed, 0 failed |
| `python3 -I -m unittest discover -s tests -p 'test_release_check.py' -v` | PASS, exit 0; 10 passed |
| `npm run build` | PASS, exit 0; static production build generated |
| Firefox Playwright + axe | PASS, exit 0; 32/32 |
| Chromium Playwright + axe | PASS, exit 0; 32/32 |
| `python3 -I scripts/release_check.py` | PASS, exit 0; 97 files, 0 findings; static route 228,422 bytes (223.1 KB) |
| `node scripts/payload_check.mjs <fresh-loopback-preview-url>` | PASS, exit 0; 499,100 bytes (487.4 KiB) excluding video, under the 500 KiB budget; no failed responses |
| `npm run preserve` | PASS, exit 0; `preserved: true`, `changes: {}` |

The browser suite covers the stepper, explorer controls, keyboard, pointer and emulated touch
selection, touch persistence and cancellation, the step-axis cursor, mobile label bounds,
no-JavaScript fallback, named scrollable tables, all three videos, the complete explainer transcript,
and scientific copy. The focused explainer test loads metadata, confirms 1280×720 dimensions and
82-second duration, checks for no media error, exercises play/pause, and seeks near the end. Axe
checks reported no serious or critical findings at the tested settings, including mobile-width
runs with disclosures open. The touchscreen-tap test is emulation, not a physical device; synthetic
pointer tests do not establish real-device drag or browser gesture behavior.

## Deployment status

The repository is public. `netlify.toml` configures Netlify with `npm run build` and publish
directory `dist/`. The 0.2.0 build is prepared for deployment; the live deployment is recorded here
once performed and verified.

## Explainer media verification

| Property | Final value |
|---|---|
| File | `public/media/explainer.mp4` |
| Duration | 82.000000 s |
| Frames | 1,968 at 24/1 fps |
| Dimensions / pixel format | 1280×720, yuv420p |
| Codec | H.264 High, level 4.0 |
| Audio | No audio stream |
| File size | 2,788,335 bytes |
| SHA-256 | `0f0a7d4c363621eb4c63cafa0118cfce6e1dc07c626bcedb7b458e2e3c5ec410` |
| Decode | Full `ffmpeg -v error -xerror ... -f null -` completed with exit 0 |
| Faststart | Top-level atoms `ftyp`, `moov`, `free`, `mdat`; `moov` precedes `mdat` |
| Poster | `public/media/explainer-poster.jpg`, 1280×720 MJPEG, 52,166 bytes |
| Poster SHA-256 | `62de1503d8cf74ee534a48a9d950489f6a85f2b5beb5b07a5cdbe0b3bd3ff033` |

The poster is the frame at 53 seconds. An intermediate 102,141-byte poster was legible but pushed the
non-video initial route to 548,945 bytes (536.1 KiB), failing the established 500 KiB budget. The
poster was re-encoded at JPEG quality 60 and inspected at full size; the final route measurement is
498,970 bytes (487.3 KiB), so the budget passes without excluding the poster or moving the goalposts.
After the licence footer links were added, the final route measured 499,100 bytes (487.4 KiB), still
under the budget.

In the final payload run the browser separately transferred 2,723.3 KiB for the explainer,
319.7 KiB for the rehearsal and 72.2 KiB for the policy clip. `preload="metadata"` does not guarantee
that a browser waits until playback before fetching video data. Measurements vary with browser and
serving conditions. The scanner's static-route number is a different, narrower measure: it sums the
HTML, favicon and directly referenced Astro CSS/JS, not browser-loaded fonts or posters.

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
video was rerendered, and an independent re-review passed at 1:21. The scene-7 “Observations, not
causes” card was separately confirmed at 1:12. Illustrative scenes carry the persistent disclaimer
“Illustrative animation — not policy performance.”

Final evidence:

- `evidence/screenshots/explainer-final-0.2.0-rerender/` — final contact sheet and representative
  frames, including 1:12 and 1:21.
- `evidence/screenshots/site-final-0.2.0-rerender/evidence-explainer-media-1440.png` and
  `evidence-explainer-media-390.png` — final integrated player captures. These media-only captures
  avoid the sticky-header artifact in the earlier element-scoped transcript screenshots.
- `scripts/explainer-transcript.md` and the server-rendered transcript in
  `src/components/Demonstrations.astro` — complete timed text alternative.

## What these checks do not establish

- The release scanner is a targeted pattern check on text-suffixed built files, not a comprehensive
  privacy, credential or security audit. It enumerates binary files such as fonts, images and video
  as not content-audited. Its tests do not include a dedicated credential-pattern fixture.
- The checks do not establish accessibility with a real screen reader or physical mobile device,
  or correctness in WebKit and every browser or viewport.
- Rebuilding the frozen exports or running the preservation comparison requires the separate private
  training checkout, which is not redistributed. A cold-cache or offline clean installation was not
  tested; the verified clean clone used a warm npm cache.
- The static output assumes domain-root hosting; a subpath requires an Astro `base` configuration and
  a new build. These checks cover the local build, not the live Netlify deployment.
- The local owner-review source package includes audit/evidence material, including private archive
  filenames in `evidence/preservation-baseline.json`; neither it nor binary evidence is cleared for
  public distribution. A separate privacy and rights review is needed before any release.
- A checksum identifies the packaged archive, not a showcase Git commit. The showcase repository has
  no commits. Publication, distribution, licensing, pushing and deployment remain owner decisions.
