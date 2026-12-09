# RELEASE_REVIEW.md

> **Current status (2026-12-08):** the project is released publicly under the Hippocratic License
> 2.1 for code and CC BY 4.0 for prose, figures, data and videos. The source is public at
> [github.com/jakujobi/federated-cartpole-showcase](https://github.com/jakujobi/federated-cartpole-showcase)
> and the site is hosted at [fedcartpole.netlify.app](https://fedcartpole.netlify.app/). A final
> quality-review pass is recorded in `REVIEW_FINDINGS.md` and `IMPROVEMENTS.md`; those local changes
> are not pushed or deployed and still require the owner's approval. The review history below records
> the checks and verdicts as they stood before publication and before the post-release Federation
> review; the historical “not approval to publish” statements applied to those review stages, not to
> the owner's later decision.

Independent release review of the Federated CartPole showcase. The reviewer was a separate agent
with no implementation role and a read-only mandate; it did not modify, publish or push anything.

## Historical targeted-review verdict

The earlier targeted re-review concluded **PASS WITH FIXES**. That verdict was superseded by the
subsequent deep review recorded below: it found scientific wording errors that had escaped the earlier
review. Neither review grants approval to publish, deploy, push, change repository visibility or grant
a licence; those decisions remain the owner's.

## Review history

### First pass: FAIL

The first independent review found three must-fix gaps:

1. **Missing release records and licensing material.** `README.md` linked to `TEST_REPORT.md`,
   `RELEASE_REVIEW.md`, `DESIGN_REVIEW.md`, `THIRD_PARTY_NOTICES.md` and `licenses/` before they
   existed.
2. **Reproduction was not self-contained.** The Methods section showed `flwr run .` without saying
   that the Flower app lives in the private training checkout, not in this static repository.
3. **The documented preservation command was incomplete.** `python3 scripts/preserve_check.py
   --compare` requires a baseline path; only the `npm run preserve` script supplied one.

The reviewer also confirmed at that point: headline numbers matched the frozen anchors; the
single-seed, ten-episode and asymmetric-baseline caveats were present; the half-pole caveat was
stated; the release scan found no privacy issues; `check`, data tests, build and browser tests
passed; the explicit preservation comparison returned `preserved: true`.

### Fixes applied

1. Added `TEST_REPORT.md`, `DESIGN_REVIEW.md`, `SKILLS_USED.md`, `RECORDING_GUIDE.md`,
   `THIRD_PARTY_NOTICES.md`, `licenses/` (Astro MIT, KaTeX MIT, OFL 1.1, TypeScript Apache-2.0,
   Playwright Apache-2.0, axe-core MPL-2.0) and `evidence/design/CRITIQUE_01.md` /
   `CRITIQUE_02.md`. `README.md` now links to the records that exist.
2. `src/components/Methods.astro` now says the `flwr run .` command belongs to the private training
   checkout, that this repository does not ship the Flower app, clients or raw logs, and that the
   command is provenance rather than a one-command reproduction. `README.md` states that the
   production build uses the committed exports and does not need the private checkout; regeneration
   documents `npm run export:data -- --project <path>`.
3. `package.json` defines `preserve` with the project and baseline arguments; `README.md` documents
   `npm run preserve` instead of the bare script invocation.

### Final targeted re-review: PASS WITH FIXES

The reviewer re-ran the checks and reported:

| Check | Result |
|---|---|
| `npm run check` | 0 errors, 0 warnings, 0 hints |
| `npm test` | 11/11 |
| `npm run build` | succeeds |
| `./node_modules/.bin/playwright test` | 9/9 |
| `python3 -I scripts/release_check.py` | 0 findings |
| Payload | 431.4 KB against a 500 KB budget |
| `npm run preserve` | `preserved: true`, no changes |

It found no remaining blocker. It noted one documentation inconsistency — `README.md` referenced
this file before it was written — which this file resolves. It also noted that the recorded client
build time (36 ms) differs from a rerun (34 ms); that is normal run-to-run variance, not a
reproducibility issue.

## Conditions and residual risks at the time of that review

- **Publication, deployment, push, repository visibility and licensing require the owner's explicit
  approval.** Nothing in this repository grants a licence to the project's own code, data, text or
  media.
- **One seed per cell, ten evaluation episodes.** The site says so repeatedly; no statistical
  significance is claimed.
- **Firefox-only verification.** Chromium and WebKit were not exercised; no cross-browser rendering
  claim is made.
- **No real screen reader or physical mobile device.** Automated axe checks, semantic review and
  viewport emulation cover the tested layer.
- **The private training checkout is not redistributed.** The experiment cannot be re-run from this
  repository alone; only the frozen exports and the static write-up are here.

## Reviewer statement

The earlier reviewer's final position was that the three prior blockers had been addressed and the
candidate was ready to show to the owner. The later deep review found additional errors; see the
updated review below. Publication remains an owner decision.

## Coordinator note after the review

The reviewer's verdict covers the build and documentation as reviewed. After that review, the
coordinator redacted local checkout paths, loopback addresses, ephemeral ports and the owner's remote
handle from the internal audit files (`FACTS.md`, `evidence/design/SKILL_GUIDANCE.md`,
`evidence/design/REFERENCE_NOTES.md`). The replacements are placeholders; the measured values and
the audit's PASS/FAIL conclusions are unchanged. `dist/` was already free of these strings and was
re-scanned after the redaction. Loopback and the standard preview port remain in local dev/test
tooling by design, where they bind the preview to the loopback interface rather than exposing it.

## Subsequent deep review

Independent reviewers compared the source and exported results with the protected training checkout,
examined the release tooling and documentation, and probed the production site on desktop and mobile
viewports. The earlier candidate failed this review: it incorrectly stated that changing N changed the
number of federated updates per round, and that 183.4 was the best observed mean. It also described
an edited rehearsal as live in one stepper phase. Those claims were corrected in source and the
recording guide; the original local archives are retained only as historical artefacts.

The corrected candidate addresses ambiguous step-matched baseline and traffic wording; inconsistent
equation notation; a misleading classification analogy; the CartPole terminal-step reward; an
inaccessible figure label; mobile chart interaction and scrollable tables; inert no-JavaScript
controls; preview-server reuse; and a release scanner that did not detect missing referenced assets.
A fresh independent scientific re-review compared the source and exports with the frozen training
materials and found no remaining scientific blocker. It also identified a video text-equivalent timing
error and stale README test counts, which were corrected. A later adversarial interaction re-review
found four further defects: a clipped mobile Question D label, a false no-JavaScript stepper keyboard
instruction, an unnamed no-JavaScript chart panel, and a silent cancelled touch selection. Each was
corrected and independently rechecked on the rebuilt site. See `TEST_REPORT.md` for the executed
checks and their limits.

The repository now has a root commit, `d643044` on `main`; a release archive's checksum still
identifies the packaged 0.2.0 snapshot separately. Final checks used supported Node 22.23.5 and npm
10.9.9, and a fresh clone of that commit completed `npm ci`, `astro check`, the production build and
the data tests with a warm npm cache. A cold-cache install was not tested. Earlier checks used older
versions below the declared requirements. This candidate is not approval to publish, deploy, push,
change visibility, grant a licence or distribute private course material.

## 0.2.0 local candidate status (2026-12-08)

The owner has deployed the site publicly at https://fedcartpole.netlify.app/. That deployment is the
owner's decision and is separate from this review's scope: the checks above cover the reviewed 0.1.1
candidate as built at review time, not the live deployment's current state and not any later
working-tree change.

Work after that deployment is the 0.2.0 local candidate: an original 82-second silent explainer,
poster and full transcript, placed before the two existing recorded clips, plus refreshed
documentation. It was **not deployed** at the time of this review; the owner subsequently pushed
`01a0e2e` and redeployed the site on 2026-12-08. Final local verification is recorded in
`TEST_REPORT.md`; media and payload results there must refer to the corrected closing-scene render,
not an earlier intermediate file. An independent sampled-frame visual re-review passed after the
closing-scene footer collision was corrected. Nothing here grants a licence or approves further
publication, redeployment, pushing or visibility changes; before any public GitHub push, `FACTS.md`,
`evidence/preservation-baseline.json`, `coordination/` and other internal audit/evidence material
still need a privacy and rights review.

### Final local verdict: PASS FOR OWNER REVIEW

The corrected 0.2.0 candidate has no remaining local release blocker: Astro diagnostics, 24 data
tests, 10 scanner tests, the production build, Firefox 32/32, Chromium 32/32, the 97-file release
scan, the 487.4 KiB non-video payload measurement (487.7 KiB after the post-release Federation review)
and the protected-checkout preservation check all pass. The 82-second MP4 has 1,968 frames, H.264 High/yuv420p, no audio, clean full decode and
faststart atom order. Independent visual re-review passed after the final footer repair. A fresh
clone of the committed tree also completed `npm ci`, `astro check`, the production build and the data
tests under Node 22.23.5 / npm 10.9.9, using a warm npm cache.

This verdict approved only local owner review at the time it was written. The owner subsequently
approved a public release and chose the Hippocratic License 2.1 (code) and CC BY 4.0 (content). The
public repository is [github.com/jakujobi/federated-cartpole-showcase](https://github.com/jakujobi/federated-cartpole-showcase);
the historical owner-review source archive remains private and is not part of the public release.
The Netlify deployment status of this build is recorded in `TEST_REPORT.md`.

## Post-release Federation review (2026-12-08)

The owner asked for a review of the live `#federation` section. The live page and source were captured
at desktop and mobile widths, and an independent vision reviewer confirmed three defects: the tall
mobile diagram separated the visual from its controls, disabled buttons looked enabled, and the
desktop phase panel was cramped. The review build replaces the mobile diagram with a compact version,
places the phase panel directly after it, widens the desktop panel, clarifies the control states and
ordering, makes Play restart immediately from the final phase, and turns the communication accounting
into a scannable ledger. The full record and evidence are in `DESIGN_REVIEW.md` and
`evidence/screenshots/federation-review-0.2.0/`.

The review build passed `astro check` (0/0/0), 24/24 data tests, Firefox 32/32, Chromium 32/32, the
97-file release scan with 0 findings, and the 487.7 KiB payload check. The review commit `01a0e2e`
was pushed and the live Netlify site was redeployed on 2026-12-08; live verification is recorded in
`TEST_REPORT.md`.
