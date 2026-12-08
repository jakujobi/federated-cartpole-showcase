# SKILL_GUIDANCE — design skills, rubrics and the combined constitution

Project: **Federated CartPole — an interactive exploration of distributed reinforcement learning**
(John Akujobi, AIE 721 PA1 Track B). Static Astro + vanilla TypeScript/SVG, self-hosted fonts, no CDNs.
Companion file: `REFERENCE_NOTES.md` (what the reference sites actually do).

Research date: 2026-12-08. Every local file was opened with a read-only reader; every upstream file was fetched
as text from a public URL. **No skill was installed, executed or imported; no package manager or repository
clone was used.** Where a skill ships scripts (Impeccable's `detect`, taste-skill's `gate.mjs`), only the
documentation was read — no detector output exists for this project, so none is claimed.

Status vocabulary: **READ** = read in full; **PARTIAL** = only named sections/uses read; **NOT READ** = fetched
or listed but not read.

---

# A. Local skills (read-only copies on this machine)

## A1. ui-taste (UIZZE)

**Path:** `<local-skills>/ui-taste/SKILL.md`
**Stated version/source:** SKILL.md frontmatter `version: "0.3.0"`, `author: "UIZZE <business@uizze.com>"`,
`license: Apache-2.0; see LICENSE and NOTICE for third-party attribution`.
`MANIFEST.json`: `name` ui-taste, `version` `uizze-design-v14`, `designStack` 4.6.0 at commit
`8a0e198da34ebc5b936a9d5975fb7a3b1cf353b7` (Apache-2.0, adapted from `pbakaus/impeccable`; the manifest also
records Appllama origins at commit `dd5caaec3d5d50ad7fc0324da238119c6b7c3707`, MIT). `MODIFICATIONS.md` present.
**Files read (READ):** `SKILL.md`, `MANIFEST.json`, `MODIFICATIONS.md`, `reference/craft.md`,
`reference/anti-slop-craft.md`, `reference/new-work.md`, `reference/research.md`, `reference/polish.md`,
`reference/audit.md`, `reference/distill.md`, `reference/operate.md`, `reference/overdrive.md`,
`reference/image-assets.md`, `reference/mobile-state-performance.md`, `references/uizze-image-to-ui.md`,
`references/uizze-visual-verification.md`. (`reference/ios.md` and `reference/audit.native.md` were only
glimpsed via search results — not needed for a web project.)

**Condensed actionable guidance (14 rules)**

1. **Name the surface mode first.** Its modes are Persuade / Operate / **Read** / Experience. This project is a
   Read surface with an Experience figure: start from the reader's question, make location, contents and the way
   forward clear, and "keep the reading column calm and comfortably measured. Do not turn a document into a
   poster or photographed book."
2. **The world owns the frame, not the column.** Identity goes in the masthead, navigation, ground, section
   openers, code and tables; the body stays a reading face at a real measure.
3. **Measure:** a web reading measure around **65–75ch** is the starting point (not a mobile minimum).
4. **Display guardrails:** for unconstrained display text, about **6rem** and tracking no tighter than
   **-0.04em** are floor checks — verify the actual render for clipped ascenders and bad wraps.
5. **Hierarchy before containers:** use scale, weight, alignment and grouping before adding boxes; more space
   above a heading than below; tight groups, generous section separation; read computed spacing, not source intent.
6. **Contrast:** body and placeholder text normally 4.5:1, large text 3:1; tint secondary text from the ground's
   hue rather than adding neutral grey; keep semantic colour meanings stable.
7. **Motion:** "Data the user is reading never moves for style." Everything else is timing **under 300 ms, strong
   ease-out** (`cubic-bezier(0.23, 1, 0.32, 1)`; built-in curves are too weak); **never ease-in on an entrance**.
8. **Reduce Motion:** spatial motion collapses to cross-fades; the reduced path must preserve the meaning of the
   state change, not merely delete it.
9. **Anti-slop surface list:** no gradient headlines, no glass/blur decoration, no thick coloured side borders,
   no hard offset shadows outside a world that chose them, no emoji as icons, no monospace as a "technical"
   costume, no sparklines/progress rings standing in for content.
10. **Controls and states:** recognisable controls, action-specific labels, sensible focus order, keyboard
    operation, usable touch targets; exercise hover, focus, disabled, loading, empty, error, success, recovery.
11. **Audit severity:** **P0** blocks the task or risks data loss; **P1** materially impairs use or confirms an
    accessibility failure; **P2** friction with a workaround; **P3** minor polish. Health scores 0–4 only on
    request, never as a substitute for findings.
12. **Evidence discipline:** label demonstration data wherever it could be mistaken for real evidence; never
    invent benchmarks or capabilities; compare a render at the target's real dimensions and state.
13. **Copy:** plain verbs, sentence case, active voice; a control says exactly what happens; the same action keeps
    its name through the flow; errors name the problem and the recovery; empty screens invite action.
14. **Research before building:** study more than one relevant product to separate a category convention from one
    product's taste; walk the decisive steps of the journey, not just the landing view.

## A2. ui-ux-pro-max

**Path:** `<local-skills>/ui-ux-pro-max/SKILL.md`
**Stated version/source:** the skill carries no semver in its frontmatter; its data catalog records
`verifiedAt: 2026-11-04` (`data/catalog-summary.json`) and `generatedAt: 2026-08-13`
(`data/data-provenance.json`), so the palettes/typography rows below are dated, not timeless.
**Files read:** `SKILL.md`, `references/quick-reference.md`, `references/pro-rules.md`, and rows consulted in
`data/ui-reasoning.csv`, `colors.csv`, `products.csv`, `typography.csv`, `charts.csv`, `motion.csv`, `styles.csv`,
`stacks/astro.csv`, plus the two JSON metadata files. (CSV reads were row extraction, not full-file reads.)

**Condensed actionable guidance (12 rules)**

1. **For an academic/journal product it recommends the "Academic Journal" profile:** Swiss Modernism 2.0 +
   Accessible & Ethical. Its palette: deep navy `#1E3A5F`, slate `#334155`, amber accent `#B45309`, paper
   `#F8FAFC`, ink `#0F172A`, muted `#475569`, rule `#CBD5E1`.
2. **Its stated anti-patterns for that profile:** low contrast, visual clutter, motion-heavy chrome. All three are
   the failure modes of "make it look like a paper".
3. **Typography pairing #41: Crimson Pro + Atkinson Hyperlegible** (a serif reading face with a legible
   humanist sans); **#54: EB Garamond + Crimson Text**. Both fit a research publication; either is defensible
   with self-hosted files, and the sans must also cover figure labels and controls.
4. **Charts:** distinguish series with **line styles + direct labels**, not colour alone.
5. **Charts:** provide a **data-table fallback** for every chart.
6. **Charts:** keyboard focus must reveal values (focusable marks or a focus-driven readout).
7. **Charts:** gridlines low-contrast; axes carry units; animation respects reduced motion.
8. **Accessibility floor:** 4.5:1 text contrast, visible focus, labelled controls, touch targets ≥44px where the
   control is the target.
9. **Responsive:** design mobile-first; let content decide breakpoints; never hide core content on small screens.
10. **Astro:** keep the page static-first; interactive figures are islands; no CDN fonts (self-host the chosen
    pairing with `font-display: swap` and metric-compatible fallbacks).
11. **Motion:** short, purposeful, under 300 ms for UI feedback; no motion-heavy chrome around reading content.
12. **Use the catalog as a hypothesis, not an authority:** the dates show a generated catalog; verify any palette
    or pairing against the actual render and contrast measurements.

## A3. frontend-design

**Path:** `<local-skills>/frontend-design/SKILL.md`
**Stated version/source:** frontmatter `name: frontend-design`, `license: Complete terms in LICENSE.txt`
(the Anthropic-style skill; no version string).
**Status: READ** (SKILL.md; LICENSE.txt present but not a content source).

**Condensed actionable guidance (12 rules)**

1. **Act as a design lead with a point of view:** deliberate, opinionated choices about palette, typography and
   layout, specific to this brief; take one real aesthetic risk you can justify.
2. **Ground it in the subject:** name one concrete subject, its audience, and the page's single job; build with
   the brief's real content, not filler.
3. **"The hero is a thesis."** Open with the most characteristic thing in the subject's world — for this project
   that is a live CartPole episode or the fed-vs-centralized curve, not a headline and a gradient.
4. **Avoid the three current AI-default looks** (quoted because they are directly relevant):
   (1) warm cream background near `#F4F1EA` with a high-contrast serif and a terracotta accent;
   (2) near-black background with a single acid-green or vermilion accent;
   (3) a broadsheet-style layout with hairline rules, zero border-radius and dense newspaper-like columns.
   "All three are legitimate for some briefs, but they are defaults rather than choices." An "academic journal"
   site will drift into (1) or (3) unless a deliberate choice is made.
5. **Structure is information:** numbering, eyebrows, dividers and labels must encode something true; numbered
   markers only when the content is genuinely a sequence.
6. **Token plan before code:** 4–6 named hex values; 2+ type roles (a characterful display face used with
   restraint, a body face, a utility face for captions/data); a layout concept; one signature element.
7. **Spend your boldness in one place:** the signature element is the one memorable thing; everything around it
   stays quiet; cut decoration that does not serve the brief.
8. **Quality floor without announcing it:** responsive to mobile, visible keyboard focus, reduced motion respected.
9. **Motion deliberately:** one orchestrated moment beats scattered effects; extra animation is itself a signal
   of AI-generated design.
10. **Copy is design material:** write from the user's side of the screen; name things by what people control;
    active voice; an action keeps its name through the flow ("Publish" → "Published").
11. **Failure and emptiness are direction, not mood:** say what went wrong and how to fix it; errors never
    apologise and are never vague.
12. **Self-critique with renders:** screenshot and compare; "before leaving the house, remove one accessory."

## A4. web-design-guidelines (local wrapper)

**Path:** `<local-skills>/web-design-guidelines/SKILL.md`
**Stated version/source:** `metadata.author: vercel`, `metadata.version: "1.0.0"`; it is a thin wrapper that
instructs the agent to fetch `https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md`
before each review and report in `file:line` format.
**Status: READ** (the wrapper). Its actual rule set is section B4 below.

---

# B. Upstream skills (fetched as text only)

## B1. Taste Skill — `design-taste-frontend`

**Source:** https://github.com/Leonxlnx/taste-skill
**Revision:** default branch `main`; latest commit `952435f63acece7d2fcb4b4d3c1786c1c43603e0` (2026-11-26).
The skill file is `skills/taste-skill/SKILL.md`; its frontmatter `name` is `design-taste-frontend` and its
description declares **tasteskill 2.5.1**; `CHANGELOG.md` records "2.5.1 – 2026-11-07" and that 2.5.0 was
a complete rebuild of design-taste-frontend. No `design-taste-frontend/` directory exists in the repo —
the install name and the folder name differ.
**Files read:** `skills/taste-skill/SKILL.md` READ; `gate.md` READ; `motion.md` READ; `layout-v4.md` PARTIAL
(relevant sections); `system.md` PARTIAL; `README.md` PARTIAL (install/identity); `CHANGELOG.md` PARTIAL
(version entries). `copy-tells.md`, `cards.md`, `diagrams.md`, `sections.md`, `perf.md` NOT READ (fetched only).

**Context warning.** This skill builds marketing/company sites. Several of its nine house rules are wrong for a
scientific publication and must be explicitly waived (see rule 2 below); the motion, craft and gate material
does transfer.

**Condensed actionable guidance (16 rules)**

1. **Anti-slop stance:** its purpose is "professional company websites… plain copy in a voice of its own, one
   system… quiet micro-interactions, a checker and finish gate that enforce it in a real browser."
2. **House rule 1 is "No caption or description under any image, render or visual"** (credits in one footer
   line). **This rule is overridden for this project:** a research publication's figures are argued in their
   captions (see REFERENCE_NOTES). Record the waiver in the project's decision log rather than pretending the
   rule does not exist. The same applies to house rule 3 ("one section per screen"), rule 5 ("every hero enters
   once on load"), and rule 7 ("real full-colour icons").
3. **Motion tokens are fixed, not invented:** `--m-in` 150 ms (hover in), `--m-out` 120 ms (hover out),
   `--m-press` 90 ms, `--m-panel` 200 ms, `--m-close` 120 ms, `--m-slide` 240 ms; image 600 ms in / 400 ms out.
   Every hover holds its press number; all numbers live in one place.
4. **Hover in = 150 ms, hover out = 120 ms:** leaving is faster than arriving; no overshoot, no bounce.
5. **Transform and opacity only** for motion; state changes that must be legible use the press step, not a
   colour flash.
6. **Hover motion only under `@media (hover: hover) and (pointer: fine)`**; touch gets press feedback instead.
7. **Banned as AI tells:** a card or section that fades in on scroll, a fade-in on every section, parallax on
   text, scroll-jacking, random blinking.
8. **Anything still moving 5 s after it is seen gets one round pause button per panel;** a paused loop stays
   paused; a hidden tab may pause everything.
9. **Reduced motion and no-script show the finished still:** every loop, effect and scene shows its finished
   frame; marquees stand as a still row; numbers show their final text; pause buttons are hidden.
10. **Nothing may depend on script to be readable:** motion "only ever adds to a page that is readable at rest,
    without script and under reduced motion."
11. **One accent, one grey family, one shape lock:** radii/borders/shadows come from one system; emphasis inside
    the type family (weight/size), never a second decorative family.
12. **No emoji or Unicode glyphs as an icon system;** icons are drawn in one stroke and weight.
13. **The finish gate is a discipline, not a score:** its last line is exactly one of `GATE: PASS`,
    `GATE: FAIL n (round k of max)`, `GATE: OPEN n`, `GATE: QUICK n`, `GATE: SETUP`, `GATE: ERROR`, `GATE: OFF`,
    `GATE: DONE`. A FAIL must be fixed or waived; more than **5 waivers** is itself a FAIL.
14. **Checks run at 1440 and 390, plus a 320 walk:** horizontal spill (`off-viewport`), collisions (`collide`),
    tap size (`tap-size`), hidden content with scripts off (`hidden-content`), reduced-motion, loop pause.
15. **Copy lint bans stock phrasing, contrast frames, negation runs and repeated promises;** plain copy in a
    voice of its own (details in its `copy-tells.md`, which was not read).
16. **Use the parts that fit:** tokens, frequency gate, hover gating, loop pause, reduced-motion finished frame,
    no-scroll-reveal, the gate's check list; discard the marketing house rules listed in rule 2.

## B2. Impeccable

**Source:** https://github.com/pbakaus/impeccable
**Revision:** default branch `main`; latest commit `f28c8037d990fc9231c2bf7d80bd5e2bdad246dd` (2026-12-08).
Skill file: `.agent/skills/impeccable/SKILL.md`, **version 4.13.1**, Apache 2.0.
**Files read (all READ):** `SKILL.md`, `critique.md`, `critique-rubric.md`, `audit.md`, `layout.md`,
`typeset.md`, `polish.md`, `adapt.md`, `animate.md`, `mode-read.md`, `craft-floor.md`, `component-review.md`.
Not run: its `detect`/`shot`/`critique-storage` scripts (no execution allowed).

**What its SKILL.md establishes:** four surface modes (Persuade / Operate / Read / Experience) with a command
router (`critique`, `audit`, `layout`, `typeset`, `polish`, `adapt`, `animate`, `distill`, `quieter`, `bolder`,
`shape`, `harden`, `optimize`, `clarify`, …). Its one-line statement for our kind of surface:
**"On Operate and Read, ambition shows as precision and restraint."**

### How `critique` expects a reviewer to assess a page

**Method**

1. **Resolve the target** to a concrete file path or URL; prefer a source path over a dev-server URL.
2. **Two isolated assessments**, which must not see each other before synthesis:
   - **Assessment A — design review** (read source, inspect the live page when browser automation exists).
   - **Assessment B — detector + browser evidence** (deterministic scan, console findings, viewports).
   If only one context exists, the report must open with `⚠️ DEGRADED: single-context (<reason>)`.
3. **Synthesize**, do not concatenate: note where A and B agree, what the detector caught that A missed, and
   which detector findings are false positives. An empty detector result is reported with what was scanned,
   "never as clean".

**Assessment A criteria**

- **Design specificity first:** is the composition, interaction and visual language grounded in this product,
  or could an unrelated product use it unchanged? Judge this before seeing detector output.
- **Holistic design:** hierarchy, IA, emotional fit, discoverability, composition, typography, colour,
  accessibility, states, copy, edge cases.
- **Cognitive load:** its 8-item checklist — single focus; chunking (≤4 items per group); grouping; visual
  hierarchy; one thing at a time; minimal choices (≤4 visible options at a decision point); working memory;
  progressive disclosure. 0–1 failures = low, 2–3 = moderate, 4+ = high.
- **Emotional journey:** peak-end rule, valleys, reassurance at high-stakes moments.
- **Nielsen's 10 heuristics, each 0–4**, with `n/a` allowed only where the mode genuinely cannot apply
  (typically 7 Flexibility and 10 Help on Persuade/Experience), and the total renormalised (e.g. 24/32).
- **Personas:** choose 2–3 from Alex (impatient power user), Jordan (confused first-timer), Sam
  (accessibility-dependent: screen reader, keyboard, 4.5:1, 200% zoom), Riley (deliberate stress tester),
  Casey (distracted mobile user); walk each through the primary action and report specific red flags.
  For "data-heavy/analytics" it selects **Alex and Sam**; for a landing page **Jordan, Riley, Casey**.

**Severity levels**

| Level | Name | Definition | Action |
|---|---|---|---|
| P0 | Blocking | Prevents task completion entirely | Fix immediately |
| P1 | Major | Significant difficulty or confusion; WCAG AA violation | Fix before release |
| P2 | Minor | Annoyance, workaround exists | Next pass |
| P3 | Polish | Nice-to-fix, no real user impact | If time permits |

**Output format (the report it demands)**

1. **Header provenance line:** `Method: dual-agent (A: … · B: …)` or the degraded banner.
2. **Design Health Score:** a table of the 10 heuristics with score and key issue, total `/40` (or `/N` with
   n/a listed); bands 36–40 Excellent, 28–35 Good, 20–27 Acceptable, 12–19 Poor, 0–11 Critical
   (read the percentage when the maximum is lower).
3. **Design Specificity Verdict** (LLM assessment, detector summary, overlay note).
4. **Overall Impression**; **What's Working** (2–3 specific things); **Priority Issues** (3–5, each
   `[F? · P?] What / Why it matters / Fix / Suggested command`); **Persona Red Flags**; **Minor Observations**;
   **Questions to Consider**; **All Findings** table `| ID | P | H | Where | What | Fix |`.
5. **Tone rules:** be direct, specific ("the submit button", not "some elements"), say what is wrong and why it
   matters, give concrete fixes, prioritise ruthlessly, do not soften criticism.

### How `layout` expects a reviewer to assess a page

1. **Layout assessment first** (before any mechanical scan), answering with rendered or source evidence:
   - reading order (squint test: primary, secondary, major groups still identifiable in order);
   - grouping (proximity vs containers compensating);
   - rhythm (deliberate tight/generous cadence vs one spacing value repeated);
   - structure (topology matches content; repeated cards/columns genuinely equivalent);
   - density (per-region information fits use frequency and mode);
   - adaptation (narrow, intermediate, wide, zoomed, localised: what reorders, collapses, wraps, scrolls; DOM and
     focus order still agree with visual order);
   - extremes (long content, empty states, overlays, sticky elements, safe areas, small targets).
2. **Then a mechanical scan** (`detect --scope layout`), kept out of the first assessment; a clean scan cannot
   prove hierarchy or rhythm.
3. **Set the spatial thesis before editing:** the primary reading path; what belongs together and what must
   separate; what leads and what supports; intended density and spacing rhythm; how structure changes across
   containers, viewports, input modes and content extremes.
4. **Apply:** group by meaning with proximity before containers; rhythm through contrast between tight and
   generous intervals; a documented spacing scale (a 4-unit base); hierarchy follows product priority, not
   framework defaults; responsive behaviour is structural (reorder/collapse/reflow/reveal); container queries
   for repeated components; `gap` for sibling rhythm; depth only for state; optical corrections only after
   inspecting the render.
5. **Verify:** squint test still works; the path is clear at every supported size; groups hold; rhythm is
   intentional; density fits; long text/empty/localised/zoom content does not break; keyboard, touch and AT order
   agree with the visual order; no unexplained scan findings.

**Condensed actionable guidance (16 rules)**

1. **Pick the mode and obey it:** Read surface → the article reads as an article; the world owns the frame, the
   column stays calm, standard forms for code/tables/notes/figures.
2. **Measure 60–75ch** (Read mode says "about 60 to 75 characters with body text near 16px"); monospace only for
   code, parameters and small labels, never running text or headings.
3. **A role scale, not a pile of values:** the fewest roles and families that make the hierarchy unmistakable;
   combine size, weight, space and tone; adjacent roles must be distinguishable at a glance; repeated roles stay
   identical across screens and states.
4. **Line breaks:** `text-wrap: balance` on headings and short centred blocks, `text-wrap: pretty` on body;
   hard breaks only between phrases and checked at every width.
5. **Paragraph rhythm:** spacing or first-line indent, not both; line height tuned to face, width, language and
   contrast (wider measure → more leading).
6. **Light text on dark:** add a little line height, a little tracking, and one weight step if the face needs it.
7. **Only used font assets load;** metric-compatible fallbacks; no invisible text and no disruptive reflow.
8. **Contrast:** body and placeholder ≥4.5:1, large text ≥3:1; on coloured surfaces tint secondary text from the
   hue, never grey.
9. **Spacing:** more above a heading than below; tight groups, generous separation; read computed values.
10. **Motion budget:** 100–150 ms immediate feedback; 150–300 ms routine state; 300–500 ms layout/overlay/view
    transition; 500–800 ms a deliberately authored focal entrance; **exit faster than entrance**; natural
    deceleration like `cubic-bezier(0.16, 1, 0.3, 1)`; no bounce or elastic by reflex.
11. **Hover never moves the hovered element** (the pointer target must stay put): keep it still and let a child
    carry the motion; optional previews may delay on the hover state only, so leaving is not delayed.
12. **Never animate from `scale(0)`;** no `transition: all`; animate transform/opacity; `clip-path` and measured
    height are documented exceptions; don't drive child transforms via a CSS variable on a parent.
13. **Every animation needs a `prefers-reduced-motion` path with an intentional alternative** — remove or reduce
    spatial movement while keeping opacity/colour/state transitions. A global `0.01ms` kill is an audit finding.
14. **Craft-floor refusals (bans or defaults):** no kicker/eyebrow above a heading (a ban), no gradient text, no
    glass as decoration, no one-sided border bar on a rounded box, no hard offset shadow outside a neobrutalist
    world, no sparklines/progress rings as content, no monospace as costume, no emoji as icons, no same-size
    icon+heading+text card grid as the page structure, no section numbers unless the sequence is information.
15. **Theme the browser surfaces:** selection, caret, scrollbar, focus ring, underline offset, tabular numerals —
    "the cheapest signal that a page was built rather than assembled".
16. **Polish order:** broken/blocked/inaccessible → missing states → flow/hierarchy/responsive/drift → visual and
    motion inconsistencies → code cleanup; never perfect one corner while the rest sits below the bar.

**Audit dimension scores (its `audit` command):** Accessibility, Performance, Theming, Responsive Design,
Implementation Integrity, each 0–4, total /20; bands 18–20 Excellent, 14–17 Good, 10–13 Acceptable, 6–9 Poor,
0–5 Critical. Findings keep the P0–P3 scale and a `Location / Category / Impact / WCAG / Recommendation` record.

## B3. Emil Kowalski — design-engineering and animation review

**Source:** https://github.com/emilkowalski/skills
**Revision:** default branch `main`; latest commit `f2a50de0df80919bea4a498af1c7d2b38bce5ebf` (2026-12-02,
"Fix Snyk findings in fix-layout-shift"); MIT; description "Skills for Designers and Engineers".
**Files read:** `README.md` READ; `skills/emil-design-eng/SKILL.md` READ; `skills/review-animations/SKILL.md`
READ; `skills/review-animations/STANDARDS.md` READ; `skills/improve-animations/SKILL.md` READ;
`skills/improve-animations/AUDIT.md` READ; `skills/improve-animations/PLAN-TEMPLATE.md` READ.
**NOT READ (fetched only):** `skills/animate/SKILL.md`, `skills/animation-performance/SKILL.md`,
`skills/animation-vocabulary/SKILL.md`.

**How the animation review expects a reviewer to work**

- **Posture:** "senior design engineer with a brutal eye for craft… Default to flagging. Approval is earned."
  A transition that runs but is sluggish, lands from the wrong origin, fires too often or drops frames is a
  regression.
- **Ten non-negotiable standards:** justified motion; frequency-appropriate; responsive easing (never `ease-in`
  on UI); sub-300 ms UI; origin/physical correctness (`scale(0.9–0.97)`, popover origin, modals centered);
  interruptibility (transitions/springs over keyframes); GPU-only properties; accessibility (reduced motion
  gentler, not zero; hover gated); asymmetric enter/exit; cohesion with the product's personality.
- **Aggressive escalation triggers:** `transition: all`; `scale(0)` or pure-fade entrances; `ease-in`; animation
  on a keyboard shortcut or 100+/day action; UI duration >300 ms without a reason; `transform-origin: center` on
  a trigger-anchored popover; keyframes on rapidly triggered UI; layout properties animated; missing
  reduced-motion; ungated hover motion; symmetric press/release timing; everything-at-once entrances where a
  30–80 ms stagger belongs.
- **Remedial hierarchy:** delete → reduce → fix easing → fix origin/physicality → make interruptible → move to
  the GPU → asymmetric timing → polish (blur, stagger, `@starting-style`, spring) → accessibility and cohesion.
- **Required output:** a single markdown table `| Before | After | Why |` (never a "Before:/After:" list), then
  a verdict grouped by impact tier (feel-breaking regressions; missed simplifications; performance;
  interruptibility & timing; origin/physicality/cohesion; accessibility), ending in **Block** or **Approve**
  with `file:line` citations and exact values pulled from the standards.

**Condensed actionable guidance (16 rules)**

1. **Frequency gate:** 100+ times/day → no animation ever; tens/day → remove or drastically reduce; occasional
   (modals, drawers, toasts) → standard; rare/first-time → delight is allowed. Never animate keyboard-initiated
   actions.
2. **Every animation answers "why?":** spatial consistency, state indication, explanation, feedback, or
   preventing a jarring change. "It looks cool" on something seen often is not a reason.
3. **Easing decision order:** entering/exiting → `ease-out`; moving/morphing → `ease-in-out`; hover/colour →
   `ease`; constant motion → `linear`; default `ease-out`. **Never `ease-in` on UI.**
4. **Strong custom curves:** `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`;
   `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`; drawer `cubic-bezier(0.32, 0.72, 0, 1)`. Built-in CSS
   curves are too weak.
5. **Durations:** press 100–160 ms; tooltips/small popovers 125–200 ms; dropdowns 150–250 ms; modals/drawers
   200–500 ms; UI stays under 300 ms; "marketing/explanatory can be longer".
6. **Physicality:** never `scale(0)`; start at `scale(0.9–0.97)` + opacity; popovers scale from their trigger,
   modals stay centred; press feedback `scale(0.97)`.
7. **Interruptibility:** CSS transitions retarget mid-flight; keyframes restart from zero. Rapidly triggered UI
   (toasts, toggles, step controls) uses transitions or springs; `@starting-style` for entry.
8. **Asymmetric timing:** slow where the user is deciding, fast where the system responds; exit faster than enter.
9. **Performance:** transform/opacity only; `clip-path` and measured height are exceptions; `transition: all`
   is always a finding; don't recalc children via a parent CSS variable; CSS/WAAPI beat rAF under load.
10. **Stagger 30–80 ms**, non-uniform, one entrance per container, never blocking interaction.
11. **Reduced motion:** fewer and gentler, not zero — keep opacity/colour transitions that aid comprehension,
    drop movement and position changes; branch transform values in JS with the reduced-motion query.
12. **Hover gating:** `@media (hover: hover) and (pointer: fine)`; touch fires false hovers on tap.
13. **Blur to mask a crossfade:** `filter: blur(2px)` during a transition that double-exposes; keep blur <20px.
14. **Springs for gestures and "alive" elements:** Apple-style `{ type: "spring", duration: 0.5, bounce: 0.2 }`;
    keep bounce 0.1–0.3 and rare; springs keep velocity when interrupted.
15. **Always test motion at 10% speed / frame by frame and with reduced motion on;** review it the next day.
16. **Cohesion:** motion matches the component's personality (playful can bounce, a dashboard stays crisp); when
    unsure whether motion feels right, the strongest move is often to delete it.

## B4. Vercel Web Interface Guidelines

**Source:** https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md
**Revision:** repository `vercel-labs/web-interface-guidelines`, default branch `main`, latest commit
`434b7f91364665f2f733b310ec54809bf8f37937` (2026-10-05), MIT; the fetched `command.md` is 8,055 bytes
(192 lines).
**Status: READ** (full file).

**Condensed actionable guidance (16 rules)**

1. **Semantics before ARIA:** `<button>` for actions, `<a>` for navigation, `<label>`, `<table>`; icon-only
   buttons need `aria-label`; decorative icons `aria-hidden="true"`.
2. **Heading hierarchy** `h1`–`h6`; include a skip link for main content; `scroll-margin-top` on heading anchors
   (so in-page links do not land under a sticky bar).
3. **Focus:** every interactive element visible on `:focus-visible`; never `outline: none` without a replacement;
   `:focus-within` for compound controls; sticky headers must not cover the focused element.
4. **Images:** explicit `width` and `height`; `loading="lazy"` below the fold; `fetchpriority="high"` for the
   above-fold critical image.
5. **Animation:** honour `prefers-reduced-motion`; animate transform/opacity; never `transition: all`; correct
   `transform-origin`; SVG transforms on a `<g>` with `transform-box: fill-box`; animations interruptible;
   autoplay motion >5 s beside other content needs pause/stop/hide; muted decorative loops stop under reduced
   motion.
6. **Typography:** `…` not `...`; curly quotes; non-breaking spaces in units and brand names; loading states end
   with `…`; `font-variant-numeric: tabular-nums` for number columns; `text-wrap: balance`/`pretty` on headings.
7. **Content handling:** long content truncates or wraps (`min-w-0` on flex children); empty states handled, not
   broken UI.
8. **Navigation & state:** the URL reflects filters/tabs/pagination/expanded panels; navigation uses links
   (Cmd/Ctrl+click works); destructive actions get a confirmation or an undo window.
9. **Touch:** `touch-action: manipulation`; intentional tap-highlight colour; `overscroll-behavior: contain` in
   modals/drawers; gestures need tap/click and keyboard alternatives unless essential.
10. **Safe areas & layout:** full-bleed layouts use `env(safe-area-inset-*)`; avoid accidental horizontal
    scrollbars; flex/grid over JS measurement.
11. **Dark mode:** `color-scheme: dark` on `<html>`; `<meta name="theme-color">` matches the page background;
    native `<select>` gets explicit background and colour.
12. **Locale:** `Intl.DateTimeFormat` / `Intl.NumberFormat`, never hardcoded formats; `translate="no"` on brand
    names and code tokens.
13. **Copy:** active voice; title case for headings/buttons; numerals for counts; specific button labels
    ("Save API Key", not "Continue"); errors include the fix; second person.
14. **Anti-patterns to flag:** `user-scalable=no` / `maximum-scale=1`; blocking paste; `transition: all`;
    `outline-none` without a replacement; click handlers on `<div>`/`<span>`; images without dimensions;
    unlabelled inputs; icon buttons without `aria-label`; hardcoded date/number formats; `autoFocus` without
    justification; GIF where video is suitable; gesture-only actions.
15. **Review output:** group by file, `file:line` format, terse findings, no preamble; “✓ pass” where a file is
    clean.
16. **Scope note:** these are review rules, not a design direction; they are the floor under the constitution.

---

# C. Combined design constitution

Merged and de-duplicated. Each bullet is a decision this site can be checked against. Sources in brackets.

## Surface and structure

1. It is a **Read surface with Experience figures**: the document reads as a document; the world owns the
   masthead, section openers and figure frames; the reading column stays calm. [ui-taste, Impeccable]
2. **One reading column at 60–75ch**, body text 16–18px; figures break out to two wider tiers (middle ~800–900px,
   page ~1100–1200px) on a named grid; margin notes in the gutter, inline `<details>` below the breakpoint.
   [Distill, Red Blob, Impeccable]
3. **The hero is a thesis:** a working CartPole episode or the fed-vs-centralized curve, with one instruction
   sentence and a finished, legible resting state. [frontend-design, Red Blob, TF Playground]
4. **No poster, no dashboard:** no kicker/eyebrow above headings, no section numbers unless the sequence is the
   information, no card grid as the page structure, no second navigation system. [Impeccable, ui-taste]
5. **The apparatus is part of the design:** author, course, date, created/updated, how it was built, author
   contributions, references, reuse licence, code link, "how trustworthy are these charts". [Distill, Transformer
   Explainer, ciechanow.ski]

## Typography

6. **Two families, three roles:** a self-hosted serif reading face for body, a humanist sans for figure text,
   labels and controls, and a mono only for code and numeric readouts; no more. [ui-ux-pro-max, Impeccable]
7. **A fixed role scale** (display ~44–50px with tracking no tighter than -0.02em; h2 ~28–32px with a hairline
   rule; h3 ~20–22px; body 17–18px/1.65; caption 12–13px/1.5; label 11–12px uppercase-tracked).
   [Distill, Impeccable, ui-taste]
8. **Measure and leading:** 65–75ch, line height tuned to the face (1.6–1.7 for the serif); `text-wrap: balance`
   on headings, `pretty` on body; check hard breaks at 320/390/768/1440. [ui-taste, Impeccable, Vercel WIG]
9. **Numerals:** `font-variant-numeric: tabular-nums` in every table, axis tick set and counter; units with
   non-breaking spaces (`10 MB`, `500 rounds`). [Vercel WIG, Impeccable]
10. **Captions are prose, not labels:** sentence case, 12–13px, ~0.6 ink but still ≥4.5:1, unnumbered, stating
    the finding; paired figures get paired captions with identical framing. [Distill, Red Blob]
11. **Punctuation and quotes:** curly quotes, ellipsis character, sentence-case UI labels, loading states end
    with `…`. [Vercel WIG]

## Colour, surface and craft

12. **One accent, one grey family, one shape lock:** the accent marks this project's contribution (e.g. FedAvg);
    baselines are grey; the same colour means the same condition in all four experiments. [ui-taste, taste-skill]
13. **Palette from the Academic Journal profile as a hypothesis, verified:** navy ink `#1E3A5F`/`#0F172A`, slate
    `#334155`, amber `#B45309`, paper `#F8FAFC`, rule `#CBD5E1`; measure every pair for 4.5:1 / 3:1. (The
    project's chosen direction uses a different palette; see C2 for the measured reconciliation.)
    [ui-ux-pro-max]
14. **No slop surfaces:** no gradient headlines, glass/blur decoration, thick one-sided accent bars, hard offset
    shadows, emoji icons, sparkline-as-content, monospace-as-costume. [ui-taste, Impeccable, taste-skill]
15. **Theme the browser surfaces:** selection, caret, focus ring, scrollbar, underline offset, numerals — from the
    palette. [Impeccable]
16. **Avoid the two academic defaults:** cream `#F4F1EA` + serif + terracotta, and broadsheet hairlines + zero
    radius + dense newspaper columns. If the design lands there, it must be a decision with a reason.
    [frontend-design]

## Charts and figures

17. **One figure contract:** in-figure title, subtitle with units, the SVG, then the caption; the figure's
    provenance (N, seeds, rounds) in the caption or subcaption. [Observable, Distill]
18. **Chart craft:** axis labels with units; direct labels on lines; no legend for ≤3 series; identical scales in
    comparisons; low-contrast gridlines; neutral series in `currentColor`. [Observable, ui-ux-pro-max]
19. **Never colour alone:** line style + direct label + shape; a data table under `<details>` for every chart;
    `aria-label`/`aria-description` on the root SVG stating the takeaway. [ui-ux-pro-max, Observable, Vercel WIG]
20. **Controls live in the figure:** ≤4 per figure, live value beside each, defaults at the interesting state;
    step and reset next to play; a status line (round / bytes / metric) always visible. [Distill, TF Playground]
21. **Each interactive has an affordance sentence before and a "notice that…" after;** verbs are fixed (Play,
    Pause, Step, Drag, Select); words swap to tap/press on touch. [ciechanow.ski, Red Blob]
22. **Number the architecture steps** in headings and captions, one diagram state per step, with a persistent
    "you are here" marker. [Transformer Explainer, Building Blocks]

## Interaction and motion

23. **Frequency gate:** nothing animates on hover/keyboard at 100+/day; hovering is a state change, not a
    performance; no animation on page load of the reading column. [Emil, taste-skill]
24. **Motion tokens:** 150 ms in, 120 ms out, 90 ms press, 200 ms panel, 240 ms slide; strong ease-out
    `cubic-bezier(0.23, 1, 0.32, 1)`; never ease-in on an entrance; no bounce. [taste-skill, Emil, ui-taste]
25. **Transform/opacity only;** `transition: all` is banned; `clip-path` and measured height are the documented
    exceptions; interruptible transitions for anything triggered rapidly. [Emil, Impeccable]
26. **Hover gated by `(hover: hover) and (pointer: fine)`;** hover motion moves a child, never the hovered
    element; focus and press states are equally designed. [Emil, taste-skill, Impeccable]
27. **Nothing moves while reading:** no scroll reveals, no parallax on text, no scroll-jacking, no auto-playing
    loop beside prose; anything moving >5 s has a pause control and pauses offscreen. [taste-skill, Emil]
28. **Reduced motion is an alternative, not a kill:** spatial motion collapses to cross-fades/instant state,
    finished frames and final numbers remain, controls still work and nothing is hidden. [ui-taste, Emil,
    Impeccable, taste-skill]
29. **State coverage:** default, hover, focus-visible, active, disabled, loading, empty, error, success for every
    control; a 2px focus ring drawn at once; 44px targets where the control is the target (24px absolute floor).
    [Impeccable, Vercel WIG]

## Accessibility

30. **Semantics:** one `h1`, ordered headings, landmarks, `<button>`/`<a>`/`<label>`/`<table>` before ARIA, a skip
    link, `scroll-margin-top` on anchors. [Vercel WIG, Impeccable]
31. **Keyboard:** every interactive reachable and operable; visible focus; no traps; focus order agrees with
    visual order at every breakpoint; charts expose values on focus. [Impeccable, ui-ux-pro-max]
32. **Contrast:** 4.5:1 body, 3:1 large text and non-text; verify focus ring, disabled text and captions.
    [Impeccable, Vercel WIG]
33. **Alt text and alternatives:** real alt for photographs, `alt=""` for decoration, text alternative for every
    canvas/SVG figure, captions/transcripts for the two evidence videos. [Vercel WIG, ciechanow.ski gap]
34. **Zoom and reflow:** usable at 200% zoom and 320px width with no horizontal spill; text scales without layout
    breakage. [Impeccable, Vercel WIG]
35. **No hover-only information:** every hover detail has a focus/tap equivalent (the reference sites'
    commonest failure). [REFERENCE_NOTES synthesis]

## Copy, honesty and QA

36. **Copy is design material:** active voice, second person, specific labels, one name per action through the
    flow; errors name the problem and the fix; no stock phrases or hype. [frontend-design, Vercel WIG]
37. **Honesty:** a "how trustworthy are these charts" section (seeds, variance, smoothing, omissions, what the
    videos show); label demonstration data; never invent benchmarks. [Building Blocks, ui-taste]
38. **The page works without scripts:** finished charts and captions in HTML/SVG; scripts add interaction only.
    [REFERENCE_NOTES synthesis, taste-skill]
39. **Verify at 320/390/768/1024/1440, with reduced motion, with scripts off, keyboard-only, and at 200% zoom;**
    no console errors, no layout shift, no off-viewport content. [taste-skill, Impeccable, Vercel WIG]
40. **Finish gate discipline:** every FAIL fixed or waived with a written reason (max 5 waivers); the last line
    of a review is PASS / FAIL / OPEN, never a vague "looks good". [taste-skill, Impeccable, Emil]

*(40 bullets. Where sources conflict, the stricter reading wins: e.g. taste-skill's "no captions" is overridden
by the publication requirement, and Impeccable's "no section numbers" yields to a genuine step sequence in the
architecture walk-through.)*

---

## C2. Reconciliation with the project's chosen direction (`DESIGN.md`)

`DESIGN.md` already fixes a direction ("Research journal with an engineering bench": Source Serif 4 + IBM Plex
Sans/Mono, paper `#f6f3ec`, ink `#1c1e21`, accent teal `#0e6f6b`, centralized arm `#b4531f`, solid+circles vs
dashed+squares, all scales from zero, 65ch measure, 13px captions). This file does not change it; it checks it.

**What the sources confirm in that direction**

- The two-superfamily plan (serif reading face + Plex for UI/data), the 65ch measure, the 7-size role scale,
  a purpose-named token set, non-colour series encoding and zero-based axes are all patterns this research
  independently recommends (Distill, Observable, ui-ux-pro-max, Impeccable).
- 13px captions in `--ink-2` are better than Distill's 12px/60% black: measured **5.81:1** on paper.

**Measured contrast (WCAG 2.x, on `--paper` `#f6f3ec`)**

| Pair | Ratio | Verdict |
|---|---|---|
| `--ink` `#1c1e21` on paper | 15.08:1 | passes for all text |
| `--ink-2` `#5a5f66` on paper | 5.81:1 | passes for normal text |
| `--accent` `#0e6f6b` on paper | 5.41:1 | passes for text and links |
| `--central` `#b4531f` on paper | 4.51:1 | just passes for normal text; 4.92:1 on `--surface` |
| `--surface` `#fffdf8` on paper | 1.09:1 | panels are nearly the same value — the figure edge cannot carry meaning by itself |
| `--rule-strong` `#b9b2a4` on paper | 1.90:1 | **below 3:1** — do not let a border be the only boundary of an input or control |

Action from the table: keep the hairline rules decorative, but darken the border of any actual control (slider
track, select, button outline) until it reaches 3:1 against both paper and surface, or give the control a fill
and a label that identify it without the border. The 4.51:1 terracotta is legal for text but has no margin —
reserve it for the centralized series and its direct labels, not for small body copy.

**The one honest tension**

Cream paper + high-contrast serif is the family of frontend-design's AI-default look #1. What keeps this
direction from being that default is the rest of the system: teal is the primary accent, terracotta exists only
as the comparison arm, the run-metadata strip and chart-first bench come from comp B, and the encoding is
explicit rather than decorative. Keep it that way: one accent stays dominant, no third decorative hue, no
"journal costume" (no invented DOI, peer-review badge, drop caps for their own sake, or fake library stamps).
The academic identity should come from the grid, the captions and the apparatus, not from props.

**Checks to run on the built page**

- Body `line-height: 1.55` at a 65ch serif measure is on the tight side; verify long paragraphs at 390 and
  1024, and raise to 1.6 if the lines feel crowded (Impeccable: wider measure needs more leading).
- Display tracking `-0.025em` is inside the `-0.04em` floor; check the clamp at 1440 for clipped ascenders.
- `DESIGN.md` does not set a motion policy: use section C's tokens (150/120/90 ms, strong ease-out, no
  ease-in, pause for loops, reduced-motion finished frames) as the default.

# D. Not available / not read

**Local skills**

- All four requested local skills were read, including ui-taste's reference files and ui-ux-pro-max's reference
  and data files (CSV rows consulted, not every row of every CSV). `ui-taste/reference/ios.md` and
  `audit.native.md` were not read in full (native platform, out of scope).
- No local skill was executed; none of their scripts were run; no `SKILL.md` was modified.

**Upstream**

- **Taste Skill:** `copy-tells.md`, `cards.md`, `diagrams.md`, `sections.md`, `perf.md` were fetched but not read
  (out of scope for a research page). Its scripts (`gate.mjs`, `consistency.mjs`, `copy-lint.mjs`) were not run.
- **Impeccable:** all listed reference files were read; its `detect`, `shot`, `live-server`,
  `critique-storage`, `motion-capture` and `component-review` scripts were **not executed**, so no detector
  scores, screenshots, overlays or motion captures exist for this project. Its `component-review.md` (comp-led
  raster builds) was read but does not apply to a code-drawn site.
- **Emil Kowalski:** `animate/SKILL.md`, `animation-performance/SKILL.md` and `animation-vocabulary/SKILL.md`
  were fetched but not read; `animate-expo`, `apple-design`, `gestures`, `choreograph`, `mobile-native`,
  `break-ui`, `fix-layout-shift`, `learn-taste`, `pick-ui-library`, `prototype`, `remove-animations`,
  `find-animation-opportunities`, `write-swift` and `ask-*` were listed in the repo tree but not fetched.
- **Vercel WIG:** read in full at the commit above; its repository README and other files were not read.

**Reference sites (details in `REFERENCE_NOTES.md`)**

- Observable Plot's landing page returned HTTP 429 ("Vercel Security Checkpoint"); only its docs pages and
  stylesheet were read. The landing-page chart examples were not observed.
- CNN Explainer's rendered interface, TF Playground's runtime training loop and Transformer Explainer's live
  model were not observed (JS applications; no script executed). CNN Explainer is recorded as PARTIAL.
- Multimodal Neurons' article body is rendered by a bundle that was not read; only front matter, author
  contributions, review links, references and licence were observed (PARTIAL).
- Distill pages and Red Blob's canvas demos were read as source text; their runtime interactions and rendered
  pixels were not observed, so claims about motion are limited to what the markup/JS states.
- No page required authentication; no private project data was sent anywhere; only public URLs were fetched.
- Images were not copied; no long excerpts were reproduced.
