import type { ArchitectureConfig } from "./types";

export const cloudCostOptimizerArchitecture: ArchitectureConfig = {
  title: "Follow one cost & waste scan",
  description: "Scheduled collectors pull usage and spend from AWS Cost Explorer, evaluate idle-resource heuristics, surface trends in Grafana, and dispatch alerts on budget drift.",
  canvasLabels: ["01 / AWS TELEMETRY INGESTION", "02 / IDLE DETECTION & ALERTS"],
  mobileHandoff: { afterNode: "collector", text: "After Cost Explorer returns service and usage metrics, the analyzer evaluates idle thresholds while Grafana queries time-series aggregates." },
  nodes: [
    { id: "aws", label: "AWS Workloads", role: "EC2 · RDS · S3 · Lambda", detail: "Tagged cloud workloads emit utilization signals and billing line items across compute, storage, and database tiers.", tech: ["AWS EC2", "RDS", "S3", "CloudWatch"], x: 9, y: 44 },
    { id: "ce", label: "Cost Explorer API", role: "Usage & spend feed", detail: "AWS Cost Explorer aggregates daily cost, amortized spend, and resource utilization metrics scoped by account, service, and tag.", tech: ["AWS Cost Explorer", "IAM Read Role"], x: 25, y: 44 },
    { id: "collector", label: "Metrics Collector", role: "Scheduled polling", detail: "A containerized collector polls billing and utilization slices on a schedule, normalizes dimensions, and exports structured time-series records.", tech: ["Python", "Docker", "Cron / Lambda"], x: 42, y: 44 },
    { id: "analyzer", label: "Waste Analyzer", role: "Idle resource rules", detail: "Evaluates underutilized instances, unattached volumes, and cost spikes against rolling baselines to generate right-sizing recommendations.", tech: ["Heuristics", "Anomaly Rules"], x: 59, y: 44 },
    { id: "grafana", label: "Grafana Dashboard", role: "FinOps visibility", detail: "Displays per-service burn rates, daily spend curves, and flagged idle resources so engineering teams can spot drift early.", tech: ["Grafana", "Prometheus"], x: 76, y: 44 },
    { id: "alerts", label: "Budget Alerts", role: "Threshold notifications", detail: "Fires automated notifications when projected monthly spend or anomaly thresholds cross configured budget guardrails.", tech: ["Budget Alerts", "Webhook / SNS"], x: 91, y: 44 },
    { id: "store", label: "Metrics Store", role: "Time-series history", detail: "Persists normalized spend snapshots and idle-resource findings for historical trend comparisons and alert evaluation.", tech: ["Prometheus / DB", "Retention"], x: 59, y: 76, group: "dependency" },
  ],
  edges: [
    { id: "emit", from: "aws", to: "ce", fromSide: "right", toSide: "left" },
    { id: "pull", from: "ce", to: "collector", fromSide: "right", toSide: "left", label: "Cost & usage API", labelAt: { x: 33, y: 57 } },
    { id: "evaluate", from: "collector", to: "analyzer", fromSide: "right", toSide: "left" },
    { id: "persist", from: "analyzer", to: "store", fromSide: "bottom", toSide: "top", label: "Write snapshots", labelAt: { x: 70, y: 62 } },
    { id: "visualize", from: "analyzer", to: "grafana", fromSide: "right", toSide: "left" },
    { id: "query", from: "store", to: "grafana", fromSide: "right", toSide: "bottom", laneY: 76, label: "Query historical trends", labelAt: { x: 79, y: 70 } },
    { id: "notify", from: "grafana", to: "alerts", fromSide: "right", toSide: "left" },
  ],
  steps: [
    { title: "Meter AWS workloads", plain: "Running EC2, RDS, S3, and Lambda workloads generate tagged billing and utilization records inside the AWS account.", technical: "Consistent resource tagging lets Cost Explorer break down spend by environment, service, and workload owner.", nodes: ["aws", "ce"], edges: ["emit"], pin: { x: 17, y: 44 } },
    { title: "Query Cost Explorer", plain: "The collector authenticates with a least-privilege IAM role and pulls daily cost and usage slices.", technical: "Uses GetCostAndUsage queries grouped by SERVICE and USAGE_TYPE to avoid full billing-console exports on every cycle.", nodes: ["ce", "collector"], edges: ["pull"], pin: { x: 33, y: 44 } },
    { title: "Flag idle resources", plain: "The analyzer scans normalized metrics for underutilized instances, orphaned storage, and sudden spend deltas.", technical: "Compares recent utilization windows against baseline thresholds to separate normal traffic growth from idle waste.", nodes: ["collector", "analyzer"], edges: ["evaluate"], pin: { x: 50, y: 44 } },
    { title: "Record metric snapshots", plain: "Aggregated cost series and waste findings are stored so dashboards can compare week-over-week trends.", technical: "Persisting normalized snapshots decouples Grafana dashboard loads from direct AWS Cost Explorer API rate limits and per-request costs.", nodes: ["analyzer", "store"], edges: ["persist"], pin: { x: 59, y: 61 } },
    { title: "Render Grafana panels", plain: "Grafana queries the metrics store to display service spend breakdowns, utilization ratios, and recommended savings.", technical: "Engineers inspect top spend drivers and idle candidates in one view instead of hopping across AWS console tabs.", nodes: ["analyzer", "store", "grafana"], edges: ["visualize", "query"], pin: { x: 68, y: 44 } },
    { title: "Trigger budget alerts", plain: "When projected spend or anomaly rules exceed a threshold, automated alerts notify the team before the billing cycle closes.", technical: "Alert rules evaluate burn rate and idle-resource findings to route actionable notifications to webhooks or messaging channels.", nodes: ["grafana", "alerts"], edges: ["notify"], pin: { x: 84, y: 44 } },
  ],
};
