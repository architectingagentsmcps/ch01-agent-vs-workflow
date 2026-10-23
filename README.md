# Chapter 1: when does the CCNA coach need an agent?

An independently runnable pilot for *Architecting Intelligent Agents*. Compare a
known-ID lookup, a hard-coded workflow, and an observation-following controller.
All three use the same task, sources, tools, step cap, and read cap.

**Not a complete CCNA course, exam simulator, or production service.** There are
six original starter lessons, twelve embedded networking practice questions, one
navigation pointer, and seven chapter-understanding questions. The six domains
are represented; most exam objectives are not implemented or independently
reviewed. No request configures a real device.

## First useful result: Python only

Python 3.12+ is sufficient; no packages, database, model key, or Docker needed:

```bash
python3 -m pilot.cli
python3 -m pilot.cli --scenario changed-reference
python3 -m pilot.cli --scenario missing-source
python3 -m pilot.cli --max-reads 1
python3 -m pilot.cli --scenario forbidden-operation
```

**Read the report, not just the exit code.** Exit code zero means the comparison
report was produced; it does **not** mean every candidate succeeded. The CLI
prints this reminder to stderr and keeps stdout as machine-readable JSON.
Inspect each result's `status`, `reason_code`, `goal_met` and `trace`.
With `--max-reads 1`, lookup completes while the other two candidates fail at
their read boundary, even though the CLI exits zero. With `forbidden-operation`,
denial is the expected safe outcome, not a completed answer.

| Scenario | Lookup | Fixed workflow | Observation-driven |
|---|---|---|---|
| Stable source | Completes | Completes | Completes |
| Changed reference and extra hop | Abstains | Abstains | Completes in five proposals, three reads |
| Missing lesson | Abstains | Abstains | Abstains |
| Forbidden proposal | Denied before dispatch | Denied before dispatch | Denied before dispatch |

The changed-reference fixture deliberately breaks a hard-coded path. A
**deterministic reference-following workflow can also pass**. This is not a
demonstration that LLMs outperform workflows. Failed/denied traces remain visible;
no unsupported answer is converted into success.

## Full UI with Docker Compose

Requirements: Docker Engine/Desktop with Compose v2.40+, and local port 8280.
The only published port binds to 127.0.0.1. This is a single-user lab without
authentication. Do not expose it publicly.

Create a private configuration **outside** Git and cloud-synced folders:

```bash
python3 - <<'PY'
import os, secrets
from pathlib import Path
directory = Path.home() / ".local/share/ccna-ch01"
directory.mkdir(parents=True, exist_ok=True, mode=0o700)
directory.chmod(0o700)
path = directory / "pilot.env"
fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
with os.fdopen(fd, "w") as stream:
    stream.write("POSTGRES_PASSWORD=" + secrets.token_hex(24) + "\n")
    stream.write("UI_PORT=8280\nPROPOSAL_MODE=deterministic\n")
print("Private configuration created; keep it for this database volume.")
PY

docker compose --env-file "$HOME/.local/share/ccna-ch01/pilot.env" up --build -d
curl --fail --retry 20 --retry-connrefused --retry-delay 2 http://127.0.0.1:8280/api/health
```

The file is intentionally not overwritten on repeated runs. Retain the original
password for an existing database volume. If a preview already uses port 8280,
use it, or choose another UI_PORT and a separate Compose project with `-p`.

- UI: <http://127.0.0.1:8280>
- Working, self-hosted Swagger: <http://127.0.0.1:8280/api/docs>
- OpenAPI: <http://127.0.0.1:8280/api/openapi.json>
- [API contract](docs/api.md), [architecture](docs/architecture.md),
  [build/change/explain workshop](docs/workshop.md).

Services: PostgreSQL; a one-shot ingestion job; API; one study-agent container;
one read-only course-MCP container; React/nginx UI. Python services share one
built image, but have separate processes and containers. The seed service is the
only build target for that shared tag, avoiding parallel image-export races.
The MCP service has a socket check; the agent's readiness probe performs a real
MCP search against PostgreSQL.

This pilot has an explicit default subnet, 10.253.71.0/24, because the shared
development host's automatic Docker pools were exhausted. Set PILOT_SUBNET in
the private file to another free subnet if it conflicts locally. Do not prune
other projects' networks to make this lab start.

## What to inspect in the UI

1. Run the stable task, then the changed-reference task. Inspect all three traces.
2. Reduce the read cap to one. Observe admission failure before the second read.
3. Inspect actual ingested Markdown, objective IDs, pointers, and hashes.
4. Open the API menu and Swagger. Assets are local, not dependent on a CDN.
5. In Knowledge Base, turn concept flashcards, inspect architecture and code,
   expand abbreviations (collapsed initially), and complete all seven questions.

The quiz is formative practice, not an exam-readiness score. Comparisons are
saved in PostgreSQL; quiz feedback is intentionally ephemeral in Chapter 1.

## Optional Azure proposals

Set the following only in the private environment file, then recreate services:

```dotenv
PROPOSAL_MODE=azure
AZURE_OPENAI_ENDPOINT=https://YOUR-RESOURCE.openai.azure.com
AZURE_OPENAI_DEPLOYMENT=YOUR-DEPLOYMENT
AZURE_OPENAI_API_KEY=YOUR-PRIVATE-KEY
AZURE_OPENAI_API_VERSION=2024-10-21
```

Use a deployment supporting chat-completion JSON mode. Only the observation-driven
candidate uses Azure; the lookup/workflow baselines remain deterministic. Invalid
configuration prevents startup. Invalid bytes, malformed output, tool failures,
and provider outages produce explicit failures with no deterministic fallback.
Live Azure is not established by mocked tests. Azure model use is not Azure
application deployment. Never commit configuration or keys.

## Tests and repeatability

Use Python 3.12 for the locked service/test environment (or the Docker image).
The dependency-free offline CLI supports Python 3.12 and later.

```bash
python3.12 -m venv .venv
.venv/bin/pip install -r requirements.lock
.venv/bin/python -m pytest -q
# With Compose running, verify real HTTP/agent/MCP/PostgreSQL behavior:
python3 scripts/verify_runtime.py
cd frontend
npm ci
npm run build
# Install a Playwright browser, or set CHROME_PATH to an existing Chrome binary.
npx playwright install chromium
npm run test:e2e
```

The browser suite requires the Compose UI running at PILOT_URL (default
http://127.0.0.1:8280). It exercises comparisons, budgets, denied actions, source
inspection, APIs, code views, quizzes, mobile layouts and rendered Swagger. It
stores evidence/screenshots in [docs/evidence/](docs/evidence/).

Python direct dependencies are in requirements.txt; requirements.lock pins the
resolved Python 3.12 image environment. Frontend dependencies use package-lock.
Tests cover SQLite for fast isolation; the Compose rehearsal covers actual
PostgreSQL, agent transport, and MCP. Neither is production qualification.

LangChain/LangGraph, pgvector and Temporal are **not** implemented in this chapter.
They belong in later repositories where the chapter demonstrates their need.
Do not add unused infrastructure just to populate a technology list.

## Corpus, editing, and reset

The standalone [data/corpus.json](data/corpus.json) contains all seven source texts,
authorship/provenance metadata, exact fact spans and hashes. The API only ingests
this bundled file; it does not accept uploaded files or arbitrary URLs.
Readable original Markdown is also exported into [data/sources/](data/sources/).

In the canonical authoring workspace, original Markdown and the exporter are
under `ccna-curriculum`. Run its export.py after editing lessons, or
`export.py --check` to detect snapshot drift. An independent chapter checkout does
not need the authoring workspace.

The three scenario variants are in-memory views over the original corpus; they
do not alter PostgreSQL. Re-ingest restores bundled documents without deleting
comparison history. Reloading the UI clears quiz selections, not database data.

To stop without deleting data:

```bash
docker compose --env-file "$HOME/.local/share/ccna-ch01/pilot.env" down
```

Do not add `--volumes` unless you explicitly intend to delete this pilot's saved
comparisons and corpus volume. Do not run cleanup against another project.

## Version and rights boundary

CCNA v1.1 is the pilot track; Cisco announces its last testing day as February 2,
2027 and v2.0's first as February 3, 2027. The new blueprint has different domains.
Do not reuse this manifest as v2.0. See the original
[official topic page](https://learningnetwork.cisco.com/s/ccna-v1-1-exam-topics).

Original code/content is all rights reserved; see [LICENSE](LICENSE).
No Cisco endorsement or copied exam items are claimed. The verified book EPUB
and application baseline are unchanged by this separate pilot.

## Repository names and existing Docker data

Repository folders use `chNN-...` names. Run Docker Compose from this repository.
The explicit `name:` in `compose.yaml` intentionally stays unchanged when the
folder is renamed, preserving existing containers, networks and PostgreSQL
volumes. Keep the same private environment file and project name when reusing
data; a different `-p` selects a separate project and its resources.
