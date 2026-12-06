import type { ArchitectureConfig } from "./types";

export const aiArchitectGenerateArchitecture: ArchitectureConfig = {
  title: "Requirements intake & option generation",
  description: "AI Cloud Architect validates plain-English application requirements with Pydantic, extracts constraints, and generates three AWS architecture options with a recommendation.",
  canvasLabels: ["01 / REQUIREMENTS & VALIDATION", "02 / 3 AWS OPTIONS + RECOMMENDATION"],
  mobileHandoff: { afterNode: "fastapi", text: "After Pydantic validates the requirements payload, the generator produces constraints, assumptions, and three AWS options." },
  nodes: [
    { id: "ui", label: "Next.js 16 UI", role: "Requirements intake", detail: "Collects plain-English app descriptions or pre-loaded example prompts and renders session state.", tech: ["Next.js 16", "React 19", "TypeScript"], x: 10, y: 46 },
    { id: "fastapi", label: "FastAPI API", role: "Contract & validation", detail: "Exposes /api/architect/generate and /api/health, enforcing strict OpenAPI 3.1 + Pydantic schemas.", tech: ["FastAPI", "Pydantic", "OpenAPI 3.1"], x: 35, y: 46 },
    { id: "llm", label: "LLM / Stub Engine", role: "Constraint & option gen", detail: "Runs in zero-key stub mode or live mode via OpenRouter / Google Gemini to propose three AWS architectures.", tech: ["Gemini", "OpenRouter", "Stub Mode"], x: 62, y: 24, group: "dependency" },
    { id: "constraints", label: "Constraint Parser", role: "Assumptions review", detail: "Extracts scale, compliance, and workload assumptions alongside each generated option and recommendation.", tech: ["Schema Guard", "JSON Output"], x: 62, y: 68, group: "dependency" },
    { id: "session", label: "Session Store", role: "3 AWS options", detail: "Persists the generated options and recommendation by session_id for selection, chat, and export.", tech: ["Session API", "Docker Compose"], x: 89, y: 46 },
  ],
  edges: [
    { id: "submit", from: "ui", to: "fastapi", fromSide: "right", toSide: "left" },
    { id: "prompt", from: "fastapi", to: "llm", fromSide: "top", toSide: "left", laneY: 16, label: "POST /generate", labelAt: { x: 48, y: 11 } },
    { id: "options", from: "llm", to: "fastapi", fromSide: "left", toSide: "top", laneY: 34, label: "3 AWS options", labelAt: { x: 48, y: 39 } },
    { id: "extract", from: "fastapi", to: "constraints", fromSide: "bottom", toSide: "left", laneY: 75, label: "Validate schemas", labelAt: { x: 44, y: 81 } },
    { id: "save", from: "constraints", to: "session", fromSide: "right", toSide: "bottom", laneY: 68 },
    { id: "render", from: "session", to: "ui", fromSide: "top", toSide: "top", laneY: 12, label: "Compare options", labelAt: { x: 75, y: 17 } },
  ],
  steps: [
    { title: "Submit app requirements", plain: "A user enters a plain-English app description or loads an example prompt in the Next.js UI.", technical: "Requests enter FastAPI through /api/architect/generate and are validated against Pydantic request models.", nodes: ["ui", "fastapi"], edges: ["submit"], pin: { x: 22, y: 46 } },
    { title: "Generate three AWS options", plain: "The backend switches cleanly between deterministic stub fixtures and live Gemini or OpenRouter inference.", technical: "ARCHITECT_MODE controls stub vs. live LLM execution without changing the frontend-backend OpenAPI contract.", nodes: ["fastapi", "llm"], edges: ["prompt", "options"], pin: { x: 48, y: 16 } },
    { title: "Validate constraints & assumptions", plain: "Extracted constraints, tradeoffs, and the recommended option are verified before returning.", technical: "Pydantic response validation catches malformed model outputs and returns structured 422/502 errors if invalid.", nodes: ["fastapi", "constraints"], edges: ["extract"], pin: { x: 48, y: 75 } },
    { title: "Persist session for comparison", plain: "All three AWS options appear side-by-side so the user can compare and select a target architecture.", technical: "Session state is stored under session_id for downstream /select, /chat, and export calls.", nodes: ["constraints", "session", "ui"], edges: ["save", "render"], pin: { x: 76, y: 58 } },
  ],
};

export const aiArchitectAnalyzeArchitecture: ArchitectureConfig = {
  title: "Diagram validation, analysis & chat export",
  description: "Selecting an option generates a server-validated Mermaid diagram, cost/security/scalability analysis, interactive architect chat, and Markdown/Mermaid/JSON exports.",
  canvasLabels: ["01 / SELECT & MERMAID VALIDATION", "02 / ANALYSIS, CHAT & EXPORT"],
  mobileHandoff: { afterNode: "mermaid", text: "Once the Mermaid diagram passes server validation, cost, security, and scalability analyses populate the workspace." },
  nodes: [
    { id: "select", label: "Option Select", role: "POST /select", detail: "User picks one of the three AWS options to trigger diagram generation and deep analysis.", tech: ["Select API", "Session ID"], x: 11, y: 50 },
    { id: "mermaid", label: "Mermaid Guard", role: "Server-validated graph", detail: "Validates generated Mermaid syntax server-side so broken diagrams never reach the browser.", tech: ["Mermaid", "Server Validation"], x: 35, y: 50 },
    { id: "analysis", label: "3-Pillar Analysis", role: "Cost · Security · Scale", detail: "Produces structured AWS cost breakdown, security posture notes, and scalability bottleneck analysis.", tech: ["Cost", "Security", "Scalability"], x: 61, y: 50 },
    { id: "export", label: "Chat & Export", role: "Refine & download", detail: "Supports follow-up Architect chat with proposed changes and exports to Markdown, Mermaid, or JSON.", tech: ["Markdown", "Mermaid", "JSON"], x: 87, y: 50 },
  ],
  edges: [
    { id: "choose", from: "select", to: "mermaid", fromSide: "right", toSide: "left", label: "Validate graph", labelAt: { x: 23, y: 39 } },
    { id: "score", from: "mermaid", to: "analysis", fromSide: "right", toSide: "left", label: "Run 3-pillar audit", labelAt: { x: 48, y: 39 } },
    { id: "ship", from: "analysis", to: "export", fromSide: "right", toSide: "left", label: "Chat & export", labelAt: { x: 74, y: 39 } },
  ],
  steps: [
    { title: "Select target AWS option", plain: "Choosing an option requests a visual architecture diagram and detailed engineering review.", technical: "POST /api/architect/select binds the selected option to the active session.", nodes: ["select", "mermaid"], edges: ["choose"] },
    { title: "Verify diagram & 3-pillar analysis", plain: "The server validates the Mermaid diagram and compiles cost, security, and scalability findings.", technical: "Structured outputs drive dedicated UI tabs for diagram rendering, cost estimates, security controls, and scaling behavior.", nodes: ["mermaid", "analysis"], edges: ["score"] },
    { title: "Chat, refine & export artifacts", plain: "Engineers ask follow-up questions in Architect chat and export Markdown, Mermaid, or JSON specs.", technical: "POST /api/architect/chat proposes incremental changes while preserving exportable architecture documentation.", nodes: ["analysis", "export"], edges: ["ship"] },
  ],
};
