# API contract

The UI proxies /api to the API container. Swagger is /api/docs and the OpenAPI
schema is /api/openapi.json. Swagger JavaScript/CSS and their licence are served
locally by the UI. No CDN is required to use the explorer after image creation.

| Method | Path after /api | Meaning | Important responses |
|---|---|---|---|
| GET | /health | Database/corpus readiness and configured mode | 200, 503 |
| GET | /curriculum | Versioned starter inventory and provenance | 200, 503 |
| GET | /documents | Actual ingested records, text, pointers and hashes | 200, 503 |
| POST | /ingest | Re-ingest bundled sources only; keep history | 200, 503 |
| POST | /compare | Execute three policies with the same allowances; save result | 200, 422, 503 |
| GET | /comparisons | At most 20 saved runs with source version hash | 200, 503 |
| GET | /knowledge | Ordered knowledge sections and seven public questions | 200 |
| POST | /understanding | Grade exactly seven choices with rationales | 200, 422 |
| GET | /code | Three fixed public code files, no arbitrary paths/environment | 200 |

Example:

```bash
curl --fail http://127.0.0.1:8280/api/compare \
  -H 'Content-Type: application/json' \
  -d '{"question":"What is a VLAN?","scenario":"changed-reference","max_steps":6,"max_reads":3}'
```

Scenarios: base, changed-reference, missing-source, forbidden-operation.
Step caps: 1-8. Read caps: 1-5. Unknown fields and invalid inputs are HTTP 422.

A valid comparison is HTTP 200 even when a candidate is failed, denied, or
abstained. Inspect status and reason_code, not just the HTTP code. Every candidate
returns its actual attempted-work trace, answer/citation or null, mode, and
scenario-goal result. A valid task answer is an exact span read during that run,
matching the single supported VLAN fact. Other tasks abstain explicitly.

Dependency/corpus failures outside a run return HTTP 503 with
`{"detail":"CODE"}`. Known codes include DATABASE_UNAVAILABLE, CORPUS_UNAVAILABLE,
INVALID_CORPUS, EVIDENCE_INVALID, AGENT_UNAVAILABLE and AGENT_OUTPUT_INVALID.
Inside a run, TOOL_UNAVAILABLE, TOOL_OUTPUT_INVALID, PROVIDER_UNAVAILABLE and
MODEL_OUTPUT_INVALID are explicit terminal failures, never fallback answers.

The internal agent has GET /health (process/config) and GET /ready (actual MCP
readiness), plus POST /compare. The read-only MCP server exposes search_course
and read_course over Streamable HTTP at /mcp. These ports are not host-published.
MCP results have explicit `matches`/`document` envelopes, including null misses.

This is a loopback-bound, single-user lab. Authentication, authorization,
pagination, migrations, production quotas and multi-user progress are later
chapter work, not capabilities inferred from endpoint availability.
