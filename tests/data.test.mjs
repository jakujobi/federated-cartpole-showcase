// Data integrity tests for the exported matrix. Run with: node --test tests/data.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const read = (name) => JSON.parse(readFileSync(path.join(root, "src/data/generated", name), "utf8"));

const CELLS = ["homo_N2", "homo_N5", "het_N2", "het_N5"];
const EXPECTED = {
  homo_N2: { fed: 64.7, cen: 87.2, best: 77.7, bestRound: 19, steps: 8349 },
  homo_N5: { fed: 146.4, cen: 139.3, best: 146.4, bestRound: 20, steps: 33284 },
  het_N2: { fed: 66.6, cen: 207.1, best: 66.6, bestRound: 20, steps: 7071 },
  het_N5: { fed: 88.4, cen: 183.4, best: 114.2, bestRound: 17, steps: 28943 },
};
const PARAM_BYTES = 69640;
const ROUND_BYTES = 3 * 5 * PARAM_BYTES;
const TOTAL_BYTES = 20 * ROUND_BYTES;

const data = Object.fromEntries(CELLS.map((cell) => [cell, read(`${cell}.json`)]));
const manifest = read("manifest.json");
const matrix = read("matrix.json");

test("manifest pins the frozen source and schema", () => {
  assert.equal(manifest.schema_version, 1);
  assert.equal(manifest.source.commit, "12715bbf214115105555998bc7bbf56522c27e8c");
  assert.equal(manifest.source.source_digest, "595752c9fd6eebfac82b61145dcad6812fd89416a2fcbefb2928d54b09e24fb9");
  assert.equal(manifest.source.frozen_tree, "paper/data/matrix_shipped");
  assert.deepEqual(Object.keys(manifest.cells).sort(), [...CELLS].sort());
});

test("every cell has 21 federated checkpoints and 21 centralized rounds", () => {
  for (const cell of CELLS) {
    const c = data[cell];
    assert.equal(c.rounds.length, 21, `${cell} rounds`);
    assert.equal(c.central.rounds.length, 21, `${cell} central rounds`);
    assert.equal(c.clients.length, 200, `${cell} client rows`);
    assert.deepEqual(c.rounds.map((r) => r.round), Array.from({ length: 21 }, (_, i) => i));
  }
});

test("round 0 is the untrained model, evaluated before any fit", () => {
  for (const cell of CELLS) {
    const r0 = data[cell].rounds[0];
    assert.equal(r0.fit_clients, 0);
    assert.equal(r0.fit_steps_total, 0);
    assert.equal(r0.comm_round_bytes, 0);
    assert.equal(r0.server_eval_return_mean, 21.1);
    assert.equal(data[cell].central.rounds[0].actual_steps, 0);
    assert.equal(data[cell].central.rounds[0].eval_return_mean, 21.1);
  }
});

test("communication accounting is constant and matches the totals", () => {
  for (const cell of CELLS) {
    const c = data[cell];
    for (const r of c.rounds.slice(1)) assert.equal(r.comm_round_bytes, ROUND_BYTES, `${cell} round ${r.round}`);
    assert.equal(c.rounds.at(-1).comm_total_bytes_cum, TOTAL_BYTES, `${cell} total`);
    assert.equal(c.comm.cumulative.total_bytes, TOTAL_BYTES);
    assert.equal(c.comm.param_bytes_per_model, PARAM_BYTES);
    assert.equal(c.params.bytes_per_model, PARAM_BYTES);
    assert.equal(c.final.comm_total_bytes, TOTAL_BYTES);
  }
});

test("the centralized baseline is matched on realized training steps", () => {
  for (const cell of CELLS) {
    const c = data[cell];
    for (let i = 0; i < 21; i++) {
      assert.equal(c.central.rounds[i].actual_steps, c.rounds[i].fit_steps_total, `${cell} round ${i}`);
      assert.equal(c.central.rounds[i].cumulative_steps, c.rounds[i].cum_train_steps, `${cell} cum ${i}`);
    }
  }
});

test("step counts are monotone and end at the recorded totals", () => {
  for (const cell of CELLS) {
    const c = data[cell];
    let previous = 0;
    for (const r of c.rounds) {
      assert.ok(r.cum_train_steps >= previous, `${cell} monotone at ${r.round}`);
      previous = r.cum_train_steps;
    }
    assert.equal(c.rounds.at(-1).cum_train_steps, EXPECTED[cell].steps);
    assert.equal(c.final.fed_train_steps, EXPECTED[cell].steps);
  }
});

test("final anchors match the frozen summary", () => {
  for (const cell of CELLS) {
    const c = data[cell];
    const want = EXPECTED[cell];
    assert.equal(c.final.fed_return_mean, want.fed, `${cell} fed`);
    assert.equal(c.final.central_return_mean, want.cen, `${cell} central`);
    assert.equal(c.final.fed_best_return_mean, want.best, `${cell} best`);
    assert.equal(c.final.fed_best_round, want.bestRound, `${cell} best round`);
    assert.equal(c.final.fed_train_steps, want.steps, `${cell} steps`);
  }
});

test("settings and pole perturbations match the matrix definition", () => {
  assert.deepEqual(data.homo_N2.pole_lengths, [0.5]);
  assert.deepEqual(data.homo_N5.pole_lengths, [0.5]);
  assert.deepEqual(data.het_N2.pole_lengths, [0.32, 0.42, 0.52, 0.58, 0.66]);
  assert.deepEqual(data.het_N5.pole_lengths, [0.32, 0.42, 0.52, 0.58, 0.66]);
  for (const cell of CELLS) {
    const c = data[cell];
    assert.equal(c.local_episodes, Number(cell.split("_N")[1]));
    assert.equal(c.heterogeneous, cell.startsWith("het"));
    assert.equal(c.config.eval_episodes, 10);
    assert.equal(c.config.server_eval_episodes, 10);
    assert.equal(c.config.eval_greedy, false);
    assert.equal(c.config.base_seed, 42);
  }
});

test("each round has five fitting and five evaluating clients", () => {
  for (const cell of CELLS) {
    for (let round = 1; round <= 20; round++) {
      const rows = data[cell].clients.filter((r) => r.round === round);
      const fit = rows.filter((r) => r.phase === "fit");
      const evalRows = rows.filter((r) => r.phase === "evaluate");
      assert.equal(fit.length, 5, `${cell} r${round} fit`);
      assert.equal(evalRows.length, 5, `${cell} r${round} eval`);
      assert.deepEqual(fit.map((r) => r.partition_id).sort(), [0, 1, 2, 3, 4]);
    }
  }
});

test("matrix.json records four successful runs on the frozen source", () => {
  assert.equal(matrix.matrix_complete, true);
  assert.deepEqual([...matrix.runs_requested].sort(), [...CELLS].sort());
  assert.equal(matrix.runs.length, 4);
  for (const run of matrix.runs) {
    assert.equal(run.success, true, run.name);
    assert.equal(run.fab_hash_match, true, run.name);
    assert.equal(run.source_digest, manifest.source.source_digest, run.name);
  }
});

test("no exported file contains a path, address, port, hostname or superseded-tree reference", () => {
  // Coverage, each verified to match nothing in the seven exported files:
  // absolute POSIX paths under common system/user directories, Windows drive-letter
  // paths, any IPv4 address (all octet widths, incl. 127.0.0.1), localhost/loopback
  // hostnames, lowercase host:port, http(s) URLs, exported keys named
  // address/port/host/url/endpoint/uri/hostname, --port flags, the SuperLink state
  // database name, and the superseded results_v2 tree. Residual limits: bare
  // 1-3 digit ports not attached to a hostname, and IPv6 addresses, are not detected.
  const forbidden = [
    [/\/(?:srv|home|tmp|var|opt|mnt|media|root|etc|Users)\//, "absolute local path"],
    [/\b[A-Za-z]:[\\/]/, "drive-letter path"],
    [/\b\d{1,3}(?:\.\d{1,3}){3}\b/, "IPv4 address (incl. 127.0.0.1)"],
    [/\b(?:localhost|loopback)\b/i, "loopback hostname"],
    [/[a-z][a-z0-9_.-]*:\d{2,5}\b/, "host:port"],
    [/https?:\/\//i, "URL"],
    [/"(?:address|port|host|url|endpoint|uri|hostname)"\s*:/i, "address/port/host-like key"],
    [/--port\b/, "port flag"],
    [/superlink-state/, "superlink state path"],
    [/results_v2/, "superseded results_v2 tree"],
  ];
  for (const name of [...CELLS.map((c) => `${c}.json`), "matrix.json", "manifest.json"]) {
    const text = JSON.stringify(read(name));
    for (const [pattern, label] of forbidden) {
      assert.doesNotMatch(text, pattern, `${name} matched ${label} (${pattern})`);
    }
  }
});

// ---------------------------------------------------------------------------
// Regression guards for the audited science-content corrections. These read the
// rendered-page SOURCE files, so they run without a server or build.
// Verified facts (FACTS.md §4 rows 5, 7, 8, 10, 16): exactly one optimizer step
// per client fit in BOTH N = 2 and N = 5; N changes the collected trajectories,
// steps and realized budget, not the update count; the fit reply carries updated
// parameters plus metrics, with the environment step count (num-examples) as the
// FedAvg weight; the centralized budget is matched within each cell only.
// ---------------------------------------------------------------------------
const readSource = (rel) => readFileSync(path.join(root, rel), "utf8");
// Page copy wraps across source lines; flatten newlines so the assertions match the
// phrases a reader actually sees. The guide's blockquote markers are stripped first.
const flatten = (s) => s.replace(/\s*\n\s*/g, " ");
const experimentsSrc = flatten(readSource("src/components/Experiments.astro"));
const explorerSrc = flatten(readSource("src/components/interactive/explorer.ts"));
const methodsSrc = flatten(readSource("src/components/Methods.astro"));
const federationSrc = flatten(readSource("src/components/Federation.astro"));
const guideSrc = flatten(readSource("RECORDING_GUIDE.md").replace(/^>\s?/gm, ""));

test("no causal 'lift'/'raise' claim about N = 5 survives in page or guide copy", () => {
  for (const [name, text] of [
    ["Experiments.astro", experimentsSrc],
    ["explorer.ts", explorerSrc],
    ["RECORDING_GUIDE.md", guideSrc],
  ]) {
    assert.doesNotMatch(text, /(?:lift|raise) the (?:homogeneous|heterogeneous) final/, name);
  }
  assert.doesNotMatch(explorerSrc, /heterogeneous gain/, "explorer.ts");
});

test("question B no longer compares cell baselines at one step count, and states the within-cell match", () => {
  assert.doesNotMatch(experimentsSrc, /at the same step count/, "Experiments.astro");
  assert.match(experimentsSrc, /matched to its own cell's realized budget/, "Experiments.astro");
  assert.match(experimentsSrc, /matched within each cell, not across N/, "Experiments.astro");
  assert.match(guideSrc, /matched within each cell, not across N/, "RECORDING_GUIDE.md");
  assert.doesNotMatch(guideSrc, /at the same realized step budget/, "RECORDING_GUIDE.md");
});

test("N = 5 is described as changing data and budget, not the number of updates", () => {
  assert.match(experimentsSrc, /Every client fit is one gradient update in both cells/, "Experiments.astro");
  assert.doesNotMatch(experimentsSrc, /gradient updates per round/, "Experiments.astro");
  assert.match(explorerSrc, /one gradient update in both cells/, "explorer.ts");
  assert.doesNotMatch(explorerSrc, /updates per round/, "explorer.ts");
  assert.match(guideSrc, /Each fit stays one gradient update in both cells/, "RECORDING_GUIDE.md");
  assert.doesNotMatch(guideSrc, /number of updates per round/, "RECORDING_GUIDE.md");
});

test("dynamic captions say 'ends ... in this run' and name the realized step budget", () => {
  assert.match(explorerSrc, /ends at .* in this run against /, "explorer.ts");
  assert.match(explorerSrc, /realized step budget/, "explorer.ts");
  assert.match(guideSrc, /ends at 146\.4 in this run/, "RECORDING_GUIDE.md");
});

test("summary note keeps the cap statement and drops the global best-observed superlative", () => {
  const note = experimentsSrc.match(/<p class="note"> (.*?) <\/p>/);
  assert.ok(note, "Experiments.astro summary note found");
  assert.match(note[1], /Return is capped at 500\./, "summary note");
  assert.doesNotMatch(note[1], /best observed mean/, "summary note");
  assert.doesNotMatch(note[1], /183\.4/, "summary note");
});

test("federation round reply reports parameters plus metrics with the step count as FedAvg weight", () => {
  assert.doesNotMatch(federationSrc, /one scalar/, "Federation.astro");
  assert.match(federationSrc, /together with per-client metrics/, "Federation.astro");
  assert.match(federationSrc, /the number Flower uses as that client's FedAvg weight/, "Federation.astro");
  assert.match(federationSrc, /per-client metrics, including the step count/, "Federation.astro");
});

test("no exclusive-wire claim survives; the schematic and payload stay honestly scoped", () => {
  assert.doesNotMatch(federationSrc, /Nothing else travels down/, "Federation.astro");
  assert.doesNotMatch(federationSrc, /only parameters and a step count/, "Federation.astro");
  assert.match(federationSrc, /not a full protocol trace/, "Federation.astro");
  assert.match(federationSrc, /carry Flower configuration and per-client metrics/, "Federation.astro");
  assert.match(federationSrc, /counts model parameter copies only/, "Federation.astro");
});

test("the demonstration is labelled as an edited rehearsal replay, not live", () => {
  assert.doesNotMatch(federationSrc, /live demonstration/, "Federation.astro");
  assert.match(federationSrc, /short rehearsal shown as an edited replay/, "Federation.astro");
});

test("the explainer shows full updated client weights, not parameter differences", () => {
  const renderer = readSource("scripts/explainer-render.mjs");
  const transcript = readSource("scripts/explainer-transcript.md");
  const demonstrations = flatten(readSource("src/components/Demonstrations.astro"));
  for (const [name, text] of [
    ["renderer", renderer],
    ["transcript", transcript],
    ["Demonstrations.astro", demonstrations],
  ]) {
    assert.doesNotMatch(text, /Δw|\\u0394w/i, `${name} still uses delta notation`);
  }
  assert.match(renderer, /txt\(centers\[i\], yy \+ 5\.5, 'w'/, "scene 2 badge");
  assert.match(renderer, /txt\(x, 306, 'updated weights w'/, "scene 4 uplink");
  assert.match(renderer, /averages weights/, "scene 4 server label");
  assert.match(transcript, /full updated weights/, "transcript explains full weights");
  assert.match(demonstrations, /full updated weights/, "text equivalent explains full weights");
  assert.match(demonstrations, /not a parameter difference/, "text equivalent rules out deltas");
});

test("the Federation weight example matches the frozen het_N5 round-1 fit rows", () => {
  const rows = data.het_N5.clients.filter((r) => r.round === 1 && r.phase === "fit");
  assert.equal(rows.length, 5);
  const total = rows.reduce((sum, r) => sum + r.steps, 0);
  assert.equal(total, 550);
  for (const r of rows) {
    const share = ((r.steps / total) * 100).toFixed(1);
    const ret = r.return_mean.toFixed(1);
    assert.match(
      federationSrc,
      new RegExp(`<td class="num">${r.steps}</td><td class="num">${share}%</td><td class="num">${ret}</td>`),
      `partition ${r.partition_id}`
    );
  }
});

test("REINFORCE loss is a mean over the fit step total T, not over N episodes", () => {
  assert.doesNotMatch(methodsSrc, /frac\{1\}\{N\}/, "Methods.astro loss denominator");
  assert.match(methodsSrc, /frac\{1\}\{T\}/, "Methods.astro loss denominator");
  assert.doesNotMatch(methodsSrc, /sum_\{t=1\}\^\{N\}/, "Methods.astro loss summation");
  assert.match(methodsSrc, /sum_\{t=1\}\^\{T\}/, "Methods.astro loss summation");
  assert.match(methodsSrc, /T is the total number of environment steps collected in the current fit/, "Methods.astro");
  assert.match(methodsSrc, /the same T steps collected in the current fit/, "Methods.astro advantage note");
});

test("discounted-return notation keeps its trajectory length distinct from the fit step total", () => {
  assert.match(methodsSrc, /T_\\{1,2}tau/, "Methods.astro per-trajectory length symbol");
  assert.match(methodsSrc, /defined per trajectory/, "Methods.astro eq 1 note");
});

test("repro note no longer claims commands are absent", () => {
  assert.match(methodsSrc, /No absolute paths or ports are reproduced on this site\./, "Methods.astro");
  assert.doesNotMatch(methodsSrc, /paths, ports or commands/, "Methods.astro");
});

test("methods points at the embedded config and central.budget objects, not separate download files", () => {
  assert.doesNotMatch(methodsSrc, /config\.json/, "Methods.astro");
  assert.doesNotMatch(methodsSrc, /budget\.json/, "Methods.astro");
  assert.match(methodsSrc, /central\.budget/, "Methods.astro");
});

test("recording guide separates model exchange from control and metric traffic", () => {
  assert.doesNotMatch(guideSrc, /exchange only model parameters/, "RECORDING_GUIDE.md");
  assert.match(guideSrc, /control messages and scalar metrics/, "RECORDING_GUIDE.md");
  assert.match(guideSrc, /model copies only/, "RECORDING_GUIDE.md");
});
