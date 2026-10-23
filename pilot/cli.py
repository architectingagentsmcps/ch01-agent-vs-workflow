import argparse
import asyncio
import json
import sys

from .core import compare
from .corpus import PilotError, SCENARIOS


def main():
    parser = argparse.ArgumentParser(
        description="Offline Chapter 1 comparison; no provider calls.",
        epilog="Exit code zero means the comparison report was produced, not that every "
               "candidate succeeded. Inspect status, reason_code, goal_met and trace.")
    parser.add_argument("--scenario", choices=SCENARIOS, default="base")
    parser.add_argument("--max-steps", type=int, choices=range(1, 9), default=6)
    parser.add_argument("--max-reads", type=int, choices=range(1, 6), default=3)
    args = parser.parse_args()
    try:
        report = asyncio.run(compare(scenario=args.scenario, max_steps=args.max_steps,
                                     max_reads=args.max_reads))
        print("Comparison report only: exit code zero does not mean every candidate succeeded. "
              "Inspect each result's status, reason_code, goal_met and trace.", file=sys.stderr)
        print(json.dumps(report, indent=2))
    except PilotError as exc:
        print(json.dumps({"status": "failed", "reason_code": exc.code}))
        raise SystemExit(2)


if __name__ == "__main__":
    main()
