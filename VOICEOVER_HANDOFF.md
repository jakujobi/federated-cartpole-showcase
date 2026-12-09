# Voiceover handoff — Federated CartPole explainer

**Status:** no narration, synthetic voice, music or audio track has been generated. The owner is
planning narration separately. This document is the handoff for that work.

**Do not start recording against an older render.** The current explainer was re-rendered after the
full-weights notation fix (F01). Confirm the final MP4 hash and timings in `TEST_REPORT.md` before
recording. The silent MP4 remains the canonical visual; narration must not change the scientific
meaning of any scene.

## Final scene timings

The explainer is 82.000 s at 24 fps, 1280 × 720, H.264, no audio. Scene boundaries are cuts in the
current render. Narration should be timed to these boundaries, with ±100 ms tolerance.

| Scene | In | Out | Duration | On-screen subject |
|---|---|---|---|---|
| 1 | 0:00 | 0:08 | 8 s | The challenge: five clients, one shared policy, trajectories stay local |
| 2 | 0:08 | 0:18 | 10 s | Each client practises locally and produces updated weights `w` |
| 3 | 0:18 | 0:29 | 11 s | Step-weighted FedAvg: real round-1 `het_N5` fit steps and shares |
| 4 | 0:29 | 0:39 | 10 s | What moves (weights and metrics) and what stays local (trajectories) |
| 5 | 0:39 | 0:54 | 15 s | One real run, round by round: `het_N5` server-evaluated return |
| 6 | 0:54 | 1:06 | 12 s | Four-cell endpoint comparison: federated vs matched centralized |
| 7 | 1:06 | 1:14 | 8 s | Limitations: one seed, ten episodes, cap, data locality is not privacy |
| 8 | 1:14 | 1:22 | 8 s | Closing: what was built, what the result does and does not show |

A persistent bottom-left disclaimer reads **“Illustrative animation — not policy performance”** in
scenes 1–4 and 8. Do not remove it, cover it, or narrate over it as if it were a result.

## Scene-by-scene visual description and narration boundaries

### Scene 1 — 0:00–0:08 · The challenge

**Visual.** Title and five client cards arranged around a server. The cards show local CartPole
environments; a dashed arrow labelled “stays local” points at the trajectories. The voiceover should
introduce the question, not a result.

**May say.** “Five clients, each with its own CartPole environment, try to learn one shared policy.
Their trajectories stay on the client; the model weights travel.”

**Must not say.** “Privacy-preserving”, “secure”, “the data never leaves the device” without the
data-locality caveat, or any claim that this is a production federated system.

### Scene 2 — 0:08–0:18 · Local training

**Visual.** Each client plays N episodes, computes discounted returns, normalizes them, and takes one
REINFORCE/Adam update. Floating badges show `w` — each client's **full updated weights**, not a
parameter difference.

**May say.** “Each client practises for N episodes, then takes one gradient step. The badge is the
client's full updated weight vector — not a delta. It starts from the same global weights as every
other client.”

**Must not say.** “The client sends a gradient”, “the client sends a delta”, “the client trains for
many epochs”, or “the trajectories are uploaded”.

**Terminology.** “One optimizer update per fit”, “local episodes N”, “full updated weights”.

### Scene 3 — 0:18–0:29 · Step-weighted FedAvg

**Visual.** Five tiles with real round-1 `het_N5` fit steps: 96, 91, 102, 126, 135; total 550;
shares 17.5%, 16.5%, 18.5%, 22.9%, 24.5%. The merge node shows `Σ / weighted average`; the formula is
`w ← Σ (sᵢ / Σⱼ sⱼ) · wᵢ`. The output tile is “updated shared policy”. The fine print says the
reported client returns (18.2–27.0) are shown alongside and are **not averaged**.

**May say.** “The server averages the full updated weights. Each client's weight is its share of the
fit steps: 96, 91, 102, 126 and 135 out of 550. A client that practised longer counts for more.
The returns beside each client are reported metrics, not terms in the average.”

**Must not say.** “One client, one vote”, “simple average”, “the returns are averaged”, or “the
server collects the trajectories”. Rounded shares sum to 99.9%; the average uses exact counts.

### Scene 4 — 0:29–0:39 · What moves, what stays local

**Visual.** Five client processes on the left, a server on the right. The uplink tile reads
“updated weights w” and shows five coloured dots labelled “metrics”. The downlink tile reads
“new policy w”. A blocked dashed arrow is tagged “stays local”. Three captions swap: “Updates and
metrics go to the server” → “The updated policy returns to all” → “Trajectories stay local”.

**May say.** “The client sends its full updated weights and its metrics, including the step count
used as the FedAvg weight. The server sends the new shared weights back. The trajectories stay on
the client. This is data locality, not a privacy guarantee.”

**Must not say.** “Only the weights travel” (control and metric messages also travel), “the server
never sees the data” without the data-locality caveat, or “differential privacy”.

### Scene 5 — 0:39–0:54 · One real run, round by round

**Visual.** A real chart for `het_N5`: 21 observed points, rounds 0–20, unsmoothed; the shaded band
is ±1 SD across evaluation episodes. The final callout is `88.4 ± 34.9` at round 20; the best round
was 17 at 114.2. The subtitle says “heterogeneous half-poles”, “5 client processes”, “server
evaluation”.

**May say.** “This is one real heterogeneous run, five clients, one seed. The line is the
server-evaluated mean over ten episodes; the band is episode spread, not uncertainty across seeds.
The final mean is 88.4, but the best round was 114.2 at round 17 — the curve is noisy.”

**Must not say.** “The policy learned to balance”, “it converged”, “88.4 proves”, “the band is a
confidence interval”, or “this is the average of several runs”. The 500-step cap is a truncation,
not proof of success.

### Scene 6 — 0:54–1:06 · Four-cell comparison

**Visual.** Four endpoint bars: homogeneous N=2 (64.7 fed vs 87.2 central), homogeneous N=5
(146.4 vs 139.3), heterogeneous N=2 (66.6 vs 207.1), heterogeneous N=5 (88.4 vs 183.4). The small
print says the centralized baseline is step-matched within each cell; in heterogeneous cells it
trains on the standard pole while clients train on perturbed poles.

**May say.** “Federated training produced a shared policy in every cell. Its final mean exceeded the
matched centralized baseline in only one of the four cells: homogeneous N equals five, 146.4 versus
139.3. The comparison is descriptive: one seed per cell, ten evaluation episodes.”

**Must not say.** “Federated learning beats centralized”, “federated is better”, “the methods are
ranked”, or “the difference is significant”. The centralized baseline is matched on realized steps,
not on the heterogeneous training environment.

### Scene 7 — 1:06–1:14 · Limitations

**Visual.** The limitations card: one seed per cell; ten evaluation episodes; 500 is a cap, not
success; data locality is not privacy; all six processes ran on one host over loopback; payload is
arithmetic, not a network capture.

**May say.** “Read these numbers as one-seed observations, not a ranking. Ten evaluation episodes
give a noisy estimate. Five hundred is the episode cap, not a solved threshold. Keeping trajectories
local is data locality, not differential privacy or secure aggregation.”

**Must not say.** “Statistically significant”, “robust”, “private”, “production-ready”, or “the
result generalizes”.

### Scene 8 — 1:14–1:22 · Closing

**Visual.** Closing card with the project name, the four-cell result, and the frozen-data/provenance
line. The persistent disclaimer remains.

**May say.** “This is a small, reproducible study of the mechanism, built from frozen, hash-checked
exports. The code and data are public, and the limitations are part of the result.”

**Must not say.** “State of the art”, “solved CartPole”, “real-world deployment”, or anything that
implies the private training checkout is redistributed. The site ships the static write-up and the
frozen exports, not the Flower app or raw logs.

## Terminology and pronunciation

Use these consistently. Where a name is uncertain, the safer choice is to say “the authors” or
“the framework” rather than guess.

| Term | Say | Notes |
|---|---|---|
| FedAvg | “fed-AV-erij” or “fed-average” | Spell/expand on first use: “federated averaging, FedAvg”. |
| Flower | “FLOW-er” | The federated-learning framework, not “flour”. |
| CartPole | “CART-pole” | One word in prose; the environment is CartPole-v1. |
| Gymnasium | “jim-NAY-zee-um” | The Farama environment library. |
| REINFORCE | “ree-in-FORSS” | Stress the second syllable. |
| Adam | “A-dam” | The optimizer, not a person. |
| McMahan | “mik-MAY-han” (approx.) | If unsure, say “McMahan and colleagues”. |
| Beutel | “BOY-tel” (approx.) | If unsure, say “the Flower authors”. |
| Akujobi | owner to confirm | Do not guess on a public recording; ask the owner. |
| Hippocratic | “hip-oh-CRAT-ik” | The licence family. |
| KaTeX | “KAY-tek” | Typesetting library. |
| N = 2 / N = 5 | “N equals two / five” | N is local episodes per client, not client count. |
| sᵢ / s_k | “s sub i” / “s sub k” | The client's fit-step count. |
| θ | “theta” | The global model parameters; “weights” is also fine. |
| w | “weights” | Never “deltas” or “updates” alone when the full vector is meant. |
| ±1 SD | “plus or minus one standard deviation” | Across evaluation episodes, not seeds. |
| MiB | “mebibytes” | 19.92 MiB is about twenty mebibytes. |
| `homo_N2`, `het_N5` | “homogeneous N equals two”, “heterogeneous N equals five” | Do not read the underscore. |

## Scientific constraints for any narration

1. **Full weights, not deltas.** The client sends its full updated weight vector. Averaging full
   weights from a common downlink start is arithmetically equivalent to averaging deltas, but the
   protocol label must be “full updated weights”.
2. **One shared policy, not one model per client.** The server aggregates; the clients receive the
   new shared weights.
3. **One optimizer update per fit.** Do not say “epochs” or “many local steps” in the optimizer
   sense. The local work is N episodes of data collection plus one update.
4. **Five clients, five partitions.** N is local episodes per client, not the number of clients.
5. **One seed per cell.** No significance, ranking or causal claim. The only cell where federated
   exceeds centralized is homogeneous N = 5; say “in this run”, not “federated is better”.
6. **Ten evaluation episodes.** The ± band is episode spread, not uncertainty across seeds.
7. **500 is a cap.** It is not proof of success and not the Gymnasium “solved” threshold.
8. **Heterogeneity is pole length only.** Not label skew, value skew or differing data volumes.
9. **The centralized baseline is step-matched within each cell, not environment-matched in
   heterogeneous cells.** It trains on the standard pole.
10. **Data locality is not privacy.** No differential privacy, secure aggregation, poisoning
    robustness or production security is claimed.
11. **Payload is arithmetic.** 69,640 bytes per model copy, three copies per client per round,
    five clients, twenty rounds; no framing, TLS, retries or wide-area latency.
12. **All six processes ran on one host over loopback.** Do not imply a real network deployment.
13. **The rehearsal is an edited log replay, not live.** The single rollout is one stochastic
    episode, not aggregate performance.
14. **No new results.** The narration must not introduce a number that is not in the frozen exports
    or the on-screen text.

## Media integration requirements

If narration is added later, the following are required before publication:

- **Keep the silent MP4 as a fallback.** Either add a separate audio track to a new MP4 and keep the
  silent file, or provide a muted version. Do not remove the text alternative.
- **Native controls, no autoplay.** Keep `controls`, `playsinline`, `preload="none"` (or a measured
  alternative), and no `autoplay`. Do not add a custom player or third-party video host.
- **Captions.** If there is an audio track, ship a WebVTT caption track and keep the complete
  timestamped transcript. On-screen text is not a caption track. Captions must include the caveats
  and the exact numbers, not just the narration's gist.
- **Transcript and labels.** Update `scripts/explainer-transcript.md`, the visible transcript, the
  `aria-label`/`aria-describedby`, the figcaption, and any “silent” wording. A narrated video is not
  silent; remove or qualify that label everywhere.
- **Audio master.** Record a 48 kHz WAV master, normalize speech to about −16 LUFS (mono is fine),
  avoid clipping, and encode AAC at 128 kbps in the MP4. Keep the narration within the scene
  durations; do not speed up the visuals to fit a longer script.
- **Sync.** Check each scene boundary at ±100 ms. The scene timings above are the current render;
  re-check them against the final file before recording.
- **File size.** The explainer is already the largest media asset. Measure the new MP4 and the
  initial route; the 500 KiB initial-route budget includes fonts and posters, not video, but the
  media directory and repository size still matter. Do not add a second full-resolution video
  without measuring.
- **Metadata and hashes.** Re-run the decode and metadata checks; update the SHA-256, duration,
  frame count, file size and poster hash in `TEST_REPORT.md`. If the poster changes, update the OG
  image dimensions/alt text and re-check the social preview.
- **Privacy.** Do not embed a real name, location, machine path, account handle or voice clone
  without the owner's explicit approval. Do not send the script or audio to a third-party service
  without approval; no paid services or purchases.
- **Licensing.** Narration is part of the video/audio content; it is covered by the project's
  CC BY 4.0 content licence unless the owner decides otherwise. Music, if any, needs its own
  licence and attribution; the safer default is no music.
- **Review.** A human must listen to the final mix on speakers and headphones, check the captions
  against the audio, and confirm that no sentence contradicts the on-screen caveats. Automated
  checks cannot establish that the narration is scientifically accurate.

## What not to do yet

- Do not generate synthetic narration, clone a voice, or add music during this review.
- Do not publish a narrated version without the owner's approval.
- Do not change the silent video's timings or the on-screen numbers to fit a narration script.
- Do not describe the explainer as “live”, “real-time”, “recorded footage” or “a policy demo”.
  It is an illustrative animation; only scenes 5–6 use recorded data.
