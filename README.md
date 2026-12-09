# Federated CartPole: interactive research showcase

A static, self-contained write-up of a Flower federated reinforcement-learning experiment on
CartPole-v1. Five clients train a shared REINFORCE policy, exchanging model parameters for aggregation
while their training trajectories stay local. Control messages and scalar metrics also travel. The
site lets a reader inspect the four frozen experiment cells, compare federated with centralized
training at matched step budgets, watch an original silent explainer plus three recorded demonstrations,
and read the methods and limits.

This repository is the **0.2.0 release**. The source is public at
[https://github.com/jakujobi/federated-cartpole-showcase](https://github.com/jakujobi/federated-cartpole-showcase)
and the site is hosted at [https://fedcartpole.netlify.app/](https://fedcartpole.netlify.app/); see
`TEST_REPORT.md` for the deployment status of this build. The source code is licensed under the
Hippocratic License 2.1; the prose, figures, data and videos are licensed under CC BY 4.0. See
[Licence](#licence).

## What the experiment shows

| Cell | Fleet | N | Federated final | Centralized final | Training steps |
|---|---|---|---|---|---|
| `homo_N2` | homogeneous | 2 | 64.7 | 87.2 | 8,349 |
| `homo_N5` | homogeneous | 5 | 146.4 | 139.3 | 33,284 |
| `het_N2` | heterogeneous | 2 | 66.6 | 207.1 | 7,071 |
| `het_N5` | heterogeneous | 5 | 88.4 | 183.4 | 28,943 |

Final values are means over ten server-evaluation episodes after 20 rounds, one seed (42) per cell.
The centralized baseline receives the same *realized* training steps per round. In heterogeneous
cells it trains on the standard pole while clients train on perturbed poles, so it is a
matched-budget reference, not an identical environment. Round 0 is the untrained policy. Curves are
raw; there is no smoothing, and ± is one standard deviation across the ten evaluation episodes.

Heterogeneity is one Gymnasium parameter: the pole `length` (the half-pole value), set to 0.32, 0.42,
0.52, 0.58 and 0.66 m across the five clients, mean 0.5. The geometric poles are 0.64–1.32 m.

Communication accounting: 17,410 float32 parameters = 69,640 bytes per model copy; five clients ×
three copies (fit downlink, fit uplink, evaluation downlink) = 1,044,600 bytes per round; twenty
rounds = 20,892,000 bytes (19.92 MiB). This is an accounting identity, not a network capture.

## Stack

- Astro 5.18.2, static output; TypeScript 5.9.3; no UI framework and no chart library.
- Vanilla TypeScript/SVG for the chart, stepper and interactions.
- KaTeX 0.19.1 rendered at build time.
- Self-hosted Source Serif 4 Variable and IBM Plex Sans/Mono (Fontsource).
- Playwright 1.65.2 (Firefox and Chromium) and axe-core for verification.
- The original explainer is regenerated locally with Playwright Chromium and FFmpeg; neither is a
  runtime dependency of the static site.
- No backend, accounts, analytics, cookies, CDNs or third-party video hosting in the site source.
  All media is served from the same origin; videos do not autoplay. Netlify injects its own
  badge/HUD script on the hosted page; disable it in the site settings if a strictly script-free
  page is required.

## Commands

The final checks ran with Node.js 22.23.5 and npm 10.9.9, and a fresh clone of the repository also
installed and built successfully with those versions. The project declares Node 22.19.0 or newer
because a locked transitive dependency (`undici`) requires it; Astro requires npm 9.6.5 or newer.
The version-1 lockfile from npm 6 triggers a one-time "old lockfile" warning while npm fetches
supplemental metadata from the registry, but `npm ci`, `astro check`, the production build and the
data tests all passed. The install used a warm npm cache; a cold-cache installation was not tested.
The repository's root commit is `d643044`; the deployed site was built from `8642595`. A release
archive's checksum still identifies the packaged 0.2.0 snapshot separately.

```sh
npm ci                 # install dependencies from the lockfile
npm run dev            # local development server (Astro prints the URL)
npm run check          # astro check: TypeScript + Astro diagnostics
npm run build          # production build into dist/
npm run preview        # serve the production build locally
npm test               # data invariants (node:test)
python3 -I -m unittest discover -s tests -p 'test_release_check.py'  # release scanner tests
npm run test:e2e       # Playwright + axe; starts its own loopback preview
npm run export:data    # regenerate public/data from the frozen matrix (private checkout required)
npm run preserve       # compare the private checkout to its baseline (private checkout required)
npm run capture -- <url> <outdir>   # screenshot evidence
npm run render:explainer           # regenerate public/media/explainer.mp4 and poster locally
```

`npm run render:explainer` additionally needs FFmpeg/FFprobe and the Chromium build installed for
Playwright. It renders 1,968 SVG frames locally; the resulting static site has no FFmpeg or browser
runtime dependency. `npm run render:explainer -- --poster-only` regenerates just the poster.

## Deployment

Netlify is configured by `netlify.toml`: it runs `npm run build` and publishes `dist/`. For a manual
deploy, build and upload that directory:

```sh
npm run build
npx netlify-cli deploy --prod --dir=dist
```

The CLI needs a one-time `netlify login` and `netlify link` to the existing site. Connecting the
GitHub repository to Netlify enables deploys on push.

The browser suite needs Playwright's Firefox installed. It starts a fresh preview by default and fails
if its default port is in use; set `E2E_PORT` to an available local port instead. Set
`PW_REUSE_PREVIEW=1` only when you have separately verified the server on that port: otherwise the
suite could test an unrelated or stale build.

`npm run export:data` reads the private Flower checkout that produced the frozen matrix. That
checkout is **not** redistributed, and the production build does not need it: the site builds from
the included `public/data` and `src/data/generated` exports. Regenerating those exports and running
`npm run preserve` require the private checkout. By default the export script looks for a sibling
`Flower_Fed_learning` directory; pass `--project <path>` if the checkout lives elsewhere:

```sh
npm run export:data -- --project <path-to-private-checkout>
```

The included JSON is allowlisted: typed values, labels and hashes only, with no absolute paths,
addresses, ports, process identifiers or raw logs.

## Repository map

```
netlify.toml                 Netlify build command and publish directory
REVIEW_FINDINGS.md           final quality-review findings, evidence and dispositions
IMPROVEMENTS.md              implemented review changes and their justification
VOICEOVER_HANDOFF.md         narration handoff: timings, terminology and constraints
OWNER_SUMMARY.md             one-page owner summary of this review pass
src/
  pages/index.astro          page composition
  components/                Hero, TaskSection, Federation, Experiments, Demonstrations, Methods
  components/interactive/    explorer.ts (chart), stepper.ts
  data/generated/            build-time allowlisted data
  styles/                    tokens.css, runtime.css
public/
  data/                      downloadable JSON (same allowlisted data)
  media/                     explainer MP4/poster plus three recorded clips and posters
scripts/
  export_data.py             frozen CSV → allowlisted JSON
  preserve_check.py          source checkout integrity check
  release_check.py           privacy/hygiene scan of dist
  payload_check.mjs          initial-route transfer measurement
  capture.mjs                screenshot evidence
  capture-states.mjs         interactive-state screenshots
  explainer-render.mjs       deterministic SVG-frame renderer for the 82-second explainer
  explainer-transcript.md    timed source transcript for the silent explainer
tests/
  data.test.mjs              data and scientific-copy regression tests
  site.spec.ts               Playwright site and accessibility checks
  interactions.spec.ts       chart, mobile, accessibility and no-JS checks
  test_release_check.py      release-scanner regression tests
evidence/
  design/                    research notes, comps, critique records
  screenshots/               reviewed desktop/mobile captures
  screenshots/quality-review/  before/after section captures for the final review
```

The owner-review archive also contains `FACTS.md`, `coordination/` and
`evidence/preservation-baseline.json`. Those are intentionally not tracked in this repository; see
"Licence".

## Verification

The local checks below use the installed dependencies. The preservation check additionally requires
the private checkout and the recorded baseline, which is retained in the owner-review archive rather
than this repository:

```sh
npm run check
npm test
npm run build
npm run test:e2e
python3 -I -m unittest discover -s tests -p 'test_release_check.py'
python3 -I scripts/release_check.py
node scripts/payload_check.mjs <preview-url>
npm run preserve
```

See `TEST_REPORT.md` for the recorded 0.2.0 results and `RELEASE_REVIEW.md` for the release verdict.
The final quality-review pass is recorded in `REVIEW_FINDINGS.md` and `IMPROVEMENTS.md`; its changes
were released as `0018155`. A later copy-editing pass removed em dashes and curly quotes, re-rendered
the explainer, and was released as `820a904`. A layout pass then widened the explainer, moved the
transcript into a native disclosure and removed stacked spacing; it was released as `8642595`. The
0.1.0 and 0.1.1 archives are historical and are not
the current candidate. These checks cover the 0.2.0 review build, including the Federation
improvements, the recorded terminal demo and the copy edits. The live Netlify site serves that build;
a live Chromium check at 1440 and 390 px confirmed the new markers and controls. Screenshot evidence and the critique and repair history are in
`DESIGN_REVIEW.md` and `evidence/`. The static build assumes it is served from a domain's root; the
live Netlify site matches that assumption, and subpath hosting would need an Astro `base`
configuration and a new build.

## Accessibility and performance

- One `h1`, five section `h2`s, landmarks, skip link and visible focus states.
- Tabs implement the ARIA tabs pattern with roving tab stops and arrow/Home/End keys; the chart is
  keyboard-inspectable with a live readout, a takeaway caption, an accessible description and a
  chart-specific table fallback.
- At phone width, an at-a-glance results table precedes the full table, and numeric table cells stay
  visible; only the decorative section numbers are hidden.
- All four videos have native controls, posters and text equivalents; the explainer and recorded
  clips have no audio, and nothing autoplays. The explainer's complete timestamped transcript is
  server-rendered inside a native disclosure that opens without JavaScript.
- `prefers-reduced-motion` removes transitions; the stepper remains fully usable by buttons.
- The final initial route transfers 493.9 KiB including the explainer poster but excluding video,
  under the 500 KiB budget (6.1 KiB headroom). The explainer and terminal clip use `preload="none"`;
  the two short recorded clips use `preload="metadata"` and do not autoplay. The browser may still
  fetch metadata for them before playback.
- Tested at 360, 390, 768, 1024 and 1440 px widths with no horizontal overflow.

## Limits (read these before quoting a number)

- **One seed per cell.** The spread shown is across evaluation episodes at one checkpoint, not
  across independent runs.
- **Ten evaluation episodes.** Episode-level standard deviations are often 40 to 70 return points;
  small final gaps are not evidence of a method difference.
- **Asymmetric baseline.** The centralized agent trains on the standard pole even in heterogeneous
  cells.
- **Payload-only accounting.** No framing, TLS, retries, serialization overhead, evaluation replies
  or wide-area latency; all six processes shared one host over loopback.
- **No privacy mechanism.** Keeping trajectories local is data locality, not differential privacy,
  secure aggregation or robustness to poisoning.
- **One task and one small network.** Nothing here establishes behaviour on other environments or
  larger models.

## Provenance

- Source commit: `12715bbf214115105555998bc7bbf56522c27e8c`
- Source digest: `595752c9fd6eebfac82b61145dcad6812fd89416a2fcbefb2928d54b09e24fb9`
- Frozen matrix FAB SHA-256: `1e0e3c46caaeeb7f7ad04ce3fd8e5a898f6aca2650c224aa0ae6f9c34f4a3924`
- Frozen tree: `paper/data/matrix_shipped` (20 rounds, four cells, seed 42)

The digest is recomputed by `scripts/preserve_check.py`; it matches the baseline recorded before the
site was built. The private checkout and the graded archive are not redistributed.

## Licence

- **Source code** (Astro components, TypeScript, build and test scripts): Hippocratic License 2.1
  (`Hippocratic-2.1`), full text in [`LICENSE`](LICENSE). It is an Ethical Source license, not an
  OSI-approved open-source license; it permits broad use subject to human-rights conditions.
- **Prose, figures, data exports and videos**: Creative Commons Attribution 4.0 International
  (CC BY 4.0), full text in [`LICENSE-CONTENT`](LICENSE-CONTENT). Reuse is allowed with attribution.
- **Third-party components**: under their own licences; see `THIRD_PARTY_NOTICES.md` and `licenses/`.

The project is public at
[https://github.com/jakujobi/federated-cartpole-showcase](https://github.com/jakujobi/federated-cartpole-showcase).
The historical owner-review archive (`release/reviewed-0.2.0/`) is not part of the repository and is
not part of the public release; it contains internal audit material and should not be distributed
without a privacy review.

Three internal items are intentionally **excluded from this Git repository** and retained only in
that archive:

- `FACTS.md`: internal evidence audit of the private training checkout (course material, archive
  and audit detail).
- `evidence/preservation-baseline.json`: private archive filenames, including the graded and
  do-not-upload archives.
- `coordination/`: internal task board, roles and process notes.

Keeping them out of the repository avoids baking private archive names into Git history. The design
and verification records that remain here (`DESIGN_REVIEW.md`, `SKILLS_USED.md`, `evidence/design/`,
`evidence/screenshots/`) document the process.

## Recording the demo

`RECORDING_GUIDE.md` contains a 6 to 7 minute walkthrough script, click path, honest phrasing and a
preflight checklist, plus the eight-scene timeline for the 82-second silent explainer. The complete
text alternative is on the page and in `scripts/explainer-transcript.md`; the local renderer is
`npm run render:explainer`.
