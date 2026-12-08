# CRITIQUE_02 — independent visual critique (cycle 2)

Reviewer: independent vision agent, no implementation role. Captures: `evidence-v2-*` (full page,
first viewport, chart, stepper, explorer states B/C/D at 1440 and 390). The reviewer was told that
element screenshots include the sticky header because Playwright scrolls the element into view, and
that viewport captures are authoritative for header overlap.

## Verdict

“Not quite” publication-quality at the start of the review; desktop was considered and credible, the
chart section materially improved. The remaining blockers were mobile: the federation diagram looked
incomplete and the nav overflowed without a cue.

## Previous issues

| Issue | Status |
|---|---|
| Pole half-length vs full metres | Fixed |
| Chart takeaway, table fallback, SD definition | Mostly fixed; table collapsed in captures, SD not drawn |
| Observation/Limitation side by side | Fixed on desktop; stacks on mobile |
| Communication chart framing | Fixed |
| Mobile nav and stepper contrast | Partially fixed: nav clipped “Methods”; stepper text readable |

## New findings and resolutions

1. **Mobile federation diagram looked clipped.** The capture was scrolled mid-diagram. A true
   viewport capture after clicking the nav link (`evidence-v3-federation-390.png`) shows the
   SuperLink at the top, then SuperNode 1–5; the diagram is a tall, vertically scrolling unit. No
   horizontal clipping.
2. **Stepper heading under the sticky header.** Verified with real anchor clicks; headings land
   below the header. The capture was taken after a manual scroll offset.
3. **Mobile nav overflow not discoverable.** Fixed by shortening “Experiments” to “Results” and
   “Demonstrations” to “Demos” at ≤560 px; all five links fit at 390 px.
4. **Uncertainty described but not drawn.** Added the optional “show ±1 SD band” toggle with a
   legend key and a y-scale that includes the band.
5. **Mobile first impression text-led.** Accepted: the title, question, actions and byline fit the
   first screen; the figure follows the abstract. The narrative order is deliberate.

## Smaller items

- Mobile chart tick labels small → units restored on the axis; chart remains 360 × 320 with four
  series by design.
- Endpoint labels 64.7/66.6 close → nudged apart; readable at both widths.
- Chart table disclosure small → caption and summary make it explicit; per-round tables remain
  visible below.
- Four-series density in B → accepted, with legend, direct labels, readout and table.
- Hero caption dense → carries the half-pole and privacy statements; retained.
- Mobile video section not legible in the full-page reduction → dedicated video captures and text
  equivalents exist; final check used the live page.

## Final short check (v3)

Mobile nav and federation diagram acceptable; SD band mostly clear with the lighter fill and key;
no demo-stoppers; ready for a recorded walkthrough as-is.
