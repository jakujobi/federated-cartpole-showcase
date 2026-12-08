# PRODUCT.md — Federated CartPole showcase

## What this is

A static, explorable research publication about one finished experiment: five Flower clients each
training a CartPole-v1 policy with REINFORCE on their own environment, averaging their parameters with
step-weighted FedAvg, compared with a step-matched centralized agent. It is not a product landing page,
not a dashboard, and not a tutorial. The experiment charts and tables come from the frozen matrix in the
course submission; the demonstrations are separately recorded artefacts, clearly labelled as such.

## Readers, in order

1. **The professor** evaluating AIE 721 PA1 Track B. Wants: the research question, proof the system
   really ran in Flower deployment mode, the four required comparisons, honest limits, and a recording —
   findable within 30 seconds without installing anything.
2. **A technical recruiter or engineer** who has 2–4 minutes. Wants: what was built, why it is non-trivial,
   evidence of engineering care (provenance, tests, reproducibility).
3. **A curious reader** new to federated learning or reinforcement learning. Wants: the idea explained
   with one picture and one paragraph before any jargon.

## Three reading depths

- **60 seconds:** hero (title, author, course, one-sentence question), the abstract, two CTAs
  (watch the demo, explore results), the headline result figures.
- **Guided exploration:** scroll the narrative — task → federation → experiments → demonstrations →
  limits; each figure has an observation and a limitation next to it; the architecture stepper and the
  experiment explorer respond to input.
- **Detailed methods:** equations (REINFORCE loss, FedAvg, communication), configuration tables,
  per-cell data downloads with provenance, code map, reproduction instructions.

## Research question (one sentence)

Can five clients, each practising only in its own CartPole environment, produce a shared policy by
exchanging model parameters rather than training trajectories — and how does that compare with one
agent given the same amount of practice? Control messages and scalar metrics also travel.

## What must be true on the page

- Five clients, 20 rounds, N ∈ {2, 5} episodes per local batch, one optimizer update per fit, seed 42,
  10 evaluation episodes per checkpoint; round 0 is the untrained model.
- Homogeneous: pole length 0.5 everywhere. Heterogeneous: 0.32, 0.42, 0.52, 0.58, 0.66 (mean 0.5).
- Centralized baseline consumes the identical realized training steps per round; evaluation excluded;
  it trains on the standard pole even in heterogeneous cells (asymmetric — say so).
- Communication is an analytic payload estimate (3 model copies × 5 clients × 17,410 float32
  parameters per round), not measured traffic.
- Final federated returns 64.7 / 146.4 / 66.6 / 88.4 against centralized 87.2 / 139.3 / 207.1 / 183.4.
  Single seed. No significance, no "solved", no causal claims.
- Deployment: one SuperLink and five SuperNodes as separate processes on loopback — not five machines.
- Videos: one genuine stochastic rollout of the saved homogeneous N=5 policy (return 142, one episode),
  one edited replay of real short-run logs (not a screen recording, not live).

## Content inventory (P0)

| Section | Content | Interaction |
|---|---|---|
| Hero | title, author, course, question, CTAs, Figure 1 (five poles / cart) | anchor links |
| Abstract | question · method · setup · bounded finding | — |
| 01 Task | CartPole rules, 4 observations, 2 actions, return; policy 4→128→128→2; perturbation poles | static figures |
| 02 Federation | logical architecture stepper (broadcast → trajectories → fit → return → average → evaluate → repeat); deployment topology | stepper: play/pause/step/restart/keyboard; reduced motion |
| 03 Experiments | four questions (A homo vs het, B N=2 vs 5, C central vs fed, D communication); chart with rounds/cumulative-steps toggle; per-cell summary; downloads | selectors, toggles, keyboard scrub, table fallback |
| 04 Demonstrations | rollout video, edited log replay, captions/transcript | native controls |
| 05 Methods & limits | equations, config, code map, provenance, limitations, future work | `<details>` |
| Footer | credits, license proposal, notices, no tracking | — |

## Out of scope (by decision)

Browser inference or a playable game; remote training; accounts; analytics; new experiments; any
claim the frozen data cannot support. P1 if time allows: synchronized round replay, illustrative
weighted-average calculator, per-client drill-down.

## Success looks like

A professor opens the page, understands the question in one screen, finds the recording in one click,
inspects all four comparisons without hunting, and trusts the numbers because every limitation sits next
to its figure. A stranger cannot mistake the site for a template.
