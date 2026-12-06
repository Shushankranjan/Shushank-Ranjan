import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { ArrowUpRight, Check, ChevronDown, Download, Github, Linkedin, Mail } from "lucide-react";
import { trackPortfolioEvent, trackResumeDownload } from "../lib/api";
import { projects, type PortfolioProject } from "../data/projects";
import { ContactForm } from "./components/ContactForm";
import { SystemStats } from "./components/SystemStats";

const workflow = [
  { label: "GitHub Actions", type: "CI/CD", description: "Push to main triggers automated tests, security checks, and container image builds." },
  { label: "Terraform AWS", type: "IAC", description: "Declarative modules provision VPC networking, IAM policies, and cluster state." },
  { label: "Kubernetes EKS", type: "DEPLOY", description: "Rolling container deployments with readiness probes and auto-scaling policies." },
  { label: "Prom & Grafana", type: "OBSERVE", description: "Live cluster metrics, log streams, and budget alerts verify production health." },
];

const skills = [
  { title: "Cloud & AWS", items: ["AWS (EC2, S3, Lambda)", "EKS & CloudFront", "RDS & CloudFormation", "AWS Cost Explorer", "IAM & VPC", "Linux CLI"] },
  { title: "DevOps & Observability", items: ["Terraform", "Kubernetes", "Docker", "GitHub Actions", "CI/CD Pipelines", "Prometheus & Grafana", "Nginx"] },
  { title: "Backend, Data & AI", items: ["Node.js & Express", "PostgreSQL & MongoDB", "REST APIs", "Python", "LangChain & Gemma 2", "Git & Vercel"] },
];

function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { element.classList.add("is-visible"); observer.disconnect(); }
    }, { threshold: 0.09 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className={`reveal ${className}`}>{children}</div>;
}

function trackProject(slug: string, target: string, linkType: "github" | "live") {
  void trackPortfolioEvent({ eventType: "project_click", path: window.location.pathname, projectSlug: slug, metadata: { target, linkType } });
}

function ArchitectureVisual() {
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const [reduceMotion, setReduceMotion] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReduceMotion(preference.matches);
    preference.addEventListener("change", updatePreference);
    return () => preference.removeEventListener("change", updatePreference);
  }, []);
  useEffect(() => {
    if (reduceMotion) return;
    setActive(0);
    const timer = window.setInterval(() => setActive((current) => (current + 1) % workflow.length), 1450);
    return () => window.clearInterval(timer);
  }, [reduceMotion]);
  const visibleTip = hovered;
  return <div className="architecture-panel" aria-label="Interactive walkthrough of a DevOps and cloud delivery pipeline">
    <div className="panel-topline"><span className="live-pip" /> INFRA WALKTHROUGH <span className="panel-topline-right">IAC / CI/CD / K8S</span></div>
    <div className="architecture-heading"><div><span className="eyebrow">AUTOMATED DELIVERY</span><h2>From commit to cloud.</h2></div><span className="flow-method">git push → main</span></div>
    <div className={`signal-rail ${reduceMotion ? "" : "is-running"}`} aria-hidden="true"><span className="signal-line" /><span className="signal-progress" /><span className="signal-packet"><span /></span></div>
    <div className="flow-track" role="group" aria-label="DevOps and cloud delivery pipeline stages">{workflow.map((step, index) => <div className="flow-unit" key={step.label} onMouseEnter={() => setHovered(index)} onMouseLeave={() => setHovered(null)}><div className={`flow-node ${!reduceMotion && active === index ? "active" : ""}`} role="group" tabIndex={0} aria-label={`Step ${index + 1}: ${step.label}`} aria-describedby={`flow-tip-${index}`} onFocus={(event) => { if (event.currentTarget.matches(":focus-visible")) setHovered(index); }} onBlur={() => setHovered(null)}><span className="flow-node-type">{step.type}</span><span className="flow-node-label">{step.label}</span><span className="flow-node-index">0{index + 1}</span></div><span className={`flow-tooltip ${visibleTip === index ? "is-visible" : ""}`} id={`flow-tip-${index}`} role="tooltip"><strong>{step.label}</strong><span>{step.description}</span></span>{index < workflow.length - 1 && <span className={`flow-connector ${!reduceMotion && active > index ? "passed" : ""}`} aria-hidden="true"><span /></span>}</div>)}</div>
    <div className="panel-footer"><span>BUILD → PROVISION → OBSERVE</span><span>HOVER OR FOCUS A STAGE <ArrowUpRight size={13} /></span></div>
  </div>;
}

function Welcome({ onClose }: { onClose: () => void }) {
  const [exiting, setExiting] = useState(false);
  const closeRef = useRef(onClose);
  const skipRef = useRef<HTMLButtonElement>(null);
  const skipTimer = useRef<number | null>(null);
  closeRef.current = onClose;
  useEffect(() => {
    skipRef.current?.focus();
    const exitTimer = window.setTimeout(() => setExiting(true), 2050);
    const closeTimer = window.setTimeout(() => closeRef.current(), 2400);
    return () => { window.clearTimeout(exitTimer); window.clearTimeout(closeTimer); if (skipTimer.current !== null) window.clearTimeout(skipTimer.current); };
  }, []);
  return <div className={`welcome-overlay ${exiting ? "is-exiting" : ""}`} role="dialog" aria-modal="true" aria-label="Welcome to Shushank Ranjan's portfolio" onKeyDown={(event) => { if (event.key === "Tab") { event.preventDefault(); skipRef.current?.focus(); } if (event.key === "Escape") skipRef.current?.click(); }}>
    <button ref={skipRef} className="welcome-skip" type="button" onClick={() => { setExiting(true); skipTimer.current = window.setTimeout(() => closeRef.current(), 350); }}>Skip intro <ArrowUpRight size={15} /></button>
    <div className="welcome-content"><div className="welcome-identity"><span className="welcome-mark">SR<span>.</span></span><span className="welcome-name">SHUSHANK RANJAN <small>CLOUD &amp; DEVOPS ENGINEER</small></span></div>
      <svg className="welcome-network" viewBox="0 0 420 110" role="img" aria-label="Connected IaC, pipeline, and cloud nodes">
        <path className="network-path path-one" d="M48 55 H210" /><path className="network-path path-two" d="M210 55 H372" />
        {[48, 210, 372].map((cx, index) => <g className={`network-node node-${index}`} key={cx}><circle cx={cx} cy="55" r="20" /><circle cx={cx} cy="55" r="4" /></g>)}
        <text x="48" y="98" textAnchor="middle">IAC</text><text x="210" y="98" textAnchor="middle">CI/CD</text><text x="372" y="98" textAnchor="middle">CLOUD</text>
      </svg><p>Automating infrastructure that scales.</p>
    </div>
  </div>;
}

function ProjectLinks({ project }: { project: PortfolioProject }) {
  return <div className="project-links">{["cloud-cost-optimizer", "ai-cloud-architect", "cloud-log-monitoring", "cloud-portfolio-telemetry"].includes(project.slug) && <Link to={`/projects/${project.slug}`}>Case study <ArrowUpRight size={15} /></Link>}<a href={project.github} target="_blank" rel="noopener noreferrer" onClick={() => trackProject(project.slug, project.github, "github")}><Github size={16} /> GitHub <ArrowUpRight size={15} /></a>{project.demo && <a href={project.demo} target="_blank" rel="noopener noreferrer" onClick={() => trackProject(project.slug, project.demo!, "live")}>Live demo <ArrowUpRight size={15} /></a>}</div>;
}

export default function App() {
  const [showWelcome, setShowWelcome] = useState(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    let welcomed = false;
    try { welcomed = localStorage.getItem("portfolio-welcomed") === "1"; } catch { /* Continue without persistent storage. */ }
    try {
      if (sessionStorage.getItem("portfolio-welcomed") === "1") {
        welcomed = true;
        try { localStorage.setItem("portfolio-welcomed", "1"); } catch { /* Continue without persistent storage. */ }
      }
    } catch { /* Continue without session storage. */ }
    return !welcomed;
  });
  useEffect(() => {
    document.title = "Shushank Ranjan — Cloud & DevOps Engineer";
    document.querySelector('meta[name="description"]')?.setAttribute("content", "Shushank Ranjan is a Cloud & DevOps Engineer specializing in AWS infrastructure, Terraform, Kubernetes, Docker, CI/CD automation, and cloud observability.");
    void trackPortfolioEvent({ eventType: "page_view", path: window.location.pathname, metadata: { referrer: document.referrer || null } });
  }, []);
  function dismissWelcome() { setShowWelcome(false); try { localStorage.setItem("portfolio-welcomed", "1"); } catch { /* Continue without storage. */ } try { sessionStorage.setItem("portfolio-welcomed", "1"); } catch { /* Continue without storage. */ } }
  return <>{showWelcome && <Welcome onClose={dismissWelcome} />}
    <main id="main">
      <section className="hero container"><div className="hero-copy"><div className="availability"><span className="availability-dot" /> OPEN TO CLOUD &amp; DEVOPS ROLES <span className="availability-line" /></div><p className="hero-kicker">HI, I'M SHUSHANK RANJAN</p><h1>I automate the cloud <em>behind</em> resilient systems.</h1><p className="hero-lede">Cloud &amp; DevOps engineer working across AWS infrastructure, Terraform, Kubernetes, and CI/CD pipelines. I turn manual deployments into reliable, observable workflows.</p><div className="hero-actions"><a className="button button-primary" href="#projects">Explore my work <ArrowUpRight size={18} /></a><a className="button button-secondary" href="/resume.pdf" download onClick={() => void trackResumeDownload("hero")}>Download resume <Download size={17} /></a></div><div className="hero-meta"><span>BASED IN INDIA</span><span>SCROLL TO EXPLORE <ChevronDown size={14} /></span></div></div><ArchitectureVisual /></section>
      <section className="stats-strip container" aria-label="Live portfolio telemetry"><SystemStats /></section>
      <section className="section about-section" id="about"><div className="container section-grid"><Reveal className="section-intro"><span className="eyebrow"><span className="eyebrow-line" /> 01 / ABOUT</span><h2>Engineering with<br /><em>reliability.</em></h2></Reveal><Reveal className="about-content"><p className="large-copy">I focus on the foundation that keeps modern software running after deployment: infrastructure as code, container orchestration, cost observability, and automated delivery pipelines.</p><p>My work spans AWS cloud cost optimization, security assessments, and cloud-ready applications. I enjoy turning complex operational workflows into reproducible Terraform modules, resilient CI/CD pipelines, and clear telemetry.</p><div className="about-signals"><span><Check size={16} /> AWS &amp; IaC automation</span><span><Check size={16} /> CI/CD &amp; container orchestration</span><span><Check size={16} /> Observability &amp; cloud security</span></div></Reveal></div></section>
      <section className="section experience-section" id="experience"><div className="container"><Reveal className="section-heading"><div><span className="eyebrow"><span className="eyebrow-line" /> 02 / EXPERIENCE</span><h2>Where I've operated.</h2></div><p>Real cloud environments, security constraints, and the operational decisions that connect them.</p></Reveal><Reveal className="experience-list"><article className="experience-item"><div className="experience-date">MAY — JUL 2026</div><div><h3>Cloud Computing Intern <span>↗</span></h3><p className="experience-company">Codec Technologies</p><p>Built an AWS Cost Explorer and Grafana observability dashboard to monitor cloud spending patterns, implement detection logic for idle resources, and surface automated budget alerts to minimize infrastructure waste.</p><div className="tag-row"><span>AWS Cost Explorer</span><span>Grafana</span><span>Cloud FinOps</span><span>Cost Optimization</span></div></div></article><article className="experience-item"><div className="experience-date">JUL — AUG 2024</div><div><h3>Cyber Security Intern <span>↗</span></h3><p className="experience-company">Graphic Era</p><p>Conducted infrastructure security assessments, vulnerability scanning, and penetration testing to uncover exposure risks, partnering with the IT team to harden system posture and security controls.</p><div className="tag-row"><span>Vulnerability Scanning</span><span>Penetration Testing</span><span>Security Hardening</span><span>Linux</span></div></div></article></Reveal></div></section>
      <section className="section projects-section" id="projects"><div className="container">
        <Reveal className="section-heading"><div><span className="eyebrow"><span className="eyebrow-line" /> 03 / SELECTED WORK</span><h2>Featured projects<span className="accent-dot">.</span></h2></div><p>Three cloud and platform engineering problems, explored through real system architecture.</p></Reveal>
        <div className="project-grid">{projects.slice(0, 3).map((project, index) => <Reveal className="project-card" key={project.slug}>
          <div className="project-card-top"><span>0{index + 1} / {project.category}</span><span className="project-card-icon"><ArrowUpRight size={18} /></span></div>
          <div className="project-card-body"><span className="project-card-glyph" aria-hidden="true">{project.glyph}</span><h3>{project.name}</h3><p className="project-summary">{project.summary}</p><div className="tag-row">{project.stack.map((item) => <span key={item}>{item}</span>)}</div><ProjectLinks project={project} /></div>
        </Reveal>)}</div>
        <div className="project-all-row"><span>MORE INFRASTRUCTURE WORK / LIVE TELEMETRY</span><Link className="button button-secondary" to="/projects">View all projects <ArrowUpRight size={17} /></Link></div>
      </div></section>
      <section className="section skills-section" id="skills"><div className="container section-grid"><Reveal className="section-intro"><span className="eyebrow"><span className="eyebrow-line" /> 04 / TOOLKIT</span><h2>Tools for the<br /><em>right workload.</em></h2><p>Platforms and automation tools I use to provision, ship, and observe cloud systems.</p></Reveal><Reveal className="skill-groups">{skills.map((group) => <div className="skill-group" key={group.title}><h3>{group.title}</h3><div className="skill-list">{group.items.map((item) => <span key={item}>{item}</span>)}</div></div>)}</Reveal></div></section>
      <section className="section writing-section" id="writing"><div className="container"><Reveal className="writing-panel"><div><span className="eyebrow"><span className="eyebrow-line" /> 05 / WRITING</span><h2>Notes from the cluster.</h2><p>Technical writing on AWS architecture, Terraform workflows, Kubernetes observability, and lessons from real deployments is coming soon.</p><Link className="writing-link" to="/blog">Visit the blog <ArrowUpRight size={16} /></Link></div><span className="coming-soon">COMING SOON <span>✦</span></span></Reveal></div></section>
      <section className="section contact-section" id="contact"><div className="container contact-grid"><Reveal><span className="eyebrow"><span className="eyebrow-line" /> 06 / CONTACT</span><h2>Let's build infrastructure <em>that scales.</em></h2><p>Have a Cloud or DevOps role, an automation problem, or a deployment project in mind? Send me a note and I’ll get back to you.</p><div className="contact-links"><a href="mailto:shushankranjan07@gmail.com"><Mail size={17} /> shushankranjan07@gmail.com</a><a href="https://github.com/Shushankranjan" target="_blank" rel="noopener noreferrer"><Github size={17} /> GitHub <ArrowUpRight size={14} /></a><a href="https://www.linkedin.com/in/shushank-ranjan307982/" target="_blank" rel="noopener noreferrer"><Linkedin size={17} /> LinkedIn <ArrowUpRight size={14} /></a></div></Reveal><Reveal className="contact-form-wrap"><ContactForm /></Reveal></div></section>
    </main>
  </>;
}
