# SKILLS_USED.md

What design and engineering guidance was actually consulted, and how it changed the build. The full
extracts are in `evidence/design/SKILL_GUIDANCE.md`; the reference-site research is in
`evidence/design/REFERENCE_NOTES.md`.

## Method

A dedicated research agent read local skill files and public skill documentation as **text only**.
No skill script was executed, no package was installed, and no external generator produced the
design. Where a skill ships a detector or gate script (for example Impeccable's `detect`), only its
documentation was read; no detector output is claimed.

## Skills and guidance read

| Source | What was taken |
|---|---|
| **ui-taste / UIZZE** (local, Apache-2.0; adapted from Impeccable) | Read-surface discipline (“keep the reading column calm”), world-owns-the-frame, typography scale, anti-slop craft, research → polish → audit workflow, mobile-state performance, visual verification |
| **ui-ux-pro-max** (local) | Layout and interaction checklists; hierarchy, spacing and responsive-state review |
| **frontend-design** (local) | Editorial composition, type pairing, avoiding generic AI-dashboard tells |
| **web-design-guidelines** (local wrapper) | Semantic HTML, focus, contrast and motion checks |
| **Taste Skill — `design-taste-frontend`** (upstream, read as text) | “No kicker above headings” default, chart-as-contract, no gradients/glow, restraint, density rules; the kicker and legend deviations are recorded in `DESIGN.md` |
| **Impeccable** (upstream, read as text) | Anti-pattern list (generic cards, icon soup, stock gradients), spacing rhythm, typographic detail, accessibility constitution |
| **Emil Kowalski — design engineering / animation review** (read as text) | Motion only for state changes, short durations, reduced-motion fallback, no autoplay |
| **Vercel Web Interface Guidelines** (read as text) | Focus states, hit targets, form semantics, reduced motion, no layout shift |

## Rules that materially changed the site

1. **The chart is a contract, not a decoration.** Title, subtitle with units, direct labels, identical
   scales, a visible takeaway caption, an accessible description and a table fallback. This produced
   the chart caption, the “View this chart as a table” disclosure, the per-round table captions and
   the ± definition.
2. **Honesty is a design material.** Seeds, variance, round 0 as untrained, the asymmetric
   centralized baseline and the payload-accounting caveat sit next to the figures they qualify, not
   only in a closing note.
3. **No generic AI surface.** No gradients, glows, rounded card grids, emoji icons, stock art, CDN
   scripts or invented metrics. The five-poles motif is drawn SVG; the palette is paper/ink/teal/
   terracotta.
4. **Motion is user-initiated.** The stepper never autoplays; it pauses when hidden or off-screen;
   `prefers-reduced-motion` removes transitions.
5. **Accessibility is structural.** One `h1`, landmarks, skip link, visible focus, ARIA tabs with
   roving tab stops, keyboard chart inspection, native video controls, text equivalents, no
   colour-only encoding.
6. **Contrast is measured, not assumed.** `--ink-2` is 5.8:1 on paper; the terracotta series is
   4.51:1 on paper and 4.92:1 on surface; `--rule-strong` is never the sole carrier of meaning;
   inactive stepper text stays at `--ink-2` instead of being opacity-dimmed.

## Independent reviewers

- **Vision agents** (two full cycles plus a final confirmation) critiqued real Firefox captures at
  1440 and 390 px. They did not write code. Their findings and resolutions are in
  `evidence/design/CRITIQUE_01.md`, `CRITIQUE_02.md` and `DESIGN_REVIEW.md`.
- **Review agents** audited the implementation against the design research (chart contract,
  honesty, motion, contrast, semantics) and later performed the independent release review. Their
  must-fix items drove the half-pole correction, the chart caption/table, the stepper contrast fix
  and the reproduction-command clarification.

## What was not used

- No paid design tool, template, icon pack, stock image or font service.
- No external chart library, UI framework or animation library.
- No CDN, analytics, cookie banner or third-party video host.
- No generated imagery; all figures are hand-authored SVG or native video frames from the project's
  own recordings.
