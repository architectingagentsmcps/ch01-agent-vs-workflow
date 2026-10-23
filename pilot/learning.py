QUESTIONS = [
    {"id": "q1", "question": "When the document ID is stable and known, which is the simplest choice?",
     "options": ["Direct lookup", "A supervisor team", "A reflective planner", "A graph database"],
     "correct": 0, "explanation": "Known-path retrieval does not need dynamic action selection."},
    {"id": "q2", "question": "What changes in the changed-reference fixture?",
     "options": ["The VLAN definition", "The evidence pointer and terminal ID", "The read allowance",
                 "The exam blueprint"], "correct": 1,
     "explanation": "The definition and allowances stay the same; the path changes."},
    {"id": "q3", "question": "Which statement correctly describes the observation-driven candidate?",
     "options": ["It must be an LLM", "It can ignore budgets", "It follows observed pointers",
                 "It can write to switches"], "correct": 2,
     "explanation": "Its policy follows observations. Here it is deterministic by default."},
    {"id": "q4", "question": "Where must a read budget be checked?",
     "options": ["After the read", "Only in React", "After producing the answer",
                 "Before dispatching the read"], "correct": 3,
     "explanation": "Admission must happen before a tool can consume work or perform an effect."},
    {"id": "q5", "question": "What should happen when the supporting lesson is missing?",
     "options": ["Invent a definition", "Abstain explicitly", "Silently use another model",
                 "Claim success without a citation"], "correct": 1,
     "explanation": "Missing evidence is an explicit non-answer, not permission to fabricate."},
    {"id": "q6", "question": "What does the comparison prove?",
     "options": ["LLMs outperform workflows", "The full course is certified",
                 "A hard-coded path is brittle under this controlled change",
                 "The system is production-ready"], "correct": 2,
     "explanation": "A deterministic reference-following workflow can also pass this fixture."},
    {"id": "q7", "question": "Which description of a VLAN matches the pilot's source?",
     "options": ["A logical Layer 2 broadcast domain", "An encryption algorithm",
                 "An IP routing protocol", "An unrestricted permission grant"], "correct": 0,
     "explanation": "VLANs divide Layer 2 broadcast domains; they do not supply encryption."},
]

SECTIONS = [
    {"id": "about", "title": "About this Project", "text":
     "Build a CCNA study coach while learning agent architecture. Chapter 1 supports one "
     "narrow VLAN-definition task. Six domains have original starter lessons, not full coverage. "
     "Single-user local lab; no authentication, real-device writes, or production qualification."},
    {"id": "concept", "title": "Concept Preview", "text":
     "Known address: lookup. Known sequence: fixed workflow. Changing references: follow "
     "observations. Try the renamed lesson, then reduce reads to one. More agents is not the goal."},
    {"id": "architecture", "title": "Architecture", "text":
     "React -> API -> study-agent container -> read-only course-MCP container -> PostgreSQL. "
     "The seed job validates and ingests a pinned original corpus. The API stores comparison "
     "results. In the offline CLI, local tools replace network/database adapters."},
    {"id": "patterns", "title": "Patterns", "text":
     "Compare three policies over identical tools and allowances. The controller separates "
     "propose, admit, execute, observe, and validate. A reference-following deterministic "
     "workflow is a simpler alternative when dynamic model proposals add no value."},
    {"id": "formulas", "title": "Formulas & Algorithms", "text":
     "Read attempts <= max_reads; proposals <= max_steps. A citation is valid only when its "
     "quote is an exact span in a source read during this run and equals the supported fact. "
     "Ordinary /26 subnet: 2^(32-26)=64 addresses, 62 host addresses; /31 and /32 need separate "
     "rules. No subnet tool is implemented until Chapter 3."},
    {"id": "models", "title": "Models", "text":
     "Default: deterministic proposals, no model or embedding calls. Optional Azure OpenAI "
     "changes only the observation-driven proposer; admission and answer checks remain. "
     "Provider failures are explicit, never converted into deterministic success. "
     "Live Azure is not qualified by offline tests."},
    {"id": "code", "title": "Code Explained", "text":
     "corpus.py validates hashed source text; core.py contains the bounded loop; course_mcp.py "
     "exposes read-only tools; study_agent.py hosts one agent; store.py ingests and persists; "
     "api.py exposes typed contracts. CLI uses the same core as the container service."},
    {"id": "tools", "title": "Tools & Frameworks", "text":
     "Python, FastAPI, Pydantic, SQLAlchemy, psycopg, MCP SDK, HTTPX, PostgreSQL, React, "
     "TypeScript, Vite, nginx and Docker Compose. LangChain, LangGraph, pgvector and Temporal "
     "are deliberately deferred to the chapters that need them, not represented as deployed."},
    {"id": "glossary", "title": "Term Glossary", "text":
     "Agent: controller selecting actions from observations. Workflow: predetermined control "
     "structure, which may itself follow references. MCP: Model Context Protocol. VLAN: "
     "Virtual Local Area Network. ADR: Architecture Decision Record. RAG: Retrieval-Augmented "
     "Generation (not implemented here)."},
    {"id": "understanding", "title": "Check My Understanding", "text":
     "Seven original questions about the concept, project, safety boundaries, and VLAN example. "
     "This is a formative self-check, not a CCNA exam or independent learning assessment."},
]


def public_learning():
    return {"sections": SECTIONS,
            "questions": [{k: v for k, v in q.items() if k not in ("correct", "explanation")}
                          for q in QUESTIONS]}


def grade(answers):
    feedback = [{"id": q["id"], "correct": answer == q["correct"],
                 "correct_option": q["correct"], "explanation": q["explanation"]}
                for q, answer in zip(QUESTIONS, answers, strict=True)]
    return {"score": sum(row["correct"] for row in feedback), "total": len(QUESTIONS),
            "feedback": feedback}
