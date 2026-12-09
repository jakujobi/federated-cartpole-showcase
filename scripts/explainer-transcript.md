# Explainer video: transcript and scene timing

Deliverables: `public/media/explainer.mp4` (1280x720, 24 fps, about 82 s, silent, H.264
yuv420p, `+faststart`) and `public/media/explainer-poster.jpg` (frame at t = 53 s).
Regenerate with `node scripts/explainer-render.mjs` (no network, no new dependencies).

The video has no audio. Everything on screen is text and vector animation. This file is
the complete text track, in sync with the timeline below. All numbers are read at render
time from the frozen exports in `src/data/generated/*.json`: one seed per cell, 10
evaluation episodes per point.

## Timeline (mm:ss)

### 0:00 to 0:08. Scene 1: The challenge
- Big text, swapped once: **"Balancing is a control problem"** then **"Many learners. One shared controller."**
- Visual: a cart-pole wobbles and settles upright in a damped swing, while the cart counter-slides.
- Persistent disclaimer, bottom left from near the start: `Illustrative animation, not policy performance`

### 0:08 to 0:18. Scene 2: Local fits
- Hub card: `one shared policy` / `a small MLP (hidden 128 · 128)`
- Five client cards: `Client 1..5`, each with a mini cart-pole and its real pole length
  from run het_N5: `half-pole 0.32 m`, `0.42 m`, `0.52 m`, `0.58 m`, `0.66 m`.
  The physical pole lengths are twice these half-lengths: 0.64 to 1.32 m.
- Floating badges: `w`, one per client, staggered. Each badge is the client's full updated
  weights, not a parameter difference.
- Big captions, swapped: **"Each client fits locally"** then **"One update per client fit"**
- Fine print: `pole lengths: partitions of run het_N5`

### 0:18 to 0:29. Scene 3: Step-weighted FedAvg
- Title: `Step-weighted averaging (FedAvg)`; sub: `real round-1 fit steps · run het_N5`
- Column header: `fit steps (round 1)`
- Five tiles in partition order, with real values: Client 1 `96` `17.5%`, Client 2 `91`
  `16.5%`, Client 3 `102` `18.5%`, Client 4 `126` `22.9%`, Client 5 `135` `24.5%`.
  Each tile also shows `return 19.2 / 18.2 / 20.4 / 25.2 / 27.0`, reported but not averaged.
  Bars use an honest linear scale. The shares differ by less than the layout suggests. `steps`
  are fit environment steps (sᵢ), not episodes.
- Merge node: `Σ` / `weighted average`; explanation: **`weight = client fit steps / total fit steps`**
  (equivalently, `w ← Σ (sᵢ / Σⱼ sⱼ) · wᵢ`, where sᵢ is client i's fit environment steps).
- Output tile: `updated shared policy`
- Big caption: **"Parameters average; weights = fit steps"**
- Fine print: `client returns 18.2–27.0 are reported alongside, not averaged`

### 0:29 to 0:39. Scene 4: What moves, what stays
- Left card: `5 client processes` / `deployment mode · one host`, with five chips `Client i`
  and trajectory squiggles. Right card: `server` / `averages weights` / chip `shared policy`.
- Uplink tile: `updated weights w` plus five colored dots labelled `metrics`, twice. The
  client sends full updated weights, not a parameter difference. Both uplink and downlink
  travel entirely through the gap between the client and server cards. Downlink tile:
  `new policy w`.
- Blocked dashed arrow with X, tag `stays local`.
- Big captions, three swaps: **"Updates and metrics go to the server"**, then
  **"The updated policy returns to all"**, then **"Trajectories stay local"**
- Fine print: `no privacy guarantee is claimed · one server + five client processes on one host`

### 0:39 to 0:54. Scene 5: One run, round by round (real chart)
- Title: `One run, round by round`; sub: `run het_N5 · 5 client processes · heterogeneous half-poles · server evaluation`
- Chips: `one seed` · `10 evaluation episodes` · `unsmoothed`
- Legend: `server-eval return, mean ±1 SD across evaluation episodes` · `mean per round`
- Chart: 21 observed points (rounds 0 to 20), unsmoothed, drawn progressively. The shaded
  band is **±1 SD across evaluation episodes**, not uncertainty or confidence.
- Final callout: **`88.4 ± 34.9`** at round 20. The best round was 17 at 114.2.
- Axis: y = return (steps), ticks 0 to 180; x = `federated round`, ticks 0 to 20.
- Big caption: **"The noisy path is the real run"**
- Fine print: `return = steps per episode; 500 = cap (truncation), not success`

### 0:54 to 1:06. Scene 6: Four cells, final round (real endpoints)
- Title: `Four cells, final round`; sub: `federated vs centralized · step-matched within each cell · one seed`
- Legend: `federated (final round)` (teal) · `centralized (final round)` (amber outline) ·
  `±1 SD across 10 evaluation episodes`
- Grouped bars, final-round means with ±1 SD whiskers, straight from the exports:
  - `homo · 2 local ep` (half-pole 0.5 m): fed **64.7**, central **87.2**
  - `homo · 5 local ep` (half-pole 0.5 m): fed **146.4**, central **139.3**
  - `het · 2 local ep` (half-poles 0.32–0.66 m): fed **66.6**, central **207.1**
  - `het · 5 local ep` (half-poles 0.32–0.66 m): fed **88.4**, central **183.4**
- Big caption: **"Compare within a cell, not across"**
- Fine print: `het cells: federated trains across perturbed half-poles (0.32–0.66 m); centralized on the
  standard 0.5 m half-pole · no causal claim`

### 1:06 to 1:14. Scene 7: How to read this
- Title: `How to read this`
- Cards:
  1. `One seed per cell` / `a single training run per cell, so no across-seed error bars`
  2. `±1 SD = evaluation episodes` / `spread across the 10 evaluation episodes, not across seeds`
  3. `Observations, not causes` / `step-matched within cells; nothing here is "solved"`
- Fine print: `return = steps per episode; hitting the 500-step cap is truncation, not success`

### 1:14 to 1:22. Scene 8: Close
- Big text: **"Many clients, one policy."** then **"One round at a time."** (teal)
- Visual: the balanced cart-pole with a slow pulse at the pivot.
- Fine print: `cells: homo/het × 2/5 local episodes · 5 client processes · one seed`
- Persistent disclaimer, bottom left: `Illustrative animation, not policy performance`
- Fine print: `frozen, hash-checked exports · illustrative animations are labeled`

## Label conventions used (consistency notes for the site text alternative)
- Standard deviation is always **"±1 SD across evaluation episodes"**, never "uncertainty"
  or "confidence". It spans the 10 evaluation episodes of a point, not seeds.
- Deployment was **Flower deployment mode**: one server process (SuperLink) and five client
  processes (SuperNodes), all **on one host**. This was not simulation and not five machines.
- Only **returned parameters are averaged** (step-weighted). Per-client metrics accompany
  the update and are reported, not averaged.
- Raw **trajectories stay local** in this setup. The video claims **no privacy guarantee**.
- The four-cell comparison is **step-matched within each cell**: federated and centralized
  cumulative training steps are equal per cell. **Heterogeneous environments differ across
  cells**, so cross-cell comparison is not apples-to-apples. Het cells: federated clients
  train on perturbed half-poles (0.32–0.66 m), centralized on the standard 0.5 m half-pole.
- Return = sum of per-step rewards = steps completed per episode. An episode reaching 500
  steps hits the cap (truncation), which is not a success criterion. No causal or "solved"
  claims are made anywhere.
- Scene 1, and the balancing in Scene 8, are **illustrative animations**, explicitly
  labeled. They do not depict policy performance.

## Poster
`explainer-poster.jpg` = frame at t = 53 s (scene 5 fully drawn, final callout visible).
