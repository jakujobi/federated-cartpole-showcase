# Evidence index

Everything here supports the claims in the site and the verification reports. No file here is
generated at runtime; the screenshots are captures of the production build in Firefox.

## Preservation

`preservation-baseline.json` is a snapshot of the protected Flower checkout taken before work:
source digest, source file count, archive hashes, frozen-tree hashes and extra-file hashes.
`npm run preserve` recomputes it and exits non-zero on any change. The baseline records private
archive filenames, so it is retained with the owner-review archive and is intentionally not tracked
in this Git repository.

## Design research

- `design/REFERENCE_NOTES.md` — public explorable-explanation and research-publication pages read as
  text, with the patterns extracted for this site.
- `design/SKILL_GUIDANCE.md` — local and upstream design skills read as text, condensed into a
  combined constitution; records that no skill script was executed.
- `design/CRITIQUE_01.md`, `design/CRITIQUE_02.md` — independent vision critiques, findings and
  resolutions.
- `design/comps/A-journal.html`, `design/comps/B-fieldnotebook.html` — the two comps that supplied
  the hybrid direction (they were rendered and inspected during selection; the HTML is kept as the
  durable artefact).

## Screenshots

Naming: `evidence-<phase>-<section>-<width>.png`.

| Phase | Meaning |
|---|---|
| `v1-*` | before the first independent critique |
| `v2-*` | after the cycle-1 repairs |
| `v3-*` | mobile nav, mobile federation anchor and ±1 SD band checks |
| `release-*` | original 0.1.0 production build, section by section at 1440 and 390 |
| `deep-review-0.1.1/` | intermediate deep-review build: full-page and explorer captures at 1440 and 390 |
| `deep-review-final-0.1.1/` | final build: full-page, explorer and selected-tab captures at 1440 and 390 |

`*-full-*` are full-page captures; `*-top-*`, `*-chart-*`, `*-stepper-*` and `*-federation-*` are
viewport captures. Element screenshots (`*-tabB/C/D-*`) can include the sticky header because
Playwright scrolls the element into view; the viewport captures are authoritative for header
overlap.

All captures: Firefox 159.0 / Playwright 1.65.2, device scale factor 1, 1440 × 900 or 390 × 844.

## Verification reports

The reports live at the repository root, not in this directory:

- `TEST_REPORT.md` — commands, counts, payload, privacy, preservation, what was not tested.
- `DESIGN_REVIEW.md` — design process, critique cycles, waivers, evidence index.
- `RELEASE_REVIEW.md` — independent release verdict and resolved blockers.
- `SKILLS_USED.md` — what guidance was consulted and how it changed the build.
