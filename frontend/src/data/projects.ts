export interface PortfolioProject {
  slug: string;
  name: string;
  category: string;
  summary: string;
  detail: string;
  stack: string[];
  github: string;
  demo: string | null;
  glyph: string;
  caption: string;
}

export const projects: PortfolioProject[] = [
  
  {
    slug: "ai-cloud-architect",
    name: "AI Cloud Architect",
    category: "Cloud Architecture / AI",
    summary: "Turns plain-English app descriptions into three AWS architecture options, a recommendation, validated Mermaid diagrams, and cost, security, and scalability analysis.",
    detail: "Built with Next.js 16, React 19, TypeScript, FastAPI, Pydantic, OpenRouter/Gemini integration, and Docker Compose with architect chat and Markdown/Mermaid/JSON export.",
    stack: ["Next.js 16", "TypeScript", "FastAPI", "Pydantic", "Gemini / OpenRouter", "Docker Compose"],
    github: "https://github.com/Shushankranjan/AI-Cloud-Architect",
    demo: null,
    glyph: "{ aws.ai }",
    caption: "GENERATE · ANALYZE · EXPORT",
  },
   {
    slug: "cloud-log-monitoring",
    name: "Cloud Log Monitoring & Alert System",
    category: "AWS observability / Alerting",
    summary: "A CloudWatch-native log monitoring stack that detects ERROR spikes, raises alarms, and routes notifications to email and Slack.",
    detail: "Uses CloudWatch Logs metric filters, alarms, SNS, Lambda, Terraform, and LocalStack to provide AWS and local observability with managed and self-hosted dashboards.",
    stack: ["AWS CloudWatch", "SNS", "Lambda", "Terraform", "Python", "LocalStack"],
    github: "https://github.com/Shushankranjan/Cloud-Log-Monitoring-and-Alert-System",
    demo: null,
    glyph: "[ logs! ]",
    caption: "INGEST · FILTER · ALERT",
  },
  {
    slug: "cloud-cost-optimizer",
    name: "Cloud Cost Optimizer",
    category: "FinOps / AWS observability",
    summary: "An AWS cost observability dashboard integrating Cost Explorer telemetry with Grafana visualizations, idle-resource detection, and automated budget alerts.",
    detail: "Aggregates usage and spending trends from the AWS Cost Explorer API, flags underutilized or idle cloud resources, and triggers proactive budget notifications before spend drifts.",
    stack: ["AWS Cost Explorer", "Grafana", "EC2 / RDS", "Prometheus", "Python", "Docker"],
    github: "https://github.com/Shushankranjan?tab=repositories",
    demo: null,
    glyph: "$ aws ce",
    caption: "TELEMETRY · IDLE SCAN · ALERTS",
  },
 
  
];
