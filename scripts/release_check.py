#!/usr/bin/env python3
"""Release privacy and hygiene scan for the built site.

Checks text files for selected absolute local paths, loopback addresses, common
ports, the superseded results tree and credential-like literals. Also checks
index.html, favicon.svg and referenced Astro CSS/JS chunks. This is a targeted
heuristic, not a comprehensive privacy audit; binary files (fonts, images,
videos) are only enumerated. Usage:
python3 scripts/release_check.py [--dist dist] [--budget-kb 500]
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

TEXT_SUFFIXES = {".html", ".css", ".js", ".json", ".svg", ".txt", ".xml", ".map"}

PATTERNS = {
    "absolute-posix-path": re.compile(r"/(?:srv|home|Users|root|opt)/[A-Za-z0-9._-]+/"),
    "absolute-windows-path": re.compile(r"[A-Za-z]:\\\\?[A-Za-z0-9._-]+\\\\"),
    "loopback-host": re.compile(r"\b(?:127\.0\.0\.1|localhost|0\.0\.0\.0|\[::1\])\b"),
    "explicit-port": re.compile(r":(?:4321|8000|8080|8888|5000|3000)\b"),
    # Relative provenance names ("paper/data/matrix_shipped", the private checkout's name) are
    # allowed; absolute paths are caught above. The superseded results tree must never appear.
    "superseded-results": re.compile(r"results_v2"),
    "credential-literal": re.compile(
        r"(?:api[_-]?key|secret|token|password)\s*[:=]\s*['\"][^'\"]{8,}['\"]", re.IGNORECASE
    ),
}


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--dist", default="dist")
    parser.add_argument("--budget-kb", type=int, default=500)
    args = parser.parse_args()

    dist = Path(args.dist)
    if not dist.is_dir():
        print(json.dumps({"ok": False, "error": f"missing {dist}"}))
        return 2

    findings: list[dict[str, str]] = []
    sizes: dict[str, int] = {}
    text_rel: set[str] = set()
    for path in sorted(dist.rglob("*")):
        if not path.is_file():
            continue
        rel = path.relative_to(dist).as_posix()
        sizes[rel] = path.stat().st_size
        if path.suffix.lower() not in TEXT_SUFFIXES:
            continue
        text_rel.add(rel)
        try:
            text = path.read_text(encoding="utf-8", errors="replace")
        except OSError:
            continue

        for name, pattern in PATTERNS.items():
            for match in pattern.finditer(text):
                line = text.count("\n", 0, match.start()) + 1
                findings.append({"file": rel, "line": str(line), "rule": name, "match": match.group(0)})

    initial = [
        "index.html",
        "favicon.svg",
    ]
    for name in initial:
        if name not in sizes:
            findings.append({"file": name, "line": "0", "rule": "missing-required-asset", "match": name})
    initial_bytes = sum(sizes.get(name, 0) for name in initial)
    # The initial route pulls every CSS/JS chunk referenced by index.html; fonts and JSON are
    # measured separately by scripts/payload_check.mjs in a real browser.
    referenced: list[str] = []
    html_path = dist / "index.html"
    if html_path.exists():
        html = html_path.read_text(encoding="utf-8", errors="replace")
        referenced = sorted(
            {
                match.group(1).lstrip("/")
                for match in re.finditer(r'(?:src|href)="(/_astro/[^"]+\.(?:js|css))"', html)
            }
        )
    route_bytes = sum(sizes.get(name, 0) for name in referenced) + initial_bytes
    # Deterministic accounting: every referenced _astro chunk must physically exist in dist.
    # Without this check a missing file silently contributes 0 bytes (sizes.get(..., 0)),
    # so a broken build with a dangling script/link tag could still pass the budget gate.
    missing_referenced = [name for name in referenced if name not in sizes]
    for name in missing_referenced:
        findings.append({"file": name, "line": "0", "rule": "missing-referenced-asset", "match": name})

    binary_files = sorted(rel for rel in sizes if rel not in text_rel)

    report = {
        "ok": not findings,
        "dist": str(dist),
        "files": len(sizes),
        "totalBytes": sum(sizes.values()),
        "staticRouteBytes": route_bytes,
        "staticRouteKb": round(route_bytes / 1024, 1),
        "budgetKb": args.budget_kb,
        "withinStaticBudget": route_bytes <= args.budget_kb * 1024,
        "requiredAssetsPresent": all(name in sizes for name in initial),
        "referencedAssets": referenced,
        "missingReferencedAssets": missing_referenced,
        # Text-pattern scanning covers text-suffixed files only; binary files (fonts, images,
        # videos) are enumerated here but their bytes are NOT audited by this check.
        "binaryFilesNotAudited": binary_files,
        "findings": findings,
    }
    print(json.dumps(report, indent=2))
    return 0 if report["ok"] and report["withinStaticBudget"] else 1


if __name__ == "__main__":
    sys.exit(main())
