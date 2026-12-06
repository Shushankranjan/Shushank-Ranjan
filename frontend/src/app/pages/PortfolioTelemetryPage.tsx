import { useEffect } from "react";
import { Link } from "react-router";
import { ArrowLeft, ArrowRight, ArrowUpRight, Github } from "lucide-react";
import { projects } from "../../data/projects";
import { trackPortfolioEvent } from "../../lib/api";
import { ArchitectureViewer } from "../../features/architecture/ArchitectureViewer";
import { portfolioTelemetryArchitecture } from "../../features/architecture/portfolioTelemetry";

const decisions = [
  { area: "RATE LIMITING", title: "Sliding-window IP throttling", detail: "The contact endpoint sits behind an in-memory sliding-window limiter keyed by client IP so bursts receive HTTP 429 instead of flooding PostgreSQL." },
  { area: "TELEMETRY", title: "Non-blocking event tracking", detail: "Page views, project clicks, and resume downloads run asynchronously. If the telemetry endpoint is unreachable, user navigation continues unaffected." },
  { area: "RESILIENCE", title: "Retry backoff with offline fallback", detail: "fetchWithRetry absorbs cold starts on hosted Node instances. When the upstream API stays down, the hero telemetry strip transitions cleanly to an offline state with manual retry." },
  { area: "ENVIRONMENT", title: "Read-only guard for preview builds", detail: "runtimeConfig gates write endpoints based on VITE_PORTFOLIO_ENV so preview deployments never accidentally write to production tables." },
];

const boundaries = [
  { area: "LIMITER SCOPE", title: "In-memory IP rate limit state", detail: "The sliding-window map lives in the Node process memory, which works for single-instance hosting; horizontal multi-replica scaling would move counters into Redis." },
  { area: "COLD STARTS", title: "Free-tier instance wake latency", detail: "Initial /api/stats requests may experience cold-start latency, which the client absorbs through retry backoff and displays transparently in the live latency badge." },
];

export function PortfolioTelemetryPage() {
  const project = projects.find((item) => item.slug === "cloud-portfolio-telemetry")!;

  useEffect(() => {
    document.title = "Cloud Portfolio Telemetry — Shushank Ranjan";
    document.querySelector('meta[name="description"]')?.setAttribute("content", "Explore the live architecture powering this portfolio: Express 5 ingress, IP rate limiting, PostgreSQL telemetry, retry backoff, and graceful degradation.");
  }, []);

  function track(target: string, linkType: "github" | "live") {
    void trackPortfolioEvent({ eventType: "project_click", path: window.location.pathname, projectSlug: project.slug, metadata: { target, linkType } });
  }

  return <main id="main" className="case-page">
    <div className="container">
      <nav className="page-crumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span aria-hidden="true">/</span><Link to="/projects">Projects</Link><span aria-hidden="true">/</span><span aria-current="page">Cloud Portfolio Telemetry</span></nav>
      <section className="case-hero">
        <div><span className="eyebrow"><span className="eyebrow-line" /> PROJECT CASE STUDY / 04</span><h1>Cloud Portfolio <em>Telemetry.</em></h1><p>This site itself is an observable system: live portfolio metrics, non-blocking event tracking, IP rate limiting, and resilient client fallback backed by Express 5 and PostgreSQL.</p>
          <div className="case-hero-actions"><a className="button button-primary" href={project.github} target="_blank" rel="noopener noreferrer" onClick={() => track(project.github, "github")}><Github size={17} /> View GitHub <ArrowUpRight size={16} /></a></div>
        </div>
        <div className="case-hero-meta"><span>TYPE <strong>LIVE TELEMETRY SERVICE</strong></span><span>FOCUS <strong>OBSERVABILITY · RESILIENCE</strong></span><span>STACK <strong>REACT · EXPRESS 5 · POSTGRESQL</strong></span></div>
      </section>

      <section className="case-section" aria-labelledby="tele-problem"><div className="case-section-label">01 / THE DESIGN</div><div><h2 id="tele-problem">Observability without coupling page availability.</h2><p>Portfolio sites are usually static pages. Running live telemetry and a real contact API introduces operational concerns: cold starts, abusive traffic, CORS origins, and database availability.</p><p>The architecture isolates telemetry failures from page rendering while enforcing strict validation and rate limits at the API boundary.</p></div></section>

      <section className="case-section" aria-labelledby="tele-features"><div className="case-section-label">02 / SYSTEM GUARANTEES</div><div><h2 id="tele-features">What runs under the hood.</h2><div className="case-feature-grid"><div><span>01</span><h3>Live hero metrics</h3><p>Aggregates portfolio views, project clicks, messages received, and resume downloads with measured API latency.</p></div><div><span>02</span><h3>Boundary validation</h3><p>Validates contact payloads and telemetry event types before executing parameterized SQL queries.</p></div><div><span>03</span><h3>Unified error envelope</h3><p>Central error middleware formats failures into consistent JSON responses without leaking internal traces.</p></div><div><span>04</span><h3>Graceful degradation</h3><p>Automatic retry logic handles transient API wakeups and falls back cleanly if offline.</p></div></div></div></section>

      <ArchitectureViewer config={portfolioTelemetryArchitecture} />

      <section className="case-section" aria-labelledby="tele-decisions"><div className="case-section-label">03 / ENGINEERING DECISIONS</div><div><h2 id="tele-decisions">Reliability patterns in production.</h2><div className="case-detail-list">{decisions.map((item) => <article key={item.title}><div><span className="pilot-detail-area">{item.area}</span><h3>{item.title}</h3></div><p>{item.detail}</p></article>)}</div></div></section>
      <section className="case-section" aria-labelledby="tele-limits"><div className="case-section-label">04 / SCALING BOUNDARIES</div><div><h2 id="tele-limits">Where it would evolve next.</h2><div className="case-detail-list">{boundaries.map((item) => <article key={item.title}><div><span className="pilot-detail-area">{item.area}</span><h3>{item.title}</h3></div><p>{item.detail}</p></article>)}</div></div></section>
      <div className="case-bottom-nav"><Link to="/projects"><ArrowLeft size={17} /> All projects</Link><Link to="/projects/cloud-cost-optimizer">Cloud Cost Optimizer <ArrowRight size={17} /></Link></div>
    </div>
  </main>;
}
