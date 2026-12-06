import { useEffect } from "react";
import { Link } from "react-router";
import { ArrowLeft, ArrowRight, ArrowUpRight, Github } from "lucide-react";
import { projects } from "../../data/projects";
import { trackPortfolioEvent } from "../../lib/api";
import { ArchitectureViewer } from "../../features/architecture/ArchitectureViewer";
import { cloudLogMonitoringArchitecture } from "../../features/architecture/cloudLogMonitoring";

const decisions = [
  { area: "LOG SIGNAL", title: "Metric filters for ERROR-level logs", detail: "CloudWatch Logs metric filters extract structured ERROR events from application streams without maintaining a separate ingestion cluster." },
  { area: "ALARMING", title: "Time-bounded threshold alarms", detail: "A configurable five-minute error count triggers a CloudWatch alarm, keeping alert volume tied to a clear operational window." },
  { area: "NOTIFICATIONS", title: "SNS fan-out with Slack enrichment", detail: "SNS routes the alarm to email subscribers and a Lambda notifier forwards enriched alerts to Slack, separating policy from delivery." },
  { area: "LOCAL PARITY", title: "Reproducible LocalStack tests", detail: "Docker Compose, LocalStack, and a mock Slack server reproduce the AWS flow locally for end-to-end alarm and notification testing." },
];

const boundaries = [
  { area: "ALARM LATENCY", title: "Near-real-time signal windows", detail: "The system uses five-minute CloudWatch metric windows rather than instant log streaming, prioritizing low cost and repeatable aggregation." },
  { area: "NOTIFICATION DELIVERY", title: "External confirmation dependencies", detail: "Email delivery requires subscribers to confirm SNS subscriptions, and Slack delivery depends on a valid webhook and reachable endpoint." },
  { area: "DASHBOARD MODE", title: "AWS-managed or self-hosted views", detail: "The CloudWatch dashboard provides native account visibility, while the Python dashboard offers a lightweight local view and uses boto3 credentials." },
];

export function CloudLogMonitoringPage() {
  const project = projects.find((item) => item.slug === "cloud-log-monitoring")!;

  useEffect(() => {
    document.title = "Cloud Log Monitoring & Alert System — Shushank Ranjan";
    document.querySelector('meta[name="description"]')?.setAttribute("content", "Explore an AWS-native CloudWatch log monitoring stack with metric filters, CloudWatch alarms, SNS, Lambda, Terraform, and Slack notifications.");
  }, []);

  function track(target: string, linkType: "github" | "live") {
    void trackPortfolioEvent({ eventType: "project_click", path: window.location.pathname, projectSlug: project.slug, metadata: { target, linkType } });
  }

  return <main id="main" className="case-page projectpilot-case">
    <div className="container">
      <nav className="page-crumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span aria-hidden="true">/</span><Link to="/projects">Projects</Link><span aria-hidden="true">/</span><span aria-current="page">Cloud Log Monitoring</span></nav>
      <section className="case-hero">
        <div><span className="eyebrow"><span className="eyebrow-line" /> PROJECT CASE STUDY / 03</span><h1>Cloud Log <em>Monitoring.</em></h1><p>An AWS-native monitoring stack that collects structured Lambda logs, converts ERROR spikes into CloudWatch metrics, raises alarms, and notifies teams through SNS, email, and Slack.</p>
          <div className="case-hero-actions"><a className="button button-primary" href={project.github} target="_blank" rel="noopener noreferrer" onClick={() => track(project.github, "github")}><Github size={17} /> View GitHub <ArrowUpRight size={16} /></a></div>
        </div>
        <div className="case-hero-meta"><span>TYPE <strong>AWS OBSERVABILITY SYSTEM</strong></span><span>FOCUS <strong>LOG ALERTING · NOTIFICATIONS</strong></span><span>STACK <strong>CLOUDWATCH · SNS · LAMBDA · TERRAFORM</strong></span></div>
      </section>

      <section className="case-section" aria-labelledby="log-problem"><div className="case-section-label">01 / THE PROBLEM</div><div><h2 id="log-problem">Turn application logs into actionable incident signals.</h2><p>Raw application logs are useful for debugging but difficult to operationalize when teams need an immediate, consistent signal that error volume is crossing an acceptable threshold.</p><p>This project turns structured Lambda log events into a CloudWatch metric, applies a configurable alarm window and threshold, and fans out actionable notifications to the team.</p></div></section>

      <section className="case-section" aria-labelledby="log-features"><div className="case-section-label">02 / SYSTEM CAPABILITIES</div><div><h2 id="log-features">From emitted error to team notification.</h2><div className="case-feature-grid"><div><span>01</span><h3>Structured log ingestion</h3><p>A sample Lambda emits JSON logs that CloudWatch Logs retains and indexes for metric extraction.</p></div><div><span>02</span><h3>ERROR metric filter</h3><p>A CloudWatch Logs metric filter counts ERROR-level events and publishes an ErrorCount time series.</p></div><div><span>03</span><h3>Alarm thresholds</h3><p>A CloudWatch alarm checks the five-minute count and enters ALARM state when it exceeds the configured limit.</p></div><div><span>04</span><h3>Email and Slack delivery</h3><p>SNS broadcasts alarm state changes to confirmed email subscribers and a Lambda Slack notifier.</p></div></div></div></section>

      <ArchitectureViewer config={cloudLogMonitoringArchitecture} />

      <section className="case-section" aria-labelledby="log-decisions"><div className="case-section-label">03 / ENGINEERING DECISIONS</div><div><h2 id="log-decisions">Choices behind the monitoring loop.</h2><div className="case-detail-list">{decisions.map((item) => <article key={item.title}><div><span className="pilot-detail-area">{item.area}</span><h3>{item.title}</h3></div><p>{item.detail}</p></article>)}</div></div></section>

      <section className="case-section" aria-labelledby="log-boundaries"><div className="case-section-label">04 / OPERATIONAL BOUNDARIES</div><div><h2 id="log-boundaries">Tradeoffs &amp; constraints.</h2><div className="case-detail-list">{boundaries.map((item) => <article key={item.title}><div><span className="pilot-detail-area">{item.area}</span><h3>{item.title}</h3></div><p>{item.detail}</p></article>)}</div></div></section>

      <div className="case-bottom-nav"><Link to="/projects"><ArrowLeft size={17} /> All projects</Link><Link to="/projects/cloud-cost-optimizer">Cloud Cost Optimizer <ArrowRight size={17} /></Link></div>
    </div>
  </main>;
}
