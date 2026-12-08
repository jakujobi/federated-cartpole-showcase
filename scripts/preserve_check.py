"""Read-only fingerprints of the protected Flower artifacts.

Nothing is written into the Flower project. The snapshot reuses the project's own
``demo/preservation.py`` algorithm (source digest, archives, evidence trees) so the
recorded source digest ``595752c9...`` is reproduced exactly, then adds the files this
showcase reads from. Run once before work (``--out``) and again afterwards
(``--compare``): the comparison exits 1 if anything protected changed.
"""
from __future__ import annotations

import argparse
import hashlib
import importlib.util
import json
from pathlib import Path
import subprocess

EXTRA_FILES = (
    "paper/main.tex",
    "paper/main.pdf",
    "paper/README.md",
    "docs/PA1.pdf",
    "demo/verification.json",
    "demo/media/rehearsal.mp4",
    "demo/media/rehearsal.json",
    "demo/media/cartpole_policy.mp4",
    "demo/media/cartpole_policy.json",
)
EXTRA_ARCHIVES = ("AIE721 Project Demo John Akujobi.zip",)


def file_hash(path: Path) -> str:
    hasher = hashlib.sha256()
    with path.open("rb") as stream:
        for block in iter(lambda: stream.read(1024 * 1024), b""):
            hasher.update(block)
    return hasher.hexdigest()


def git(project: Path, *args: str) -> str:
    result = subprocess.run(["git", "-C", str(project), *args], capture_output=True, text=True)
    return result.stdout.strip() if result.returncode == 0 else f"unavailable ({result.stderr.strip()})"


def snapshot(project: Path) -> dict:
    spec = importlib.util.spec_from_file_location("demo_preservation", project / "demo" / "preservation.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)  # read-only module: defines functions, runs nothing on import
    base = module.snapshot(root=project)
    return {
        "git_head": git(project, "rev-parse", "HEAD"),
        "git_dirty_entries": len([line for line in git(project, "status", "--porcelain").splitlines() if line]),
        "source_digest": base["source_digest"],
        "source_file_count": base["source_file_count"],
        "archives": {Path(name).name: digest for name, digest in base["archives"].items()},
        "trees": {Path(name).relative_to(project).as_posix(): tree["sha256"]
                  for name, tree in base["trees"].items()},
        "extra_archives": {name: file_hash(project.parent / name)
                           for name in EXTRA_ARCHIVES if (project.parent / name).is_file()},
        "extra_files": {name: file_hash(project / name) for name in EXTRA_FILES if (project / name).is_file()},
    }


def differences(before: dict, after: dict) -> dict:
    changes: dict[str, dict] = {}
    for key in ("archives", "trees", "extra_archives", "extra_files"):
        for name in sorted(set(before[key]) | set(after[key])):
            if before[key].get(name) != after[key].get(name):
                changes.setdefault(key, {})[name] = {"before": before[key].get(name), "after": after[key].get(name)}
    for key in ("git_head", "source_digest", "source_file_count"):
        if before[key] != after[key]:
            changes[key] = {"before": before[key], "after": after[key]}
    return changes


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--project", type=Path, required=True, help="Flower_Fed_learning checkout (read-only)")
    parser.add_argument("--out", type=Path, help="write the snapshot here")
    parser.add_argument("--compare", type=Path, help="compare against this earlier snapshot")
    args = parser.parse_args()
    project = args.project.resolve(strict=True)
    current = snapshot(project)
    if args.out:
        args.out.parent.mkdir(parents=True, exist_ok=True)
        args.out.write_text(json.dumps(current, indent=2) + "\n")
        print(json.dumps({"written": str(args.out), "source_digest": current["source_digest"]}))
    if args.compare:
        before = json.loads(args.compare.read_text())
        changes = differences(before, current)
        print(json.dumps({"preserved": not changes, "changes": changes}, indent=2))
        return 0 if not changes else 1
    if not args.out:
        print(json.dumps(current, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
