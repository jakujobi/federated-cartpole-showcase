# REFERENCE_NOTES — explorable explanations and research-publication design

Project: **Federated CartPole — an interactive exploration of distributed reinforcement learning**
(John Akujobi, AIE 721 PA1 Track B). Static Astro + vanilla TypeScript/SVG, self-hosted fonts, no CDNs.
Purpose of this file: a honest record of what was read from reference sites and the concrete patterns
this site should adapt. Companion file: `SKILL_GUIDANCE.md` (design skills and the combined constitution).

Research date: 2026-12-08.

## Method and honesty statement

- Every page was fetched as **text** (curl of the public URL into an isolated `<temp>` directory) and read with a
  small HTMLParser script (`python3 -I`) that marks captions, images and form controls. CSS and JS files were
  fetched as text and read with regex extraction. No page was rendered in a browser and no downloaded script
  was executed. So: **layout statements are derived from the CSS/HTML source**, interaction statements from
  the markup, JS text and the page's own instruction sentences. Anything that only exists at runtime is marked
  as not observed.
- Status vocabulary: **READ** = the article text and its styles/scripts were read in full as text;
  **PARTIAL** = only part of the page (shell, README, docs pages, front matter) could be read, reason given;
  **NOT READ** = nothing beyond the fetch status could be read.
- No protected images were copied; figures are described, not reproduced. Short quoted fragments are
  captions or instruction sentences used as evidence.
- Raw downloads are kept outside the project in `<temporary-research-dir>/` (not part of the deliverable).

## Summary table

| # | Site | URL | Status | Observed from |
|---|------|-----|--------|---------------|
| 1 | Distill — Why Momentum Really Works | https://distill.pub/2017/momentum/ | READ (source) | HTML, `widgets.css`, `js/momentum.js`, `milestones.js`, `lib.js`, `utils.js` |
| 2 | Distill — Feature Visualization | https://distill.pub/2017/feature-visualization/ | READ (source) | HTML, `index.bundle.js` (regex only) |
| 3 | TensorFlow Playground | https://playground.tensorflow.org/ | PARTIAL | `index.html` shell, `bundle.css`, GitHub `README.md`; rendered UI not observed |
| 4 | Observable Plot | https://observablehq.com/plot/ | PARTIAL | landing page blocked (HTTP 429); docs pages read: `/what-is-plot`, `/features/plots`, `/features/accessibility`, `style.css` |
| 5 | Red Blob Games — Introduction to A* | https://www.redblobgames.com/pathfinding/a-star/introduction.html | READ (source) | HTML, `redblob_intro.js` |
| 6 | ciechanow.ski — Moon | https://ciechanow.ski/moon/ | READ (source) | HTML, `/css/base.css`, `/css/moon.css` |
| 7 | setosa.io — Image Kernels explained visually | https://setosa.io/ev/image-kernels/ | READ (source) | HTML |
| 8 | CNN Explainer (Polo Club, Georgia Tech) | https://poloclub.github.io/cnn-explainer/ | PARTIAL | HTML shell (empty body), `bundle.css`, GitHub `README.md`, arXiv abstract; rendered UI not observed |
| 9 | Transformer Explainer (Polo Club) | https://poloclub.github.io/transformer-explainer/ | READ (source) | HTML (server-rendered text), two Svelte/Tailwind CSS bundles; live model not run |
| 10 | Distill — The Building Blocks of Interpretability | https://distill.pub/2018/building-blocks/ | READ (source) | HTML |
| 11 | Distill — Multimodal Neurons in Artificial Neural Networks | https://distill.pub/2021/multimodal-neurons/ | PARTIAL | HTML shell only: title, authors, DOI, acknowledgments, author contributions, review links, references, licence. Body figures are rendered by `index.bundle.js` (not read) |
| 12 | Explorable Explanations (index) | https://explorabl.es/ | READ (index only, as instructed) | HTML |

---

## 1. Distill — Why Momentum Really Works

**URL:** https://distill.pub/2017/momentum/ — **Status: READ** (HTML, CSS, JS as text; runtime not executed)

**What the page actually does**

- A journal article, not an app. Structure: `h1` title, byline, then `h2` sections (*First Steps: Gradient
  Descent*, *Example: Polynomial Regression*, *The Dynamics of Momentum*, *Example: The Colorization Problem*,
  *The Limits of Descent*, *Momentum with Stochastic Gradients*, *Onwards and Downwards*) with `h3`
  subsections, then the scholarly apparatus: *Acknowledgments*, *Discussion and Review*, *Footnotes*,
  *References*, *Updates and Corrections*, *Citations and Reuse*.
- Layout is a named CSS grid. The stylesheet's own comment gives the system:
  `Column: 60px  Gutter: 24px  Body: 648px - 8 columns - 7 gutters  Middle: 816px  Page: 984px - 12 columns - 11 gutters`.
  Grid lines are named `screen-start/page-start/middle-start/text-start/text-end/gutter/page-end/screen-end`;
  body text sits in the 648px "body" column, medium figures in "middle" (816px), wide figures in "page" (984px),
  and `aside` margin notes go in the `gutter` column at 12px / 0.6 black.
- Typography: serif body in the Hoefler/Georgia family; `dt-article h1 { font-size: 50px; letter-spacing: -0.02em;
  font-family: HoeflerText-Regular, Cochin, Georgia, serif }`; figure text in a sans. Captions:
  `dt-article figure figcaption { color: rgba(0,0,0,0.6); font-size: 12px; line-height: 1.5em }`.
- Figure rhythm: 36 captions in one article. Captions are **unnumbered sentences**, never "Figure 3:". They
  argue, not label: *"We often think of Momentum as a means of dampening oscillations and speeding up the
  iterations… What is going on?"*, *"Note that the optimal parameters do not necessarily imply the fastest
  convergence though, only the fastest asymptotic convergence rate."* Small inline figures inside a sentence
  carry micro-captions (*"and perturbed by an external force field"*, *"which is dampened at each step"*).
  Paired figures carry paired captions (*"Convergence rate, Momentum"* / *"Convergence rate, Gradient Descent"*).
- Interactive controls are **inside the figure**: the hero is
  `<figure style="position:relative; width:984px; height:400px;">` with `#sliderAlpha` at `left:20px; top:320px`,
  `#sliderBeta` at `left:280px`, and `figcaption#Bananacaption` at `left:540px; width:420px`. Slider, output and
  caption share one 984px band; the controls sit under the plot they change, the caption to their right.
- Motion: the hero contour plot animates on load and re-animates when a slider moves (from the JS text). The
  HTML/CSS contain **no `prefers-reduced-motion` rule**.
- Citation UI: hover boxes for citations and footnotes (`dt-cite`, `dt-fn`) keep the reading column unbroken.

**What works**

- A reader can read it as a paper and ignore every slider; the static figures plus captions carry the argument.
- The grid gives three honest widths (body / middle / page), so a figure is exactly as wide as it needs to be.
- Captions state the takeaway; a professor skimming captions still gets the paper.
- Provenance and review are visible (Discussion and Review, Updates and Corrections, Citations and Reuse).

**What does not**

- 12px captions at 60% black are below the 4.5:1 contrast a modern accessibility pass expects.
- The hero depends on JS and fixed pixel positions (984x400) — brittle below desktop widths.
- No reduced-motion alternative; an animated hero cannot be stopped.
- Fixed `font-size: 50px` title, no fluid type.

**Patterns to adapt for Federated CartPole**

1. Three named widths on one grid (text / middle figure / page figure) with margin notes in the gutter.
2. Unnumbered, sentence-style captions that state the finding, with paired captions for paired figures
   (fed vs centralized).
3. Controls inside the figure band, directly under the plot, with the live value next to each slider.
4. The scholarly tail: author contributions, "How trustworthy", references, reuse/licence, updates.

## 2. Distill — Feature Visualization

**URL:** https://distill.pub/2017/feature-visualization/ — **Status: READ** (HTML as text; bundle only via regex)

**What the page actually does**

- Same Distill template as above; the grid at ≥1180px is spelled out in the CSS:
  `[screen-start] 1fr [page-start kicker-start] 60px [middle-start] 60px [text-start kicker-end] 60px × 8
  [text-end gutter-start] 60px [middle-end] 60px [page-end gutter-end] 1fr [screen-end]`.
  `aside { grid-column: gutter; font-size: 12px; line-height: 1.6em; color: rgba(0,0,0,0.6) }`.
- Type scale from the CSS: `d-title h1 { font-size: 50px; font-weight: 700 }`;
  `d-article h2 { font-weight: 600; font-size: 36px; border-bottom: 1px solid rgba(0,0,0,0.1); padding-bottom: 1rem }`;
  `d-article { font-size: 1.06rem; line-height: 1.7em }` at 1024px. Section rules are hairlines at 10% black.
- Figure rhythm: 47 captions, 33 images. Captions are terse labels that still carry provenance:
  *"Simple Optimization"*, *"Dataset examples"*, *"Optimization with diversity. Layer mixed4a, Unit 143"*,
  *"Starting from random noise, we optimize an image to activate a particular neuron (layer mixed4a, unit 11)."*
  Side-by-side pairs contrast a method's output with dataset examples under matching captions.
- Margin notes define terms inline (e.g. the note on "Attribution": a paragraph in the gutter).
- Headings: `h2` for the argument steps, `h3` for sub-steps; appendix and "Additional Resources" follow the conclusion.
- Interactivity: the bundle defines hover classes for its sprites/example grids (`hover_class`, `hover_scale`);
  no tooltip code was found and the runtime was not exercised. The article's argument does not depend on hovering.
  **No `prefers-reduced-motion`** in the HTML.

**What works**

- Every figure says which layer/unit it shows — provenance in the caption, so a reader can check claims.
- Comparison pairs (optimization vs dataset examples) use the same frame size, so differences are visual, not textual.
- The conclusion is followed by the full apparatus; a grader can trace every claim.

**What does not**

- Dense image grids rely on hover for detail; nothing is keyboard-reachable in the markup.
- Caption contrast and size as in Momentum (12px, 60% black).
- Long article with no in-page table of contents in the markup.

**Patterns to adapt**

1. Put run provenance (N, seeds, rounds, metric) in the caption or subcaption of every results figure.
2. Pair "what we did" with "what it produced" in two equal frames under one caption.
3. Hairline rule under each `h2` to mark a new argument step.

## 3. TensorFlow Playground

**URL:** https://playground.tensorflow.org/ — **Status: PARTIAL.** Read: the `index.html` shell, `bundle.css`,
and the GitHub README (TypeScript + d3.js; "This is not an official Google product"; master commit
`02469bd37517`, 2022-06-06). Not observed: the rendered UI and the training loop, because the page is a
JS application and no script was executed.

**What the page does (from source)**

- `<meta name="viewport" content="width=1024">` — it declares itself a fixed-width desktop tool, not a document.
- Material Design tokens: Roboto 14px/20px, primary `#3f51b5`, accent `#ff4081`; data tables and controls are
  dense form elements (radio groups, selects, range inputs with numeric readouts).
- The classic layout (known from the project's README and the shell's element ids): a left column of dataset
  and feature controls, a centre network diagram with layer neurons, a right column with the loss chart,
  a heatmap of the output, and a play/pause/step/reset toolbar with epoch and loss counters.

**What works (as a design pattern)**

- The interactive is the page; the reader's first action is "play", and the state (epoch, loss) is always visible.
- "Hover to see it larger" on neuron outputs: detail on demand without leaving the overview.
- A visible counter pair (epoch / loss) that makes progress legible without reading the chart.

**What does not**

- Fixed 1024px viewport meta: unusable on phones without zooming out.
- Controls are a panel of equals: no prose tells a first-time user what to try first.
- No `prefers-reduced-motion` in `bundle.css`; the loss chart and heatmap animate continuously during training.
- Colour encodes class and activation value with no non-colour alternative.

**Patterns to adapt**

1. A persistent status line (round / communication round / bytes so far) next to every running figure.
2. Step and reset buttons next to play; the figure must also show a finished, readable state when paused.
3. Avoid its failures: no fixed-width viewport, no hover-only detail, every animation pausable.

## 4. Observable Plot

**URL:** https://observablehq.com/plot/ — **Status: PARTIAL.** The landing page returned HTTP 429
("Vercel Security Checkpoint") to curl and to the fetch tool; a second fetch tool returned only the headline
and the section headings. The chart examples on the landing page were therefore **not observed**. Read instead:
the documentation pages `https://observablehq.github.io/plot/what-is-plot/`, `/features/plots`,
`/features/accessibility` (docs version 0.6.19; `main` commit `62218fd24dfe`, 2026-12-03) and the docs `style.css`.

**What the docs describe (figure doctrine)**

- A figure is `figure` > `h2` title > `h3` subtitle > the SVG > `figcaption`. The title says what is plotted,
  the subtitle carries units or the slice, and the caption tells the reader *what is interesting*.
- Marks inherit `currentColor`, so a chart takes the text colour of its context and stays legible on any ground.
- Sliders are labelled with live values; the value is printed next to the control, not only in the chart.
- Accessibility: `ariaLabel` / `ariaDescription` on the root SVG (default null — the author must set them);
  marks generate an `aria-label` automatically including the mark type; axis and grid marks include the scale.
- The docs stylesheet contains six `prefers-reduced-motion` rules, but they are a framework-level global
  kill (`transition-duration: 0s !important; animation-duration: 1ms !important`) plus DocSearch rules —
  not a chart-level alternative.

**What works**

- The title/subtitle/caption triad is a compact, repeatable contract for every chart on a page.
- `currentColor` marks make a small-multiple grid visually consistent with no palette work.
- Explicit, documented ARIA hooks for every mark.

**What does not**

- Landing page unreadable to a plain HTTP client (checkpoint), so no observation of the real figure rhythm.
- Reduced motion handled as a kill switch rather than an alternative.

**Patterns to adapt**

1. Adopt the figure contract: in-figure title (`h3` on our page), subtitle with units, SVG, caption.
2. Set `aria-label`/`aria-description` on every chart's root SVG with the takeaway, not "chart".
3. Live values beside sliders; `currentColor` for the neutral series so charts sit in the page's ink.

## 5. Red Blob Games — Introduction to the A* Algorithm

**URL:** https://www.redblobgames.com/pathfinding/a-star/introduction.html — **Status: READ** (HTML, JS text)

**What the page actually does**

- A long tutorial with `h2` sections per idea (*Representing the map*, *Breadth First Search*, *Early exit*,
  *Movement costs*, *Heuristic search*, *The A\* algorithm*, *More*), each with an anchor link.
- Fluid type derived from a target line length:
  `--body-linelen: 66; --font-size: calc(var(--body-flex) / (var(--body-linelen) / 2)); --line-height: calc(1.5 * var(--font-size))`
  with `--body-minmargin: 2.25rem`, `--body-max: 41.25rem`; margins are line-height multiples.
- Captions: `figcaption { font-size: .75em; line-height: 1.1; text-align: center }` with `text-wrap: balance`;
  13 captions, all short labels: *"Without early exit"* / *"With early exit"*, *"Number of steps"* / *"Distance"*,
  *"Breadth First Search"* / *"Dijkstra's Algorithm"* / *"Greedy Best-First Search"* / *"A\* Search"*. Figures come
  in pairs or runs with identical framing; the caption names only the condition that changed.
- The hero interactive precedes the explanation: *"Move the blob (start point) and cross (end point) to see
  the shortest path found by the A\* Algorithm:"*
- Instruction sentences precede every animation and use the same verbs:
  *"Start the animation to see how the frontier expands →→"*, *"Step through to see the expansion process:"*,
  *"Drag the … around see how the frontier stops expanding as soon as it reaches…"*.
- Inline hover buttons embedded in sentences mutate an adjacent figure:
  *"It doesn't know the difference between this map and `<button class="hover" id="show-graphs1-different-map">`"*,
  *"Output: The path found by A\* is `<button class="hover" id="show-graphs1-path-trace">` made of graph nodes…"*.
  Small inline SVG icons stand in for nouns inside prose.
- Metadata is explicit: *"Created 26 May 2014, updated Aug 2014, Feb 2016, Jun 2016, Jun 2020, Jul 2023"* in the
  header, and a footer *"Created 26 May 2014 with the help of conrec.js; map sprites from …; Last modified: 29 Sep 2026"*.
- No `prefers-reduced-motion` in the HTML; animations are user-started (→→ buttons) rather than autoplay.

**What works**

- Reader-controlled pacing: nothing moves until the reader starts it; "Step through" is offered next to "Start".
- Comparison figures with one-word captions force the reader to look at the difference, not read about it.
- A visible revision history makes a 12-year-old page trustworthy.

**What does not**

- Hover-only inline buttons (no keyboard alternative in the markup).
- 0.75em captions with line-height 1.1 are tight for long captions.
- Centered captions under wide figures drift from the left reading edge.

**Patterns to adapt**

1. One instruction sentence per figure, with a consistent verb set: *Play / Step / Drag / Select*.
2. Paired figures with identical scales and one-word captions for fed vs centralized, homogeneous vs heterogeneous.
3. Visible "Created / updated" line and a "How this was made" footer with the stack and the data source.
4. Inline hover words in prose that light up the figure they refer to (keyboard-focusable in our version).

## 6. ciechanow.ski — Moon

**URL:** https://ciechanow.ski/moon/ — **Status: READ** (HTML, `/css/base.css`, `/css/moon.css`)

**What the page actually does**

- A personal long-form article with `h1` sections and anchor links (*Motion in Space*, *Moon and Earth*,
  *Eyes on the Heavens*, *Gravity at Scale*, *Moon, Earth, and Sun*, *Sunlight*, *Lunar Surface*,
  *Lunar Brightness*, *Further Reading*, *Final Words*). Body column about 44rem; Inter / IBM Plex Sans.
- Every demonstration is introduced by an **affordance sentence** that names the input and the payoff:
  *"You can drag it around to change your point of view, and you can also use the slider to control the date and time:"*,
  *"You can drag the twobodies around, and you can also change their masses using the sliders below:"*,
  *"Notice that I'm drawing a ghost trail behind the moving planet, making it easier to track its motion."*,
  *"Watch how the path of the camera in space changes as you reposition it with the slider:"*.
- Then a **"Notice that…"** sentence after the demo points at the phenomenon the reader should have seen.
- Pointer words are swapped by input type: the text contains *"clicktap the button in the corner"* — the markup
  ships both `click_word` and `tap_word` spans and CSS `@media (hover: none)` shows the right one.
- Static images are only photographs with real alt text (*"Buzz Aldrin's footprint"*, *"Opposition effect on the Moon"*,
  *"Earthrise"*); anchor icons are `alt=""`. Demos are canvas elements, so they carry no captions.
- No `prefers-reduced-motion` in base.css or moon.css.

**What works**

- The drag/slider/notice rhythm: say what to do, let them do it, tell them what they just saw.
- Every demo is in the prose flow, never in a separate "playground" section.
- Input-aware copy ("click" vs "tap") is a small honesty detail that costs one media query.

**What does not**

- Canvas demos have no text alternative; a screen-reader user gets nothing from them.
- No pause control for continuously orbiting demos (observable from the markup).
- No captions, so skimming does not work as well as on Distill.

**Patterns to adapt**

1. Before/after pair: an instruction sentence before each interactive figure, a "Notice that…" sentence after it.
2. Swap instruction words for touch ("tap" / "press") via `@media (hover: none)`.
3. Demos inside the prose, at the reading width or the page width, not in a settings panel.

## 7. setosa.io — Image Kernels explained visually

**URL:** https://setosa.io/ev/image-kernels/ — **Status: READ** (HTML)

**What the page actually does**

- A short explainer by Victor Powell under the "Explained Visually" label: a definition paragraph, then
  prose interleaved with demos. The current kernel name is injected into the sentence itself
  (*"Let's walk through applying the following 3x3 {{selectedKernel}} kernel to the image of a face from above."*),
  so the text tracks the control.
- Instruction sentence: *"Hover over a pixel on either image to see how its value is computed."*
  Edge case explained in prose (*"One subtlety of this process is what to do along the edges of the image… In this demo, we've instead ignored those values by making them black."*).
- A playground with a kernel matrix of number inputs (`min=-10 max=10 step=0.1`), a kernel `<select>`, image
  upload and live video. One-line explanations per kernel follow (*"The identity kernel leaves the image unchanged. How boring!"*).
- No captions at all; a mailing-list form and Disqus comments at the end. No `prefers-reduced-motion`.

**What works**

- The prose names the live state, so changing the select changes the sentence — text and control agree.
- Each kernel gets one sentence of interpretation right after the control.
- Edge cases (image borders) are disclosed instead of hidden.

**What does not**

- Hover is the only way to inspect a pixel; no keyboard or tap alternative in the markup.
- No captions and no provenance; it reads as a blog post, not a publication.

**Patterns to adapt**

1. Sentence that names the current selection (e.g. "This chart shows N = {{n}} clients over {{rounds}} rounds").
2. One-sentence interpretation under each control that changes the view.
3. Disclose the edge case in the caption (what is smoothed, what is cut off, which seeds are omitted).

## 8. CNN Explainer

**URL:** https://poloclub.github.io/cnn-explainer/ — **Status: PARTIAL.** Read: the HTML shell (empty body —
a pure JS app), `bundle.css`, the GitHub README ("An interactive visualization system designed to help
non-experts learn about Convolutional Neural Networks", IEEE TVCG 2020, MIT licence, arXiv 2004.15004).
**Not observed:** the rendered interface, its layout, captions and interactions. `bundle.css` has no
`prefers-reduced-motion`.

**What can be said**

- It is an application, not an article: the body is populated by script; nothing is readable without JS.
- The published framing (from the README) is progressive detail: overview first, detail on demand.

**Patterns to adapt**

1. Only the negative one: our page must be readable with scripts disabled (finished charts and captions in the
   HTML/SVG), which this site is not.

## 9. Transformer Explainer

**URL:** https://poloclub.github.io/transformer-explainer/ — **Status: READ** (server-rendered HTML text and
two CSS bundles; the live GPT-2 model and the attention-map interactions were not run)

**What the page actually does**

- Two layers: a tool at the top (examples button, **Generate**, a **Temperature** slider `min=0 max=17 step=1`
  shown as `0.8`, a **Sampling** slider, **Top-k / Top-p** radios) and an article below it that explains the
  architecture step by step.
- The article uses **numbered step headings**: *What is a Transformer?* > *Transformer Architecture* > *Embedding*
  > *Step 1: Tokenization*, *Step 2. Token Embedding*, *Step 3. Positional Encoding*, *Step 4. Final Embedding*;
  *Transformer Block* > *Multi-Head Self-Attention* > *Step 1: Query, Key, and Value Matrices* … *Step 4: Output
  and Concatenation*; *MLP*; *Output Probabilities*; *Auxiliary Architectural Features* (Layer Normalization,
  Dropout, Residual Connections).
- An explicit **Interactive Features** section lists what the reader can do, each with its payoff:
  *"Hover over tokens to highlight their attention weights and explore how the model captures context…"*,
  *"Use temperature slider to control the randomness of the model's predictions."*
- Honest implementation notes: *"features a live GPT-2 (small) model running directly in the browser… converted
  to ONNX Runtime"*, Svelte front end; a *Video Tutorial*; *Who developed*.
- Styling: Tailwind-style utility classes, purple accents (`text-purple-600`), dark-mode variants on controls.
  No `prefers-reduced-motion` in the two CSS bundles.

**What works**

- Numbered steps with one figure per step make a complex pipeline walkable.
- An explicit list of interactions with their payoffs; an "implemented with" note builds trust.

**What does not**

- Tool and article compete on the first screen; the prose starts below a dense control panel.
- Hover-only attention highlighting; no non-colour encoding.

**Patterns to adapt**

1. Step-through architecture diagram: number each step in the heading, show one diagram per step, and keep a
   persistent "you are here" marker in the full diagram.
2. A short "What you can do here" list near the top, each item a verb plus a payoff.
3. "How this was built" paragraph naming the stack and what runs in the browser.

## 10. Distill — The Building Blocks of Interpretability

**URL:** https://distill.pub/2018/building-blocks/ — **Status: READ** (HTML text)

**What the page actually does**

- Distill template again; `h2` sections *Making Sense of Hidden Layers*, *What Does the Network See?*,
  *How Are Concepts Assembled?*, *Making Things Human-Scale*, *The Space of Interpretability Interfaces*,
  **How Trustworthy Are These Interfaces?**, *Conclusion & Future Work*.
- Captions include numbered steps: *"1. Feature visualization"*, *"2. Filter by output attribution"*,
  *"3. Drill down on hover"* — a procedure is captioned as a sequence.
- Hover is explained in the prose as an operation: *"On hover, we update the legend to depict attribution to the
  output classes"*, *"On hover, additional saliency maps mask the hidden layers"*.
- A caption flags the honesty section up front: *"Our interfaces are speculative and one might wonder how
  reliable they are. Rather than address this point piecemeal, we dedicate a section to it at the end of the article."*
- The trustworthiness section names concrete concerns (poly-semantic neurons, unreliable attribution,
  path-dependence) and a criterion: *"a key marker of trustworthiness will be interfaces that do not mislead."*

**What works**

- The article tells the reader in advance that it will question its own figures, then does.
- Procedures captioned as numbered steps; interaction named as an operation with a visible result.

**What does not**

- Hover carries real information with no alternative in the markup.

**Patterns to adapt**

1. A dedicated "How trustworthy are these charts?" section (seeds, variance, what is not shown).
2. Caption a procedure as numbered steps for the FedAvg round diagram.
3. Flag the honesty section in the first figure's caption.

## 11. Distill — Multimodal Neurons in Artificial Neural Networks

**URL:** https://distill.pub/2021/multimodal-neurons/ — **Status: PARTIAL.** Read: the HTML shell — title,
authors and affiliations, *Published March 4, 2021*, DOI `10.23915/distill.00030`, acknowledgments, **author
contributions** (one paragraph per person: *"Gabriel Goh: Research lead…"*, *"Chris Olah: …setting the stylistic tone"*),
discussion links (*Review 1–3 - Anonymous* on GitHub), references, and the reuse statement (*"Diagrams and text
are licensed under Creative Commons Attribution CC-BY 4.0…"*). The article body and figures are produced by
`index.bundle.js`, which was not read; nothing is claimed about them.

**Patterns to adapt**

1. An author-contribution paragraph (for a one-author project: a "what I did / what Flower provided / what was
   generated by tooling" statement).
2. Published date, DOI-or-course-code, and a reuse licence line in the footer.

## 12. Explorable Explanations (index)

**URL:** https://explorabl.es/ — **Status: READ (index only, as instructed)**

**What the page does:** a one-screen hub with a thesis paragraph (*"Lion cubs play-fight to learn social skills…"*),
three random explorables (*"Check out these 3 random Explorables"*), subject hubs, a "see everything on one
page" link (*ALL OF IT*), and *"this website is open sauce"* with a code link. **Pattern to adapt:** the
"everything on one page" affordance — a compact index of all figures at the end, each linking to its section.

---

## Synthesis — rules for Federated CartPole

These rules are derived from the sites above and are the ones the build should follow. (Typography, motion and
accessibility numbers are merged with the skills in `SKILL_GUIDANCE.md`, section C.)

1. **Be a document that contains figures, not an app that contains text.** One reading column of 60–75
   characters on a named grid with three widths (text, middle figure, page figure); margin notes in the gutter
   on wide screens, inline `<details>` on narrow ones (Distill ×3, ciechanow.ski).
2. **Open with a working figure and one instruction sentence.** The first screen shows the simplest live
   view (a CartPole episode or the fed-vs-centralized learning curve) with *"Press play / step to see…"*,
   and it must already be legible and finished before anyone touches it (Red Blob, TF Playground).
3. **Captions are prose that states the finding**, unnumbered, with provenance: what is plotted, which runs
   (N, seeds, rounds), and what to notice. Paired figures get paired captions with identical framing
   (Distill ×3, Red Blob).
4. **Controls live inside the figure they change**, directly under or beside the output, each with a live value,
   at most four per figure, defaults set to the interesting state (Distill, Observable, ciechanow.ski).
5. **Every interactive gets an affordance sentence before and a "notice that…" after.** Verb set is fixed:
   Play, Pause, Step, Drag, Select. Words swap to tap/press on touch (ciechanow.ski, Red Blob).
6. **Charts follow one contract:** in-figure title, subtitle with units, axis labels with units, direct labels
   on lines, no legend when ≤3 series, neutral series in the page ink, accent for the contribution
   (Observable, Distill).
7. **Every chart has a text alternative:** `aria-label` with the takeaway on the root SVG, a data table under
   `<details>`, and line style + labels so colour is never the only channel (Observable accessibility docs).
8. **Number the steps of the architecture walk-through** in headings and captions, one diagram state per step,
   with a persistent "you are here" marker in the overview (Transformer Explainer, Building Blocks).
9. **Include an explicit "How trustworthy are these charts?" section** — seeds, variance, what is smoothed or
   omitted, what the evidence videos do and do not show — and flag it in the first figure caption (Building Blocks).
10. **Nothing moves while someone reads.** All animation is user-started and pausable; loops pause when
    offscreen; reduced motion shows finished frames and keeps every control (Red Blob's start buttons;
    none of the reference sites do this well, so it is an opportunity).
11. **Publish the apparatus:** author, course, date, "created / updated", what was built with, what runs in the
    browser, author contributions, references, reuse licence, and a link to the code (Distill ×4, ciechanow.ski,
    Transformer Explainer).
12. **Reads without scripts.** The finished chart and its caption are in the HTML/SVG; scripts add interaction
    only. This is where TF Playground and CNN Explainer fail and Distill succeeds.
