import type { ArchitectureConfig } from "./types";

export const cloudLogMonitoringArchitecture: ArchitectureConfig = {
  title: "Follow one ERROR log alert",
  description: "A Lambda app emits structured logs, CloudWatch converts ERROR events into metrics, an alarm evaluates thresholds, and SNS fans notifications out to email and Slack.",
  canvasLabels: ["01 / LOG INGESTION & METRICS", "02 / ALARMING & NOTIFICATION"],
  mobileHandoff: { afterNode: "metric-filter", text: "When ErrorCount exceeds the configured five-minute threshold, the CloudWatch alarm publishes a state change to SNS." },
  nodes: [
    { id: "lambda", label: "Sample Lambda", role: "Structured JSON logs", detail: "A serverless application emits application events and explicit ERROR-level records to CloudWatch Logs.", tech: ["Python", "AWS Lambda"], x: 8, y: 44 },
    { id: "logs", label: "CloudWatch Logs", role: "Log storage & streams", detail: "Receives application log streams and provides the source data consumed by metric filters.", tech: ["CloudWatch Logs", "JSON"], x: 24, y: 44 },
    { id: "metric-filter", label: "Metric Filter", role: "ERROR event count", detail: "Matches records at level ERROR and publishes an aggregated ErrorCount custom metric.", tech: ["CloudWatch Logs", "Metric Filters"], x: 41, y: 44 },
    { id: "alarm", label: "CloudWatch Alarm", role: "Five-minute threshold", detail: "Evaluates ErrorCount over a configurable period and enters ALARM when the threshold is exceeded.", tech: ["CloudWatch Alarms"], x: 59, y: 44 },
    { id: "sns", label: "SNS Topic", role: "Notification fan-out", detail: "Receives alarm state notifications and routes them to subscribed email and Lambda endpoints.", tech: ["Amazon SNS"], x: 76, y: 44 },
    { id: "notifiers", label: "Email + Slack", role: "Incident notification", detail: "Confirmed email subscribers and a Lambda Slack notifier deliver the alert to teams through distinct channels.", tech: ["Email", "Lambda", "Slack"], x: 91, y: 44 },
    { id: "dashboard", label: "Dashboards", role: "AWS & local visibility", detail: "A managed CloudWatch dashboard and a self-hosted Python dashboard display alarm state and recent ERROR logs.", tech: ["CloudWatch", "Python", "Chart.js"], x: 59, y: 76, group: "dependency" },
  ],
  edges: [
    { id: "emit", from: "lambda", to: "logs", fromSide: "right", toSide: "left", label: "JSON log events", labelAt: { x: 16, y: 34 } },
    { id: "filter", from: "logs", to: "metric-filter", fromSide: "right", toSide: "left" },
    { id: "count", from: "metric-filter", to: "alarm", fromSide: "right", toSide: "left", label: "ErrorCount", labelAt: { x: 50, y: 34 } },
    { id: "publish", from: "alarm", to: "sns", fromSide: "right", toSide: "left", label: "ALARM state", labelAt: { x: 68, y: 34 } },
    { id: "notify", from: "sns", to: "notifiers", fromSide: "right", toSide: "left" },
    { id: "visualize", from: "logs", to: "dashboard", fromSide: "bottom", toSide: "top", laneY: 76, label: "Log and metric views", labelAt: { x: 41, y: 68 } },
  ],
  steps: [
    { title: "Emit structured logs", plain: "The sample Lambda emits normal and ERROR JSON events into CloudWatch Logs with service and request context.", technical: "A structured level field lets the metric filter match ERROR events exactly instead of parsing untyped console text.", nodes: ["lambda", "logs"], edges: ["emit"], pin: { x: 16, y: 44 } },
    { title: "Filter ERROR events", plain: "CloudWatch Logs applies a metric filter that increments an ErrorCount metric for matching records.", technical: "The filter runs at log-ingestion time and feeds the alarm without moving raw logs to a separate analytics pipeline.", nodes: ["logs", "metric-filter"], edges: ["filter"], pin: { x: 33, y: 44 } },
    { title: "Evaluate the threshold", plain: "The CloudWatch alarm checks the five-minute ERROR count against a configurable threshold.", technical: "Default configuration alarms above five errors in the selected evaluation window, with Terraform variables available for tuning.", nodes: ["metric-filter", "alarm"], edges: ["count"], pin: { x: 50, y: 44 } },
    { title: "Publish ALARM state", plain: "When the threshold is breached, CloudWatch publishes an alarm state change to an SNS topic.", technical: "SNS decouples alarm policy from notification delivery and allows multiple independent subscribers.", nodes: ["alarm", "sns"], edges: ["publish"], pin: { x: 68, y: 44 } },
    { title: "Fan out notifications", plain: "Confirmed email subscriptions receive an alert while Lambda forwards the SNS event to Slack.", technical: "The Slack notifier can target a webhook directly and is reproducible in LocalStack with a mock Slack endpoint.", nodes: ["sns", "notifiers"], edges: ["notify"], pin: { x: 84, y: 44 } },
    { title: "Visualize operational state", plain: "The managed and local dashboards show alarm state, recent error counts, and recent ERROR log records.", technical: "The Python dashboard uses the standard boto3 credential chain and can point to LocalStack through AWS_ENDPOINT_URL.", nodes: ["logs", "dashboard"], edges: ["visualize"], pin: { x: 59, y: 61 } },
  ],
};
