# CRITIQUE_01 — independent visual critique (cycle 1)

Reviewer: independent vision agent, no implementation role. Captures: `evidence-v1-*` (desktop 1440,
mobile 390, explorer states B/C/D). Full response was transcribed into the coordinator's notes; this
is the durable record.

## Verdict

“A carefully written student research explainer, not yet a publication-quality interactive research
page.” The warm paper, serif/sans/mono system and honest limitations were working. The biggest gap:
the figures did not make the evidence self-auditing — what each quantity summarized, what ± meant,
and how much confidence to place in a comparison were left to inference.

## Top issues and resolutions

1. **Mobile hero collision.** The capture showed the sticky header over the title and nav. On
   inspection this was an element-screenshot artifact: Playwright scrolls the hero under the sticky
   header. True viewport captures (`evidence-v1-viewport-top-390.png`) showed a clean first screen.
   No layout change; the nav was still cramped and was later shortened.
2. **Chart endpoint labels crowded; four series dense on mobile.** Endpoint labels were already
   nudged apart; the mobile chart was legible but dense. Resolved by defining the statistic, adding
   a takeaway caption and table, and later an optional SD band. The four-series density is accepted
   and documented.
3. **± was undefined.** Resolved: “mean of 10 evaluation episodes; ± is 1 SD” in every subtitle,
   readout and table caption.
4. **Dead zone below the chart.** Observation and Limitation occupied only the left half. Resolved
   with a two-column note grid (Observation left, Limitation right) that stacks on mobile.
5. **Sticky header appeared to obscure headings.** Verified with real anchor clicks: headings land
   84 px (desktop) and 81 px (mobile) below the header. Capture artifact; no change.

## Smaller items

- Mobile nav cramped → short labels at ≤560 px.
- Hero course framing prominent → retained; it is the assignment context.
- Hero abstract long → retained; it states the research question and the one-seed scope.
- Fleet caption dense → half-pole clarification added; values remain in the caption and figure.
- Payload chart could look more impressive than it is → retitled and captioned as accounting.
- Mobile table handling → summary table scrolls with a visible hint; per-round tables scroll.
- Dark video panels interrupt the paper system → kept as evidence objects with matched captions.
- Repeated observation/limitation pattern → kept for result figures only.

## Preserve

Warm paper and restrained palette; serif display with sans/mono utility text; colour plus
line/marker encoding; the explanatory narrative; candid limitations; the explicit payload
accounting caveat.
