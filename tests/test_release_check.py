"""Focused tests for scripts/release_check.py asset-integrity and privacy reporting.

Each test builds its own throwaway dist tree in a per-test temporary directory
(created at runtime with tempfile, removed afterwards), so no repository state
is touched. Standard library only, no pytest: run with

    python3 -I -m unittest discover -s tests -p 'test_release_check.py'

The credential-literal rule is exercised with a synthetic, non-usable marker
assembled at runtime, so the test source itself contains no credential-shaped
literal.
"""

from __future__ import annotations

import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
SCRIPT = REPO / "scripts" / "release_check.py"

INDEX_HTML = """<!doctype html>
<html>
  <head>
    <link rel="stylesheet" href="/_astro/app.css" />
    <link rel="icon" href="/favicon.svg" />
    <script type="module" src="/_astro/app.js"></script>
  </head>
  <body><h1>Federated CartPole</h1></body>
</html>
"""


def make_dist(base: Path) -> Path:
    """A minimal clean dist: index.html referencing two _astro chunks."""
    dist = base / "dist"
    (dist / "_astro").mkdir(parents=True)
    (dist / "index.html").write_text(INDEX_HTML, encoding="utf-8")
    (dist / "favicon.svg").write_text("<svg></svg>", encoding="utf-8")
    (dist / "_astro" / "app.css").write_text("body{margin:0}", encoding="utf-8")
    (dist / "_astro" / "app.js").write_text("console.log('hi');", encoding="utf-8")
    return dist


def run_check(dist: Path) -> tuple[int, dict]:
    """Run the scanner in an isolated interpreter (-I) on a temporary dist."""
    proc = subprocess.run(
        [sys.executable, "-I", str(SCRIPT), "--dist", str(dist), "--budget-kb", "500"],
        capture_output=True,
        text=True,
        check=False,
    )
    return proc.returncode, json.loads(proc.stdout)


class ReleaseCheckTestCase(unittest.TestCase):
    def setUp(self) -> None:
        tmp = tempfile.TemporaryDirectory(prefix="release-check-test-")
        self.addCleanup(tmp.cleanup)
        self.base = Path(tmp.name)
        self.dist = make_dist(self.base)

    def assert_finding(self, report: dict, rule: str, file: str) -> None:
        self.assertTrue(
            any(f["rule"] == rule and f["file"] == file for f in report["findings"]),
            f"expected {rule} finding for {file} in {report['findings']}",
        )


class CleanTreeTests(ReleaseCheckTestCase):
    def test_clean_dist_passes(self) -> None:
        code, report = run_check(self.dist)
        self.assertEqual(code, 0)
        self.assertIs(report["ok"], True)
        self.assertIs(report["requiredAssetsPresent"], True)
        self.assertEqual(report["missingReferencedAssets"], [])
        self.assertEqual(report["referencedAssets"], ["_astro/app.css", "_astro/app.js"])
        self.assertEqual(report["findings"], [])


class MissingAssetTests(ReleaseCheckTestCase):
    def test_missing_referenced_chunk_fails(self) -> None:
        # The JS chunk vanishes from the build but index.html still points at it:
        # the old sizes.get(..., 0) accounting counted 0 bytes and let this pass.
        (self.dist / "_astro" / "app.js").unlink()
        code, report = run_check(self.dist)
        self.assertEqual(code, 1)
        self.assertIs(report["ok"], False)
        self.assertEqual(report["missingReferencedAssets"], ["_astro/app.js"])
        self.assert_finding(report, "missing-referenced-asset", "_astro/app.js")

    def test_missing_referenced_css_fails(self) -> None:
        (self.dist / "_astro" / "app.css").unlink()
        code, report = run_check(self.dist)
        self.assertEqual(code, 1)
        self.assertEqual(report["missingReferencedAssets"], ["_astro/app.css"])
        self.assertIs(report["ok"], False)

    def test_missing_required_index_fails(self) -> None:
        # No index.html at all: nothing is "referenced", but the required asset
        # check must still fail the scan instead of reporting an empty clean route.
        (self.dist / "index.html").unlink()
        code, report = run_check(self.dist)
        self.assertEqual(code, 1)
        self.assertIs(report["requiredAssetsPresent"], False)
        self.assert_finding(report, "missing-required-asset", "index.html")
        self.assertIs(report["ok"], False)

    def test_missing_favicon_fails(self) -> None:
        (self.dist / "favicon.svg").unlink()
        code, report = run_check(self.dist)
        self.assertEqual(code, 1)
        self.assert_finding(report, "missing-required-asset", "favicon.svg")

    def test_missing_dist_directory(self) -> None:
        code, report = run_check(self.base / "does-not-exist")
        self.assertEqual(code, 2)
        self.assertIs(report["ok"], False)


class PrivacyMarkerTests(ReleaseCheckTestCase):
    """Each test injects one synthetic marker into a text file (never a real
    local path or usable credential) and asserts the scan fails with the
    matching rule."""

    def inject(self, text: str) -> None:
        path = self.dist / "_astro" / "app.js"
        path.write_text(path.read_text(encoding="utf-8") + "\n" + text + "\n", encoding="utf-8")

    def test_redacted_absolute_path_fails(self) -> None:
        # Placeholder path: real checkouts would match the same rule, but the
        # fixture must not embed any actual machine's directory layout.
        self.inject('const src = "/srv/REDACTED-build-host/example/";')
        code, report = run_check(self.dist)
        self.assertEqual(code, 1)
        self.assertIs(report["ok"], False)
        self.assert_finding(report, "absolute-posix-path", "_astro/app.js")

    def test_loopback_host_fails(self) -> None:
        self.inject('const endpoint = "http://127.0.0.1/example";')
        code, report = run_check(self.dist)
        self.assertEqual(code, 1)
        self.assert_finding(report, "loopback-host", "_astro/app.js")

    def test_superseded_results_marker_fails(self) -> None:
        self.inject('const tree = "results_v2";')
        code, report = run_check(self.dist)
        self.assertEqual(code, 1)
        self.assert_finding(report, "superseded-results", "_astro/app.js")

    def test_credential_literal_fails(self) -> None:
        # Built at runtime from two pieces; the value is a non-usable placeholder.
        name = "api" + "_key"
        self.inject(f'const {name} = "REDACTED-NOT-A-REAL-KEY-000";')
        code, report = run_check(self.dist)
        self.assertEqual(code, 1)
        self.assert_finding(report, "credential-literal", "_astro/app.js")


class ReportingTests(ReleaseCheckTestCase):
    def test_binary_files_enumerated_not_claimed_audited(self) -> None:
        # A binary asset is counted in size totals and listed under
        # binaryFilesNotAudited; the scan must not imply its content was checked.
        (self.dist / "media").mkdir()
        (self.dist / "media" / "clip.mp4").write_bytes(b"\x00\x01\x02")
        code, report = run_check(self.dist)
        self.assertEqual(code, 0)
        self.assertEqual(report["binaryFilesNotAudited"], ["media/clip.mp4"])
        self.assertEqual(report["files"], 5)


if __name__ == "__main__":
    unittest.main()
