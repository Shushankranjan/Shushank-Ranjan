import { useEffect } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, ArrowRight, ArrowUpRight, Github } from "lucide-react";
import { projects } from "../../data/projects";
import { trackPortfolioEvent } from "../../lib/api";
import { ArchitectureViewer } from "../../features/architecture/ArchitectureViewer";
import { cloudCostOptimizerArchitecture } from "../../features/architecture/cloudCostOptimizer";
import { NotFoundPage } from "./NotFoundPage";
import { AiCloudArchitectPage } from "./AiCloudArchitectPage";
import { CloudLogMonitoringPage } from "./CloudLogMonitoringPage";
import { PortfolioTelemetryPage } from "./PortfolioTelemetryPage";

const decisions = [
  { title: "Decouple dashboards from billing APIs", detail: "Polling AWS Cost Explorer on a fixed schedule and storing normalized snapshots prevents Grafana dashboard refreshes from triggering redundant Cost Explorer API requests." },
  { title: "Least-privilege IAM read roles", detail: "The collector runs under an IAM role scoped strictly to ce:GetCostAndUsage and read-only utilization metrics, avoiding broad administrative credentials." },
  { title: "Combine utilization with spend", detail: "Billing data alone shows cost, not waste. Correlating CPU, network, and attachment state surfaces idle EC2 instances and unattached EBS volumes." },
  { title: "Actionable budget guardrails", detail: "Threshold alerts include service attribution and idle resource context so engineers know what to clean up instead of receiving generic spend warnings." },
];

const limitations = [
  { title: "Billing data propagation lag", detail: "AWS Cost Explorer reflects usage updates on AWS's internal billing cadence rather than real-time seconds, so alerts track hourly/daily trends rather than instant spikes." },
  { title: "Tag hygiene dependency", detail: "Team-level cost attribution depends on consistent resource tagging across EC2, RDS, and S3; untagged workloads fall back to account-level buckets." },
  { title: "Conservative idle thresholds", detail: "Batch or seasonal workloads can look idle over short windows; recommendations still require engineering review before automated termination." },
];

export function ProjectDetailPage() {
  const { slug } = useParams();
  useEffect(() => {
    if (slug !== "cloud-cost-optimizer") return;
    document.title = "Cloud Cost Optimizer — Shushank Ranjan";
    document.querySelector('meta[name="description"]')?.setAttribute("content", "Explore Cloud Cost Optimizer: AWS Cost Explorer ingestion, idle resource detection, Grafana dashboards, and automated budget alerting.");
  }, [slug]);
  if (slug === "ai-cloud-architect") return <AiCloudArchitectPage />;
  if (slug === "cloud-log-monitoring") return <CloudLogMonitoringPage />;
  if (slug === "cloud-portfolio-telemetry") return <PortfolioTelemetryPage />;
  if (slug !== "cloud-cost-optimizer") return <NotFoundPage unavailableProject={slug} />;
  const project = projects.find((item) => item.slug === "cloud-cost-optimizer")!;
  function track(target: string, linkType: "github" | "live") {
    void trackPortfolioEvent({ eventType: "project_click", path: window.location.pathname, projectSlug: project.slug, metadata: { target, linkType } });
  }
  return <main id="main" className="case-page">
    <div className="container">
      <nav className="page-crumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span aria-hidden="true">/</span><Link to="/projects">Projects</Link><span aria-hidden="true">/</span><span aria-current="page">Cloud Cost Optimizer</span></nav>
      <section className="case-hero">
        <div><span className="eyebrow"><span className="eyebrow-line" /> PROJECT CASE STUDY / 01</span><h1>Cloud Cost <em>Optimizer.</em></h1><p>Cloud waste rarely comes from one dramatic incident; it accumulates from idle compute, forgotten storage, and unmonitored spend drift. This system pairs AWS Cost Explorer telemetry with Grafana observability and automated budget alerts.</p>
          <div className="case-hero-actions"><a className="button button-primary" href={project.github} target="_blank" rel="noopener noreferrer" onClick={() => track(project.github, "github")}><Github size={17} /> View GitHub <ArrowUpRight size={16} /></a>{project.demo && <a className="button button-secondary" href={project.demo} target="_blank" rel="noopener noreferrer" onClick={() => track(project.demo!, "live")}>Live portfolio <ArrowUpRight size={16} /></a>}</div>
        </div>
        <div className="case-hero-meta"><span>TYPE <strong>CLOUD FINOPS PLATFORM</strong></span><span>FOCUS <strong>AWS COST OBSERVABILITY</strong></span><span>STACK <strong>AWS COST EXPLORER · GRAFANA · PYTHON · DOCKER</strong></span></div>
      </section>
      <section className="case-overview case-section" aria-labelledby="case-problem"><div className="case-section-label">01 / THE PROBLEM</div><div><h2 id="case-problem">Make cloud spend visible before the invoice arrives.</h2><p>Native billing consoles show historical totals, but engineering teams need continuous visibility into service-level burn rates, idle resources, and anomalous usage while workloads are running.</p><p>Built around my Cloud Computing internship work at Codec Technologies, this pipeline aggregates Cost Explorer metrics, flags underutilized resources, and visualizes cost trends alongside actionable budget alerts in Grafana.</p></div></section>
      <section className="case-section" aria-labelledby="case-features"><div className="case-section-label">02 / WHAT IT DOES</div><div><h2 id="case-features">The observability loop.</h2><div className="case-feature-grid"><div><span>01</span><h3>Cost Explorer ingestion</h3><p>Queries daily spend and usage dimensions across AWS services using scoped, read-only IAM permissions.</p></div><div><span>02</span><h3>Idle resource detection</h3><p>Identifies underutilized compute instances, orphaned volumes, and anomalous cost growth against rolling baselines.</p></div><div><span>03</span><h3>Grafana dashboards</h3><p>Visualizes spend breakdown by service, utilization ratios, and projected monthly burn in unified panels.</p></div><div><span>04</span><h3>Automated budget alerts</h3><p>Dispatches threshold notifications with resource-saving recommendations when spend approaches budget caps.</p></div></div></div></section>
      <ArchitectureViewer config={cloudCostOptimizerArchitecture} />
      <section className="case-section" aria-labelledby="case-decisions"><div className="case-section-label">03 / ENGINEERING DECISIONS</div><div><h2 id="case-decisions">Choices behind the telemetry flow.</h2><div className="case-detail-list">{decisions.map((item) => <article key={item.title}><h3>{item.title}</h3><p>{item.detail}</p></article>)}</div></div></section>
      <section className="case-section" aria-labelledby="case-limits"><div className="case-section-label">04 / OPERATIONAL BOUNDARIES</div><div><h2 id="case-limits">Real-world constraints.</h2><p className="case-section-lede">Cost optimization systems balance signal freshness, tagging discipline, and safe remediation boundaries.</p><div className="case-detail-list">{limitations.map((item) => <article key={item.title}><h3>{item.title}</h3><p>{item.detail}</p></article>)}</div></div></section>
      <div className="case-bottom-nav"><Link to="/projects"><ArrowLeft size={17} /> All projects</Link><Link to="/projects/ai-cloud-architect">AI Cloud Architect case study <ArrowRight size={17} /></Link></div>
    </div>
  </main>;
}
