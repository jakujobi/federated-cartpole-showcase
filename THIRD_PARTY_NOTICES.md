# Third-party notices

This site is built with the following open-source packages and fonts. Full licence texts are in
`licenses/`. The project's own licence — Hippocratic License 2.1 for code and CC BY 4.0 for content —
is stated at the end of this file.

## Distributed in the built site

| Component | Version | Licence | What ships |
|---|---|---|---|
| [Astro](https://astro.build/) | 5.18.2 | MIT | Build tool; its static output contains no Astro runtime client |
| [KaTeX](https://katex.org/) | 0.19.1 | MIT | Server-rendered equation HTML/CSS and font files |
| [Source Serif 4](https://github.com/adobe-fonts/source-serif) (via Fontsource) | 5.3.2 | SIL OFL 1.1 | Self-hosted WOFF2 variable font files |
| [IBM Plex Sans](https://github.com/IBM/plex) (via Fontsource) | 5.3.1 | SIL OFL 1.1 | Self-hosted WOFF2 font files |
| [IBM Plex Mono](https://github.com/IBM/plex) (via Fontsource) | 5.3.2 | SIL OFL 1.1 | Self-hosted WOFF2 font files |

Font copyright notices:

- Source Serif 4: Copyright 2014–2023 Adobe (http://www.adobe.com/), with Reserved Font Name
  “Source”. Source is a trademark of Adobe in the United States and/or other countries.
- IBM Plex Sans: Copyright 2019 IBM Corp. All rights reserved.
- IBM Plex Mono: Copyright 2017 IBM Corp. All rights reserved.

The fonts are used under the SIL Open Font License 1.1; the full text is
`licenses/OFL-1.1.txt`. The fonts are not sold separately and the reserved names are not used to
endorse this project.

KaTeX: Copyright (c) 2013–2020 Khan Academy and other contributors. Full MIT text:
`licenses/KATEX-MIT.txt`.

Astro: Copyright (c) 2021–present Astro contributors. Full MIT text:
`licenses/ASTRO-MIT.txt`.

## Development and verification only (not shipped in `dist/`)

| Component | Version | Licence |
|---|---|---|
| TypeScript | 5.9.3 | Apache-2.0 |
| Playwright (`@playwright/test`) | 1.65.2 | Apache-2.0 |
| axe-core (`@axe-core/playwright`) | 4.14.1 | MPL-2.0 |
| `@astrojs/check` | 0.9.12 | MIT |

Full texts: `licenses/TYPESCRIPT-APACHE-2.0.txt`,
`licenses/PLAYWRIGHT-APACHE-2.0.txt`, `licenses/AXE-CORE-MPL-2.0.txt`.

## Project media and data

- The two recorded MP4 clips and their poster frames were produced from the project's own recorded
  rehearsal and policy rollout. The silent explainer MP4 and poster are original vector animation
  rendered locally for this site. None is third-party footage.
- The experiment data is derived from the project's frozen matrix; it is not third-party data.
- No stock images, icon packs, CDN scripts, analytics libraries or third-party video hosts are used.

## Design references

`evidence/design/REFERENCE_NOTES.md` records public reference pages read as text for design
research. No reference page's code, images or stylesheets were copied into this site; the notes
describe patterns in prose. Short quoted fragments are captions or instruction sentences used as
evidence, not reproduced assets.

## Licence status of this repository

The project's own source code is licensed under the Hippocratic License 2.1 (`Hippocratic-2.1`);
the prose, figures, data exports and videos are licensed under CC BY 4.0. Full texts are in
`LICENSE` and `LICENSE-CONTENT`. The third-party licences above continue to apply to their
respective components.
