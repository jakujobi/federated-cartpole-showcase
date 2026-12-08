# DESIGN.md — chosen direction

**Direction: "Research journal with an engineering bench."** Selected from two comps
(`evidence/design/comps/A-journal.html`, `B-fieldnotebook.html`).
A supplies the editorial grid, the serif voice, numbered sections and figure/caption rhythm;
B supplies the run-metadata strip and the chart-first workspace with a persistent readout.
Rejected from B: graph-paper background, rotated tape labels, double tab row, sticky split view.
Rejected from A: the small dead space above the hero figure and the colliding chart label.

## Typography

| Role | Face | Notes |
|---|---|---|
| Display, body | **Source Serif 4** (variable, opsz) | 600 for headings, 400 body, italic for the subtitle. Body measure 65ch. |
| UI, labels, captions | **IBM Plex Sans** | 400/500/600; captions 13 px. |
| Data, metadata, code | **IBM Plex Mono** | 400/500; every number that is a measurement is mono. |

Scale (7 sizes): 13 · 15 · 17 · 21 · 26 · 33 · display `clamp(2.75rem, 6vw, 4.5rem)`.
Line heights: display 1.02, body 1.55. Tracking: display −0.025em, caps +0.08em, body 0.
Two superfamilies only (Source Serif 4 + IBM Plex).

## Color (purpose-named tokens)

| Token | Value | Use |
|---|---|---|
| `--paper` | `#f6f3ec` | page ground |
| `--surface` | `#fffdf8` | figures, lab panel |
| `--ink` | `#1c1e21` | text |
| `--ink-2` | `#5a5f66` | secondary text (≥4.5:1 on paper) |
| `--rule` | `#d9d3c7` | hairlines |
| `--rule-strong` | `#b9b2a4` | control borders |
| `--accent` | `#0e6f6b` | federated series, links, one CTA |
| `--central` | `#b4531f` | centralized series, second comparison arm |
| `--badge-ink` | `#6f3212` | demo provenance badge text (7.77:1 on its ground) |
| `--badge-bg` | `#f3e2d3` | demo provenance badge ground |
| `--badge-rule` | `#dfc3ad` | demo provenance badge hairline (decorative; text carries meaning) |
| `--focus` | `#0e6f6b` | 2 px focus ring, 2 px offset |

Series encoding is never colour alone: **solid + circles = federated**, **dashed + squares =
centralized**; heterogeneous uses open markers. All chart scales start at zero; ticks are explicit.
The five pole values are Gymnasium's `length` parameter, which is the **half-pole** length; every
label and caption says so, and the geometric poles (0.64–1.32 m) are stated where the values appear.

## Grid and rhythm

- 1180 px max, 12 columns, 24 px gutter (16 px below 720 px); section numerals in column 1 on desktop.
- Vertical rhythm: sections 64 px top / 56 px bottom; figure captions 10 px under the frame.
- Section order: hero → abstract (in hero) → 01 Task → 02 Federation → 03 Experiments → 04
  Demonstrations → 05 Methods & limits → dark footer.
- The only full-bleed element is the dark closing footer; everything else respects the grid.

## Motion

Motion only for state changes (stepper phase, chart selection, control pressed). Durations 160–220 ms,
ease-out. No entrance animations, no chart draw-on, no autoplay. `prefers-reduced-motion` removes
transitions and leaves the stepper fully usable by buttons.

## Components

- **Buttons**: 2 px radius, 44 px min height, ink fill for primary, rule border for secondary.
- **Tabs** (question selector): underline-style on the paper surface, not pill-shaped; active = ink
  text + 2 px accent underline.
- **Segmented switch** (axis, N, setting): 1 px rule box, active segment = ink fill, paper text.
- **Figure frame**: 1 px rule, 2 px radius, surface fill; caption in Plex Sans 13 px with a bold
  "Figure N." lead.
- **Data table**: Plex Sans 13 px headers in small caps tracking; Plex Mono numerals, right aligned.
- **Details/summary**: native, with a custom + / − marker drawn in CSS; no ARIA inventions.

## Distinctive moves (the 20 %)

1. The recurring **five-poles** motif: five carts, five lengths, one policy — used in the hero and
   again as the heterogeneity explainer, drawn as precise SVG (no stock art).
2. **Run metadata as a designed object**: `RUN homo_N5 · SEED 42 · 20 ROUNDS · 5 CLIENTS · N=5`
   in mono with accent labels, under the explorer header and in the footer.
3. The **bench readout**: selecting a chart point prints a measured sentence, not a tooltip-only
   value — with a chart-specific data table one disclosure away and the full per-round tables below.

## Documented waivers from the design research

These are deliberate deviations, not oversights:

- **Section kickers above headings** (e.g. “Question A · heterogeneity”). They carry navigational
  and question-identity information that the heading alone does not; they are set in 11 px caps and
  do not compete with the heading.
- **Legend retained for every chart.** Direct labels carry values but not series names; the legend
  is the only place where the colour/marker key and the series name meet. Removing it for two- or
  one-series views would make the reader decode the line style from prose.
- **Chart table behind a disclosure.** The figure carries a takeaway caption and an explicit
  “View this chart as a table” disclosure; the full 21-row per-cell tables remain visible below.
  This keeps the chart band readable while preserving a table fallback for every plotted value.

## Prohibited here

Indigo/`#6366f1`, trust gradients, emoji icons, rounded cards with left accent borders, invented
metrics, filler copy, external images, CDN scripts, tracking, dark-pattern autoplay.
