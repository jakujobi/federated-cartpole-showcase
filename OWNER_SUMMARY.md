# Owner summary — final quality review

**Status:** complete locally. Nothing was pushed, deployed, published or purchased. The live site
still serves the published `01a0e2e` build.

## What was reviewed

The whole showcase: scientific claims and arithmetic, the first-minute professor experience, visual
and interaction design, accessibility, performance, privacy/release hygiene, reproducibility,
licensing, and the existing explainer and recorded clips. The review used independent read-only
subagents plus the owner-supplied review package, then direct source/data checks, Playwright in
Firefox and Chromium, axe-core, a full explainer decode, and a history/JSON/media privacy audit.

## The four P1 fixes

1. **Explainer notation.** The animation showed `Δw` even though the clients send their full updated
   weights. Scenes 2 and 4 now say `w` / `updated weights w` / `averages weights`, the transcript and
   text equivalent explain “full updated weights, not a parameter difference”, and a regression test
   guards the wording. The MP4 and poster were re-rendered and decoded end to end.
2. **First minute.** The hero now states the main finding before the fold — a shared policy in every
   cell, but a higher final mean than the matched centralized baseline only in homogeneous N = 5
   (146.4 vs 139.3) — with the one-seed caveat. “Watch the 82-second explainer” is now the primary
   action.
3. **Privacy/release audit.** Corrected the overbroad “no external requests” claim (Netlify injects
   its own badge/HUD). Added `.gitignore` guards, a synthetic credential-literal test, and audited
   all six public commits, all 12 JSON exports and the media metadata. No private path, address,
   usable credential or identifying media metadata was found. Residual limits are recorded.
4. **Mobile results were blank.** A global `.num` rule meant to hide decorative section numbers also
   hid every numeric table cell below 960 px, so the live site showed no final values on a phone.
   Scoped the rule to section numbers and added a 390 px browser test covering the at-a-glance,
   full results and Federation weight tables.

## Notable P2 improvements

- Explainer `preload="none"`; small clips keep metadata. Initial route: **490.9 KiB**, under the
  500 KiB budget with 9.1 KiB headroom.
- Stepper pacing 2.8 s → 4.5 s; Play/Pause no longer misuses `aria-pressed`; autoplay no longer
  re-announces the whole panel every step.
- Observation and limitation now appear above the chart.
- Mobile “at a glance” results summary; JSON field guide; real per-client FedAvg weight table.
- Canonical URL, Open Graph/Twitter image, JSON-LD, source/author footer links.
- References and cite-this-project block; “Why federate at all?” paragraph; transcript disclosure.
- Print stylesheet.
- Clip numbering corrected: explainer = Clip 1, rehearsal = Clip 2, rollout = Clip 3.

## Verification (local, 2026-12-08)

| Check | Result |
|---|---|
| `npm run check` | 0 errors, 0 warnings, 0 hints |
| `npm test` | 26/26 |
| Release-scanner unit tests | 11/11 |
| Production build | succeeds |
| Firefox Playwright + axe | 33/33 |
| Chromium Playwright + axe | 33/33 |
| Release scan | 97 files, 0 findings; static route 244,613 bytes |
| Initial-route payload | 502,659 bytes (490.9 KiB), under 512,000 bytes |
| `npm run preserve` | `preserved: true`, `changes: {}` |
| Explainer decode | exit 0; 82.000 s, 1,968 frames, 1280×720, H.264 |
| Explainer SHA-256 | `1bc305eeda89263a9502b1e758d3b3a750ba75164fc347ec566f12cfe55c768b` |

Before captures of the live `01a0e2e` site and after captures of the local review build are both in
`evidence/screenshots/quality-review/` (`evidence-before-*` / `evidence-after-*`), with the capture
reports alongside them. Element-scoped captures can show the sticky header partway down a tall
section; that is a capture artifact, not page overflow.

## What did not change

- No experimental data, seeds, checkpoints, frozen exports or private training code were modified.
- No new results were generated. The one-seed/ten-episode, 500-cap, asymmetric-baseline and
  data-locality caveats remain.
- Licensing is unchanged: Hippocratic License 2.1 for code; CC BY 4.0 for prose, figures, data and
  video.
- No voiceover, synthetic narration, music or audio track was generated.
- The live site was not redeployed.

## Owner decisions

1. **Review the diff and the after-screenshots.** Read `REVIEW_FINDINGS.md`, `IMPROVEMENTS.md` and
   the updated `TEST_REPORT.md`.
2. **Approve or decline the commit/push/deploy.** The changes are local. The live site continues to
   show the older explainer until a deploy is approved.
3. **Netlify HUD.** If you want a strictly script-free hosted page, disable Netlify's badge/HUD in
   the site settings; the source cannot remove a host-injected script.
4. **Voiceover.** Narration is still unstarted and separately owned. `VOICEOVER_HANDOFF.md` has the
   final timings, terminology, pronunciation notes, scientific constraints and media-integration
   requirements.

## Files to read

- `REVIEW_FINDINGS.md` — findings, evidence, severity, disposition, residual risks.
- `IMPROVEMENTS.md` — what changed and why.
- `TEST_REPORT.md` — final local verification record.
- `VOICEOVER_HANDOFF.md` — narration handoff.
- `evidence/screenshots/quality-review/` — after captures.
