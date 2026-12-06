import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowLeft, ArrowRight, ArrowUpRight, Github } from "lucide-react";
import { projects } from "../../data/projects";
import { trackPortfolioEvent } from "../../lib/api";
import { ArchitectureViewer } from "../../features/architecture/ArchitectureViewer";
import { aiArchitectAnalyzeArchitecture, aiArchitectGenerateArchitecture } from "../../features/architecture/aiCloudArchitect";

type FlowMode = "generate" | "analyze";

const decisions = [
  { area: "API CONTRACT", title: "OpenAPI-first stub & live parity", detail: "A shared OpenAPI 3.1 contract lets the FastAPI backend run in zero-key stub mode by default or live OpenRouter/Gemini mode without changing any frontend call sites." },
  { area: "DIAGRAM INTEGRITY", title: "Server-validated Mermaid diagrams", detail: "LLM-generated diagram syntax is validated on the server before reaching the client, preventing broken Mermaid graphs from failing in the browser." },
  { area: "SCHEMA SAFETY", title: "Strict Pydantic response models", detail: "Constraint extraction, architecture options, and 3-pillar analysis outputs are parsed through Pydantic models so malformed LLM responses fail cleanly." },
  { area: "PORTABILITY", title: "Multi-format artifact export", detail: "Architectures export cleanly to Markdown, Mermaid, and JSON so teams can move designs directly into docs, ADRs, and repositories." },
];

const boundaries = [
  { area: "COST ESTIMATES", title: "Indicative sizing vs. live billing", detail: "Cost analysis relies on workload assumptions extracted from requirements rather than live AWS account usage, so figures serve as architectural baselines." },
  { area: "LLM LATENCY", title: "Live inference vs. deterministic stub", detail: "Live OpenRouter or Google Gemini calls introduce upstream latency and 502 error paths; stub mode provides instant fixture responses for local development." },
  { area: "HUMAN REVIEW", title: "Chat proposes changes explicitly", detail: "Follow-up Architect chat surfaces proposed architecture adjustments for review rather than silently overwriting the selected option." },
];

export function AiCloudArchitectPage() {
  const [mode, setMode] = useState<FlowMode>("generate");
  const project = projects.find((item) => item.slug === "ai-cloud-architect")!;
  const config = mode === "generate" ? aiArchitectGenerateArchitecture : aiArchitectAnalyzeArchitecture;

  useEffect(() => {
    document.title = "AI Cloud Architect — Shushank Ranjan";
    document.querySelector('meta[name="description"]')?.setAttribute("content", "Explore AI Cloud Architect: plain-English AWS architecture generation, server-validated Mermaid diagrams, and cost, security, and scalability analysis.");
  }, []);

  function track(target: string, linkType: "github" | "live") {
    void trackPortfolioEvent({ eventType: "project_click", path: window.location.pathname, projectSlug: project.slug, metadata: { target, linkType } });
  }

  return <main id="main" className="case-page projectpilot-case">
    <div className="container">
      <nav className="page-crumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span aria-hidden="true">/</span><Link to="/projects">Projects</Link><span aria-hidden="true">/</span><span aria-current="page">AI Cloud Architect</span></nav>
      <section className="case-hero">
        <div><span className="eyebrow"><span className="eyebrow-line" /> PROJECT CASE STUDY / 02</span><h1>AI Cloud <em>Architect.</em></h1><p>Describe your app in plain English and get three AWS architecture options, a recommendation, a server-validated Mermaid diagram, and cost, security, and scalability analysis.</p>
          <div className="case-hero-actions"><a className="button button-primary" href={project.github} target="_blank" rel="noopener noreferrer" onClick={() => track(project.github, "github")}><Github size={17} /> View GitHub <ArrowUpRight size={16} /></a>{project.demo && <a className="button button-secondary" href={project.demo} target="_blank" rel="noopener noreferrer" onClick={() => track(project.demo!, "live")}>Live demo <ArrowUpRight size={16} /></a>}</div>
        </div>
        <div className="case-hero-meta"><span>TYPE <strong>AWS ARCHITECTURE GENERATOR</strong></span><span>FOCUS <strong>FASTAPI · OPENROUTER / GEMINI</strong></span><span>STACK <strong>NEXT.JS 16 · FASTAPI · DOCKER COMPOSE</strong></span></div>
      </section>

      <section className="case-section" aria-labelledby="architect-problem"><div className="case-section-label">01 / THE PROBLEM</div><div><h2 id="architect-problem">Turn plain-English requirements into production-ready AWS designs.</h2><p>Designing cloud infrastructure from scratch requires balancing cost, security posture, and scaling tradeoffs across dozens of AWS services before a single line of Terraform is written.</p><p>AI Cloud Architect extracts constraints and assumptions from a plain-English app description, compares three AWS architecture options with a clear recommendation, and produces diagrams and trade-off analyses ready to export.</p></div></section>

      <section className="case-section" aria-labelledby="architect-features"><div className="case-section-label">02 / SYSTEM CAPABILITIES</div><div><h2 id="architect-features">From prompt to exportable blueprint.</h2><div className="case-feature-grid"><div><span>01</span><h3>Constraint extraction</h3><p>Parses plain-English requirements or example prompts to surface workload assumptions and constraints.</p></div><div><span>02</span><h3>3 AWS options compared</h3><p>Generates three distinct AWS architectures with tradeoffs and a recommended primary option.</p></div><div><span>03</span><h3>Mermaid &amp; 3-pillar audit</h3><p>Renders server-validated Mermaid diagrams alongside cost, security, and scalability analysis.</p></div><div><span>04</span><h3>Architect chat &amp; export</h3><p>Refines designs through conversational chat with proposed changes and exports to Markdown, Mermaid, or JSON.</p></div></div></div></section>

      <div className="projectpilot-flow" data-mode={mode === "analyze" ? "deep-dive" : "ideas"}>
        <div className="projectpilot-flow-switch" role="group" aria-label="AI Cloud Architect workflow">
          <div><span className="eyebrow"><span className="eyebrow-line" /> 03 / SYSTEM WALKTHROUGH</span><p>Switch between option generation and diagram/analysis to inspect the pipeline.</p></div>
          <div className="projectpilot-mode-buttons"><button type="button" aria-pressed={mode === "generate"} className={mode === "generate" ? "is-current" : ""} onClick={() => setMode("generate")}>01 <span>Generate 3 options</span></button><button type="button" aria-pressed={mode === "analyze"} className={mode === "analyze" ? "is-current" : ""} onClick={() => setMode("analyze")}>02 <span>Diagram, chat &amp; export</span></button></div>
        </div>
        <ArchitectureViewer key={mode} config={config} />
      </div>

      <section className="case-section" aria-labelledby="architect-decisions"><div className="case-section-label">04 / ARCHITECTURE DECISIONS</div><div><h2 id="architect-decisions">Choices behind the workflow.</h2><div className="case-detail-list">{decisions.map((item) => <article key={item.title}><div><span className="pilot-detail-area">{item.area}</span><h3>{item.title}</h3></div><p>{item.detail}</p></article>)}</div></div></section>
      <section className="case-section" aria-labelledby="architect-limits"><div className="case-section-label">05 / OPERATIONAL BOUNDARIES</div><div><h2 id="architect-limits">Tradeoffs &amp; constraints.</h2><div className="case-detail-list">{boundaries.map((item) => <article key={item.title}><div><span className="pilot-detail-area">{item.area}</span><h3>{item.title}</h3></div><p>{item.detail}</p></article>)}</div></div></section>
      <div className="case-bottom-nav"><Link to="/projects"><ArrowLeft size={17} /> All projects</Link><Link to="/projects/cloud-log-monitoring">Cloud Log Monitoring case study <ArrowRight size={17} /></Link></div>
    </div>
  </main>;
}
