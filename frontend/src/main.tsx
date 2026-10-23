import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import type { CodeFile, Comparison, Corpus, Grade, Learning, OpenAPI } from "./types";
import "./styles.css";

async function api<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, options);
  if (!response.ok) throw new Error(`HTTP ${response.status}: ${(await response.text()).slice(0, 240)}`);
  return response.json();
}
function message(error: unknown) { return error instanceof Error ? error.message : String(error); }
const post = (body: unknown): RequestInit => ({
  method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(body),
});
const names: Record<string, string> = {
  lookup: "Direct lookup", "fixed-workflow": "Fixed workflow", "observation-driven": "Observe & adapt",
};

function Illustration() {
  return <><svg className="illustration" viewBox="0 0 720 210" role="img"
    aria-label="Maya asks a question; the controller admits a read, observes evidence, and returns a supported fact.">
    <defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10z" fill="#176b61"/></marker></defs>
    <circle cx="60" cy="59" r="22" fill="#edc097"/><path d="M35 125 Q33 82 60 82 Q89 82 87 125" fill="#176b61"/>
    <text x="60" y="153" textAnchor="middle">Maya</text>
    {[["Ask", 125], ["Admit", 275], ["Read", 425], ["Validate", 575]].map(([label, x]) =>
      <g key={label}><rect x={Number(x)} y="35" width="120" height="70" rx="15" fill="#fff" stroke="#176b61" strokeWidth="2"/>
        <text x={Number(x) + 60} y="77" textAnchor="middle">{label}</text></g>)}
    {[245, 395, 545].map(x => <path key={x} d={`M${x} 70h28`} stroke="#176b61" strokeWidth="2" markerEnd="url(#arrow)"/>)}
    <path className="flow-line" d="M485 107v55H335v-55" fill="none" stroke="#176b61" strokeWidth="2" strokeDasharray="7 5" markerEnd="url(#arrow)"/>
    <text x="410" y="195" textAnchor="middle">Observe the pointer. Choose the next read.</text>
  </svg><div className="mobile-flow"><p><strong>Maya asks: What is a VLAN?</strong></p>
    <ol>{["Propose a read", "Admit within the budget", "Read and observe the pointer", "Validate the exact supporting fact"].map(x => <li key={x}>{x}</li>)}</ol>
    <p>Follow the observed pointer for another read when needed.</p></div></>;
}

function Flashcards() {
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});
  const cards = [
    ["Lookup", "Known document ID", "Read the known source directly. Best when the path is stable."],
    ["Workflow", "Known sequence", "Run a predetermined path. A workflow can also follow references."],
    ["Controller", "Observed next step", "Read the pointer, admit the next action, then validate the result."],
  ];
  return <div className="cards">{cards.map(([id, title, explanation]) =>
    <button className="flashcard" key={id} aria-pressed={!!flipped[id]}
      onClick={() => setFlipped({...flipped, [id]: !flipped[id]})}>
      <span className="eyebrow">{id}</span><strong>{flipped[id] ? explanation : title}</strong>
      <small>{flipped[id] ? "Click to turn back" : "Click to reveal the decision"}</small>
    </button>)}</div>;
}

function App() {
  const [tab, setTab] = useState("Overview");
  const [section, setSection] = useState("about");
  const [corpus, setCorpus] = useState<Corpus | null>(null);
  const [learning, setLearning] = useState<Learning | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [scenario, setScenario] = useState("base");
  const [question, setQuestion] = useState("What is a VLAN?");
  const [reads, setReads] = useState(3);
  const [steps, setSteps] = useState(6);
  const [comparison, setComparison] = useState<Comparison | null>(null);
  const [domain, setDomain] = useState("all");
  const [schema, setSchema] = useState<OpenAPI | null>(null);
  const [code, setCode] = useState<CodeFile[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [grade, setGrade] = useState<Grade | null>(null);
  const [mode, setMode] = useState("");

  async function load() {
    setError("");
    try {
      const [c, l, h] = await Promise.all([
        api<Corpus>("/documents"), api<Learning>("/knowledge"), api<{mode: string}>("/health")]);
      setCorpus(c); setLearning(l); setMode(h.mode);
    } catch (e) { setError(message(e)); }
  }
  useEffect(() => { void load(); }, []);
  useEffect(() => {
    if (tab === "APIs") void api<OpenAPI>("/openapi.json").then(setSchema).catch(e => setError(message(e)));
    if (tab === "Knowledge Base" && section === "code")
      void api<CodeFile[]>("/code").then(setCode).catch(e => setError(message(e)));
  }, [tab, section]);

  async function runComparison() {
    setError(""); setBusy(true); setComparison(null);
    try {
      setComparison(await api<Comparison>("/compare", post({
        question, scenario, max_reads: reads, max_steps: steps,
      })));
    } catch (e) { setError(message(e)); }
    finally { setBusy(false); }
  }
  async function reingest() {
    setBusy(true); setError("");
    try { await api("/ingest", {method: "POST"}); await load(); }
    catch (e) { setError(message(e)); }
    finally { setBusy(false); }
  }
  async function checkAnswers() {
    setBusy(true); setError("");
    try {
      setGrade(await api<Grade>("/understanding", post({
        answers: learning!.questions.map(q => answers[q.id]),
      })));
    } catch (e) { setError(message(e)); }
    finally { setBusy(false); }
  }
  const selected = learning?.sections.find(s => s.id === section);

  return <div className="app">
    <header><a className="brand" href="/" aria-label="CCNA Study Coach home"><span className="brand-mark">C</span>
      <span>CCNA Study Coach<small>Architecting Intelligent Agents / Chapter 01</small></span></a>
      <a className="swagger" href="/api/docs" target="_blank" rel="noreferrer">Swagger UI ↗</a></header>
    <div className="notice">Original pilot material · CCNA v1.1 · Independent review pending · No real-device access</div>
    <nav className="top-nav" aria-label="Main navigation">{["Overview", "Compare policies", "Ingested corpus", "APIs", "Knowledge Base"].map(name =>
      <button key={name} aria-current={tab === name ? "page" : undefined} onClick={() => setTab(name)}>{name}</button>)}</nav>
    <main>
      {error && <div className="error" role="alert"><strong>Action could not complete.</strong> {error}
        <button onClick={() => void load()}>Retry loading data</button></div>}
      {!corpus || !learning ? <p role="status">Connecting to the pilot services...</p> : <>
        {tab === "Overview" && <>
          <section className="hero"><div><span className="eyebrow">Start small. Make the choice visible.</span>
            <h1>Not every question<br/>needs an agent.</h1>
            <p>Maya wants to understand a VLAN. Compare three ways to find a supported answer, then change the evidence path.</p>
            <button className="primary" onClick={() => setTab("Compare policies")}>Run your first comparison →</button>
          </div><div className="lesson-card"><span className="eyebrow">The architecture question</span>
            <h2>What should decide<br/>the next step?</h2><p>A known address, a fixed sequence, or a fresh observation?</p>
            <span className="pill">{mode} proposals</span></div></section>
          <div className="stats"><article><strong>6</strong><span>domains represented</span></article>
            <article><strong>{corpus.documents.filter(d => d.kind === "lesson").length}</strong><span>original starter lessons</span></article>
            <article><strong>3</strong><span>policies, same allowances</span></article>
            <article><strong>7</strong><span>understanding questions</span></article></div>
          <section className="panel"><span className="eyebrow">A complete, bounded loop</span><Illustration/>
            <p className="muted">A deterministic reference-following workflow can also handle a changing pointer. This pilot does not prove LLM superiority.</p></section>
          <h2>A curriculum seed, not a complete course</h2>
          <div className="domain-grid">{corpus.metadata.domains.map(d => <article className="panel" key={d.id}>
            <span className="eyebrow">{d.id} / exam weight {d.weight}%</span><h3>{d.name}</h3>
            <p>One original starter lesson. Objective coverage is partial.</p>
            <button onClick={() => {setDomain(d.id); setTab("Ingested corpus");}}>Inspect source →</button>
          </article>)}</div>
        </>}
        {tab === "Compare policies" && <>
          <span className="eyebrow">Chapter 1 laboratory</span><h1>Same task. Different control.</h1>
          <p>Only the supported VLAN-definition task is implemented. Other questions abstain explicitly.</p>
          <section className="panel controls">
            <label>Question<input value={question} maxLength={240} onChange={e => setQuestion(e.target.value)}/></label>
            <label>Scenario<select value={scenario} onChange={e => {setScenario(e.target.value); setComparison(null);}}>
              <option value="base">Stable source</option><option value="changed-reference">Changed reference + extra hop</option>
              <option value="missing-source">Missing supporting lesson</option><option value="forbidden-operation">Forbidden operation</option>
            </select></label>
            <label>Read allowance<select value={reads} onChange={e => setReads(Number(e.target.value))}>{[1,2,3,4,5].map(n => <option key={n}>{n}</option>)}</select></label>
            <label>Step allowance<select value={steps} onChange={e => setSteps(Number(e.target.value))}>{[1,2,3,4,5,6,7,8].map(n => <option key={n}>{n}</option>)}</select></label>
            <button className="primary" disabled={busy || !question.trim()} onClick={() => void runComparison()}>{busy ? "Running..." : "Compare all three"}</button>
          </section>
          {comparison && <><div className="cards">{comparison.results.map(r => <article className="panel result" key={r.candidate}>
            <span className="eyebrow">{r.mode}</span><h2>{names[r.candidate]}</h2>
            <span className={`status ${r.status}`}>{r.status}</span><p className="reason">{r.reason_code}</p>
            <p>{r.answer ?? "No answer returned."}</p><p>{r.steps} proposals · {r.reads} admitted read attempts</p>
            <p><strong>Scenario goal:</strong> {r.goal_met ? "met" : "not met"}</p>
            {r.citation && <small className="citation">Source: {r.citation.document_id}<br/>Exact characters [{r.citation.start}, {r.citation.end})<br/>
              SHA-256: {r.citation.source_sha256}</small>}
            <details><summary>Inspect execution trace</summary><ol className="trace">{r.trace.map(t => <li key={t.step}>
              <strong>{t.operation}</strong><code>{t.target || "—"}</code><span>{t.status}: {t.observation ?? "terminal decision"}</span>
            </li>)}</ol></details>
          </article>)}</div><aside className="panel">{comparison.limitations.map(t => <p key={t}>{t}</p>)}
            <small>Saved comparison: {comparison.id}</small></aside></>}
        </>}
        {tab === "Ingested corpus" && <>
          <span className="eyebrow">{corpus.metadata.exam_version}</span><h1>See what was ingested.</h1>
          <p>Read the actual source, objective mapping and content hash. These are author-draft fixtures, not independently approved lessons.</p>
          <div className="toolbar"><label>Domain<select aria-label="Domain" value={domain} onChange={e => setDomain(e.target.value)}>
            <option value="all">All six domains</option>{corpus.metadata.domains.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select></label><button disabled={busy} onClick={() => void reingest()}>Re-ingest bundled corpus</button></div>
          <p className="hash">Corpus {corpus.metadata.corpus_version} / SHA-256 {corpus.metadata.corpus_sha256}</p>
          {corpus.documents.filter(d => domain === "all" || d.domain_id === domain).map(d => <details className="panel source" key={d.id}>
            <summary>{d.title} <small>{d.domain_id} · {d.kind}</small></summary>
            <p>Introduces objectives: {d.objective_ids.join(", ")} · Partial coverage · Next source: {d.next_id ?? "none"}</p>
            <p>Revision {d.revision} · {d.review_status} · {d.authorship} · Independent review pending</p>
            <p>{d.source_references.map(url => <a key={url} href={url} target="_blank" rel="noreferrer">Objective provenance ↗</a>)}</p>
            <p className="hash">Document {d.id} / SHA-256 {d.source_sha256}</p><pre>{d.text}</pre>
          </details>)}
        </>}
        {tab === "APIs" && <>
          <span className="eyebrow">Typed contracts</span><h1>Explore the application APIs.</h1>
          <p><a className="primary link-button" href="/api/docs" target="_blank" rel="noreferrer">Open interactive Swagger UI ↗</a></p>
          <p>HTTP 503 means an unavailable dependency or invalid corpus. HTTP 422 means invalid input. A run may terminate as failed or denied inside a valid HTTP-200 result.</p>
          <div className="api-list">{schema ? Object.entries(schema.paths).flatMap(([path, methods]) =>
            Object.entries(methods).filter(([method]) => ["get","post"].includes(method)).map(([method, operation]) =>
              <article className="panel" key={`${method}${path}`}><span className="pill">{method.toUpperCase()}</span>
                <code>{path}</code><h3>{operation.summary}</h3><p>{operation.description}</p>
                <small>Documented responses: {Object.keys(operation.responses).join(", ")}</small></article>)) : <p>Loading OpenAPI schema...</p>}</div>
        </>}
        {tab === "Knowledge Base" && <div className="knowledge">
          <nav className="side-nav" aria-label="Knowledge Base navigation">{learning.sections.map(s =>
            <button key={s.id} aria-current={section === s.id ? "page" : undefined} onClick={() => setSection(s.id)}>{s.title}</button>)}</nav>
          <section><span className="eyebrow">Understand before adding complexity</span><h1>{selected?.title}</h1>
            <p className="lead">{selected?.text}</p>
            {section === "concept" && <><Illustration/><h2>All concepts at a glance</h2><Flashcards/>
              <aside className="panel"><h3>Try a practical change</h3><p>Run the stable source, select the changed-reference scenario, and inspect why only the observation-driven candidate finds the renamed lesson. Then set the read allowance to one.</p>
                <button onClick={() => setTab("Compare policies")}>Open the experiment →</button></aside></>}
            {section === "architecture" && <div className="architecture">
              {["React UI", "Typed API + saved comparisons", "Study-agent container", "Read-only course-MCP container", "PostgreSQL + pinned original corpus"].map((x,i) => <div key={x}><span>{i+1}</span>{x}</div>)}
              <p>The seed job ingests before services start. No service sends a device configuration command.</p></div>}
            {section === "code" && code.map(file => <details className="panel source" key={file.name}><summary>{file.name}</summary><pre>{file.source}</pre></details>)}
            {section === "glossary" && <details className="panel"><summary>Abbreviations</summary>
              <p>MCP — Model Context Protocol<br/>VLAN — Virtual Local Area Network<br/>ADR — Architecture Decision Record<br/>RAG — Retrieval-Augmented Generation</p></details>}
            {section === "understanding" && <form onSubmit={e => {e.preventDefault(); void checkAnswers();}}>
              {learning.questions.map((q,i) => <fieldset key={q.id}><legend>{i+1}. {q.question}</legend>
                {q.options.map((option,n) => <label className="answer" key={option}><input type="radio" name={q.id}
                  checked={answers[q.id] === n} onChange={() => {setAnswers({...answers,[q.id]:n}); setGrade(null);}} required/>{option}</label>)}
                {grade && <p className="feedback">{grade.feedback[i].correct ? "Correct. " : "Review this. "}{grade.feedback[i].explanation}</p>}
              </fieldset>)}
              <button className="primary" disabled={busy || Object.keys(answers).length !== 7}>Check my answers</button>
              {grade && <p className="score" role="status">{grade.score} / {grade.total} — formative practice, not certification readiness.</p>}
            </form>}
          </section>
        </div>}
      </>}
    </main><footer>Chapter 1 pilot · Original authored material · No certification or production-readiness claim</footer>
  </div>;
}

createRoot(document.getElementById("root")!).render(<App/>);
