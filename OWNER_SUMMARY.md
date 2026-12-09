# Owner summary: final quality review

**Status:** complete and released. Commit `0018155` was pushed to `origin/main`, and the live Netlify
site was verified to serve it. A later copy-editing pass removed em dashes and curly quotes and
re-rendered the explainer; it was released as `820a904`. A layout pass then widened the explainer,
collapsed the transcript into a native disclosure and removed stacked spacing; it was released as
`8642595`. No purchase was made.

## What was reviewed

The whole showcase: scientific claims and arithmetic, the first-minute professor experience, visual
and interaction design, accessibility, performance, privacy/release hygiene, reproducibility,
licensing, and the existing explainer and recorded clips. The review used independent read-only
subagents plus the owner-supplied review package, then direct source/data checks, Playwright in
Firefox and Chromium, axe-core, a full explainer decode, and a history/JSON/media privacy audit.

## The four P1 fixes

1. **Explainer notation.** The animation showed `Δw` even though the clients send their full updated
   weights. Scenes 2 and 4 now say `w` / `updated weights w` / `averages weights`, the transcript and
   text equivalent explain "full updated weights, not a parameter difference", and a regression test
   guards the wording. The MP4 and poster were re-rendered and decoded end to end.
2. **First minute.** The hero now states the main finding before the fold: a shared policy in every
   cell, but a higher final mean than the matched centralized baseline only in homogeneous N = 5
   (146.4 vs 139.3), with the one-seed caveat. "Watch the 82-second explainer" is now the primary
   action.
3. **Privacy/release audit.** Corrected the overbroad "no external requests" claim (Netlify injects
   its own badge/HUD). Added `.gitignore` guards, a synthetic credential-literal test, and audited
   all six public commits, all 12 JSON exports and the media metadata. No private path, address,
   usable credential or identifying media metadata was found. Residual limits are recorded.
4. **Mobile results were blank.** A global `.num` rule meant to hide decorative section numbers also
   hid every numeric table cell below 960 px, so the live site showed no final values on a phone.
   Scoped the rule to section numbers and added a 390 px browser test covering the at-a-glance,
   full results and Federation weight tables.

## Notable P2 improvements

- Explainer `preload="none"`; small clips keep metadata. Initial route: **493.9 KiB**, under the
  500 KiB budget with 6.1 KiB headroom.
- Stepper pacing from 2.8 s to 4.5 s; Play/Pause no longer misuses `aria-pressed`; autoplay no longer
  re-announces the whole panel every step.
- Observation and limitation now appear above the chart.
- Mobile "at a glance" results summary; JSON field guide; real per-client FedAvg weight table.
- Canonical URL, Open Graph/Twitter image, JSON-LD, source/author footer links.
- References and cite-this-project block; "Why federate at all?" paragraph; transcript disclosure.
- Print stylesheet.
- Clip numbering corrected: explainer = Clip 1, rehearsal = Clip 2, rollout = Clip 3.
- Clip 4 added: a 70.6-second screen recording of a real two-round terminal run, labelled as recorded
  rather than live, with a visible summary and text equivalent.

## Verification (released `0018155`; copy pass `820a904`; layout pass `8642595`, 2026-12-08)

| Check | Result |
|---|---|
| `npm run check` | 0 errors, 0 warnings, 0 hints |
| `npm test` | 26/26 |
| Release-scanner unit tests | 11/11 |
| Production build | succeeds |
| Firefox Playwright + axe | 34/34 |
| Chromium Playwright + axe | 34/34 |
| Release scan | 99 files, 0 findings; static route 254,303 bytes |
| Initial-route payload | 505,733 bytes (493.9 KiB), under 512,000 bytes |
| `npm run preserve` | `preserved: true`, `changes: {}` |
| Explainer decode | exit 0; 82.000 s, 1,968 frames, 1280×720, H.264 |
| Explainer SHA-256 | `b23318e123daf0f2cdecc675b9769270627063d57c04e86c4e1b20bd92ef863c` |
| Mimosa deep scan | 0 findings, 412 packages; 3 offline advisory matches in 2 dev packages |

Mimosa's dependency advisory is a caveat, not a pass: `npm audit` attributes the advisories to
Astro's build/dev toolchain (including one critical), and the offered fix is a major upgrade to Astro
7.4.14. The deployed site is static and ships no Astro runtime, but the development toolchain is not
clean. Do not describe the project as "secure" on the strength of the zero-finding scan.

Before captures of the live `01a0e2e` site and after captures of the review build are both in
`evidence/screenshots/quality-review/` (`evidence-before-*` / `evidence-after-*`), with the capture
reports alongside them. The terminal clip was added after those captures. Element-scoped captures
can show the sticky header partway down a tall section; that is a capture artifact, not page
overflow.

## What did not change

- No experimental data, seeds, checkpoints, frozen exports or private training code were modified.
- No new results were generated. The one-seed/ten-episode, 500-cap, asymmetric-baseline and
  data-locality caveats remain.
- Licensing is unchanged: Hippocratic License 2.1 for code; CC BY 4.0 for prose, figures, data and
  video.
- No voiceover, synthetic narration, music or audio track was generated.
- The live site was redeployed with this build, and the terminal clip was added as Clip 4. No
  experimental result changed.

## Owner decisions

1. **Review the released diff and the after-screenshots.** Read `REVIEW_FINDINGS.md`,
   `IMPROVEMENTS.md` and the updated `TEST_REPORT.md`.
2. **Dependency upgrade.** Decide whether to attempt the Astro 7.4.14 major upgrade now, or keep
   5.18.2 and record the dev-toolchain advisories as a known residual risk.
3. **Netlify HUD.** If you want a strictly script-free hosted page, disable Netlify's badge/HUD in
   the site settings; the source cannot remove a host-injected script.
4. **Voiceover.** Narration is still unstarted and separately owned. `VOICEOVER_HANDOFF.md` has the
   final timings, terminology, pronunciation notes, scientific constraints and media-integration
   requirements.
5. **Scientific strengthening.** A second seed or a mixed-environment centralized baseline is an
   experiment change, not a website fix; approve it separately if you want stronger claims.

## Files to read

- `REVIEW_FINDINGS.md`: findings, evidence, severity, disposition, residual risks.
- `IMPROVEMENTS.md`: what changed and why.
- `TEST_REPORT.md`: final verification record.
- `VOICEOVER_HANDOFF.md`: narration handoff.
- `evidence/screenshots/quality-review/`: before/after review captures.
