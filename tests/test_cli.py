import json
from pathlib import Path
import subprocess
import sys

import pytest


@pytest.mark.parametrize("arguments,statuses", [
    ([], ["completed", "completed", "completed"]),
    (["--scenario", "changed-reference"], ["abstained", "abstained", "completed"]),
    (["--scenario", "missing-source"], ["abstained", "abstained", "abstained"]),
    (["--max-reads", "1"], ["completed", "failed", "failed"]),
    (["--scenario", "forbidden-operation"], ["denied", "denied", "denied"]),
])
def test_offline_cli_distinguishes_exit_status_from_candidate_results(arguments, statuses):
    result = subprocess.run(
        [sys.executable, "-S", "-m", "pilot.cli", *arguments],
        cwd=Path(__file__).resolve().parents[1], capture_output=True, text=True, check=False)
    assert result.returncode == 0
    report = json.loads(result.stdout)
    assert [row["status"] for row in report["results"]] == statuses
    assert "exit code zero does not mean every candidate succeeded" in result.stderr
    assert all(field in result.stderr for field in ("status", "reason_code", "goal_met", "trace"))


def test_help_explains_comparison_exit_semantics():
    result = subprocess.run(
        [sys.executable, "-S", "-m", "pilot.cli", "--help"],
        cwd=Path(__file__).resolve().parents[1], capture_output=True, text=True, check=True)
    assert "not that every candidate succeeded" in " ".join(result.stdout.split())
