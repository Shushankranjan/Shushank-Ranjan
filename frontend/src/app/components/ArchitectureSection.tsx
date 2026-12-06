const diagram = String.raw`
┌─────────────────────────────────┐
│      React + Vite Edge SPA      │
│   Tailwind · typed API client   │
│   fetch with retry + fallback   │
└────────────────┬────────────────┘
                 │  HTTPS / JSON
                 ▼
┌─────────────────────────────────┐
│     Express Telemetry API       │
│  ingress → rate limit →         │
│        service → db pool        │
│  health · metrics · contact     │
└────────────────┬────────────────┘
                 │  pg connection pool
                 ▼
┌─────────────────────────────────┐
│            PostgreSQL           │
│  contact messages · telemetry   │
│  events (views/clicks/resumes)  │
└─────────────────────────────────┘
`;

const decisions = [
  {
    title: "Layered service boundary",
    detail:
      "Routes only wire URLs, controllers handle HTTP, services hold logic, and query modules own SQL. Each layer has one job, keeping changes isolated.",
  },
  {
    title: "Ingress rate limiting",
    detail:
      "The contact endpoint sits behind a sliding-window limiter keyed by client IP. Abusive traffic receives a clean 429 response instead of saturating the database pool.",
  },
  {
    title: "Non-blocking telemetry",
    detail:
      "Page views, project clicks, and resume downloads are recorded asynchronously. If a telemetry call fails, user navigation remains unaffected.",
  },
  {
    title: "Graceful degradation",
    detail:
      "The API client retries failed requests after a short delay to absorb cold starts. If the upstream API stays down, the telemetry panel switches to an offline state.",
  },
  {
    title: "Consistent error contract",
    detail:
      "Every error funnels through one middleware that shapes it into a single JSON envelope, keeping client recovery deterministic.",
  },
  {
    title: "Edge payload validation",
    detail:
      "Incoming payloads are validated before reaching business logic or SQL queries — malformed inputs are rejected at the boundary.",
  },
];

export function ArchitectureSection() {
  return (
    <section id="architecture" className="py-20 px-6 border-t border-[#00ff41]/10">
      <div className="max-w-5xl mx-auto">
        <h2 className="font-mono text-2xl text-[#00ff41] mb-4">
          <span className="text-[#00ff41]/60">$</span> cat architecture.md
        </h2>

        <p className="mb-10 max-w-2xl font-mono text-sm leading-7 text-gray-400">
          This portfolio runs as an observable system, not a static page. The
          metrics on the hero reflect live telemetry flowing through the stack below.
        </p>

        <div className="grid gap-10 lg:grid-cols-[auto_1fr] lg:items-start">
          <div className="overflow-x-auto border border-[#00ff41]/20 bg-black/50 p-5">
            <pre className="font-mono text-[11px] leading-[1.35] text-[#00ff41]/80 sm:text-xs">
              {diagram.trim()}
            </pre>
          </div>

          <div className="space-y-5">
            {decisions.map((decision) => (
              <div key={decision.title} className="border-l-2 border-[#00ff41]/30 pl-4">
                <div className="font-mono text-sm text-[#00ff41]">
                  <span className="text-[#00ff41]/50">{">"} </span>
                  {decision.title}
                </div>
                <p className="mt-1 font-mono text-sm leading-6 text-gray-400">
                  {decision.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
