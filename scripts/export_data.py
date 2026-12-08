"""Export allowlisted, path-free JSON from the frozen experiment matrix.

Reads only ``paper/data/matrix_shipped`` (never ``results_*`` trees or ``demo/data``)
and writes ``src/data/generated/<cell>.json`` plus ``matrix.json`` and a provenance
``manifest.json``. The export fails (exit 1) on any schema, consistency or privacy
problem, so a bad export can never reach the build.

Run:  python3 scripts/export_data.py --project /path/to/Flower_Fed_learning
"""
from __future__ import annotations

import argparse
import csv
from datetime import datetime, timezone
import hashlib
import json
import math
from pathlib import Path
import re
import subprocess

CELLS = {
    "homo_N2": {"setting": "homogeneous", "heterogeneous": False, "local_episodes": 2},
    "homo_N5": {"setting": "homogeneous", "heterogeneous": False, "local_episodes": 5},
    "het_N2": {"setting": "heterogeneous", "heterogeneous": True, "local_episodes": 2},
    "het_N5": {"setting": "heterogeneous", "heterogeneous": True, "local_episodes": 5},
}
SCHEMA_VERSION = 1
ROUNDS = 20
CLIENTS_PER_ROUND = 5
PARAM_COUNT = 17410
PARAM_BYTES = 69640
MODEL_COPY_BYTES = CLIENTS_PER_ROUND * PARAM_BYTES  # one downlink/uplink per client

# Regression anchors taken from the frozen results and audited independently in FACTS.md.
EXPECTED = {
    "homo_N2": {"steps": 8349, "fed_final": 64.7, "central_final": 87.2, "fed_best": 77.7, "fed_best_round": 19},
    "homo_N5": {"steps": 33284, "fed_final": 146.4, "central_final": 139.3, "fed_best": 146.4, "fed_best_round": 20},
    "het_N2": {"steps": 7071, "fed_final": 66.6, "central_final": 207.1, "fed_best": 66.6, "fed_best_round": 20},
    "het_N5": {"steps": 28943, "fed_final": 88.4, "central_final": 183.4, "fed_best": 114.2, "fed_best_round": 17},
}

FED_INT = ("fit_clients", "fit_steps_total", "client_eval_clients", "client_eval_steps_total", "server_eval_steps",
           "comm_fit_downlink_bytes", "comm_fit_uplink_bytes", "comm_eval_downlink_bytes", "comm_eval_uplink_bytes",
           "comm_round_bytes", "comm_total_bytes_cum")
FED_FLOAT = ("fit_return_mean", "client_eval_return_mean", "server_eval_return_mean", "server_eval_return_std")
CENTRAL_INT = ("target_steps", "actual_steps", "cumulative_steps", "train_episodes", "truncated_episodes", "eval_steps")
CENTRAL_FLOAT = ("train_return_mean", "train_loss", "eval_return_mean", "eval_return_std")
CLIENT_INT = ("partition_id", "steps", "episodes")
CLIENT_FLOAT = ("pole_length", "return_mean", "loss")
BUDGET_KEYS = ("all_rounds_match", "central_total_train_steps", "centralized_update_batch_episodes",
               "checkpoints_cumulative", "episodes_consumed", "eval_episodes", "eval_greedy", "eval_seed",
               "eval_seed_source", "fed_total_train_steps", "hyperparameters", "local_episodes", "note",
               "num_partitions", "per_round_steps_match", "rounds", "server_eval_env", "totals_match",
               "train_seed_base", "train_seed_schedule")
CONFIG_EXCLUDED = ("log_dir",)
DEPLOYMENT_KEYS = ("mode", "success", "flwr_run_exit_code", "rounds_logged", "started_utc", "finished_utc")
COMPLETION_KEYS = ("clients_per_round", "param_bytes_per_model", "param_count", "rounds", "total_comm_bytes", "train_steps")

# Anything matching these must never appear in a public artifact.
PRIVATE_PATTERNS = {
    "absolute path": re.compile(r"(/srv/|/home/|/Users/|/tmp/|/mnt/)"),
    "local username": re.compile(r"\b(muon|atom)\b", re.IGNORECASE),
    "ipv4 address": re.compile(r"\b\d{1,3}(?:\.\d{1,3}){3}\b"),
    "node id": re.compile(r"node[-_ ]?id", re.IGNORECASE),
}


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def read_csv(path: Path) -> list[dict]:
    with path.open(newline="") as stream:
        return list(csv.DictReader(stream))


def typed(rows: list[dict], ints: tuple, floats: tuple, keep: tuple) -> list[dict]:
    out = []
    for row in rows:
        item = {}
        for key in keep:
            raw = row[key]
            if key == "phase":
                item[key] = raw
            elif key in ints:
                item[key] = None if raw == "" else int(raw)
            elif key in floats:
                item[key] = None if raw == "" else float(raw)
            else:
                item[key] = int(raw) if raw.lstrip("-").isdigit() else (None if raw == "" else float(raw))
        out.append(item)
    return out


def require(condition: bool, message: str) -> None:
    if not condition:
        raise SystemExit(f"EXPORT FAILED: {message}")


def finite_everywhere(value, where: str) -> None:
    if isinstance(value, float):
        require(math.isfinite(value), f"non-finite number at {where}")
    elif isinstance(value, dict):
        for key, item in value.items():
            finite_everywhere(item, f"{where}.{key}")
    elif isinstance(value, list):
        for index, item in enumerate(value):
            finite_everywhere(item, f"{where}[{index}]")


def export_cell(cell: str, matrix_dir: Path, sources: dict) -> dict:
    spec = CELLS[cell]
    base = matrix_dir / cell
    files = {
        "rounds": base / "rounds.csv",
        "clients": base / "clients.csv",
        "central": base / "centralized/rounds.csv",
        "budget": base / "centralized/budget.json",
        "comm": base / "comm.json",
        "summary": base / "summary.json",
        "config": base / "config.json",
        "orchestration": base / "orchestration.json",
    }
    fed_rows = typed(read_csv(files["rounds"]), FED_INT, FED_FLOAT, ("round",) + FED_INT + FED_FLOAT)
    central_rows = typed(read_csv(files["central"]), CENTRAL_INT, CENTRAL_FLOAT, ("round",) + CENTRAL_INT + CENTRAL_FLOAT)
    client_rows = typed(read_csv(files["clients"]), CLIENT_INT, CLIENT_FLOAT,
                        ("round", "phase") + CLIENT_INT + CLIENT_FLOAT)
    budget = json.loads(files["budget"].read_text())
    comm = json.loads(files["comm"].read_text())
    summary = json.loads(files["summary"].read_text())
    config = json.loads(files["config"].read_text())["config"]
    orchestration = json.loads(files["orchestration"].read_text())

    # --- federated rounds -------------------------------------------------------
    require(len(fed_rows) == ROUNDS + 1, f"{cell}: expected {ROUNDS + 1} federated checkpoints, got {len(fed_rows)}")
    require([r["round"] for r in fed_rows] == list(range(ROUNDS + 1)), f"{cell}: federated rounds are not 0..{ROUNDS}")
    first = fed_rows[0]
    require(first["fit_clients"] == 0 and first["fit_steps_total"] == 0, f"{cell}: round 0 must be evaluation only")
    require(all(first[k] == 0 for k in FED_INT if k.startswith("comm_")), f"{cell}: round 0 must carry no communication")
    cum_steps = 0
    cum_bytes = 0
    for row in fed_rows:
        require(row["server_eval_return_mean"] is not None, f"{cell}: missing server evaluation at round {row['round']}")
        if row["round"] >= 1:
            require(row["fit_clients"] == CLIENTS_PER_ROUND, f"{cell}: round {row['round']} fitted {row['fit_clients']} clients")
            require(row["client_eval_clients"] == CLIENTS_PER_ROUND, f"{cell}: round {row['round']} evaluated {row['client_eval_clients']} clients")
            require(row["comm_fit_downlink_bytes"] == MODEL_COPY_BYTES, f"{cell}: unexpected fit downlink at round {row['round']}")
            require(row["comm_fit_uplink_bytes"] == MODEL_COPY_BYTES, f"{cell}: unexpected fit uplink at round {row['round']}")
            require(row["comm_eval_downlink_bytes"] == MODEL_COPY_BYTES, f"{cell}: unexpected eval downlink at round {row['round']}")
            require(row["comm_eval_uplink_bytes"] == 0, f"{cell}: eval uplink must be zero")
            require(row["comm_round_bytes"] == row["comm_fit_downlink_bytes"] + row["comm_fit_uplink_bytes"]
                    + row["comm_eval_downlink_bytes"] + row["comm_eval_uplink_bytes"], f"{cell}: round bytes do not sum")
            cum_bytes += row["comm_round_bytes"]
            require(row["comm_total_bytes_cum"] == cum_bytes, f"{cell}: cumulative bytes drift at round {row['round']}")
            cum_steps += row["fit_steps_total"]
        row["cum_train_steps"] = cum_steps

    # --- centralized baseline ---------------------------------------------------
    require(len(central_rows) == ROUNDS + 1, f"{cell}: expected {ROUNDS + 1} centralized checkpoints")
    for fed, central in zip(fed_rows, central_rows):
        require(fed["round"] == central["round"], f"{cell}: centralized round order mismatch")
        require(central["target_steps"] == central["actual_steps"], f"{cell}: centralized target != actual at round {fed['round']}")
        if fed["round"] >= 1:
            require(central["actual_steps"] == fed["fit_steps_total"],
                    f"{cell}: centralized steps {central['actual_steps']} != federated {fed['fit_steps_total']} at round {fed['round']}")
        require(central["cumulative_steps"] == fed["cum_train_steps"], f"{cell}: cumulative step mismatch at round {fed['round']}")
        require(central["eval_return_mean"] is not None, f"{cell}: missing centralized evaluation at round {fed['round']}")
    require(abs(central_rows[0]["eval_return_mean"] - fed_rows[0]["server_eval_return_mean"]) < 1e-9,
            f"{cell}: initial evaluation differs between federated and centralized runs")
    budget_out = {key: budget[key] for key in BUDGET_KEYS if key in budget}
    require(budget_out["totals_match"] and budget_out["all_rounds_match"] and all(budget_out["per_round_steps_match"]),
            f"{cell}: budget.json does not confirm the step match")
    require(budget_out["fed_total_train_steps"] == cum_steps == budget_out["central_total_train_steps"],
            f"{cell}: total training steps disagree ({budget_out['fed_total_train_steps']} / {cum_steps})")
    require(budget_out["rounds"] == ROUNDS, f"{cell}: budget rounds != {ROUNDS}")

    # --- per-client records -----------------------------------------------------
    require(len(client_rows) == ROUNDS * CLIENTS_PER_ROUND * 2, f"{cell}: unexpected client record count {len(client_rows)}")
    for phase in ("fit", "evaluate"):
        for round_index in range(1, ROUNDS + 1):
            ids = sorted(r["partition_id"] for r in client_rows if r["round"] == round_index and r["phase"] == phase)
            require(ids == [0, 1, 2, 3, 4], f"{cell}: {phase} participation at round {round_index} is {ids}")
    fit_steps_by_round = {}
    for row in client_rows:
        if row["phase"] == "fit":
            fit_steps_by_round[row["round"]] = fit_steps_by_round.get(row["round"], 0) + row["steps"]
    for fed in fed_rows[1:]:
        require(fit_steps_by_round[fed["round"]] == fed["fit_steps_total"], f"{cell}: client steps do not sum at round {fed['round']}")
    pole_lengths = sorted({r["pole_length"] for r in client_rows})
    expected_lengths = [0.32, 0.42, 0.52, 0.58, 0.66] if spec["heterogeneous"] else [0.5]
    require(pole_lengths == expected_lengths, f"{cell}: pole lengths {pole_lengths} != {expected_lengths}")

    # --- configuration, parameters, communication ---------------------------------
    config_out = {key: value for key, value in config.items() if key not in CONFIG_EXCLUDED}
    require(config_out["num_partitions"] == CLIENTS_PER_ROUND and config_out["min_clients"] == CLIENTS_PER_ROUND, f"{cell}: client count")
    require(config_out["num_rounds"] == ROUNDS, f"{cell}: config rounds")
    require(config_out["local_episodes"] == spec["local_episodes"], f"{cell}: config local episodes")
    require(config_out["heterogeneous"] is spec["heterogeneous"], f"{cell}: config heterogeneity flag")
    require(config_out["base_seed"] == 42 and config_out["eval_episodes"] == 10 and config_out["server_eval_episodes"] == 10,
            f"{cell}: config seeds/evaluation episodes changed")
    require(summary["param_count"] == PARAM_COUNT and summary["param_bytes_per_model"] == PARAM_BYTES,
            f"{cell}: parameter count/bytes")
    require(summary["rounds_completed"] == ROUNDS, f"{cell}: summary rounds completed")
    require(summary["communication"]["total_bytes"] == cum_bytes, f"{cell}: summary communication total disagrees")
    require(comm["param_count"] == PARAM_COUNT and comm["param_bytes_per_model"] == PARAM_BYTES, f"{cell}: comm parameter count")
    require(comm["cumulative"]["total_bytes"] == cum_bytes, f"{cell}: comm.json total disagrees with rounds.csv")
    final = fed_rows[-1]["server_eval_return_mean"]
    central_final = central_rows[-1]["eval_return_mean"]
    best = max(fed_rows, key=lambda r: r["server_eval_return_mean"])
    expected = EXPECTED[cell]
    require(cum_steps == expected["steps"], f"{cell}: training steps {cum_steps} != anchored {expected['steps']}")
    require(abs(final - expected["fed_final"]) < 1e-9, f"{cell}: final federated return {final} != anchored")
    require(abs(central_final - expected["central_final"]) < 1e-9, f"{cell}: final centralized return {central_final} != anchored")
    require(abs(best["server_eval_return_mean"] - expected["fed_best"]) < 1e-9 and best["round"] == expected["fed_best_round"],
            f"{cell}: best federated checkpoint differs from anchor")
    require(abs(summary["final_server_eval_return_mean"] - final) < 1e-9, f"{cell}: summary final disagrees")
    require(summary["best_server_eval"]["round"] == best["round"], f"{cell}: summary best round disagrees")

    deployment = {key: orchestration[key] for key in DEPLOYMENT_KEYS if key in orchestration}
    deployment["completion"] = {key: orchestration["completion"][key] for key in COMPLETION_KEYS if key in orchestration["completion"]}
    deployment["fab_hash_match"] = orchestration.get("fab", {}).get("submitted", {}).get("fab_hash_match")
    deployment["clients_per_round"] = orchestration["completion"]["clients_per_round"]
    require(deployment["success"] is True and deployment["mode"] == "deploy", f"{cell}: deployment did not succeed in deploy mode")
    require(deployment["rounds_logged"] == ROUNDS, f"{cell}: rounds logged != {ROUNDS}")
    require(deployment["clients_per_round"] == CLIENTS_PER_ROUND, f"{cell}: deployment clients per round")
    require(deployment["fab_hash_match"] is True, f"{cell}: FAB hash mismatch recorded")
    require(deployment["completion"]["train_steps"] == cum_steps, f"{cell}: completion train steps disagree")
    require(deployment["completion"]["total_comm_bytes"] == cum_bytes, f"{cell}: completion comm bytes disagree")

    data = {
        "cell": cell,
        "setting": spec["setting"],
        "heterogeneous": spec["heterogeneous"],
        "local_episodes": spec["local_episodes"],
        "config": config_out,
        "params": {"count": PARAM_COUNT, "bytes_per_model": PARAM_BYTES, "hidden": config_out["hidden"]},
        "rounds": fed_rows,
        "central": {"rounds": central_rows, "budget": budget_out},
        "clients": client_rows,
        "comm": comm,
        "pole_lengths": pole_lengths,
        "deployment": deployment,
        "final": {"fed_return_mean": final, "fed_return_std": fed_rows[-1]["server_eval_return_std"],
                  "central_return_mean": central_final, "central_return_std": central_rows[-1]["eval_return_std"],
                  "fed_best_return_mean": best["server_eval_return_mean"], "fed_best_round": best["round"],
                  "fed_train_steps": cum_steps, "comm_total_bytes": cum_bytes},
    }
    finite_everywhere(data, cell)
    for name, path in files.items():
        sources[f"paper/data/matrix_shipped/{cell}/{path.relative_to(base).as_posix()}"] = sha256(path)
    return data


def export_matrix(matrix_dir: Path) -> dict:
    matrix = json.loads((matrix_dir / "matrix.json").read_text())
    fab = matrix["fab_preflight"]
    out = {
        "all_requested_artifacts_succeeded": matrix["all_requested_artifacts_succeeded"],
        "all_runs_succeeded": matrix["all_runs_succeeded"],
        "matrix_complete": matrix["matrix_complete"],
        "mode": matrix["mode"],
        "generated_utc": matrix["generated_utc"],
        "runs_requested": matrix["runs_requested"],
        "runs": [{"name": run["name"], "success": run["success"], "fab_hash_match": run["fab_hash_match"],
                  "source_digest": run["source_digest"], "completion_error": run["completion_error"]}
                 for run in matrix["runs"]],
        "fab": {"bytes": fab["fab_bytes"], "files": fab["fab_files"], "sha256": fab["fab_sha256"]},
    }
    require(out["matrix_complete"] and out["all_runs_succeeded"] and out["all_requested_artifacts_succeeded"],
            "matrix.json does not report a complete, successful matrix")
    require(all(run["success"] and run["fab_hash_match"] for run in out["runs"]), "a run failed or its FAB hash differs")
    digests = {run["source_digest"] for run in out["runs"]}
    require(len(digests) == 1, "runs record different source digests")
    return out


def privacy_scan(label: str, text: str) -> None:
    for name, pattern in PRIVATE_PATTERNS.items():
        match = pattern.search(text)
        require(match is None, f"privacy: {label} contains {name}: {match.group(0) if match else ''}")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--project", type=Path,
                        default=Path(__file__).resolve().parents[2] / "Flower_Fed_learning",
                        help="Flower_Fed_learning checkout (read-only); defaults to the sibling project")
    parser.add_argument("--out", type=Path, default=Path(__file__).resolve().parents[1] / "src/data/generated")
    args = parser.parse_args()
    project = args.project.resolve(strict=True)
    matrix_dir = project / "paper/data/matrix_shipped"
    out_dir = args.out.resolve()
    out_dir.mkdir(parents=True, exist_ok=True)

    sources: dict = {}
    matrix_out = export_matrix(matrix_dir)
    sources["paper/data/matrix_shipped/matrix.json"] = sha256(matrix_dir / "matrix.json")
    commit = subprocess.run(["git", "-C", str(project), "rev-parse", "HEAD"], capture_output=True, text=True)
    source_digest = matrix_out["runs"][0]["source_digest"]

    generated: dict = {}
    for cell in CELLS:
        data = export_cell(cell, matrix_dir, sources)
        text = json.dumps(data, indent=1) + "\n"
        privacy_scan(cell, text)
        (out_dir / f"{cell}.json").write_text(text)
        generated[f"{cell}.json"] = hashlib.sha256(text.encode()).hexdigest()
    matrix_text = json.dumps(matrix_out, indent=1) + "\n"
    privacy_scan("matrix.json", matrix_text)
    (out_dir / "matrix.json").write_text(matrix_text)
    generated["matrix.json"] = hashlib.sha256(matrix_text.encode()).hexdigest()

    manifest = {
        "schema_version": SCHEMA_VERSION,
        "generated_utc": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "source": {
            "project": "Flower_Fed_learning (private checkout; not redistributed)",
            "commit": commit.stdout.strip() if commit.returncode == 0 else None,
            "source_digest": source_digest,
            "fab_sha256": matrix_out["fab"]["sha256"],
            "frozen_tree": "paper/data/matrix_shipped",
        },
        "transformations": [
            "CSV rows typed (int/float, empty -> null); no values altered, interpolated or smoothed.",
            "cum_train_steps added to federated rounds as the running sum of fit_steps_total.",
            "Absolute paths, process identifiers, run commands, addresses and ports are never exported (allowlists).",
            "Every export is checked against the frozen anchors and the per-round step match before writing.",
        ],
        "cells": {cell: {"rows_federated": ROUNDS + 1, "rows_centralized": ROUNDS + 1,
                         "rows_clients": ROUNDS * CLIENTS_PER_ROUND * 2} for cell in CELLS},
        "sources": dict(sorted(sources.items())),
        "generated": generated,
    }
    manifest_text = json.dumps(manifest, indent=1) + "\n"
    privacy_scan("manifest.json", manifest_text)
    (out_dir / "manifest.json").write_text(manifest_text)

    # Identical copies served as static downloads by the site (allowlisted, path-free).
    public_dir = out_dir.parents[2] / "public" / "data"
    public_dir.mkdir(parents=True, exist_ok=True)
    for name in [f"{cell}.json" for cell in CELLS] + ["matrix.json", "manifest.json"]:
        (public_dir / name).write_text((out_dir / name).read_text())
    print(json.dumps({"ok": True, "cells": list(CELLS), "source_digest": source_digest,
                      "commit": manifest["source"]["commit"], "out": str(out_dir),
                      "public": str(public_dir)}, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
