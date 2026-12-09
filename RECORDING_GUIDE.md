# Recording guide — walkthrough and explainer

This guide preserves the existing 6–7 minute narrated walkthrough and documents the eight-scene
explainer from `scripts/explainer-transcript.md`. The rendered `public/media/explainer.mp4` is silent,
82.000 seconds (1,968 frames), 1280×720 at 24 fps, H.264 High/yuv420p, with no audio; file size is
2,788,335 bytes. The poster `public/media/explainer-poster.jpg` is 52,166 bytes. Full decode passed.
Visual and scientific reviews found fixes, which were applied: use “updated” rather than “improved,”
identify exact half-pole lengths, and show all four comparison values. Final site verification is
recorded in `TEST_REPORT.md`; the local 0.2.0 candidate is not the current live deployment. The
existing three recorded clips remain distinct from the illustrative animation.

## The background, in plain language

Three ideas to have in your head before the script starts: the task and policy appear in Section 01,
and the four experiment cells are compared in Section 03.

- **CartPole** is the classic control toy: a pole is hinged on a cart that can only push left or
  right. Each step scores one point, including the step that ends an episode. The episode ends when
  the pole tips past twelve degrees, the cart leaves the track, or 500 steps are reached. The
  “return” is the episode length, so 500 is the ceiling, and an untrained policy lasts about twenty.
- **The policy** is the small neural network that decides left or right from four numbers (cart
  position, cart velocity, pole angle, pole angular velocity): two hidden layers of 128, 17,410
  parameters. It is trained with REINFORCE, and actions are sampled rather than always taking the
  best one — which is why a return is a random variable and episode-to-episode spread is often
  40–70 points.
- **The cells** are the four runs of the experiment matrix: two fleet settings — homogeneous (every
  client on the standard 0.5 m half-pole) or heterogeneous (half-poles 0.32–0.66 m, Figure 1) —
  crossed with N = 2 or N = 5 local episodes per client per round. One seed per cell, twenty rounds,
  and the server always evaluates on the standard pole.

## Explainer video — eight-scene timeline

The transcript provides the full text track and scene timing. The rendered video is
`public/media/explainer.mp4`: 82.000 seconds, 1,968 frames, 1280×720 at 24 fps, H.264 High profile,
yuv420p, no audio, 2,788,335 bytes. Full decode passed. The poster is
`public/media/explainer-poster.jpg` (52,166 bytes), specified as the frame at 53 seconds. The local
site presents the explainer before the two existing recorded demonstrations. It is an original
illustrative animation, not a policy rollout or an edited replay; the existing clips remain separate
recorded demonstrations with their own captions and factual limits.

| Time | Scene | Content and review notes |
|---|---|---|
| 0:00–0:08 | The challenge | Illustrative balancing animation, explicitly labeled as not policy performance; title moves from the control problem to many learners and one shared controller. Review wording uses “updated shared policy,” not “improved policy.” |
| 0:08–0:18 | Local fits | Shared small MLP and five client cards; values 0.32, 0.42, 0.52, 0.58, 0.66 m are **half-pole** lengths from `het_N5` (physical pole lengths 0.64–1.32 m). |
| 0:18–0:29 | Step-weighted FedAvg | Round-1 fit-step weights and weighted parameter average; ensure returns are labeled reported, not averaged, and steps are fit environment steps, not episodes. |
| 0:29–0:39 | What moves, what stays | Flower **deployment mode**: one server and five client processes on one host; parameters and metrics travel, trajectories stay local. No privacy guarantee is claimed. |
| 0:39–0:54 | One run, round by round | Real `het_N5` server-evaluation series, one seed, 10 episodes, unsmoothed; ±1 SD is across evaluation episodes, not confidence or across-seed uncertainty. Final 88.4 ± 34.9; best round 17 at 114.2. |
| 0:54–1:06 | Four cells, final round | Federated vs centralized endpoints, step-matched within each cell. Show all four pairs: `homo · 2` 64.7 / 87.2, `homo · 5` 146.4 / 139.3, `het · 2` 66.6 / 207.1, `het · 5` 88.4 / 183.4 (federated / centralized). Heterogeneous baseline trains on the standard 0.5 m half-pole while federated clients train on perturbed poles. |
| 1:06–1:14 | How to read this | One seed per cell, evaluation-episode spread, observations not causes; do not imply the task is solved. A 500-step episode is capped/truncated, not proof of success. |
| 1:14–1:22 | Close | Many clients, one policy; illustrative balancing animation remains labeled. Frozen, hash-checked exports and experiment scope are stated. |

Keep the transcript's terminology and caveats in the final render: `length` denotes Gymnasium's
half-pole value; the homogeneous pole is the standard 0.5 m half-pole. The architecture is Flower
deployment mode with a SuperLink server and five SuperNode client processes on one host—not simulation
or five machines. Returned parameters are step-weight averaged; per-client metrics accompany updates
but are not averaged. Trajectories staying local is not a privacy guarantee. The four-cell comparison
is step-matched within each cell, not an apples-to-apples cross-cell or causal comparison.

The rendered text and visuals were compared with the transcript, the silent output and media format
were probed, the poster frame was checked, and playback and placement were tested locally. See
`TEST_REPORT.md` for the final build, browser and accessibility results; these checks do not cover a
new deployment.

## Before recording the narrated walkthrough

1. Build and serve: `npm run build && npm run preview` (or `npm run dev`). Use the URL Astro prints.
   If `node_modules/` is already installed from earlier checks, skip the install step. On a fresh
   machine, the documented installation command is `npm ci`: the included lockfile is the old
   version-1 format from npm 6. This project declares Node 22.19.0+ and npm 9.6.5+; the final checks
   used Node 22.23.5 and npm 10.9.9 with existing dependencies. A clean installation with supported
   versions has not been verified. Keep the preview terminal running but outside the recording.
2. Browser at 100% zoom, window about 1440 × 900; hide bookmarks and notifications.
3. Confirm all four videos play and the posters appear; confirm the chart responds to hover and arrow
   keys, and that the round stepper advances with Play/Pause and steps with Next/Back.
4. Close other tabs and any terminal windows that show local paths. Record only the browser.
5. Do a 20-second test capture with audio if you will narrate; check levels.
6. Do **not** start a training run during the recording. Every number in the charts and tables comes
   from the frozen four-cell matrix. The three recorded clips are artefacts that carry their own
   separate prerecorded numbers — a two-round rehearsal, a one-episode rollout and a terminal screen
   recording of the same short-run execution check — so never present a clip number as a matrix result.

## Click path and script

### 0:00–0:25 — Cold open (hero)

On screen: the top of the page. Figure 1 — the five pole lengths — is the hero image to the right
of the title, not a separate section figure.

> “This is a federated reinforcement-learning experiment on CartPole. Five clients each train in
> their own environment and exchange model parameters rather than training trajectories; Flower’s
> control messages and scalar metrics travel alongside the parameter copies, but the payload figure
> counts model copies only. I’m going to show what was run, what the four experiment cells found,
> and what one seed can and cannot support.”

### 0:25–1:10 — The task and the heterogeneity (Section 01)

Scroll to **Task**. On screen here: Figure 2, the environment anatomy, and Figure 3, the policy
network. Figure 1 is back up in the hero — scroll up briefly if you want to point at the five pole
lengths.

> “Heterogeneity here is one physical parameter: Gymnasium’s pole `length`, which is the half-pole
> value. The five clients use 0.32, 0.42, 0.52, 0.58 and 0.66 metres — geometric poles 0.64 to 1.32
> metres — with a fleet mean of 0.5. The server always evaluates on the standard pole. The policy is
> a small MLP, 17,410 parameters, and actions are sampled, so a return is a random variable.”

### 1:10–2:00 — One federated round (Section 02)

Scroll to **Federation**. In the round stepper, **Play** auto-advances the seven phases (about
three seconds each) and its label switches to **Pause**; pressing it again stops the playback.
**Next** and **Back** stop the auto-play and move one phase at a time, and **Restart** returns to
phase 1. For a calm recording, drive the stepper with **Next** so the narration stays in sync.

> “The server broadcasts the global parameters to five clients. Each client collects local
> trajectories, takes one REINFORCE update, and sends back parameters with its metrics — among them
> the number of environment steps it actually collected, which is the number FedAvg weights by, not
> one vote per client, because an episode can last nine steps or four hundred. Then the server
> evaluates, and the next round begins. Three model copies are counted per client per round — fit
> downlink, fit uplink and evaluation downlink — which is 1,044,600 bytes per round, model copies
> only.”

Mention the deployment caveat:

> “Flower ran the SuperLink and five SuperNodes as separate processes, but all six were on one host
> over loopback. This is deployment mode, not five physical machines.”

### 2:00–4:20 — The four questions (Section 03)

Scroll to **Experiments**. **Question A** is the default tab, and **Local episodes N** defaults to
**N = 2**. The **include centralized baseline** box also starts ticked, so the dashed centralized
curves are on screen; the script quotes the federated pair.

> “Each point is the server-evaluated mean over ten episodes; the ±1 SD band is off by default, and
> the readout gives one standard deviation. Round zero is the untrained policy.”

Optionally tick **show ±1 SD band** and note that the shaded range is one standard deviation across
the ten evaluation episodes, not a confidence interval.

Hover or arrow to round 20.

> “At N equals two, the homogeneous cell ends at 64.7 and the heterogeneous cell at 66.6 — within
> two points.”

Now switch **Local episodes N** to **N = 5** and hover round 20 again — the chart only shows the
selected N, so do this before quoting the other pair.

> “At N equals five, homogeneous ends at 146.4 and heterogeneous at 88.4. That is a large gap in
> this run, but it is one seed per cell, so it is a description, not a law.”

Then click **Question B**. The **Local episodes N** selector disappears — Question B always plots
N = 2 against N = 5 — and a **Fleet** selector appears; leave it on **homogeneous**, which is what
the script below quotes.

> “Question B compares two episode counts. With five local episodes the homogeneous final ends at
> 146.4 in this run, against 64.7 with N = 2 — and it takes 33,284 training steps instead of 8,349.
> Each fit stays one gradient update in both cells; what N changes is the trajectories collected and
> the realized step budget, so the larger-N run is also the longer-trained run. That means this does
> not isolate an effect at equal compute or establish causation, and it is not an isolated
> batch-size experiment either.”

Click **Question C**, then choose `het · N = 2` in the **Cell** selector that replaces the Fleet
control.

> “Question C compares federated with centralized training at the step budget realized in that cell —
> matched within each cell, not across N. Here centralized ends at 207.1 against 66.6. But read the
> limitation: in heterogeneous cells the centralized agent trains on the standard pole while clients
> train on perturbed poles. It is a matched-budget reference, not an identical environment.”

Click **Question D**. Every selector hides — N, Fleet, Cell, the horizontal-axis switch, and the
SD and baseline toggles — and the chart becomes one straight line.

> “Question D is accounting, not a network measurement. 17,410 float32 parameters are 69,640 bytes
> per copy; five clients and three copies make 1,044,600 bytes a round; twenty rounds make 19.92 MiB.
> The line is straight because it is arithmetic. Framing, TLS, retries and evaluation replies are
> excluded.”

Optionally open **View this chart as a table** — a collapsible directly under the chart — then
scroll to **Every final result**, which is always visible in the page (it is not a collapsible, so
there is nothing to open). Clicking one of the JSON links under **Download the numbers** saves the
file to the browser’s download folder; it does not open in the tab.

> “Every plotted value is also in the chart-specific table, the round-by-round tables, and the
> downloadable JSON. The final-results table summarizes the four endpoints.”

### 4:20–5:20 — The explainer and two demonstrations (Section 04)

Scroll to **Demonstrations**. Play the 82-second silent explainer first; its on-screen text carries
the narration, and the full timed transcript is directly below the player. It is an original
illustrative animation built from the frozen result data, not a policy rollout.

> “This animation summarizes the workflow: five clients fit locally, the server averages returned
> parameters by realized fit steps, and trajectories stay local. The result panels show the frozen
> four-cell comparison. It is an illustration, not live policy performance.”

Then play Clip 2 briefly.

> “This is an edited replay of an actual two-round rehearsal: five clients, N equals two, two
> evaluation episodes. Waiting time is cut and the cards are edited. It is an execution check, not a
> performance study, and it is labelled that way on the page.”

Play Clip 3.

> “This is one stochastic rollout of the final homogeneous N-equals-five policy. It ends at 142 in
> this episode. The model’s ten-episode server mean is 146.4. One episode is not aggregate
> performance.”

### 5:20–6:20 — Methods and limits (Section 05)

Scroll to **Methods**.

> “The equations are the discounted return, the normalized advantage, the REINFORCE loss, and
> step-weighted FedAvg. The configuration is the one in the frozen run: seed 42, learning rate
> 0.003, gamma 0.99, two hidden layers of 128, ten evaluation episodes. The provenance block records
> the source commit and digest, and the exported JSON is allowlisted.”

Point at **Limits**.

> “The limits are part of the result: one seed per cell, ten evaluation episodes, an asymmetric
> centralized baseline, payload-only accounting, no privacy mechanism, and one small network on one
> task. Five seeds per cell with intervals across runs would be the next step.”

### 6:20–6:45 — Close

> “The claim is narrow: this is a working federated REINFORCE system, a documented four-cell
> comparison, and an honest account of what a single-seed run can show. This repository holds the
> write-up, the exported tables and JSON, and the recorded clips; the training app and raw logs live
> in a separate private checkout. The numbers are in the tables and JSON.”

## Say this, not that

| Say | Do not say |
|---|---|
| “Federated ends higher in this cell, in this seed.” | “Federated beats centralized.” |
| “± is one standard deviation across ten evaluation episodes.” | “± is a confidence interval.” |
| “The centralized baseline is matched on realized steps, not environment.” | “The comparison is apples to apples.” |
| “1,044,600 bytes per round is an accounting identity.” | “The run moved 1 MB over the network.” |
| “All six processes shared one host over loopback.” | “Five machines trained across the network.” |
| “This is an edited replay of a real rehearsal.” | “This is live.” |
| “B compares two runs; the N = 5 run also trained longer.” | “B isolates the effect of N.” |
| “One episode returned 142; the ten-episode mean is 146.4.” | “The policy scores 142.” |

## If a viewer asks

Short answers the page’s own numbers support. Anything beyond them belongs to the Limits
(Section 05) — do not improvise.

- **“Why does every curve start at about 21?”** Round 0 is the untrained policy, evaluated before
  any training. All four cells start from identical initial weights and are evaluated the same fixed
  way, so round 0 is the same 21.1 everywhere — a random policy survives about twenty steps.
- **“Why does heterogeneity look better at N = 2 but worse at N = 5?”** At N = 2 the gap is two
  points (66.6 against 64.7), well inside the 40–70-point episode spread, so it is not evidence of
  an ordering. The N = 5 gap (146.4 against 88.4) is a description of one pair of single-seed runs,
  not a law.
- **“Why is centralized so much higher in the heterogeneous cells?”** It receives the same realized
  training steps but trains on the standard pole while the federated clients train on perturbed
  poles — a matched-budget reference, not an identical environment.
- **“Did it solve CartPole, or reach the 500 maximum?”** We do not claim it was solved: the recorded
  checkpoints average ten episodes, not the 100 used by Gymnasium's registered 475-point threshold.
  The highest federated final mean is 146.4 and the highest centralized final mean is 207.1; those
  averages do not establish the highest individual episode. Two federated cells end below their best
  checkpoint, as the final-results table shows.
- **“Why not average the five clients equally?”** Because an episode can last nine steps or four
  hundred. FedAvg weights each client’s parameters by the environment steps it actually collected,
  so a client that practised longer counts for more.
- **“Is the megabyte per round a measurement?”** No — it is arithmetic: 17,410 float32 parameters
  are 69,640 bytes a copy; five clients times three counted copies is 1,044,600 bytes a round.
  Framing, TLS, retries and evaluation replies are excluded, and all six processes shared one host
  over loopback.
- **“So the clients’ data is private?”** Only in the sense that trajectories never leave the
  client. There is no differential privacy, secure aggregation or poisoning robustness; Section 05
  lists that as a limit.

## Fallbacks

- **Video does not play:** show the poster, read the caption, and use the “Text equivalent” details.
  Do not claim the video is live.
- **Chart interaction fails:** read the server-rendered tables — **Every final result** and the
  **Round by round** tables — which work with JavaScript disabled. The chart-specific table needs
  JavaScript, so use the static tables if the explorer is unavailable. The argument does not depend
  on the chart animation.
- **The stepper misbehaves:** the seven phases are an ordinary list in the page and stay readable
  without JavaScript; narrate from the list.
- **A number is challenged:** the JSON links under **Download the numbers** save a file (they do
  not open a page) — open the downloaded file, pair it with the provenance block in Methods, and do
  not improvise a new statistic.

## After recording

- Watch the first and last 30 seconds; check that the claim and the caveat are both audible.
- Keep the recording and this guide together with `TEST_REPORT.md` and `DESIGN_REVIEW.md`.
- Do not publish or upload the recording without the owner’s approval.
