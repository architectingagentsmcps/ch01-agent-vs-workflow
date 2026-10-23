# The end-to-end Chapter 1 path

| Step | Responsibility | Why it exists |
|---|---|---|
| 1 | Validate the hashed original snapshot | Reject malformed or altered bundled content |
| 2 | Seed PostgreSQL in a transaction | Create a reproducible local evidence set |
| 3 | UI sends a bounded scenario request | Make task, fixture and allowances visible |
| 4 | API validates request and current source inventory | Reject invalid parameters and corrupt evidence |
| 5 | Agent runs three separate policies | Compare control choices, not different corpora |
| 6 | Propose an operation | Deterministic by default; optional Azure for one candidate |
| 7 | Admit operation and read allowance | Deny forbidden work before dispatch |
| 8 | Read-only MCP tool queries PostgreSQL | Isolate tool transport from control logic |
| 9 | Observe result and choose next proposal | Fixed path or reference-following choice |
| 10 | Validate exact source span and supported fact | Quoting arbitrary text is not task acceptance |
| 11 | Persist comparison and source version | Retain successful and adverse results |
| 12 | UI displays traces, citations and explanation | Let the reader inspect the actual behavior |

```mermaid
flowchart LR
  Maya["Maya: explain a VLAN"] --> UI["React / nginx"]
  UI --> API["Typed FastAPI API"]
  API --> Agent["Study-agent container"]
  Agent --> Admission["Admission + work budgets"]
  Admission --> MCP["Read-only course-MCP container"]
  MCP --> DB[("PostgreSQL")]
  Seed["Validated corpus seed"] --> DB
  DB --> MCP
  MCP --> Agent
  Agent --> Fact["Exact-span + supported-fact check"]
  Fact --> API
  API --> DB
  API --> UI
```

## Worked ADR

Requirement: explain the supported VLAN definition from current bundled
evidence, with no writes, bounded reads, and an inspectable failure.

Alternatives: lookup is simplest for a known stable ID; a fixed sequence is
sufficient for a known path; following observed pointers tolerates a changed
path. A workflow can itself follow references and does not need an LLM.

Decision: implement all three over one common boundary and show the adverse
changed-reference row. Default to deterministic proposals. Add Azure only as
an opt-in proposer, not as a source of authority or a fallback.

Evidence: unit suite plus actual Compose/browser rehearsal recorded separately
in docs/evidence. The fixture is synthetic and not a broad effectiveness study.

Consequences: more observable teaching steps, but not proof that generative
agents are necessary. No index/embedding, multi-agent orchestration, distributed
workflow engine, or real-device integration is hidden behind this diagram.
