import type { ArchitectureConfig } from "./types";

// Verified against backend/src/app.js, routes/, controllers/, middleware/rate-limit.js,
// and frontend/src/lib/api.ts + fetchWithRetry.ts.
export const portfolioTelemetryArchitecture: ArchitectureConfig = {
  title: "Live telemetry & resilient ingress",
  description: "This portfolio tracks views, project clicks, and contact submissions through a layered Express API and PostgreSQL pool with retry backoff and offline degradation.",
  canvasLabels: ["01 / EDGE CLIENT & RETRY", "02 / EXPRESS INGRESS & POSTGRES"],
  mobileHandoff: { afterNode: "ingress", text: "Contact writes pass IP rate limiting and payload validation; telemetry writes stay non-blocking so UI navigation never stalls." },
  nodes: [
    { id: "spa", label: "React SPA", role: "Retry-capable client", detail: "fetchWithRetry retries transient 5xx/network failures to absorb backend cold starts, while SystemStats falls back gracefully if offline.", tech: ["React 18", "fetchWithRetry", "TypeScript"], x: 10, y: 46 },
    { id: "ingress", label: "Express Ingress", role: "CORS & JSON limit", detail: "Applies strict CORS origin checks, parses bounded JSON payloads, and routes health, stats, contact, and tracking endpoints.", tech: ["Express 5", "CORS", "16kb JSON cap"], x: 34, y: 46 },
    { id: "guard", label: "Rate Limit + Guard", role: "IP sliding window", detail: "Limits contact requests per client IP and validates required fields before calling services or PostgreSQL.", tech: ["rate-limit.js", "contact-validator"], x: 60, y: 24, group: "dependency" },
    { id: "postgres", label: "PostgreSQL Pool", role: "Events & messages", detail: "Stores contact submissions and analytics events (page_view, project_click, resume_download) through parameterized pg queries.", tech: ["PostgreSQL", "pg Pool"], x: 60, y: 68, group: "dependency" },
    { id: "errors", label: "Error Envelope", role: "Consistent contract", detail: "Centralized error middleware formats operational failures into { ok: false, error } without leaking stack traces.", tech: ["error-handler.js", "HttpError"], x: 88, y: 46 },
  ],
  edges: [
    { id: "call", from: "spa", to: "ingress", fromSide: "right", toSide: "left", label: "HTTPS + retry", labelAt: { x: 22, y: 37 } },
    { id: "protect", from: "ingress", to: "guard", fromSide: "top", toSide: "left", laneY: 16, label: "IP throttle + validate", labelAt: { x: 47, y: 11 } },
    { id: "query", from: "ingress", to: "postgres", fromSide: "bottom", toSide: "left", laneY: 75, label: "Pooled SQL", labelAt: { x: 45, y: 81 } },
    { id: "fail", from: "guard", to: "errors", fromSide: "right", toSide: "top", laneY: 24, label: "429 / 400 envelope", labelAt: { x: 76, y: 18 } },
    { id: "reply", from: "postgres", to: "errors", fromSide: "right", toSide: "bottom", laneY: 68 },
  ],
  steps: [
    { title: "Send resilient requests", plain: "The React SPA sends stats reads, fire-and-forget telemetry, and contact submissions with automatic retry on transient cold starts.", technical: "runtimeConfig gates writes to configured environments so preview builds never mutate production data.", nodes: ["spa", "ingress"], edges: ["call"], pin: { x: 22, y: 46 } },
    { title: "Enforce rate limit & validation", plain: "Contact requests pass an in-memory IP rate limiter and payload validator before touching the database.", technical: "Repeated bursts receive HTTP 429; malformed payloads are rejected at the validator boundary.", nodes: ["ingress", "guard"], edges: ["protect"], pin: { x: 47, y: 16 } },
    { title: "Persist via connection pool", plain: "Valid contact messages and telemetry events are written to PostgreSQL through parameterized queries.", technical: "Stats queries aggregate portfolio_views, project_clicks, messages_received, and resume_downloads for the hero strip.", nodes: ["ingress", "postgres"], edges: ["query"], pin: { x: 47, y: 75 } },
    { title: "Normalize error responses", plain: "Any validation, rate-limit, or database error flows through one error handler so client fallback remains predictable.", technical: "If the API stays unreachable after retries, SystemStats renders an offline state with a manual retry button.", nodes: ["guard", "postgres", "errors"], edges: ["fail", "reply"], pin: { x: 76, y: 46 } },
  ],
};
