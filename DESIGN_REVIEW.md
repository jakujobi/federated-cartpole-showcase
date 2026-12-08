# DESIGN_REVIEW.md

Design process, independent critique history, and the final visual verdict for the Federated CartPole
showcase. Screenshot evidence is in `evidence/screenshots/`; the research brief is in
`evidence/design/REFERENCE_NOTES.md` and `evidence/design/SKILL_GUIDANCE.md`.

## 1. Process

1. **Research before layout.** A dedicated research agent read public explorable-explanation and
   research-publication pages as text (Distill, Red Blob Games, ciechanow.ski, Observable Plot,
   CNN/Transformer Explainer, setosa.io, explorabl.es) and the local design skills (`ui-taste` /
   Impeccable-derived guidance, taste-skill, frontend-design, web-design-guidelines). The output is a
   reference file and a combined constitution; no skill script was executed and no reference asset
   was copied.
2. **Two comps, then a hybrid.** Comp A (“journal”) supplied the editorial grid, serif voice, numbered
   sections and figure/caption rhythm. Comp B (“field notebook”) supplied the run-metadata strip and
   the chart-first workspace with a persistent readout. Rejected: graph-paper background, rotated
   tape labels, double tab row, sticky split view, the comp A label collision.
3. **Tokens locked** in `src/styles/tokens.css` and documented in `DESIGN.md`: warm paper, surface,
   two ink levels, two rules, teal for federated, terracotta for centralized, badge tokens.
4. **Build, capture, critique, repair.** The site was rendered in Firefox at 1440 and 390 px after
   each material change; screenshots were inspected by the coordinator and by independent vision
   agents that did not write code.
5. **Audit against the brief.** A separate read-only review agent compared the implementation with
   the research notes and the chart/accessibility contract, then re-checked the fixes.

## 2. Critique cycle 1

Sources: `evidence/design/CRITIQUE_01.md` (independent vision director) and the design-guidance audit.

### Must fix (all resolved)

| Finding | Resolution |
|---|---|
| Pole values were labelled as full metres; Gymnasium `length` is the half-pole parameter | Figure 1, its accessible description, the hero caption, the task text and the methods limit now say “Gymnasium `length` (half-pole)” and state the geometric poles (0.64–1.32 m) |
| Chart had no takeaway caption and no chart-specific table fallback | Added a per-question takeaway caption, a “View this chart as a table” disclosure with all 21 rounds and the current series, and per-round table captions |
| Inactive stepper text was dimmed to `opacity: 0.38` (about 2.3:1) | Group opacity removed; inactive text uses `--ink-2` (5.8:1), only the shapes recede |
| `±` was undefined | Every return subtitle and the readout now say “mean of 10 evaluation episodes; ± is 1 SD”, and the table caption repeats the definition |
| Payload chart title overstated a network measurement | Retitled “Accounted parameter payload”, subtitle “an accounting identity, not a network measurement”; caption and limitation repeat the exclusions |
| Observation and Limitation left half the band empty | They now sit side by side on desktop (Observation left, Limitation right) and stack on mobile |
| Mobile nav was cramped / later clipped | Long labels shorten to “Results” and “Demos” below 560 px; all five links fit at 390 px without horizontal scrolling |

### Should fix (resolved or explicitly waived)

| Finding | Resolution |
|---|---|
| Mobile y-axis dropped its units | Axis now reads “return (steps survived)” at every width |
| Legend rule for ≤3 series | **Waived**: direct labels carry values, not names; the legend is the only place where colour/marker and series name meet. Recorded in `DESIGN.md` |
| Reduced-motion alternative for the stepper | Explicit `transition: none` under `prefers-reduced-motion`; controls remain fully usable |
| Videos lacked a complete text equivalent | Clip 1 has a card-by-card text equivalent; Clip 2 has a timeline (step 14 → 104 → 142, RUNNING → TERMINATED) plus the footer/seed/checkpoint description |
| Badge colours were hard-coded | Moved to `--badge-ink`, `--badge-bg`, `--badge-rule`; text carries the meaning (7.77:1) |
| Eyebrow above every heading | **Waived**: the kicker carries section/question identity and is set in 11 px caps. Recorded in `DESIGN.md` |
| Figure anatomy not uniform | **Waived for schematics**: data figures carry the full title/subtitle/caption/table contract; schematic figures use in-SVG headings and captions. Recorded in `DESIGN.md` |

## 3. Critique cycle 2

Source: `evidence/design/CRITIQUE_02.md` (independent vision director, new captures).

- **Confirmed fixed:** pole half-length, chart takeaway/table/SD definition, side-by-side
  observation/limitation, communication framing, stepper text contrast.
- **Mobile nav:** the first fix still clipped “Methods”; the short-label treatment was added and
  verified at 390 px.
- **Mobile federation diagram:** the apparent clipping was a capture artifact (the element was
  scrolled mid-diagram). A true viewport capture after clicking the nav link shows the SuperLink at
  the top and SuperNode 1 below it; the diagram is a tall, normally scrolling unit. The anchor
  offset was measured: the section heading lands 84 px below the sticky header on desktop and 81 px
  on mobile.
- **Uncertainty was described but not drawn:** added an optional “show ±1 SD band” toggle. It shades
  the episode spread, raises the y-scale to include the band, and adds a legend key (“shaded = ±1 SD
  across 10 evaluation episodes”). Default off to keep the four-series comparison readable.
- **Band readability:** the first band opacity read as area series; lowered to 0.08 and added the
  legend key.

## 4. Final visual confirmation

A third, short independent check of the v3 captures (`evidence-v3-*`) answered:

- Mobile nav and federation diagram: **acceptable**.
- SD band: **mostly clear**; the key and lighter fill resolved the area-chart ambiguity.
- Demo-stoppers: **none**.
- Ready for a recorded walkthrough: **yes**.

## 5. Evidence index

| File | What it shows |
|---|---|
| `evidence-v1-full-1440.png`, `evidence-v1-full-390.png` | Full page before the critique repairs |
| `evidence-v2-full-1440.png`, `evidence-v2-full-390.png` | Full page after cycle 1 repairs |
| `evidence-v2-top-1440.png`, `evidence-v2-top-390.png` | First viewport |
| `evidence-v2-chart-1440.png`, `evidence-v2-chart-390.png` | Chart section in the viewport |
| `evidence-v2-stepper-1440.png`, `evidence-v2-stepper-390.png` | Federation stepper |
| `evidence-v2-tabB/C/D-*.png` | Explorer states B, C, D at both widths |
| `evidence-v3-top-390.png` | Mobile nav with short labels |
| `evidence-v3-federation-390.png` | Mobile federation section after anchor navigation |
| `evidence-v3-chart-sd-1440.png`, `evidence-v3-chart-sd-390.png` | Optional ±1 SD bands enabled |

All captures are Firefox at 1440 × 900 or 390 × 844, full page unless named “top”, “chart”,
“stepper” or “tab”.

## 6. Deep-review visual evidence (0.1.1 candidate)

Fresh Firefox captures of the final build are in `evidence/screenshots/deep-review-final-0.1.1/`:
`evidence-reviewed-1440.png` and `evidence-reviewed-390.png` show the full page, the matching
`evidence-chart-*` files show the explorer, and `evidence-reviewed-tabB/C/D-*` show selected chart
states at the same widths. Earlier deep-review captures are retained in `deep-review-0.1.1/`. An
independent visual reviewer found the four-series chart fits at mobile width, but the endpoint values
64.7 and 66.6 are close together even though they do not overlap. The interactive readout and tables
provide exact values. A later interaction review found a clipped Question D label in the earlier
build; the final build was adjusted and a rendered-label bounds test added. An independent re-review
confirmed the label and endpoint fit in the live mobile chart; `evidence-tabD-viewport-390.png` shows
them below the sticky header. The element screenshot can put the sticky header over the chart because
of automatic scrolling and is not authoritative for that overlap. The final capture tool reported no
page-level horizontal overflow, console errors or failed requests at either width. Screenshots cannot
establish how interactions work or how text reads on every physical device; see `TEST_REPORT.md` for
automated browser checks.

## 7. Explainer visual review (0.2.0 candidate)

The 82-second silent explainer was reviewed from sampled stills and a contact sheet, not by real-time
playback in the reviewing model. Earlier passes caught and corrected a missing FedAvg merge
arrowhead, a formula that crossed the fan-in lines, transport tiles that intruded into the client and
server cards, a chart callout over the ±1 SD band, and a missing illustrative disclaimer in the
opening and closing scenes. The final sampled-frame pass found one remaining late-scene defect: at
1:21 the closing fine print overlapped the persistent “Illustrative animation — not policy
performance” disclaimer. The fine print was moved to the lower-right and the corrected 1:21 frame was
re-rendered and inspected. An independent re-review of the corrected 1:21 frame passed: the
disclaimer is lower left, both fine-print lines are lower right, and no collision remains. The
scene 7 “Observations, not causes” card appears after its delayed entrance, confirmed at 1:12; its
absence at 1:10 was animation timing, not missing content.

The animation is original: geometry, typography, palette and motion were authored in
`scripts/explainer-render.mjs`; no reference artwork, branding, voice or music was copied. Numeric
scenes read the frozen JSON exports. Illustrative scenes carry a persistent disclaimer and are never
presented as policy performance or footage.

The integrated player was independently reviewed at 1440 and 390 px. The reviewer found the
explainer prominent, the native controls and poster clear, and the transcript legible, with an
unmistakable distinction from the recorded clips. The screenshot showed the sticky navigation over
part of the transcript; this is a Playwright element-capture artifact caused by scrolling beneath a
sticky header, not a page-layout overlap. Final evidence should use viewport or full-page captures
when showing that region. Explainer stills and the contact sheet are under
`evidence/screenshots/explainer-final-0.2.0-rerender/`; the final desktop/mobile player captures are
`evidence/screenshots/site-final-0.2.0-rerender/evidence-explainer-media-1440.png` and
`evidence-explainer-media-390.png`. Those media-only captures avoid the earlier sticky-header
artifact while retaining the real native controls and poster.

## 8. Remaining known limitations

- The chart intentionally shows four series at once in questions A and B. The legend, direct labels
  and table make it decodable, but it is dense; the SD bands are off by default for that reason.
- The mobile federation diagram is compact (360 × 390) and is followed directly by the phase panel;
  the diagram key moves below the panel at that width. The diagram, phase text and controls fit
  beneath the sticky header in the 390 × 844 test viewport when the stepper is aligned; the figure
  caption and full seven-phase list still require normal scrolling.
- The Netlify badge is injected by the hosting platform and can overlap the lower-right corner of the
  viewport, including short passages of text or a control depending on scroll position. It is not
  part of the site source; removing it is a hosting-plan or site-setting decision.
- The hero caption is long by design; it carries the half-pole clarification and the privacy
  statement. On mobile it sits below the abstract.
- Screenshot-based visual review used Firefox only. Automated functional and accessibility checks
  also ran in Chromium; neither replaces inspection on physical devices or other browser engines.
- The explainer was reviewed through sampled stills, a contact sheet, a complete FFmpeg decode and
  browser playback tests. The reviewing model did not watch the MP4 in real time; this is not a
  claim of real-time perceptual review.

## 9. Federation section review (2026-12-08)

The live `#federation` section was captured at 1440 × 900, 1024 × 900, 768 × 1024 and 390 × 844, and
an independent vision reviewer examined the phase states. The review confirmed three must-fix
problems: on mobile the 620 px stacked round diagram pushed the phase panel and controls far below
the fold; Back, Next and Restart all looked enabled even when disabled; and the desktop panel was only
253 px wide beside a 760 px diagram, producing cramped wrapping and a weak secondary column.

The repaired build:

- replaces the mobile round diagram with a compact 360 × 390 version, keeps the server and all five
  clients visible, and places the phase panel immediately after the diagram. At ≤640 px the diagram
  key moves below the panel so the visual, explanation and controls form one continuous unit;
- widens the desktop phase panel to 300 px and moves the single-column breakpoint from 960 to 1100 px,
  so the diagram is not squeezed at tablet widths;
- makes Play/Pause the full-width primary control, places Back, Next and Restart in one row beneath
  it, gives disabled buttons a distinct faded state and `not-allowed` cursor, disables Restart at
  phase 1, and makes Play at phase 7 restart immediately from phase 1;
- replaces the dense communication paragraph with a three-row ledger and adds direction arrowheads to
  the mobile deployment bus.

The changes preserve the accessible seven-phase list, the no-JavaScript fallback, the live region and
all scientific values. Evidence is in `evidence/screenshots/federation-review-0.2.0/`. Verification
results are in `TEST_REPORT.md` under “Federation review (2026-12-08)”. The review commit `01a0e2e`
was pushed and the live site was redeployed on 2026-12-08; live verification is recorded in
`TEST_REPORT.md`.

One issue surfaced during live verification and remains an improvement candidate: the phase text
changes length between phases, so the panel height and the control row shift vertically. A user who
clicks Pause exactly as the phase advances can miss the button; a fixed or minimum height for the
phase text would keep the controls stationary.
