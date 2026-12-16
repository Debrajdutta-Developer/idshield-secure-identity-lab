import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  Database,
  Fingerprint,
  Hash,
  KeyRound,
  LockKeyhole,
  Menu,
  Network,
  Radar,
  RefreshCw,
  ScanLine,
  Search,
  Shield,
  ShieldCheck,
  TerminalSquare,
  UserRound,
  X,
  XCircle,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";

const fallbackSnapshot = {
  controlScore: 92,
  status: "healthy" as const,
  protectedRecords: 1284,
  verifiedToday: 842,
  blockedToday: 17,
  auditIntegrity: "verified" as const,
  seedHash: "demo-only",
  demo: { mockId: "4821-0937-6612", pin: "1357", mfaCode: "246810" },
  events: [
    { time: "09:42:18", action: "Identity lookup", outcome: "allow" as const, risk: 8, reason: "Synthetic record found; MFA satisfied", traceId: "tr_8f21a" },
    { time: "09:39:06", action: "Password verification", outcome: "step_up" as const, risk: 54, reason: "New device context requires additional proof", traceId: "tr_77ce1" },
    { time: "09:31:44", action: "Authentication attempt", outcome: "deny" as const, risk: 91, reason: "Rate threshold reached after repeated failures", traceId: "tr_1ac90" },
  ],
  findings: [
    { key: "hashing", label: "Identifiers are one-way hashed", status: "pass" as const, note: "SHA-256 digest with a server-side lab salt; raw identifiers never leave the verification boundary." },
    { key: "encryption", label: "Sensitive profile fields encrypted", status: "pass" as const, note: "The schema stores an encrypted profile blob instead of plaintext identity attributes." },
    { key: "queries", label: "Parameterized query boundary", status: "pass" as const, note: "Typed procedures validate inputs before ORM queries; raw SQL is not exposed to the browser." },
    { key: "audit", label: "Tamper-evident audit chain", status: "pass" as const, note: "Events carry previous-hash references and can be independently rechecked." },
    { key: "rate-limit", label: "Repeated-failure throttling", status: "review" as const, note: "The lab uses a short in-memory window; production deployments should use a durable shared limiter." },
    { key: "real-data", label: "Real government data accepted", status: "fail" as const, note: "Intentionally disabled. This project accepts synthetic identifiers only and is not a UIDAI integration." },
  ],
  roleMatrix: [
    { role: "admin", permissions: ["identity:verify", "audit:read", "audit:export", "findings:read", "findings:write", "tenant:manage"] },
    { role: "security_analyst", permissions: ["identity:verify", "audit:read", "findings:read"] },
    { role: "auditor", permissions: ["audit:read", "audit:export", "findings:read"] },
    { role: "user", permissions: ["identity:verify"] },
  ],
};

type Outcome = "allow" | "step_up" | "deny";

function OutcomeMark({ outcome }: { outcome: Outcome }) {
  if (outcome === "allow") return <span className="outcome-mark allow"><CheckCircle2 size={15} /></span>;
  if (outcome === "step_up") return <span className="outcome-mark step"><AlertTriangle size={15} /></span>;
  return <span className="outcome-mark deny"><XCircle size={15} /></span>;
}

function StatusPill({ status }: { status: "pass" | "review" | "fail" }) {
  const config = {
    pass: { label: "PASS", className: "status-pass", icon: Check },
    review: { label: "REVIEW", className: "status-review", icon: AlertTriangle },
    fail: { label: "BLOCKED", className: "status-fail", icon: X },
  }[status];
  const Icon = config.icon;
  return <span className={`status-pill ${config.className}`}><Icon size={12} /> {config.label}</span>;
}

export default function Home() {
  const snapshotQuery = trpc.lab.snapshot.useQuery(undefined, { retry: false });
  const snapshot = snapshotQuery.data ?? fallbackSnapshot;
  const verifyMutation = trpc.lab.verify.useMutation();
  const [activeView, setActiveView] = useState("overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mockId, setMockId] = useState(snapshot.demo.mockId);
  const [pin, setPin] = useState(snapshot.demo.pin);
  const [mfaCode, setMfaCode] = useState(snapshot.demo.mfaCode);
  const [hasRun, setHasRun] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const latestEvent = verifyMutation.data;
  const displayEvents = useMemo(() => {
    if (!latestEvent || !hasRun) return snapshot.events;
    return [
      { time: "now", action: "Synthetic verification", outcome: latestEvent.decision, risk: latestEvent.risk, reason: latestEvent.message, traceId: latestEvent.traceId },
      ...snapshot.events,
    ];
  }, [latestEvent, hasRun, snapshot.events]);

  const runVerification = () => {
    setNotice(null);
    setHasRun(true);
    verifyMutation.mutate({ mockId, pin, mfaCode }, {
      onSuccess: result => setNotice(result.message),
      onError: error => setNotice(error.message),
    });
  };

  const nav = [
    { id: "overview", label: "Command center", icon: Radar },
    { id: "identity", label: "Identity lab", icon: Fingerprint },
    { id: "database", label: "Database security", icon: Database },
    { id: "audit", label: "Audit trail", icon: Activity },
  ];

  return (
    <div className="app-shell">
      <aside className={`side-rail ${mobileOpen ? "open" : ""}`}>
        <div className="brand-lockup">
          <div className="brand-mark"><ShieldCheck size={21} /></div>
          <div><p className="brand-name"><span>ID</span>Shield</p><p className="brand-sub">SECURE IDENTITY LAB</p></div>
        </div>
        <div className="rail-label">Workspace</div>
        <nav className="rail-nav">
          {nav.map(item => {
            const Icon = item.icon;
            return <button key={item.id} className={`rail-link ${activeView === item.id ? "active" : ""}`} onClick={() => { setActiveView(item.id); setMobileOpen(false); }}><Icon size={17} /><span>{item.label}</span>{activeView === item.id && <ChevronRight size={15} className="nav-caret" />}</button>;
          })}
        </nav>
        <div className="rail-spacer" />
        <div className="environment-card">
          <div className="env-heading"><span className="live-dot" /> Demo environment</div>
          <p>Synthetic data only. No UIDAI connection.</p>
          <span className="env-code">LAB / NON-PRODUCTION</span>
        </div>
        <div className="user-chip"><div className="avatar"><UserRound size={16} /></div><div><strong>Security analyst</strong><span>Read / verify access</span></div><ArrowUpRight size={14} /></div>
      </aside>

      <main className="main-canvas">
        <header className="topbar">
          <Button variant="ghost" size="icon" className="mobile-menu" onClick={() => setMobileOpen(value => !value)}><Menu size={20} /></Button>
          <div><p className="eyebrow">SECURITY OPERATIONS / IDENTITY</p><h1>{activeView === "overview" ? "Command center" : nav.find(item => item.id === activeView)?.label}</h1></div>
          <div className="topbar-actions"><span className="sync-status"><span className="live-dot" /> Controls synced <span className="sync-time">just now</span></span><Button variant="outline" size="sm" onClick={() => snapshotQuery.refetch()}><RefreshCw size={14} className={snapshotQuery.isFetching ? "spin" : ""} /> Refresh</Button></div>
        </header>

        <section className="content-wrap">
          <div className="hero-strip">
            <div><div className="hero-kicker"><Shield size={14} /> DEFENSIVE AUTHENTICATION LAB</div><h2>Make every identity decision <em>explainable.</em></h2><p>Explore how masked identity data, strong factors, risk signals, and audit evidence work together in a secure authentication boundary.</p></div>
            <div className="hero-meta"><div className="score-ring"><strong>{snapshot.controlScore}</strong><span>/100</span></div><div><span className="meta-label">Control health</span><strong className="health-text">{snapshot.status.toUpperCase()}</strong><span className="meta-note">Audit chain {snapshot.auditIntegrity}</span></div></div>
          </div>

          <div className="stat-row">
            <Card className="stat-card"><CardContent><div className="stat-icon cyan"><LockKeyhole size={18} /></div><span className="stat-label">Protected records</span><strong>{snapshot.protectedRecords.toLocaleString()}</strong><span className="stat-change">+12.4% this month</span></CardContent></Card>
            <Card className="stat-card"><CardContent><div className="stat-icon lime"><CheckCircle2 size={18} /></div><span className="stat-label">Verified today</span><strong>{snapshot.verifiedToday.toLocaleString()}</strong><span className="stat-change">98.2% allowed</span></CardContent></Card>
            <Card className="stat-card"><CardContent><div className="stat-icon coral"><Shield size={18} /></div><span className="stat-label">Blocked today</span><strong>{snapshot.blockedToday}</strong><span className="stat-change danger">+3 vs yesterday</span></CardContent></Card>
            <Card className="stat-card"><CardContent><div className="stat-icon amber"><Hash size={18} /></div><span className="stat-label">Audit integrity</span><strong className="compact-value">VERIFIED</strong><span className="stat-change">Chain head {snapshot.seedHash.slice(0, 8)}</span></CardContent></Card>
          </div>

          <Tabs value={activeView} onValueChange={setActiveView} className="dashboard-tabs">
            <TabsList className="sr-only"><TabsTrigger value="overview">Overview</TabsTrigger><TabsTrigger value="identity">Identity</TabsTrigger><TabsTrigger value="database">Database</TabsTrigger><TabsTrigger value="audit">Audit</TabsTrigger></TabsList>
            <TabsContent value="overview" className="view-content">
              <div className="main-grid">
                <Card className="verification-card"><CardHeader className="card-heading"><div><div className="section-kicker"><ScanLine size={14} /> LIVE SIMULATION</div><CardTitle>Run a synthetic verification</CardTitle><CardDescription>Use the safe demo values or enter a fake identifier in the expected format.</CardDescription></div><Badge variant="outline" className="demo-badge">NO REAL IDENTITY DATA</Badge></CardHeader><CardContent>
                  <div className="warning-note"><AlertTriangle size={16} /><span>This lab never accepts real Aadhaar numbers, biometrics, OTPs, or UIDAI credentials.</span></div>
                  <div className="form-grid"><label>Mock identity number<Input value={mockId} onChange={event => setMockId(event.target.value)} placeholder="4821-0937-6612" /></label><label>Primary PIN<Input value={pin} onChange={event => setPin(event.target.value)} type="password" maxLength={4} placeholder="4 digits" /></label><label>Demo MFA code<Input value={mfaCode} onChange={event => setMfaCode(event.target.value)} maxLength={6} placeholder="6 digits" /></label></div>
                  <div className="demo-credentials"><span><KeyRound size={13} /> Demo credentials</span><code>{snapshot.demo.mockId}</code><code>{snapshot.demo.pin}</code><code>{snapshot.demo.mfaCode}</code><Button size="sm" variant="ghost" onClick={() => { setMockId(snapshot.demo.mockId); setPin(snapshot.demo.pin); setMfaCode(snapshot.demo.mfaCode); }}>Use demo values</Button></div>
                  <div className="action-row"><Button size="lg" onClick={runVerification} disabled={verifyMutation.isPending}><ScanLine size={17} /> {verifyMutation.isPending ? "Evaluating controls…" : "Evaluate identity"}</Button><span className="action-note"><LockKeyhole size={13} /> Input validated at the API boundary</span></div>
                  {notice && <div className={`result-banner ${latestEvent?.decision ?? "deny"}`}><OutcomeMark outcome={latestEvent?.decision ?? "deny"} /><div><strong>{latestEvent?.decision === "allow" ? "Verification allowed" : latestEvent?.decision === "step_up" ? "Step-up required" : "Verification denied"}</strong><span>{notice}</span></div><code>{latestEvent?.traceId}</code></div>}
                </CardContent></Card>

                <Card className="telemetry-card"><CardHeader className="card-heading"><div><div className="section-kicker"><Activity size={14} /> DECISION TELEMETRY</div><CardTitle>Recent events</CardTitle></div><Button variant="ghost" size="sm" onClick={() => setActiveView("audit")}>View all <ArrowUpRight size={14} /></Button></CardHeader><CardContent><div className="event-list">{displayEvents.slice(0, 4).map((event, index) => <div className="event-item" key={`${event.traceId}-${index}`}><OutcomeMark outcome={event.outcome} /><div className="event-copy"><div><strong>{event.action}</strong><span className="event-time">{event.time}</span></div><p>{event.reason}</p><code>{event.traceId}</code></div><span className={`risk-score risk-${event.outcome}`}>{event.risk}</span></div>)}</div></CardContent></Card>
              </div>

              <div className="lower-grid"><Card className="findings-card"><CardHeader className="card-heading"><div><div className="section-kicker"><ShieldCheck size={14} /> CONTROL COVERAGE</div><CardTitle>Security control map</CardTitle><CardDescription>What the lab protects, proves, and intentionally blocks.</CardDescription></div><Button variant="ghost" size="sm" onClick={() => setActiveView("database")}>Open matrix <ArrowUpRight size={14} /></Button></CardHeader><CardContent><div className="finding-list">{snapshot.findings.slice(0, 5).map(finding => <div className="finding-item" key={finding.key}><StatusPill status={finding.status} /><div><strong>{finding.label}</strong><p>{finding.note}</p></div><ChevronRight size={15} /></div>)}</div></CardContent></Card><Card className="architecture-card"><CardHeader><div className="section-kicker"><Network size={14} /> SECURITY STORY</div><CardTitle>From input to evidence</CardTitle></CardHeader><CardContent><div className="flow"><div><span className="flow-number">01</span><strong>Validate</strong><p>Format and length checks at the API edge.</p></div><ChevronRight size={17} /><div><span className="flow-number">02</span><strong>Decide</strong><p>Hash, factor-check, and score risk.</p></div><ChevronRight size={17} /><div><span className="flow-number">03</span><strong>Prove</strong><p>Write a traceable masked event.</p></div></div><div className="hash-callout"><Hash size={15} /><span>Every decision leaves a reason, outcome, and trace ID.</span></div></CardContent></Card></div>
            </TabsContent>

            <TabsContent value="identity" className="view-content"><div className="full-view"><Card className="wide-card"><CardHeader><div className="section-kicker"><Fingerprint size={14} /> IDENTITY LAB</div><CardTitle>Protected identity boundary</CardTitle><CardDescription>Identifiers are normalized, hashed, and represented only by masked suffixes in operator views.</CardDescription></CardHeader><CardContent><div className="identity-diagram"><div className="diagram-node"><Fingerprint size={24} /><strong>Synthetic input</strong><span>4821-0937-6612</span></div><ChevronRight /><div className="diagram-node cyan-node"><Hash size={24} /><strong>One-way hash</strong><span>sha256 / salted</span></div><ChevronRight /><div className="diagram-node"><LockKeyhole size={24} /><strong>Decision</strong><span>allow / step-up / deny</span></div><ChevronRight /><div className="diagram-node"><Activity size={24} /><strong>Audit evidence</strong><span>trace + reason</span></div></div><div className="principle-grid"><div><strong>Never expose raw values</strong><p>Only masked suffixes are returned to the UI. The browser never receives the full protected profile.</p></div><div><strong>Separate factors</strong><p>Identifier lookup, PIN verification, and MFA are evaluated independently.</p></div><div><strong>Make failure useful</strong><p>Denied requests produce a safe reason and traceable event without leaking whether a real record exists.</p></div></div></CardContent></Card></div></TabsContent>

            <TabsContent value="database" className="view-content"><div className="full-view"><Card className="wide-card"><CardHeader><div className="section-kicker"><Database size={14} /> DATABASE SECURITY</div><CardTitle>Security control matrix</CardTitle><CardDescription>A portfolio-ready review surface for common identity-database failure modes.</CardDescription></CardHeader><CardContent><div className="matrix-table"><div className="matrix-head"><span>Control</span><span>State</span><span>Evidence / remediation</span></div>{snapshot.findings.map(finding => <div className="matrix-row" key={finding.key}><div><strong>{finding.label}</strong><span className="finding-key">control/{finding.key}</span></div><StatusPill status={finding.status} /><p>{finding.note}</p></div>)}</div><div className="role-policy"><div className="section-kicker"><LockKeyhole size={14} /> BACKEND POLICY</div><div className="role-policy-grid">{snapshot.roleMatrix.map(entry => <div className="role-policy-row" key={entry.role}><strong>{entry.role.replaceAll("_", " ")}</strong><span>{entry.permissions.join(" · ")}</span></div>)}</div></div></CardContent></Card></div></TabsContent>

            <TabsContent value="audit" className="view-content"><div className="full-view"><Card className="wide-card"><CardHeader><div className="section-kicker"><TerminalSquare size={14} /> AUDIT TRAIL</div><CardTitle>Append-only decision evidence</CardTitle><CardDescription>Events are shown with masked context, risk scores, and trace IDs so an analyst can reconstruct what happened.</CardDescription></CardHeader><CardContent><div className="audit-table">{displayEvents.map((event, index) => <div className="audit-row" key={`${event.traceId}-${index}`}><OutcomeMark outcome={event.outcome} /><div className="audit-time">{event.time}</div><div className="audit-action"><strong>{event.action}</strong><span>{event.reason}</span></div><span className={`risk-score risk-${event.outcome}`}>{event.risk}</span><code>{event.traceId}</code></div>)}</div></CardContent></Card></div></TabsContent>
          </Tabs>
          <footer className="site-footer"><span><Shield size={14} /> IDShield Secure Identity Lab</span><span>Built for authorized defensive research · Synthetic data only · v0.1</span><a href="https://github.com" target="_blank" rel="noreferrer">Source-ready project <ArrowUpRight size={13} /></a></footer>
        </section>
      </main>
    </div>
  );
}
